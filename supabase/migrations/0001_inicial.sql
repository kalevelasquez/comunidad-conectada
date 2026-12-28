-- Comunidad Conectada: esquema inicial
-- Regla general: todo tiene RLS. La interfaz oculta botones, pero la seguridad vive aquí.

create type rol_usuario as enum ('vecino', 'directiva');
create type estado_reserva as enum ('pendiente', 'aprobada', 'rechazada', 'cancelada');
create type motivo_reserva as enum ('Partido', 'Entreno', 'Torneo', 'Evento comunal', 'Mantenimiento');
create type estado_publicacion as enum ('pendiente', 'aprobado', 'rechazado', 'retirado');
create type categoria_aviso as enum ('Servicios', 'Comunidad', 'Ventas');
create type tipo_evento as enum ('Partido', 'Actividad');
create type tipo_lugar as enum ('negocio', 'punto');

-- ---------- Perfiles ----------
create table perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '' check (char_length(nombre) <= 80),
  telefono text not null default '' check (char_length(telefono) <= 20),
  rol rol_usuario not null default 'vecino',
  creado_en timestamptz not null default now()
);

create function crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80));
  return new;
end $$;
create trigger al_crear_usuario after insert on auth.users
  for each row execute function crear_perfil();

create function es_directiva() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol = 'directiva');
$$;

create function hoy_local() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/El_Salvador')::date;
$$;

-- ---------- Cancha ----------
-- Horarios que se pueden reservar. La directiva los puede cambiar sin tocar código.
create table franjas (
  id smallint generated always as identity primary key,
  inicio time not null unique,
  fin time not null,
  check (fin > inicio)
);
insert into franjas (inicio, fin) values
  ('06:00', '08:00'), ('08:00', '10:00'), ('10:00', '12:00'),
  ('12:00', '14:00'), ('14:00', '16:00'), ('16:00', '18:00');

create table reservas (
  id uuid primary key default gen_random_uuid(),
  -- null cuando la directiva registra a alguien que la pidió en persona
  usuario_id uuid references perfiles (id) on delete set null default auth.uid(),
  contacto_nombre text check (char_length(contacto_nombre) <= 80),
  contacto_telefono text check (char_length(contacto_telefono) <= 20),
  motivo motivo_reserva not null,
  periodo tstzrange not null check (not isempty(periodo) and not lower_inf(periodo) and not upper_inf(periodo)),
  estado estado_reserva not null default 'pendiente',
  nota_directiva text check (char_length(nota_directiva) <= 300),
  revisada_por uuid references perfiles (id) on delete set null,
  revisada_en timestamptz,
  creada_en timestamptz not null default now(),
  -- La regla central: nunca dos reservas activas en la misma hora.
  constraint reservas_sin_choque exclude using gist (periodo with &&)
    where (estado in ('pendiente', 'aprobada'))
);
create index on reservas (usuario_id);

create function validar_reserva() returns trigger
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
      where r.usuario_id = new.usuario_id and r.estado = 'pendiente') >= 2 then
    raise exception 'Ya tienes 2 solicitudes en revisión. Espera la respuesta de la directiva.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger antes_de_reservar before insert on reservas
  for each row execute function validar_reserva();

create function marcar_revision() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.estado is distinct from old.estado and new.estado in ('aprobada', 'rechazada') then
    new.revisada_por := auth.uid();
    new.revisada_en := now();
  end if;
  return new;
end $$;
create trigger al_revisar_reserva before update on reservas
  for each row execute function marcar_revision();

-- Calendario público: horas ocupadas SIN datos personales.
create function horarios_ocupados(desde timestamptz, hasta timestamptz)
returns table (inicio timestamptz, fin timestamptz, motivo motivo_reserva, estado estado_reserva, es_mia boolean)
language sql stable security definer set search_path = '' as $$
  select lower(r.periodo), upper(r.periodo), r.motivo, r.estado, coalesce(r.usuario_id = auth.uid(), false)
  from public.reservas r
  where r.estado in ('pendiente', 'aprobada') and r.periodo && tstzrange(desde, hasta)
  order by 1;
$$;

create function cancelar_reserva(reserva uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.reservas set estado = 'cancelada'
  where id = reserva and usuario_id = auth.uid()
    and estado in ('pendiente', 'aprobada') and lower(periodo) > now();
  if not found then
    raise exception 'No se pudo cancelar esa reserva.' using errcode = 'P0001';
  end if;
end $$;

-- ---------- Avisos ----------
create table avisos (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid references perfiles (id) on delete set null default auth.uid(),
  categoria categoria_aviso not null,
  titulo text not null check (char_length(titulo) between 3 and 80),
  texto text not null check (char_length(texto) between 3 and 600),
  fecha date,
  vence_el date not null,
  destacado boolean not null default false,
  estado estado_publicacion not null default 'pendiente',
  creado_en timestamptz not null default now()
);

-- ---------- Eventos ----------
create table eventos (
  id uuid primary key default gen_random_uuid(),
  tipo tipo_evento not null,
  titulo text not null check (char_length(titulo) between 3 and 80),
  inicio timestamptz not null,
  lugar text not null check (char_length(lugar) between 2 and 120),
  creado_en timestamptz not null default now()
);
create index on eventos (inicio);

-- ---------- Mapa ----------
create table lugares (
  id uuid primary key default gen_random_uuid(),
  propuesto_por uuid references perfiles (id) on delete set null default auth.uid(),
  tipo tipo_lugar not null,
  nombre text not null check (char_length(nombre) between 2 and 80),
  direccion text not null default '' check (char_length(direccion) <= 160),
  horario text not null default '' check (char_length(horario) <= 120),
  telefono text not null default '' check (char_length(telefono) <= 20),
  lat double precision not null check (lat between 13.0 and 14.6),    -- El Salvador
  lng double precision not null check (lng between -90.3 and -87.6),
  dueno_autoriza boolean not null default false,
  estado estado_publicacion not null default 'pendiente',
  revisado_el date,
  creado_en timestamptz not null default now(),
  -- Un negocio solo se publica con permiso de su dueño.
  constraint negocio_con_permiso check (tipo = 'punto' or estado <> 'aprobado' or dueno_autoriza)
);

-- ---------- Roles ----------
create function asignar_rol(perfil uuid, nuevo rol_usuario) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_directiva() then
    raise exception 'Solo la directiva puede hacer esto.' using errcode = '42501';
  end if;
  if perfil = auth.uid() then
    raise exception 'No puedes cambiar tu propio rol.' using errcode = 'P0001';
  end if;
  update public.perfiles set rol = nuevo where id = perfil;
end $$;

-- ---------- Permisos ----------
revoke all on all tables in schema public from anon, authenticated;
grant select on franjas, avisos, eventos, lugares to anon, authenticated;
grant select on perfiles, reservas to authenticated;
grant update (nombre, telefono) on perfiles to authenticated;   -- el rol NO se edita directo
grant insert, update, delete on franjas, reservas, avisos, eventos, lugares to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function es_directiva(), hoy_local(), horarios_ocupados(timestamptz, timestamptz) to anon, authenticated;
grant execute on function cancelar_reserva(uuid), asignar_rol(uuid, rol_usuario) to authenticated;

alter table perfiles enable row level security;
alter table franjas enable row level security;
alter table reservas enable row level security;
alter table avisos enable row level security;
alter table eventos enable row level security;
alter table lugares enable row level security;

create policy "ver mi perfil" on perfiles for select to authenticated using (id = auth.uid() or es_directiva());
create policy "editar mi perfil" on perfiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "franjas publicas" on franjas for select using (true);
create policy "directiva administra franjas" on franjas for all to authenticated using (es_directiva()) with check (es_directiva());

create policy "ver mis reservas" on reservas for select to authenticated using (usuario_id = auth.uid() or es_directiva());
create policy "solicitar reserva" on reservas for insert to authenticated with check (
  usuario_id = auth.uid() and estado = 'pendiente' and motivo <> 'Mantenimiento'
  and nota_directiva is null and revisada_por is null and revisada_en is null);
create policy "directiva administra reservas" on reservas for all to authenticated using (es_directiva()) with check (es_directiva());

create policy "avisos vigentes" on avisos for select using (estado = 'aprobado' and vence_el >= hoy_local());
create policy "ver mis avisos" on avisos for select to authenticated using (autor_id = auth.uid());
create policy "proponer aviso" on avisos for insert to authenticated with check (
  autor_id = auth.uid() and estado = 'pendiente' and not destacado);
create policy "directiva administra avisos" on avisos for all to authenticated using (es_directiva()) with check (es_directiva());

create policy "eventos publicos" on eventos for select using (true);
create policy "directiva administra eventos" on eventos for all to authenticated using (es_directiva()) with check (es_directiva());

create policy "lugares publicos" on lugares for select using (estado = 'aprobado');
create policy "ver mis lugares" on lugares for select to authenticated using (propuesto_por = auth.uid());
create policy "proponer lugar" on lugares for insert to authenticated with check (
  propuesto_por = auth.uid() and estado = 'pendiente' and revisado_el is null);
create policy "directiva administra lugares" on lugares for all to authenticated using (es_directiva()) with check (es_directiva());
