-- TAREA QUE ENVÍA LOS CORREOS
--
-- Se ejecuta UNA vez en el editor de SQL del proyecto real, después de publicar la función
-- «enviar-correos» y de guardar sus secretos (docs/mantenimiento.md). No es una migración:
-- lleva un secreto y la dirección de tu proyecto. No guardes aquí los valores reales.
--
-- Antes de ejecutar, reemplaza los dos textos en mayúsculas de la primera parte.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret('EL_MISMO_SECRETO_COLA', 'secreto_cola');
select vault.create_secret('https://TU-PROYECTO.supabase.co', 'direccion_proyecto');

-- Cada minuto, y solo si hay algo que enviar.
select cron.schedule('enviar-correos', '* * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'direccion_proyecto') || '/functions/v1/enviar-correos',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-secreto-cola',
      (select decrypted_secret from vault.decrypted_secrets where name = 'secreto_cola')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000)
  where exists (select 1 from public.correos where
    (estado = 'pendiente' and enviar_desde <= now()) or (estado = 'enviando' and tomado_en < now() - interval '10 minutes'));
$$);

-- Para ver cómo va:   select estado, count(*), max(error) from correos group by estado;
-- Para detenerla:     select cron.unschedule('enviar-correos');
