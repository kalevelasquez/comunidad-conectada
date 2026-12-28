# Empieza aquí

## 1. Antes de programar
- Cuentas gratuitas en GitHub, Supabase y Vercel. Conviene un correo del proyecto, no uno personal, para poder entregarlo a la directiva.
- Node.js (versión LTS), Git y Claude Code instalados.

## 2. Supabase
1. Crea un proyecto y guarda la contraseña de la base de datos en un lugar seguro.
2. En el editor de SQL, pega y ejecuta `supabase/migrations/0001_inicial.sql` una sola vez.
3. Copia `.env.example` como `.env.local` y pon la dirección del proyecto y la clave **pública**.

## 3. Primera sesión con Claude
Abre la terminal dentro de esta carpeta, ejecuta `git init`, luego `claude`, y pega:

> Lee CLAUDE.md y todo lo que está en docs/, incluidas las imágenes. La migración 0001 ya está aplicada en Supabase. Primero dime qué dudas o contradicciones encuentras y propón un plan para la etapa 1. No escribas código hasta que yo lo apruebe.

Cuando el plan te convenza: «Adelante con la etapa 1».

## 4. Las demás etapas
Empieza una sesión nueva por etapa y pega, cambiando el número:

> Lee CLAUDE.md y docs/plan.md. Revisa lo que ya existe y haz la etapa 2. Primero el plan, luego el código y las pruebas.

Prueba tú misma cada etapa en el teléfono. Si está bien, pide: «Haz un commit». Si algo falla, copia el error completo y di qué esperabas.

## 5. Crear la primera cuenta de directiva
Entra una vez a la aplicación con ese correo. Luego, en el editor de SQL de Supabase:

```sql
update perfiles set rol = 'directiva'
where id = (select id from auth.users where email = 'correo@ejemplo.com');
```

Las siguientes se asignan desde el panel.

## 6. Vercel
1. Sube el proyecto a un repositorio privado de GitHub.
2. En Vercel, importa el repositorio y agrega las tres variables de `.env.example`. En `NEXT_PUBLIC_SITE_URL` va la dirección final.
3. En Supabase, en la configuración de direcciones de Auth, agrega la dirección de Vercel. Si falta, el acceso no funciona.
4. Desde ahí, cada cambio que subas a la rama principal se publica solo.

## Cuidados
- No pegues contraseñas ni claves secretas en el chat con Claude.
- Lee cada permiso que Claude pida antes de aceptarlo, sobre todo si toca la base de datos.
- El correo de prueba de Supabase tiene límites bajos. Para el piloto, configura un servicio de correo propio o usa el acceso con Google.
- Los proyectos gratuitos de Supabase pueden pausarse por inactividad. Revisa las condiciones actuales de Supabase y Vercel.
