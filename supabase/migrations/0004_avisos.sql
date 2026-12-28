-- Motivo del rechazo, igual que en las reservas.
alter table avisos add column nota_directiva text check (char_length(nota_directiva) <= 300);
alter table lugares add column nota_directiva text check (char_length(nota_directiva) <= 300);

-- Las políticas para proponer quedan más estrictas: el vecino no escribe la nota de la directiva.
drop policy "proponer aviso" on avisos;
create policy "proponer aviso" on avisos for insert to authenticated with check (
  autor_id = auth.uid() and estado = 'pendiente' and not destacado and nota_directiva is null);
drop policy "proponer lugar" on lugares;
create policy "proponer lugar" on lugares for insert to authenticated with check (
  propuesto_por = auth.uid() and estado = 'pendiente' and revisado_el is null and nota_directiva is null);

-- Límites para los avisos que propone un vecino.
create function validar_aviso() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Sin usuario solo se llega desde el editor de SQL.
  if auth.uid() is null or public.es_directiva() then return new; end if;
  if new.vence_el < public.hoy_local() then
    raise exception 'El aviso debe publicarse hasta hoy o un día después.' using errcode = 'P0001';
  end if;
  if new.vence_el > public.hoy_local() + 90 then
    raise exception 'Un aviso se publica 90 días como máximo.' using errcode = 'P0001';
  end if;
  -- evita que varias propuestas simultáneas salten el límite
  perform pg_advisory_xact_lock(hashtext('avisos' || new.autor_id::text));
  if (select count(*) from public.avisos a
      where a.autor_id = new.autor_id and a.estado = 'pendiente' and a.vence_el >= public.hoy_local()) >= 3 then
    raise exception 'Ya tienes 3 avisos en revisión. Espera la respuesta de la directiva.' using errcode = 'P0001';
  end if;
  return new;
end $$;
-- Los triggers corren en orden alfabético: primero se exige el perfil y después se valida.
create trigger validar_aviso before insert on avisos
  for each row execute function validar_aviso();
revoke execute on function validar_aviso() from public, anon, authenticated;
