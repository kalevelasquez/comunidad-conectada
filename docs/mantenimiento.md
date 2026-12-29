# Publicar y mantener

Para la persona encargada de la parte técnica. El uso diario está en `manual.md`. Los datos sobre Supabase se revisaron en su documentación el 28 de diciembre de 2026: confírmalos antes de seguir.

## Publicar por primera vez
1. **Base de datos.** El proyecto necesita **todas** las migraciones de `supabase/migrations/`, en orden. No basta con `0001`. Hay dos caminos, y no se mezclan:
   - **Automático (recomendado):** en Supabase, Project Settings > Integrations > GitHub Integration. Elige el repositorio, usa `.` como «Working directory» y activa «Deploy to production». Cada cambio en `main` aplica las migraciones nuevas. No ejecutes ninguna a mano.
   - **A mano:** pega cada archivo en el editor de SQL, en orden y una sola vez.
2. **Correo.** El servicio incluido solo le escribe al equipo del proyecto y permite 2 mensajes por hora: **los vecinos no recibirían su código**. Configura un servidor de correo propio (SMTP) en Authentication. Al hacerlo, el límite sube a 30 por hora. Con Resend: servidor `smtp.resend.com`, puerto `465`, usuario `resend` y como contraseña una clave de Resend. Hace falta un dominio propio verificado: la dirección `.vercel.app` no sirve.
3. **Plantilla del correo.** La integración no copia la configuración de acceso. Pega `supabase/templates/codigo.html` en las plantillas «Magic Link» y «Confirm signup», y usa un código de 6 números. Sin esto llega un enlace en vez del código.
4. **Google, si se usa.** Actívalo en Authentication > Providers. Todavía no se ha probado.
5. **Vercel.** Importa el repositorio y agrega `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `NEXT_PUBLIC_SITE_URL` (la dirección final, con `https://`). Nunca la clave secreta.
6. **Direcciones.** En Authentication > URL Configuration, pon la dirección final como «Site URL» y agrega `/auth/callback` de esa dirección.
7. **Primera persona de la directiva.** Paso 5 de `EMPIEZA_AQUI.md`.
8. **Datos por confirmar** en `src/lib/configuracion.ts`: teléfono de ayuda, centro del mapa y fecha en que se aprobó el aviso de privacidad.

`supabase/seed.sql` tiene datos inventados. No lo ejecutes en el proyecto real.

Después, prueba en un Android y en un iPhone: entrar, pedir la cancha, instalar y abrir los avisos sin internet.

## Revisión automática de los cambios
GitHub revisa cada cambio con `.github/workflows/revision.yml`: estilo, tipos, pruebas, migraciones desde cero y recorridos en Chrome. Usa una base temporal y no necesita ninguna clave.

**La revisión sola no detiene nada.** Supabase y Vercel publican apenas algo llega a `main`, sin esperarla. Por eso `main` debe estar protegida: en GitHub, Settings > Branches, una regla para `main` que pida un pull request y exija «Código» y «Base de datos y recorridos», también a los administradores.

Con la regla activa, un cambio se publica así:
1. Crea una rama y súbela: `git switch -c mi-cambio`, y después `git push -u origin mi-cambio`.
2. Abre un pull request en GitHub y espera las dos marcas verdes.
3. Toca «Merge». Ahí se publica.

Si sale una marca roja, ábrela: el error está al final del paso que falló. No quites la regla para poder publicar.

## Activar los correos de avisos
Es aparte del código para entrar. Sin esto, la aplicación funciona igual y los correos se quedan en la cola. Usa el mismo dominio verificado en Resend.

1. **Función.** Si activaste la integración con GitHub, se publica sola. A mano: `supabase functions deploy enviar-correos --project-ref TU-PROYECTO`. En los dos casos, revisa en el panel de Supabase que la verificación de JWT quedó **desactivada** para esta función: la protege su propio secreto.
2. **Secretos,** en Supabase, Edge Functions > Secrets. Nunca en Vercel, en GitHub ni en un chat:

   | Nombre | Valor |
   | --- | --- |
   | `RESEND_API_KEY` | Una clave de Resend con permiso solo para enviar |
   | `CORREO_REMITENTE` | `Comunidad Conectada <avisos@tudominio.com>` |
   | `SITE_URL` | La dirección final, con `https://` |
   | `SECRETO_COLA` | Un texto largo al azar, por ejemplo el que da `openssl rand -hex 32` |
   | `MAXIMO_DIARIO` | `70` con el plan gratuito |

3. **Tarea.** Sigue `supabase/correos.sql`. Llama a la función cada minuto, solo si hay algo que enviar.
4. **Prueba** con dos cuentas, una que acepta correos y otra que no: publica un aviso, deshaz y aprueba otra vez, y date de baja desde el correo. Revisa que no caiga en correo no deseado, en Gmail y en Outlook.

**Por qué 70.** Resend gratis permite 100 por día, y los códigos para entrar salen de la misma cuenta. Si los avisos gastan todo, nadie puede entrar. Con más de 70 vecinos suscritos, un aviso no les llega a todos el mismo día: para eso hace falta un plan de pago.

**Si algo no llega:** `select estado, count(*), max(error) from correos group by estado;`

| Error | Qué significa |
| --- | --- |
| `401` | La clave de Resend está mal. |
| `403` | El dominio no está verificado. |
| `429` | Se acabó el cupo. Sigue solo, más tarde. |

## Copias de seguridad
El plan gratuito no aparece entre los que tienen copias automáticas. La directiva descarga una cada mes en «Copia de seguridad». Nunca la subas a este repositorio, que es público.

**Para recuperarla:**
1. Crea un proyecto nuevo de Supabase y aplica todas las migraciones.
2. Sigue las instrucciones de `supabase/restaurar.sql`.
3. Compara las cantidades que muestra al final con lo que esperabas.
4. Cambia las variables de Vercel por las del proyecto nuevo y publica otra vez.
5. Asigna de nuevo a la directiva.

Las notificaciones no van en la copia: al recuperarla se crean otra vez las de los avisos publicados y lo que esté por revisar. La copia tampoco guarda quién aceptó recibir correos. Las cuentas no se recuperan: cada persona vuelve a entrar con su correo. Las reservas conservan el nombre y el teléfono, pero ya no aparecen en «Mis solicitudes».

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
supabase test db   # reglas de la cola de correos
npm run test:e2e   # necesita Supabase local encendido y Chrome
```

## Seguridad: lo que no se debe deshacer
- Los permisos viven en la base de datos (RLS). No los amplíes para resolver un error.
- La cookie de la sesión es `httpOnly`: la página no puede leerla. Por eso todo acceso a datos pasa por el servidor.
- `Referrer-Policy` no debe ser `no-referrer`: OpenStreetMap rechazaría el mapa.
- `public/sw.js` guarda solo avisos, eventos y lugares. No agregues páginas con datos personales.
