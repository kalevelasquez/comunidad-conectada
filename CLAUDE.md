# Comunidad Conectada

Aplicación web (PWA) para Parcelación California, La Libertad, El Salvador. Reúne la reserva de la cancha de fútbol, avisos, eventos y un mapa de negocios y puntos importantes. Es un proyecto de Servicio Social: lo mantendrán personas sin experiencia técnica y lo usarán muchos adultos mayores.

## Lee antes de programar
- `docs/producto.md`: qué hace cada pantalla y las reglas.
- `docs/diseno.md`: colores, letra, componentes y accesibilidad.
- `docs/pantallas/*.png`: la referencia visual. Míralas antes de hacer cada pantalla.
- `docs/plan.md`: etapas. Trabaja una sola etapa a la vez.
- `supabase/migrations/0001_inicial.sql`: esquema, permisos y reglas. Ya está probado.

## Tecnología
- Next.js (App Router) con TypeScript en modo `strict`, y Tailwind CSS.
- Supabase: PostgreSQL, Auth y RLS, con `@supabase/ssr` para las sesiones.
- Leaflet con OpenStreetMap para el mapa. Vercel para el despliegue.
- Zod para validar formularios. Vitest para lógica y Playwright para recorridos.
- Antes de usar una API de Next.js, Supabase o Vercel, consulta su documentación actual. No confíes en la memoria.
- No agregues otra dependencia sin explicar por qué hace falta.

## Reglas que no se rompen
1. La seguridad vive en la base de datos (RLS y restricciones). La interfaz nunca es la única protección.
2. Nunca uses la clave secreta (`service_role` o `sb_secret_`) en la aplicación, ni la pidas, ni la escribas en un archivo.
3. Nunca desactives RLS ni amplíes una política para resolver un error. Explica el error y propón otra salida.
4. El calendario público usa `horarios_ocupados()`. Nunca muestres nombre ni teléfono de quien reservó, salvo a la directiva.
5. No edites una migración ya aplicada: crea otra.
6. Toda fecha se calcula en `America/El_Salvador`, también en el servidor. Vercel trabaja en UTC.
7. No inventes negocios, teléfonos ni avisos reales. Los datos de prueba van solo en `supabase/seed.sql`.
8. Pide permiso antes de aplicar migraciones al proyecto real, borrar datos o desplegar a producción.

## Idioma y estilo
- Interfaz en español de El Salvador, tratando de «tú». Mensajes de error que digan qué hacer.
- Palabras completas: «12 a 2 de la tarde», «Sábado». Sin abreviaturas.
- Nombres de tablas y del dominio en español, como en el SQL. El resto del código, como prefiera el framework.
- Componentes de servidor por defecto. `"use client"` solo donde haya interacción.

## Al terminar cada etapa
Ejecuta `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. Compara la pantalla con su PNG a 390 px y a 1280 px. Resume qué quedó hecho, qué falta y cómo probarlo, y espera el visto bueno antes de seguir.
