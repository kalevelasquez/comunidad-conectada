-- Notificaciones dentro de la página. Los correos van en otra migración.
-- Un anuncio para todos es UNA fila, no una copia por vecino.

alter table avisos add column urgente boolean not null default false;

-- aviso: para todos. respuesta: para quien pidió algo. revision: para la directiva.
create type tipo_notificacion as enum ('aviso', 'respuesta', 'revision');

create table notificaciones (
  id uuid primary key default gen_random_uuid(),
  -- Una por asunto, por ejemplo «respuesta:<id>». Aprobar, deshacer y aprobar no avisa dos veces.
  clave text not null unique,
  tipo tipo_notificacion not null,
  usuario_id uuid references perfiles (id) on delete cascade,
  aviso_id uuid references avisos (id) on delete cascade,
  reserva_id uuid references reservas (id) on delete cascade,
  lugar_id uuid references lugares (id) on delete cascade,
  titulo text not null,
  texto text not null,
  enlace text not null,
  urgente boolean not null default false,
  visible boolean not null default true,
  vence_el date,
  creada_en timestamptz not null default now(),
  constraint respuesta_con_dueno check ((tipo = 'respuesta') = (usuario_id is not null)),
  constraint un_solo_asunto check (num_nonnulls(aviso_id, reserva_id, lugar_id) = 1)
);
create index on notificaciones (creada_en desc);
create index on notificaciones (usuario_id);
create index on notificaciones (aviso_id);
create index on notificaciones (reserva_id);
create index on notificaciones (lugar_id);

-- Va aparte de perfiles porque la directiva lee los perfiles, y esto solo le importa a cada persona.
create table preferencias (
  usuario_id uuid primary key references perfiles (id) on delete cascade,
  notificaciones_vistas_en timestamptz not null
);

-- «sábado 20 de febrero, a las 2 de la tarde»
create function describir_hora(momento timestamptz) returns text
language sql stable set search_path = '' as $$
  select (array['domingo','lunes','martes','miércoles','jueves','viernes','sábado'])[extract(dow from l)::int + 1]
    || ' ' || extract(day from l)::int || ' de '
    || (array['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[extract(month from l)::int]
    || case when extract(hour from l)::int in (1, 13) then ', a la ' else ', a las ' end
    || to_char(l, 'FMHH12') || case when extract(minute from l) > 0 then to_char(l, ':MI') else '' end
    || case when extract(hour from l) < 12 then ' de la mañana'
            when extract(hour from l) = 12 and extract(minute from l) = 0 then ' del mediodía'
            when extract(hour from l) < 18 then ' de la tarde' else ' de la noche' end
  from (select momento at time zone 'America/El_Salvador' as l) t;
$$;

-- Crea la notificación o corrige la que ya existe.
create function guardar_notificacion(n public.notificaciones) returns void
language sql security definer set search_path = '' as $$
  insert into public.notificaciones as actual
    (clave, tipo, usuario_id, aviso_id, reserva_id, lugar_id, titulo, texto, enlace, urgente, vence_el)
  values (n.clave, n.tipo, n.usuario_id, n.aviso_id, n.reserva_id, n.lugar_id, n.titulo, n.texto, n.enlace,
    coalesce(n.urgente, false), n.vence_el)
  on conflict (clave) do update set
    titulo = excluded.titulo, texto = excluded.texto, enlace = excluded.enlace,
    urgente = excluded.urgente, vence_el = excluded.vence_el, visible = true,
    -- Vuelve a contar como nueva solo si cambió la respuesta o si ahora es urgente.
    creada_en = case
      when excluded.urgente and not actual.urgente then now()
      when actual.tipo = 'respuesta' and actual.titulo <> excluded.titulo then now()
      else actual.creada_en end;
$$;

create function notificar_aviso() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n public.notificaciones;
begin
  n.aviso_id := new.id;
  n.urgente := new.urgente;
  n.vence_el := new.vence_el;

  if new.estado = 'aprobado' then
    n.clave := 'aviso:' || new.id; n.tipo := 'aviso';
    n.titulo := new.titulo; n.texto := new.texto; n.enlace := '/avisos/' || new.id;
    perform public.guardar_notificacion(n);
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
create trigger notificar_aviso
  after insert or update of estado, titulo, texto, urgente, vence_el on avisos
  for each row execute function notificar_aviso();

create function notificar_lugar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n public.notificaciones;
begin
  n.lugar_id := new.id;
  if new.estado = 'pendiente' then
    n.clave := 'revision:' || new.id; n.tipo := 'revision';
    n.titulo := 'Lugar por revisar'; n.texto := new.nombre; n.enlace := '/directiva';
    perform public.guardar_notificacion(n);
  else
    update public.notificaciones set visible = false where clave = 'revision:' || new.id;
  end if;

  if tg_op = 'UPDATE' and new.estado is distinct from old.estado then
    if new.estado in ('aprobado', 'rechazado') and new.propuesto_por is not null and new.propuesto_por is distinct from auth.uid() then
      n.clave := 'respuesta:' || new.id; n.tipo := 'respuesta'; n.usuario_id := new.propuesto_por;
      n.titulo := case new.estado when 'aprobado' then 'Tu lugar ya está en el mapa' else 'No publicamos tu lugar' end;
      n.texto := new.nombre || case when new.estado = 'rechazado' and new.nota_directiva is not null
        then '. Motivo: ' || new.nota_directiva else '' end;
      n.enlace := '/mis-solicitudes';
      perform public.guardar_notificacion(n);
    else
      update public.notificaciones set visible = false where clave = 'respuesta:' || new.id;
    end if;
  end if;
  return new;
end $$;
create trigger notificar_lugar
  after insert or update of estado, nombre on lugares
  for each row execute function notificar_lugar();

create function notificar_reserva() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n public.notificaciones;
begin
  n.reserva_id := new.id;
  n.texto := new.motivo || ', ' || public.describir_hora(lower(new.periodo));
  n.vence_el := (lower(new.periodo) at time zone 'America/El_Salvador')::date;
  if new.estado = 'pendiente' then
    n.clave := 'revision:' || new.id; n.tipo := 'revision';
    n.titulo := 'Reserva por revisar'; n.enlace := '/directiva';
    perform public.guardar_notificacion(n);
  else
    update public.notificaciones set visible = false where clave = 'revision:' || new.id;
  end if;

  if tg_op = 'UPDATE' and new.estado is distinct from old.estado then
    if new.estado in ('aprobada', 'rechazada') and new.usuario_id is not null and new.usuario_id is distinct from auth.uid() then
      n.clave := 'respuesta:' || new.id; n.tipo := 'respuesta'; n.usuario_id := new.usuario_id;
      n.titulo := case new.estado when 'aprobada' then 'Tu reserva fue aprobada' else 'Tu reserva no fue aprobada' end;
      n.texto := n.texto || case when new.estado = 'rechazada' and new.nota_directiva is not null
        then '. Motivo: ' || new.nota_directiva else '' end;
      n.enlace := '/mis-solicitudes';
      perform public.guardar_notificacion(n);
    else
      update public.notificaciones set visible = false where clave = 'respuesta:' || new.id;
    end if;
  end if;
  return new;
end $$;
create trigger notificar_reserva
  after insert or update of estado on reservas
  for each row execute function notificar_reserva();

-- ---------- Para la interfaz ----------
-- Sin «security definer»: cuenta solo lo que RLS le deja ver a esa persona.
create function contar_no_vistas() returns integer
language sql stable set search_path = '' as $$
  select count(*)::int from public.notificaciones n
  where n.creada_en > now() - interval '30 days'
    and n.creada_en > coalesce(
      (select p.notificaciones_vistas_en from public.preferencias p where p.usuario_id = auth.uid()),
      (select p.creado_en from public.perfiles p where p.id = auth.uid()));
$$;

-- «hasta» es la más nueva que la persona vio: si llega otra mientras lee, sigue contando como nueva.
create function marcar_vistas(hasta timestamptz) returns void
language sql security definer set search_path = '' as $$
  insert into public.preferencias as p (usuario_id, notificaciones_vistas_en)
  select auth.uid(), least(hasta, now()) where auth.uid() is not null and hasta is not null
  on conflict (usuario_id) do update
    set notificaciones_vistas_en = greatest(p.notificaciones_vistas_en, excluded.notificaciones_vistas_en);
$$;

-- ---------- Permisos ----------
alter table notificaciones enable row level security;
alter table preferencias enable row level security;
revoke all on notificaciones, preferencias from anon, authenticated;
grant select on notificaciones to anon, authenticated;
grant select on preferencias to authenticated;

create policy "anuncios para todos" on notificaciones for select
  using (visible and tipo = 'aviso');
create policy "mis respuestas" on notificaciones for select to authenticated
  using (visible and usuario_id = (select auth.uid()));
create policy "por revisar" on notificaciones for select to authenticated
  using (visible and tipo = 'revision' and (select public.es_directiva()));
create policy "mis preferencias" on preferencias for select to authenticated
  using (usuario_id = (select auth.uid()));

revoke execute on function describir_hora(timestamptz), guardar_notificacion(public.notificaciones), notificar_aviso(),
  notificar_lugar(), notificar_reserva(), contar_no_vistas(), marcar_vistas(timestamptz) from public, anon, authenticated;
grant execute on function contar_no_vistas(), marcar_vistas(timestamptz) to authenticated;

-- Lo que ya estaba publicado o por revisar también aparece.
update avisos set estado = estado where estado in ('aprobado', 'pendiente') and vence_el >= hoy_local();
update reservas set estado = estado where estado = 'pendiente' and lower(periodo) > now();
update lugares set estado = estado where estado = 'pendiente';
