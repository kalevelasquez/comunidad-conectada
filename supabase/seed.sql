-- DATOS DE EJEMPLO, solo para desarrollo. Nada de esto es real.
-- Se cargan con "supabase db reset", que borra y vuelve a crear la base LOCAL.
-- No lo ejecutes en el proyecto real.

-- Cuentas: entra con el correo y busca el código en http://127.0.0.1:54324
insert into auth.users (
  instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
select '00000000-0000-0000-0000-000000000000', id::uuid, 'authenticated', 'authenticated', correo, now(),
  '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', nombre), now(), now(), '', '', '', ''
from (values
  ('00000000-0000-4000-8000-000000000001', 'directiva@ejemplo.com', 'Persona de la directiva'),
  ('00000000-0000-4000-8000-000000000002', 'vecino@ejemplo.com', 'Ana Ejemplo')
) as cuentas (id, correo, nombre);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at)
select gen_random_uuid(), id, id::text, 'email', jsonb_build_object('sub', id, 'email', email, 'email_verified', true), now(), now()
from auth.users where email in ('directiva@ejemplo.com', 'vecino@ejemplo.com');

update perfiles set telefono = '7555 0101', acepto_datos_en = now();
update perfiles set rol = 'directiva' where id = '00000000-0000-4000-8000-000000000001';

-- Reservas: mañana, una aprobada y otra en revisión.
insert into reservas (usuario_id, motivo, periodo, estado)
select '00000000-0000-4000-8000-000000000002', motivo::motivo_reserva,
  tstzrange((hoy_local() + 1 + inicio::time) at time zone 'America/El_Salvador',
            (hoy_local() + 1 + fin::time) at time zone 'America/El_Salvador'), estado::estado_reserva
from (values ('Partido', '08:00', '10:00', 'aprobada'), ('Entreno', '14:00', '16:00', 'pendiente'))
  as r (motivo, inicio, fin, estado);

insert into avisos (autor_id, categoria, titulo, texto, fecha, vence_el, destacado, estado) values
  ('00000000-0000-4000-8000-000000000001', 'Servicios', 'Corte de agua de ejemplo',
   'De 8 de la mañana a 12 del mediodía, en toda la parcelación.', hoy_local() + 3, hoy_local() + 3, true, 'aprobado'),
  ('00000000-0000-4000-8000-000000000002', 'Ventas', 'Venta de ejemplo',
   'Desde las 7 de la mañana, junto a la cancha.', hoy_local() + 5, hoy_local() + 5, false, 'pendiente');

insert into eventos (tipo, titulo, inicio, lugar) values
  ('Partido', 'Partido de ejemplo', (hoy_local() + 1 + time '08:00') at time zone 'America/El_Salvador', 'En la cancha'),
  ('Actividad', 'Jornada de ejemplo', (hoy_local() + 7 + time '07:00') at time zone 'America/El_Salvador', 'Entrada principal');

-- Lugares inventados, con coordenadas de prueba: no son de la comunidad real.
-- Cada uno con su hora: el mapa los numera por orden de llegada y las pruebas revisan ese número.
insert into lugares (propuesto_por, tipo, nombre, direccion, horario, telefono, lat, lng, dueno_autoriza, estado, revisado_el, creado_en) values
  ('00000000-0000-4000-8000-000000000001', 'punto', 'Cancha de ejemplo', 'Avenida de ejemplo', 'De 6 de la mañana a 6 de la tarde', '',
   13.7000, -89.4000, false, 'aprobado', hoy_local(), now() - interval '4 minutes'),
  ('00000000-0000-4000-8000-000000000001', 'punto', 'Parada de ejemplo', 'Junto a la entrada', '', '',
   13.6985, -89.3990, false, 'aprobado', hoy_local(), now() - interval '3 minutes'),
  ('00000000-0000-4000-8000-000000000002', 'negocio', 'Tienda de ejemplo', 'Calle de ejemplo', 'De 7 de la mañana a 8 de la noche', '7555 0102',
   13.7008, -89.3985, true, 'aprobado', hoy_local(), now() - interval '2 minutes'),
  ('00000000-0000-4000-8000-000000000002', 'negocio', 'Taller de ejemplo', 'Calle de ejemplo', '', '',
   13.7012, -89.4010, true, 'pendiente', null, now() - interval '1 minute');
