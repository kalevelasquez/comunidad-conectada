# Plan por etapas

Una etapa por sesión. Cada una termina con algo que se puede probar.

## 1. Base
Next.js, TypeScript, Tailwind, letras, colores, menú y componentes de `diseno.md`. La carpeta ya tiene archivos: si el creador de proyectos se queja, créalo en una carpeta temporal y mueve el resultado sin sobrescribir `CLAUDE.md`, `docs/` ni `supabase/`. Agrega el script `typecheck`.
**Listo cuando:** se navega entre las 5 secciones vacías en teléfono y computadora.

## 2. Supabase y acceso
Clientes de navegador y servidor, tipos generados, acceso con Google y con código al correo, perfil y consentimiento. `seed.sql` con datos de ejemplo para desarrollo.
**Listo cuando:** se entra, se guarda el perfil y `/directiva` rechaza a quien no tiene el rol.

## 3. Cancha
Calendario público, reserva en 3 pasos, choques, `/mis-solicitudes` y cancelar.
**Pruebas:** dos personas piden la misma hora y solo una lo logra. Las horas se ven igual con el equipo en UTC.

## 4. Panel de la directiva
Revisar reservas, deshacer, registro en persona, mantenimiento y franjas.
**Listo cuando:** el recorrido completo funciona: solicitar, aprobar y ver la hora ocupada.

> Hasta aquí ya hay algo útil. Enséñalo a la directiva antes de seguir.

## 5. Avisos y eventos
Listas, filtros, proponer, revisar, destacar, vencer y compartir. Cada aviso tiene su propia dirección, con vista previa para WhatsApp y Facebook.

## 6. Mapa
Lugares, filtros, lista, detalle, proponer y revisar con el permiso del dueño.

## 7. Inicio, PWA y reporte
Inicio con datos reales, instalación en el teléfono, página sin conexión, reporte CSV, calendario para imprimir y aviso de privacidad.

## 8. Revisión y entrega
Accesibilidad, letra al 200 %, teléfono de gama baja con conexión lenta, revisión de seguridad, copia de seguridad mensual y manual para la directiva en `docs/manual.md`.
