-- Consentimiento y datos de contacto.
-- Regla: para pedir algo a la directiva hace falta nombre, teléfono y consentimiento.
-- La interfaz los pide, pero quien lo exige es la base de datos.

alter table perfiles add column acepto_datos_en timestamptz;

-- Guarda los datos y la fecha de aceptación. La fecha la pone el servidor, no la persona.
create function guardar_perfil(nuevo_nombre text, nuevo_telefono text, acepta boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Entra con tu cuenta para guardar tus datos.' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(nuevo_nombre, ''))) not between 2 and 80 then
    raise exception 'Escribe tu nombre completo.' using errcode = 'P0001';
  end if;
  if char_length(regexp_replace(coalesce(nuevo_telefono, ''), '\D', '', 'g')) not between 8 and 15 then
    raise exception 'Escribe tu teléfono con sus 8 números.' using errcode = 'P0001';
  end if;
  if acepta is not true then
    raise exception 'Marca la casilla para aceptar el uso de tus datos.' using errcode = 'P0001';
  end if;
  update public.perfiles
  set nombre = btrim(nuevo_nombre),
      telefono = btrim(nuevo_telefono),
      acepto_datos_en = coalesce(acepto_datos_en, now())
  where id = auth.uid();
end $$;

create function perfil_completo() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid()
      and char_length(btrim(nombre)) >= 2
      and char_length(regexp_replace(telefono, '\D', '', 'g')) >= 8
      and acepto_datos_en is not null);
$$;

create function exigir_perfil_completo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Sin usuario solo se llega desde el editor de SQL: los visitantes no tienen permiso de insertar.
  if auth.uid() is null or public.es_directiva() or public.perfil_completo() then
    return new;
  end if;
  raise exception 'Primero completa tu nombre y teléfono en «Mi cuenta».' using errcode = 'P0001';
end $$;

create trigger exigir_perfil before insert on reservas
  for each row execute function exigir_perfil_completo();
create trigger exigir_perfil before insert on avisos
  for each row execute function exigir_perfil_completo();
create trigger exigir_perfil before insert on lugares
  for each row execute function exigir_perfil_completo();

revoke execute on function guardar_perfil(text, text, boolean), perfil_completo(), exigir_perfil_completo()
  from public, anon, authenticated;
grant execute on function guardar_perfil(text, text, boolean), perfil_completo() to authenticated;
