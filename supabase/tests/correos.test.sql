-- Reglas de la cola de correos. «supabase test db» lo ejecuta y deshace todo al final.
begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Parte de cero, sin depender de lo que haya en la base local.
delete from correos;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000000a1', 'si@prueba.invalid', '{}'),
  ('00000000-0000-4000-8000-0000000000a2', 'no@prueba.invalid', '{}'),
  ('00000000-0000-4000-8000-0000000000a3', 'autor@prueba.invalid', '{}');
update preferencias set correo_avisos = false;
insert into preferencias (usuario_id, notificaciones_vistas_en, correo_avisos) values
  ('00000000-0000-4000-8000-0000000000a1', now(), true),
  ('00000000-0000-4000-8000-0000000000a2', now(), false);
update perfiles set rol = 'vecino' where rol = 'directiva';

create function pg_temp.para(tipo_buscado tipo_notificacion) returns text language sql as $$
  select coalesce(string_agg(u.email, ',' order by u.email), '') from correos c
  join notificaciones n on n.id = c.notificacion_id join auth.users u on u.id = c.usuario_id where n.tipo = tipo_buscado $$;
create function pg_temp.cambiar(cambio_estado estado_publicacion, por_correo boolean default true) returns void language sql as $$
  update avisos set estado = cambio_estado, enviar_correo = por_correo where id = '00000000-0000-4000-8000-0000000000b1' $$;

insert into avisos (id, autor_id, categoria, titulo, texto, vence_el)
values ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000a3', 'Servicios', 'Prueba', 'Prueba', hoy_local() + 3);
select is((select count(*)::int from correos), 0, 'sin directiva nadie recibe lo pendiente');

select pg_temp.cambiar('aprobado');
select is(pg_temp.para('aviso'), 'si@prueba.invalid', 'el anuncio va solo a quien aceptó');
select is(pg_temp.para('respuesta'), 'autor@prueba.invalid', 'la respuesta va a quien propuso, aunque no haya elegido');
select is((select count(*)::int from tomar_correos(50, 50)), 0, 'espera 2 minutos por si se deshace');

select pg_temp.cambiar('pendiente');
select is((select count(*)::int from correos), 0, 'deshacer saca los correos de la cola');
select pg_temp.cambiar('aprobado', false);
select is(pg_temp.para('aviso'), '', 'sin «Enviar por correo» no sale el anuncio');
select pg_temp.cambiar('pendiente');
select pg_temp.cambiar('aprobado', true);
select is(pg_temp.para('aviso'), 'si@prueba.invalid', 'al volver a marcarlo, sale');
select pg_temp.cambiar('aprobado', false);
select is(pg_temp.para('aviso'), '', 'quitarlo antes de que salga lo detiene');
select pg_temp.cambiar('aprobado', true);

update correos set enviar_desde = now();
create temporary table lote as select * from tomar_correos(50, 50);
select is((select array_agg(correo) from lote), array['autor@prueba.invalid', 'si@prueba.invalid'], 'las respuestas salen antes que los anuncios');
select is((select count(*)::int from tomar_correos(50, 50)), 0, 'dos procesos no toman lo mismo');
select cerrar_correos((select jsonb_agg(jsonb_build_object('id', id, 'que', 'enviado')) from lote));
select is((select count(*)::int from correos where estado = 'enviado' and enviado_en is not null), 2, 'quedan como enviados');

select pg_temp.cambiar('pendiente');
select pg_temp.cambiar('aprobado');
select is((select count(*)::int from correos where estado = 'pendiente'), 0, 'aprobar otra vez no repite el correo');
update avisos set texto = 'Corregido' where id = '00000000-0000-4000-8000-0000000000b1';
select is((select count(*)::int from correos where estado = 'pendiente'), 0, 'corregir el texto no manda otro');
select pg_temp.cambiar('pendiente');
select pg_temp.cambiar('rechazado');
select is((select count(*)::int from correos where estado = 'pendiente'), 1, 'si cambia la respuesta, se avisa de nuevo');

update correos set enviar_desde = now();
select is((select count(*)::int from tomar_correos(50, 2)), 0, 'respeta el máximo de 24 horas');
select is((select count(*)::int from tomar_correos(50, 3)), 1, 'usa lo que queda del cupo');
select cerrar_correos((select jsonb_agg(jsonb_build_object('id', id, 'que', 'devolver', 'error', '429')) from correos where estado = 'enviando'));
select results_eq($$ select estado::text, intentos::int from correos where error = '429' $$, $$ values ('pendiente', 0) $$, 'sin cupo no se gasta un intento');
update correos set estado = 'enviando', intentos = 5, tomado_en = now() - interval '11 minutes' where error = '429';
select is((select count(*)::int from tomar_correos(50, 50)), 0, 'después de 5 intentos se rinde');
select is((select estado::text from correos where error = '429'), 'fallido', 'y no queda trabado');

insert into avisos (categoria, titulo, texto, vence_el, estado, urgente, autor_id)
values ('Servicios', 'Urgente', 'Prueba', hoy_local(), 'aprobado', true, null);
select is((select array_agg(titulo) from tomar_correos(50, 50)), array['Urgente'], 'lo urgente sale de inmediato');

insert into avisos (categoria, titulo, texto, vence_el, estado, autor_id) values ('Servicios', 'Baja', 'Prueba', hoy_local(), 'aprobado', null);
select is(darse_de_baja((select baja_token from preferencias where usuario_id = '00000000-0000-4000-8000-0000000000a1')), true, 'la baja funciona con su clave');
select is((select count(*)::int from correos where estado = 'pendiente'), 0, 'la baja también saca lo que estaba en la cola');
select is(darse_de_baja(gen_random_uuid()), false, 'una clave inventada no hace nada');
select ok(not has_column_privilege('authenticated', 'preferencias', 'baja_token', 'select')
  and not has_table_privilege('authenticated', 'correos', 'select')
  and not has_function_privilege('authenticated', 'tomar_correos(int, int)', 'execute')
  and not has_function_privilege('anon', 'cerrar_correos(jsonb)', 'execute'), 'la cola y las claves no se leen desde la web');

select * from finish();
rollback;
