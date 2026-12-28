-- Correos: permiso, baja y cola de envío. Los envía la función «enviar-correos».

create type estado_correo as enum ('pendiente', 'enviando', 'enviado', 'fallido');

-- ---------- Permiso ----------
alter table preferencias
  add column correo_avisos boolean,                            -- null = todavía no respondió
  add column baja_token uuid not null default gen_random_uuid() unique;
-- La clave para darse de baja no se lee desde la web, ni la propia.
revoke select on preferencias from authenticated;
grant select (usuario_id, notificaciones_vistas_en, correo_avisos) on preferencias to authenticated;

alter table avisos add column enviar_correo boolean not null default true;
alter table notificaciones
  add column por_correo boolean not null default true,
  -- Sube cuando cambia la respuesta: «no aprobada» y después «aprobada» son dos correos.
  add column version integer not null default 1;

-- ---------- Cola ----------
create table correos (
  id bigint generated always as identity primary key,
  notificacion_id uuid not null references notificaciones (id) on delete cascade,
  usuario_id uuid not null references perfiles (id) on delete cascade,
  version integer not null,
  estado estado_correo not null default 'pendiente',
  intentos smallint not null default 0,
  enviar_desde timestamptz not null,
  tomado_en timestamptz,
  enviado_en timestamptz,
  error text,
  -- Aprobar, deshacer y volver a aprobar no manda dos correos.
  unique (notificacion_id, usuario_id, version)
);
create index on correos (enviar_desde) where estado in ('pendiente', 'enviando');
create index on correos (enviado_en);
create index on correos (usuario_id);

create or replace function guardar_notificacion(n public.notificaciones) returns void
language sql security definer set search_path = '' as $$
  insert into public.notificaciones as actual
    (clave, tipo, usuario_id, aviso_id, reserva_id, lugar_id, titulo, texto, enlace, urgente, vence_el, por_correo)
  values (n.clave, n.tipo, n.usuario_id, n.aviso_id, n.reserva_id, n.lugar_id, n.titulo, n.texto, n.enlace,
    coalesce(n.urgente, false), n.vence_el, coalesce(n.por_correo, true))
  on conflict (clave) do update set
    titulo = excluded.titulo, texto = excluded.texto, enlace = excluded.enlace,
    urgente = excluded.urgente, vence_el = excluded.vence_el, por_correo = excluded.por_correo, visible = true,
    version = actual.version + case when actual.tipo = 'respuesta' and actual.titulo <> excluded.titulo then 1 else 0 end,
    -- Vuelve a contar como nueva solo si cambió la respuesta o si ahora es urgente.
    creada_en = case
      when excluded.urgente and not actual.urgente then now()
      when actual.tipo = 'respuesta' and actual.titulo <> excluded.titulo then now()
      else actual.creada_en end;
$$;

create or replace function notificar_aviso() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n public.notificaciones;
begin
  n.aviso_id := new.id;
  n.urgente := new.urgente;
  n.vence_el := new.vence_el;

  if new.estado = 'aprobado' then
    n.clave := 'aviso:' || new.id; n.tipo := 'aviso'; n.por_correo := new.enviar_correo;
    n.titulo := new.titulo; n.texto := new.texto; n.enlace := '/avisos/' || new.id;
    perform public.guardar_notificacion(n);
    n.por_correo := true;
  else
    update public.notificaciones set visible = false where clave = 'aviso:' || new.id;
  end if;

  if new.estado = 'pendiente' then
    n.clave := 'revision:' || new.id; n.tipo := 'revision';
    n.titulo := case when new.urgente then 'Aviso urgente por revisar' else 'Aviso por revisar' end;
    n.texto := new.titulo; n.enlace := '/directiva';
    perform public.guardar_notificacion(n);
  else
    update public.notificaciones set visible = false where clave = 'revision:' || new.id;
  end if;

  if tg_op = 'UPDATE' and new.estado is distinct from old.estado then
    if new.estado in ('aprobado', 'rechazado') and new.autor_id is not null and new.autor_id is distinct from auth.uid() then
      n.clave := 'respuesta:' || new.id; n.tipo := 'respuesta'; n.usuario_id := new.autor_id; n.urgente := false;
      n.titulo := case new.estado when 'aprobado' then 'Publicamos tu aviso' else 'No publicamos tu aviso' end;
      n.texto := new.titulo || case when new.estado = 'rechazado' and new.nota_directiva is not null
        then '. Motivo: ' || new.nota_directiva else '' end;
      n.enlace := '/mis-solicitudes';
      perform public.guardar_notificacion(n);
    else
      update public.notificaciones set visible = false where clave = 'respuesta:' || new.id;
    end if;
  end if;
  return new;
end $$;
drop trigger notificar_aviso on avisos;
create trigger notificar_aviso
  after insert or update of estado, titulo, texto, urgente, vence_el, enviar_correo on avisos
  for each row execute function notificar_aviso();

create function encolar_correos() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_desde timestamptz := now() + case when new.urgente then interval '0' else interval '2 minutes' end;
begin
  -- Se deshizo, se retiró o la directiva quitó «Enviar por correo»: lo que no ha salido ya no sale.
  if not new.visible or not new.por_correo then
    delete from public.correos where notificacion_id = new.id and estado = 'pendiente';
    return null;
  end if;
  if tg_op = 'UPDATE' then
    if new.urgente and not old.urgente then
      update public.correos set enviar_desde = v_desde where notificacion_id = new.id and estado = 'pendiente';
    end if;
    -- Corregir una palabra no manda correos.
    if old.visible and old.por_correo and new.version = old.version then return null; end if;
  end if;

  -- Los anuncios van solo a quien dijo que sí. La respuesta a algo que la persona pidió
  -- y los pendientes de la directiva van salvo que haya dicho que no.
  insert into public.correos (notificacion_id, usuario_id, version, enviar_desde)
  select new.id, p.id, new.version, v_desde
  from public.perfiles p
  left join public.preferencias f on f.usuario_id = p.id
  where case new.tipo
    when 'respuesta' then p.id = new.usuario_id and f.correo_avisos is distinct from false
    when 'revision' then p.rol = 'directiva' and f.correo_avisos is distinct from false
    else f.correo_avisos is true
      and p.id is distinct from (select a.autor_id from public.avisos a where a.id = new.aviso_id)
  end
  on conflict (notificacion_id, usuario_id, version) do nothing;

  -- Todo correo lleva su enlace de baja, así que cada destinatario necesita su clave.
  insert into public.preferencias (usuario_id, notificaciones_vistas_en)
  select c.usuario_id, p.creado_en from public.correos c join public.perfiles p on p.id = c.usuario_id
  where c.notificacion_id = new.id
  on conflict (usuario_id) do nothing;
  return null;
end $$;
create trigger encolar_correos after insert or update on notificaciones
  for each row execute function encolar_correos();

-- Entrega un lote sin repetirlo entre procesos y sin pasar el máximo de 24 horas.
create function tomar_correos(lote int, maximo_diario int)
returns table (id bigint, correo text, nombre text, titulo text, texto text, enlace text,
               urgente boolean, tipo tipo_notificacion, baja_token uuid)
language plpgsql security definer set search_path = '' as $$
declare v_cupo int;
begin
  perform pg_advisory_xact_lock(hashtext('tomar_correos'));

  -- Lo que ya no tiene sentido sale de la cola.
  delete from public.correos c using public.notificaciones n, public.perfiles p
  where n.id = c.notificacion_id and p.id = c.usuario_id and c.estado = 'pendiente'
    and (not n.visible or n.vence_el < public.hoy_local() or (n.tipo = 'revision' and p.rol <> 'directiva'));
  -- La función se cortó a la mitad: se intenta otra vez, hasta 5.
  update public.correos c set estado = case when c.intentos >= 5 then 'fallido'::public.estado_correo else 'pendiente' end
  where c.estado = 'enviando' and c.tomado_en < now() - interval '10 minutes';

  select maximo_diario - count(*) into v_cupo from public.correos c
  where c.enviado_en > now() - interval '24 hours' or c.estado = 'enviando';

  return query
  with elegidos as (
    select c.id from public.correos c join public.notificaciones n on n.id = c.notificacion_id
    where c.estado = 'pendiente' and c.enviar_desde <= now()
    order by n.urgente desc, (n.tipo = 'aviso'), c.id
    limit greatest(least(lote, v_cupo), 0)
  ), tomados as (
    update public.correos c set estado = 'enviando', tomado_en = now(), intentos = c.intentos + 1
    from elegidos e where c.id = e.id returning c.id, c.usuario_id, c.notificacion_id
  )
  select t.id, u.email::text, p.nombre, n.titulo, n.texto, n.enlace, n.urgente, n.tipo, f.baja_token
  from tomados t
  join public.notificaciones n on n.id = t.notificacion_id
  join public.perfiles p on p.id = t.usuario_id
  join public.preferencias f on f.usuario_id = t.usuario_id
  join auth.users u on u.id = t.usuario_id
  where u.email is not null
  order by n.urgente desc, (n.tipo = 'aviso'), t.id;
end $$;

-- resultados: [{"id": 1, "que": "enviado" | "reintentar" | "fallido" | "devolver", "error": "…"}]
-- «devolver» es cuando el problema no es del correo, por ejemplo se acabó el cupo: no gasta un intento.
create function cerrar_correos(resultados jsonb) returns void
language sql security definer set search_path = '' as $$
  update public.correos c set
    estado = case
      when r.que = 'enviado' then 'enviado'
      when r.que = 'fallido' or (r.que = 'reintentar' and c.intentos >= 5) then 'fallido'
      else 'pendiente' end::public.estado_correo,
    enviado_en = case when r.que = 'enviado' then now() end,
    intentos = c.intentos - case when r.que = 'devolver' then 1 else 0 end,
    enviar_desde = now() + case when r.que = 'devolver' then interval '10 minutes' else c.intentos * interval '5 minutes' end,
    error = left(r.error, 300)
  from jsonb_to_recordset(resultados) as r (id bigint, que text, error text)
  where c.id = r.id and c.estado = 'enviando';
$$;

-- ---------- Para la interfaz ----------
create function guardar_correo_avisos(acepta boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or acepta is null then
    raise exception 'Entra con tu cuenta para elegir.' using errcode = '42501';
  end if;
  insert into public.preferencias (usuario_id, notificaciones_vistas_en, correo_avisos)
  select p.id, p.creado_en, acepta from public.perfiles p where p.id = auth.uid()
  on conflict (usuario_id) do update set correo_avisos = excluded.correo_avisos;
  if not acepta then
    delete from public.correos where usuario_id = auth.uid() and estado = 'pendiente';
  end if;
end $$;

-- Enlace «No recibir más correos». Funciona sin entrar. Dice si la clave existe, nunca de quién es.
create function darse_de_baja(token uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_usuario uuid;
begin
  update public.preferencias set correo_avisos = false where baja_token = token returning usuario_id into v_usuario;
  delete from public.correos where usuario_id = v_usuario and estado = 'pendiente';
  return v_usuario is not null;
end $$;

-- ---------- Permisos ----------
alter table correos enable row level security;                 -- sin políticas: nadie la lee desde la web
revoke all on correos from anon, authenticated;
revoke execute on function guardar_notificacion(public.notificaciones), notificar_aviso(), encolar_correos(),
  tomar_correos(int, int), cerrar_correos(jsonb), guardar_correo_avisos(boolean), darse_de_baja(uuid)
  from public, anon, authenticated;
grant execute on function guardar_correo_avisos(boolean) to authenticated;
grant execute on function darse_de_baja(uuid) to anon, authenticated;
grant execute on function tomar_correos(int, int), cerrar_correos(jsonb) to service_role;
