# Marca de quieto

La marca no explica: acompaña. Cada pieza tiene que bajar el volumen, no subirlo.

**Esencia:** una app para bajar el volumen del mundo.
**Frase:** no tenés que hacer nada.

## Logotipo

`logotipo.svg` muestra **quieto** en Figtree Light, siempre en minúsculas, con un espaciado amplio (+6%) y convertido a trazos.

| Archivo | Uso |
| --- | --- |
| `logotipo.svg` | Principal: lavanda (Luz) sobre Noche. |
| `logotipo-claro.svg` | Una tinta, en Niebla, sobre fondos oscuros. |
| `logotipo-noche.svg` | Una tinta, en Noche, para impresiones sobre claro. |

- Dejá alrededor un espacio libre de al menos la altura de la "q".
- No lo estires, no lo inclines y no le pongas sombras, contornos ni gradientes.
- Nunca va en mayúsculas ni con otra tipografía.

## Isotipo: la q

`isotipo.svg` es la q de quieto: la luz se recoge en una panza redonda y el palo la ancla abajo. Una sola forma, llena de luz lavanda. El color cae en diagonal, más profundo arriba a la izquierda y más claro abajo a la derecha, con un brillo interno en la panza y un halo suave alrededor. (El palo no lleva reflejo: se veía como una costura.)

`logo.svg` es el logo completo: **la q de la marca hace de q de la palabra**, del alto de las minúsculas y con su palo bajando como descendente, y sigue "uieto". Se lee "quieto" una sola vez; nunca la q suelta al lado de la palabra entera. En la app es el componente `Lockup`, y su geometría vive en `LOCKUP` (`brand.ts`).

- La q sola es el ícono de app, el favicon y el avatar. Tamaño mínimo: 24 px.
- Alrededor, libre, al menos el ancho del palo de la q.
- A una tinta: lavanda sobre Noche, o Noche sobre claro para impresiones, sin brillo.
- No la estires, no la inclines, no la contornees y nunca uses la Luz de fondo.
- En pantalla, la q se enciende despacio (se aclara desde un desenfoque) y después respira con el alma: su brillo interno y su halo laten con el mismo reloj (componente `LogoQ`).

## El alma

En la app, el alma tiene la misma estética que la q: un cuerpo de luz lavanda lleno, con el brillo interno abajo a la derecha, un reflejo tenue arriba a la izquierda, su resplandor y un halo sin borde. Respira, vaga y titila con ruido suave. Nunca es un disco duro: su borde siempre se apaga.

## Color

| Nombre | Hex | Uso |
| --- | --- | --- |
| Noche | `#07080C` | Fondo. Entre el 70% y el 80% de cada pantalla. |
| Refugio | `#111522` | Superficies y paneles. |
| Profundidad | `#252B3B` | Bordes y capas. |
| Luz | `#A9B8FF` | Las almas, el foco y una sola acción por pantalla (en Inicio, "Necesito bajar ahora"). Como mucho, el 5%. |
| Niebla | `#C3C8D6` | Texto principal. |
| Claro | `#DFE3EE` | Títulos, frases y lo que se lee primero. Un paso más que Niebla, nunca blanco puro. |
| Tenue | `#8D93A6` | Texto secundario (4,5:1 sobre Noche y Refugio). |
| Sombra | `#7A8093` | Pistas y notas: lo más tenue que todavía se lee. |

La Luz nunca se usa de fondo. No usamos colores de alerta, pasteles, neones ni gradientes violetas. Estos valores también viven en `packages/core/src/brand.ts`.

## Tipografía

Usamos **Figtree**, servida desde el propio sitio, en dos pesos: Light (300) para titulares y frases, y Regular (400) para controles. La única excepción es Medium (500) para los teléfonos de Ayuda, que tienen que leerse de un vistazo en un mal momento.

| Rol | Tamaño |
| --- | --- |
| Título | 20 px |
| Frase | 19 px |
| Cuerpo | 16 px |
| Chico | 14 px |
| Nota | 13 px (nunca menos) |

## Movimiento

- **Lento:** lo ambiental (almas, frases, escenas, avisos que aparecen solos) entra y sale en no menos de 1,2 s, y los ciclos duran entre 4 y 10 s.
- **Respuesta al toque:** lo que contesta a un gesto (el fundido corto al entrar a una pantalla, 0,7 s; un botón que se ilumina, 0,4 s) va más rápido, para que se sienta que la app te escuchó. Nunca menos de 0,3 s.
- **Orgánico:** cada alma vaga por un recorrido irregular y a su propio ritmo, pero todas respiran juntas.
- **Nada brusco:** nada parpadea, rebota ni sacude la pantalla.
- **Accesible:** con `prefers-reduced-motion`, todo queda quieto y visible.

## Íconos

Línea fina (1,3), sin emojis, y cada ícono dice una sola cosa:

- **Mar (≈):** Descansar, el sonido de mar y el mar de fondo de la Bienvenida.
- **Luz que baja al mar:** "Necesito bajar ahora".
- **Renglones que suben:** Soltar.
- **Luces cerca:** Compañía.

## Voz

Hablamos en español rioplatense, con voseo, de forma cálida y sin solemnidad.

- **Menos es más:** una idea por línea, y solo las líneas que hacen falta. Si la pantalla se entiende sin un texto, el texto se va.
- **Así sí:** "Respirá. Todo baja.", "Podés quedarte un rato.", "Este lugar es para vos.", "No se guarda."
- **Así no:** "¡Superá tus límites!", "Tu progreso de hoy", "No te rindas", ni nada con signos de exclamación.
- **Sin** promesas, urgencia ni lenguaje clínico, y sin culpar a nadie por irse o no volver.
- **Honestidad:** nunca decimos que hay alguien si no lo hay.
- **Sin género:** cuando hablamos con quien usa la app, sin "solo" ni "sola" (por ejemplo, "sin nadie" en vez de "solo").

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
