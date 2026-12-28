-- Límite para los lugares que propone un vecino, igual que en los avisos.
create function validar_lugar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Sin usuario solo se llega desde el editor de SQL.
  if auth.uid() is null or public.es_directiva() then return new; end if;
  if new.tipo = 'negocio' and not new.dueno_autoriza then
    raise exception 'Para proponer un negocio necesitas el permiso de su dueño.' using errcode = 'P0001';
  end if;
  -- evita que varias propuestas simultáneas salten el límite
  perform pg_advisory_xact_lock(hashtext('lugares' || new.propuesto_por::text));
  if (select count(*) from public.lugares l
      where l.propuesto_por = new.propuesto_por and l.estado = 'pendiente') >= 3 then
    raise exception 'Ya tienes 3 lugares en revisión. Espera la respuesta de la directiva.' using errcode = 'P0001';
  end if;
  return new;
end $$;
-- Los triggers corren en orden alfabético: primero se exige el perfil y después se valida.
create trigger validar_lugar before insert on lugares
  for each row execute function validar_lugar();
revoke execute on function validar_lugar() from public, anon, authenticated;
