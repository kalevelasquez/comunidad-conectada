# Comunidad Conectada

Aplicación web para Parcelación California, La Libertad, El Salvador. Los vecinos reservan la cancha de fútbol, leen avisos, ven los eventos y encuentran negocios en el mapa. La directiva responde todo desde un panel.

Es un proyecto de Servicio Social. Está pensado para adultos mayores y para que lo atiendan personas sin experiencia técnica. El código es público para que otras comunidades puedan aprovechar la idea.

| Inicio | Cancha | Mapa |
| --- | --- | --- |
| ![Diseño del inicio](docs/pantallas/01-telefono-inicio.png) | ![Diseño de la reserva de la cancha](docs/pantallas/02-telefono-cancha.png) | ![Diseño del mapa](docs/pantallas/03-telefono-mapa.png) |

Las imágenes son el diseño de referencia, con datos de ejemplo.

## Qué hace
- **Cancha:** calendario público y solicitud en 3 pasos. La base de datos impide dos reservas a la misma hora.
- **Avisos, eventos y mapa:** los vecinos proponen avisos y lugares, y la directiva los revisa.
- **Panel de la directiva:** aprobar, anotar reservas en persona, cerrar la cancha, imprimir el calendario, descargar el reporte y la copia de seguridad.
- **En el teléfono:** se instala como aplicación, y los avisos, eventos y lugares ya abiertos se ven sin internet.
- **Sin contraseñas:** se entra con un código que llega al correo.

El nombre y el teléfono de quien reserva solo los ven esa persona y la directiva.

## Probarlo en tu computadora
No necesitas cuenta en Supabase ni en Vercel. Todo corre en tu máquina.

**Necesitas:** Node.js LTS, Docker o Podman encendido, y la [CLI de Supabase](https://supabase.com/docs/guides/local-development).

1. Descarga el proyecto:
   ```bash
   git clone https://github.com/kalevelasquez/comunidad-conectada.git
   cd comunidad-conectada
   npm install
   ```
2. Enciende la base de datos. La primera vez tarda, y deja cargados los datos de ejemplo:
   ```bash
   supabase start
   supabase status
   ```
3. Crea un archivo `.env.local` al lado de `package.json`, con la clave **publicable** que muestra `supabase status` (empieza con `sb_publishable_`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. Enciende la aplicación y abre <http://localhost:3000>:
   ```bash
   npm run dev
   ```

Para entrar usa `directiva@ejemplo.com` o `vecino@ejemplo.com`. No se envía ningún correo real: el código aparece en <http://127.0.0.1:54324>.

Si ves «Faltan NEXT_PUBLIC_SUPABASE_URL…», falta el archivo `.env.local` o hay que reiniciar `npm run dev`.

El modo sin internet solo funciona con `npm run build && npm start`.

## Adaptarlo a tu comunidad
- **Nombre:** busca «Parcelación California» en `src/`.
- **Teléfono de ayuda, centro del mapa y aviso de privacidad:** `src/lib/configuracion.ts`. Lee el texto de `src/app/privacidad/page.tsx` y ajústalo a las leyes de tu país.
- **Horarios de la cancha:** se cambian desde el panel.
- **Colores y letra:** `src/app/globals.css`, según `docs/diseno.md`.
- **Zona horaria:** está fija en `America/El_Salvador`, en `src/lib/` y en las migraciones. Si tu país usa otra, cámbiala en los dos lados.

Para publicarlo, sigue [docs/mantenimiento.md](docs/mantenimiento.md).

## Documentos
- [Manual para la directiva](docs/manual.md): el uso diario, sin palabras técnicas.
- [Publicar y mantener](docs/mantenimiento.md): Supabase, Vercel, correo y copias de seguridad.
- [Producto](docs/producto.md) y [diseño](docs/diseno.md): las reglas y el estilo.

## Tecnología
Next.js, TypeScript, Tailwind CSS, Supabase (PostgreSQL con RLS), Leaflet y OpenStreetMap.

```bash
npm run lint && npm run typecheck && npm test
npm run test:e2e   # necesita Supabase local encendido y Google Chrome
```

## Seguridad
Los permisos viven en la base de datos, no en la pantalla. Nunca uses la clave secreta de Supabase en la aplicación, ni subas a GitHub `.env.local` o una copia de seguridad.

## Licencia
[MIT](LICENSE), de Cristina Tobar. Puedes usar, copiar y adaptar este proyecto si conservas el aviso de autoría.
