-- 1. El límite de 2 solicitudes en revisión contaba también las que ya pasaron sin respuesta,
--    y un vecino podía quedar sin reservar para siempre. Ahora solo cuentan las futuras.
create or replace function validar_reserva() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_ini timestamp := lower(new.periodo) at time zone 'America/El_Salvador';
  v_fin timestamp := upper(new.periodo) at time zone 'America/El_Salvador';
begin
  if public.es_directiva() then return new; end if;
  if lower(new.periodo) <= now() then
    raise exception 'Esa hora ya pasó.' using errcode = 'P0001';
  end if;
  if lower(new.periodo) > now() + interval '60 days' then
    raise exception 'Solo se puede reservar con 60 días de anticipación.' using errcode = 'P0001';
  end if;
  if v_ini::date <> v_fin::date or not exists (
    select 1 from public.franjas f where f.inicio = v_ini::time and f.fin = v_fin::time) then
    raise exception 'Elige uno de los horarios disponibles.' using errcode = 'P0001';
  end if;
  -- evita que dos solicitudes simultáneas del mismo vecino salten el límite
  perform pg_advisory_xact_lock(hashtext(new.usuario_id::text));
  if (select count(*) from public.reservas r
      where r.usuario_id = new.usuario_id and r.estado = 'pendiente' and lower(r.periodo) > now()) >= 2 then
    raise exception 'Ya tienes 2 solicitudes en revisión. Espera la respuesta de la directiva.' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- 2. Dos horarios de la cancha no se pueden cruzar.
alter table franjas add constraint franjas_sin_cruce exclude using gist (
  int4range(extract(epoch from inicio)::int, extract(epoch from fin)::int) with &&);
