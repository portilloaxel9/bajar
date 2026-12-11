# Marca de bajar

La marca no explica: acompaña. Cada pieza tiene que bajar el volumen, no subirlo.

**Esencia:** una app para bajar el volumen del mundo.
**Frase:** no tenés que hacer nada.

## Logotipo

`logotipo.svg` muestra **bajar** en Figtree Light, siempre en minúsculas, con un espaciado amplio (+6%) y convertido a trazos.

| Archivo | Uso |
| --- | --- |
| `logotipo.svg` | Principal: lavanda (Luz) sobre Noche. |
| `logotipo-claro.svg` | Una tinta, en Niebla, sobre fondos oscuros. |
| `logotipo-noche.svg` | Una tinta, en Noche, para impresiones sobre claro. |

- Dejá alrededor un espacio libre de al menos la altura de la "b".
- No lo estires, no lo inclines y no le pongas sombras, contornos ni gradientes.
- Nunca va en mayúsculas ni con otra tipografía.

## Isotipo: el alma

`isotipo.svg` es un núcleo claro y difuso con un halo lavanda, sin borde. No es un sol, ni una luna, ni un botón: es una presencia.

- Funciona solo, como ícono, avatar o pantalla de carga, o junto al logotipo.
- Siempre va sobre Noche.
- En pantalla se mueve: respira (4 s inhalar, 6 s exhalar), vaga despacio y titila apenas. Impreso queda quieto.
- Nunca es una bola sólida, ni niebla sin núcleo.

## Color

| Nombre | Hex | Uso |
| --- | --- | --- |
| Noche | `#07080C` | Fondo. Entre el 70% y el 80% de cada pantalla. |
| Refugio | `#111522` | Superficies y paneles. |
| Profundidad | `#252B3B` | Bordes y capas. |
| Luz | `#A9B8FF` | Las almas, el foco y una sola acción. Como mucho, el 5%. |
| Niebla | `#C3C8D6` | Texto principal. |
| Tenue | `#7A8093` | Texto secundario. |
| Sombra | `#4A5064` | Lo que casi no tiene que verse. |

La Luz nunca se usa de fondo. No usamos colores de alerta, pasteles, neones ni gradientes violetas. Estos valores también viven en `packages/core/src/brand.ts`.

## Tipografía

Usamos **Figtree**, servida desde el propio sitio, en dos pesos: Light (300) para titulares y frases, y Regular (400) para controles.

| Rol | Tamaño |
| --- | --- |
| Título | 20 px |
| Frase | 19 px |
| Cuerpo | 16 px |
| Chico | 14 px |
| Nota | 13 px (nunca menos) |

## Movimiento

- **Lento:** las cosas aparecen y se van en no menos de 1,2 s, y los ciclos duran entre 4 y 10 s.
- **Orgánico:** cada alma vaga por un recorrido irregular y a su propio ritmo, pero todas respiran juntas.
- **Nada brusco:** nada parpadea, rebota ni sacude la pantalla.
- **Accesible:** con `prefers-reduced-motion`, todo queda quieto y visible.

## Voz

Hablamos en español rioplatense, con voseo, de forma cálida y sin solemnidad.

- **Menos es más:** una idea por línea, y solo las líneas que hacen falta. Si la pantalla se entiende sin un texto, el texto se va.
- **Así sí:** "Respirá. Todo baja.", "Podés quedarte un rato.", "No estás solo.", "No se guarda."
- **Así no:** "¡Superá tus límites!", "Tu progreso de hoy", "No te rindas", ni nada con signos de exclamación.
- **Sin** promesas, urgencia ni lenguaje clínico, y sin culpar a nadie por irse o no volver.
- **Honestidad:** nunca decimos que hay alguien si no lo hay.

Todos los textos de la app viven en `packages/core/src/copy.ts`.

## Piezas

| Archivo (en `apps/web/public`) | Para qué |
| --- | --- |
| `favicon.svg` | Pestaña del navegador. |
| `apple-touch-icon.png` | Ícono al agregar la app en iPhone. |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Ícono de la app instalada (PWA). |
| `og.jpg` | Vista previa al compartir el link. |
| `logotipo.svg` | El logotipo dentro de la app. |

Para regenerarlas después de tocar un SVG, corré `python brand/generar.py` (necesita Playwright con Chromium).

## Regla final

Si un elemento no ayuda a bajar el volumen del mundo, no necesita estar.
