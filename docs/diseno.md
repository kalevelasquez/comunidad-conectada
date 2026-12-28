# Diseño

La guía visual está en `pantallas/13-guia-de-diseno.png`. Define estos valores como variables de Tailwind y no uses colores sueltos.

## Colores
| Nombre | Valor | Uso |
| --- | --- | --- |
| `azul` | `#1546c0` | Encabezados, opción elegida |
| `azul-oscuro` | `#0f3493` | Texto de botones secundarios |
| `noche` | `#0d1f47` | Texto principal, panel de la directiva |
| `texto-suave` | `#414d67` | Texto secundario |
| `azul-claro` | `#dde7ff` | Botón secundario, resumen, ayuda |
| `borde` | `#6585dc` | Borde de lo que se puede tocar |
| `amarillo` | `#ffcb2e` | Solo la acción principal, con sombra interior `#dfa400` |
| `gris` | `#e3e8f2` | Lo que no se puede tocar |
| `fondo` | `#eff4fe` | Fondo de página |
| `aviso` | `#fff3cc` | Aviso importante |
| `error` | `#8a1f0a` sobre `#fde7df` | Errores y choques |

## Letra
Lexend (600 y 700) en títulos y botones. Atkinson Hyperlegible (400 y 700) en textos. Cárgalas con `next/font`.
Texto normal 18 px o más, títulos 32 px o más, nota y menú 17 px. Nunca menos de 17 px. Usa `rem`, para respetar el tamaño que la persona configure.

## Componentes
- Tarjeta: blanca, radio 26 px, sombra `0 1px 3px rgba(13,31,71,.10), 0 10px 28px rgba(13,31,71,.08)`.
- Botón principal: amarillo, texto noche, radio 22 px, 64 px de alto. Uno por pantalla.
- Botón secundario: azul claro, texto azul oscuro, 60 px de alto.
- Opciones (día, hora, motivo): fondo blanco con borde. Elegida: fondo azul y texto blanco.
- Menú: barra inferior de 5 opciones en teléfono; arriba en computadora. Ícono y palabra siempre juntos.
- Íconos de línea. Nunca emojis.

## Reglas para personas mayores
1. Palabras completas y frases cortas.
2. Pasos numerados y visibles a la vez.
3. Nada escondido: sin menús ocultos ni gestos obligatorios.
4. Un estado siempre lleva palabra, ícono y color. Nunca solo color.
5. Zonas para tocar de 52 px de alto o más.
6. Revisar antes de enviar, y poder corregir después.
7. El teléfono de ayuda siempre a la vista en Inicio, y cerca del final en las demás.

## Accesibilidad
WCAG 2.2 nivel AA como mínimo y 7:1 en el texto principal. Navegación con teclado y foco visible. Etiquetas en todos los campos. Errores anunciados con `aria-live`. Respeta `prefers-reduced-motion`. Debe funcionar con la letra del teléfono al 200 %.
