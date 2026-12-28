-- RECUPERAR UNA COPIA DE SEGURIDAD
--
-- Sirve para un proyecto NUEVO de Supabase, con las migraciones ya aplicadas y sin datos.
-- Si la base ya tiene reservas, avisos, eventos o lugares, se detiene sin cambiar nada.
--
-- 1. Abre el archivo copia-comunidad-AAAA-MM-DD.json y copia todo su contenido.
-- 2. Más abajo hay un texto en mayúsculas que dice dónde pegar. Reemplaza solo ese texto:
--    las marcas con signo de dólar que tiene a los lados se quedan.
-- 3. Ejecuta todo en el editor de SQL de Supabase.
--
-- La copia no guarda quién aceptó recibir correos: la aplicación lo pregunta otra vez.
-- Las cuentas no se recuperan: cada persona vuelve a entrar con su correo. Las reservas
-- conservan el nombre y el teléfono, y la directiva las sigue viendo en el panel.

begin;

create temporary table copia on commit drop as
select $copia$PEGA_AQUI_LA_COPIA$copia$::jsonb as datos;

do $$
begin
  if exists (select 1 from public.reservas) or exists (select 1 from public.avisos)
    or exists (select 1 from public.eventos) or exists (select 1 from public.lugares) then
    raise exception 'La base ya tiene datos. Usa esto solo en un proyecto nuevo.';
  end if;
  if (select datos ->> 'version' from copia) is distinct from '1' then
    raise exception 'Este archivo no es una copia de Comunidad Conectada.';
  end if;
end $$;

-- Las reglas para vecinos rechazarían las reservas pasadas: se apagan solo dentro de esta operación.
alter table public.reservas disable trigger user;
alter table public.avisos disable trigger user;
alter table public.lugares disable trigger user;

delete from public.franjas;
insert into public.franjas (inicio, fin)
select f.inicio, f.fin from copia, jsonb_populate_recordset(null::public.franjas, datos -> 'franjas') f order by f.inicio;

insert into public.reservas (id, usuario_id, contacto_nombre, contacto_telefono, motivo, periodo, estado, nota_directiva, revisada_en, creada_en)
select r.id, actual.id, coalesce(r.contacto_nombre, nullif(antes.nombre, '')), coalesce(r.contacto_telefono, nullif(antes.telefono, '')),
  r.motivo, r.periodo, r.estado, r.nota_directiva, r.revisada_en, r.creada_en
from copia
cross join jsonb_populate_recordset(null::public.reservas, datos -> 'reservas') r
left join jsonb_populate_recordset(null::public.perfiles, datos -> 'perfiles') antes on antes.id = r.usuario_id
left join public.perfiles actual on actual.id = r.usuario_id;

insert into public.avisos (id, autor_id, categoria, titulo, texto, fecha, vence_el, destacado, urgente, enviar_correo, estado, nota_directiva, creado_en)
select a.id, actual.id, a.categoria, a.titulo, a.texto, a.fecha, a.vence_el, a.destacado, coalesce(a.urgente, false), coalesce(a.enviar_correo, true), a.estado, a.nota_directiva, a.creado_en
from copia
cross join jsonb_populate_recordset(null::public.avisos, datos -> 'avisos') a
left join public.perfiles actual on actual.id = a.autor_id;

insert into public.eventos (id, tipo, titulo, inicio, lugar, creado_en)
select e.id, e.tipo, e.titulo, e.inicio, e.lugar, e.creado_en
from copia, jsonb_populate_recordset(null::public.eventos, datos -> 'eventos') e;

insert into public.lugares (id, propuesto_por, tipo, nombre, direccion, horario, telefono, lat, lng, dueno_autoriza, estado, revisado_el, nota_directiva, creado_en)
select l.id, actual.id, l.tipo, l.nombre, l.direccion, l.horario, l.telefono, l.lat, l.lng, l.dueno_autoriza, l.estado, l.revisado_el, l.nota_directiva, l.creado_en
from copia
cross join jsonb_populate_recordset(null::public.lugares, datos -> 'lugares') l
left join public.perfiles actual on actual.id = l.propuesto_por;

alter table public.reservas enable trigger user;
alter table public.avisos enable trigger user;
alter table public.lugares enable trigger user;

-- Las notificaciones no van en la copia: se crean otra vez las de lo publicado y lo pendiente.
update public.avisos set estado = estado where estado in ('aprobado', 'pendiente') and vence_el >= public.hoy_local();
update public.reservas set estado = estado where estado = 'pendiente' and lower(periodo) > now();
update public.lugares set estado = estado where estado = 'pendiente';
-- Recuperar una copia no le escribe a nadie.
delete from public.correos where estado = 'pendiente';

commit;

select 'reservas' as que, count(*) from public.reservas
union all select 'avisos', count(*) from public.avisos
union all select 'eventos', count(*) from public.eventos
union all select 'lugares', count(*) from public.lugares;
