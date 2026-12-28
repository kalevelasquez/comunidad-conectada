# Producto

## Quién lo usa
- **Visitante:** consulta todo sin cuenta.
- **Vecino:** con cuenta, solicita la cancha y propone avisos o lugares.
- **Directiva:** revisa solicitudes y administra el contenido.

## Entrar
Con Google o con un código de 6 dígitos al correo. Sin contraseñas. La primera vez se piden nombre y teléfono, con una explicación de para qué se usan y una casilla de consentimiento. La cuenta se pide solo al enviar algo, y al volver no se pierde lo que la persona ya eligió.

## Pantallas
| Ruta | Imagen | Contenido |
| --- | --- | --- |
| `/` | 01, 07 | Próxima hora libre de hoy, botón «Reservar la cancha», aviso destacado, próximos eventos, ayuda por teléfono. En computadora, también los horarios de hoy. |
| `/cancha` | 02, 08 | Reserva en 3 pasos visibles a la vez. En computadora, calendario semanal. |
| `/mapa` | 03, 09 | Mapa y lista numerada, con filtros: Todos, Negocios, Puntos importantes. |
| `/avisos` | 04, 10 | Avisos vigentes con filtro por categoría, compartir y «Proponer un aviso». |
| `/eventos` | 05, 11 | Partidos y actividades próximas, con filtro. |
| `/mis-solicitudes` | sin imagen | Estado de mis reservas, avisos y lugares. Cancelar una reserva futura. |
| `/entrar` | sin imagen | Acceso y datos del perfil. |
| `/directiva` | 06, 12 | Pendientes por revisar y administración. Solo rol `directiva`. |

Las pantallas sin imagen siguen los mismos componentes y el mismo estilo.

## Reglas de la cancha
- Los horarios salen de la tabla `franjas`. No los escribas fijos en el código.
- Estados que ve el vecino: Libre, Elegida, Ocupada, En revisión, Tu solicitud.
- Una solicitud pendiente aparta la hora hasta que la directiva responda. Dos reservas activas nunca coinciden: lo impide `reservas_sin_choque`. Si salta (código `23P01`), muestra «Alguien acaba de pedir esa hora. Elige otra.» y recarga el calendario.
- Máximo 2 solicitudes pendientes por vecino y 60 días de anticipación. Los mensajes con código `P0001` ya vienen en español para mostrarlos.
- Antes de enviar se repiten día, hora y motivo.
- `periodo` se guarda como rango `[inicio, fin)` con zona horaria.

## Panel de la directiva
- Aprobar o rechazar reservas, avisos y lugares, con «Deshacer». Al rechazar se puede escribir el motivo.
- Las imágenes 06 y 12 muestran una solicitud que choca con otra. La base de datos ya evita ese caso al solicitar. Usa ese mensaje cuando la directiva quiera deshacer un rechazo y la hora ya esté tomada.
- Registrar la reserva de alguien que la pidió en persona (`usuario_id` nulo, con nombre y teléfono de contacto).
- «Cerrar la cancha por mantenimiento»: crea una reserva con motivo `Mantenimiento`. Si ya hay solicitudes en esas horas, muéstralas para resolverlas primero.
- Crear y editar eventos, avisos y franjas. Destacar un aviso.
- Asignar rol a otra persona con `asignar_rol()`.
- «Descargar reporte del mes»: CSV con reservas por estado y motivo, avisos y eventos. Sin teléfonos.
- Versión para imprimir del calendario semanal, para quien no usa internet.

## Mapa
- Un negocio se publica solo si `dueno_autoriza` es verdadero. No se señalan viviendas.
- Mapa real centrado en la comunidad. Las coordenadas las confirma el equipo en el recorrido: usa un centro configurable y pregunta por él.
- Mantén visible la atribución a OpenStreetMap. Revisa la política de uso de sus mosaicos o usa un proveedor con plan gratuito.
- «Cómo llegar» abre la app de mapas del teléfono. La lista funciona aunque el mapa no cargue.

## Fuera de esta versión
Pagos, chat, apps de tienda, tablas de posiciones, reportes de problemas y notificaciones push.

## Por confirmar con la directiva
- Horario real de la cancha y duración de cada reserva.
- Quién tiene prioridad si dos grupos la quieren.
- Teléfono de ayuda que se mostrará.
- Quiénes serán los 2 administradores o más.
