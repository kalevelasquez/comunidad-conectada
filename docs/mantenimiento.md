# Publicar y mantener

Para la persona encargada de la parte técnica. El uso diario está en `manual.md`. Los datos sobre Supabase se revisaron en su documentación el 28 de diciembre de 2026: confírmalos antes de seguir.

## Publicar por primera vez
1. **Base de datos.** El proyecto necesita **todas** las migraciones de `supabase/migrations/`, en orden. No basta con `0001`. Hay dos caminos, y no se mezclan:
   - **Automático (recomendado):** en Supabase, Project Settings > Integrations > GitHub Integration. Elige el repositorio, usa `.` como «Working directory» y activa «Deploy to production». Cada cambio en `main` aplica las migraciones nuevas. No ejecutes ninguna a mano.
   - **A mano:** pega cada archivo en el editor de SQL, en orden y una sola vez.
2. **Correo.** El servicio incluido solo le escribe al equipo del proyecto y permite 2 mensajes por hora: **los vecinos no recibirían su código**. Configura un servidor de correo propio (SMTP) en Authentication. Al hacerlo, el límite sube a 30 por hora.
3. **Plantilla del correo.** La integración no copia la configuración de acceso. Pega `supabase/templates/codigo.html` en las plantillas «Magic Link» y «Confirm signup», y usa un código de 6 números. Sin esto llega un enlace en vez del código.
4. **Google, si se usa.** Actívalo en Authentication > Providers. Todavía no se ha probado.
5. **Vercel.** Importa el repositorio y agrega `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `NEXT_PUBLIC_SITE_URL` (la dirección final, con `https://`). Nunca la clave secreta.
6. **Direcciones.** En Authentication > URL Configuration, pon la dirección final como «Site URL» y agrega `/auth/callback` de esa dirección.
7. **Primera persona de la directiva.** Paso 5 de `EMPIEZA_AQUI.md`.
8. **Datos por confirmar** en `src/lib/configuracion.ts`: teléfono de ayuda, centro del mapa y fecha en que se aprobó el aviso de privacidad.

`supabase/seed.sql` tiene datos inventados. No lo ejecutes en el proyecto real.

Después, prueba en un Android y en un iPhone: entrar, pedir la cancha, instalar y abrir los avisos sin internet.

## Copias de seguridad
El plan gratuito no aparece entre los que tienen copias automáticas. La directiva descarga una cada mes en «Copia de seguridad». Nunca la subas a este repositorio, que es público.

**Para recuperarla:**
1. Crea un proyecto nuevo de Supabase y aplica todas las migraciones.
2. Sigue las instrucciones de `supabase/restaurar.sql`.
3. Compara las cantidades que muestra al final con lo que esperabas.
4. Cambia las variables de Vercel por las del proyecto nuevo y publica otra vez.
5. Asigna de nuevo a la directiva.

Las notificaciones no van en la copia: al recuperarla se crean otra vez las de los avisos publicados y lo que esté por revisar. Las cuentas no se recuperan: cada persona vuelve a entrar con su correo. Las reservas conservan el nombre y el teléfono, pero ya no aparecen en «Mis solicitudes».

Ensáyalo una vez en un proyecto de prueba. Una copia que nunca se ha recuperado es solo una esperanza.

## Cada mes
- `npm audit` y `npm outdated`. Actualiza y ejecuta las pruebas antes de subir.
- Revisa que el proyecto de Supabase esté activo. El plan gratuito pausa los que tienen poca actividad durante 7 días. Avisa por correo y se reactiva con «Resume project», hasta un año después.

## Borrar la cuenta de un vecino
1. Que la directiva responda sus solicitudes pendientes. Si no, la hora queda apartada sin nombre.
2. En Supabase, Authentication > Users, borra a la persona.

Sus reservas quedan sin nombre ni teléfono, solo para las cantidades del reporte. Las que la directiva anotó en persona guardan los datos aparte: hay que borrarlos en la tabla `reservas`, columnas `contacto_nombre` y `contacto_telefono`.

## Pruebas
```bash
npm run lint && npm run typecheck && npm test
npm run test:e2e   # necesita Supabase local encendido y Chrome
```

## Seguridad: lo que no se debe deshacer
- Los permisos viven en la base de datos (RLS). No los amplíes para resolver un error.
- La cookie de la sesión es `httpOnly`: la página no puede leerla. Por eso todo acceso a datos pasa por el servidor.
- `Referrer-Policy` no debe ser `no-referrer`: OpenStreetMap rechazaría el mapa.
- `public/sw.js` guarda solo avisos, eventos y lugares. No agregues páginas con datos personales.
