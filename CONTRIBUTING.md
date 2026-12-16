# Contribuir a quieto

Gracias por querer sumar. quieto es una app para bajar el volumen del mundo, así que cada cambio pasa por una pregunta: ¿ayuda a bajar el volumen o lo sube?

## Antes de proponer algo

Revisá el checklist del manual de marca:

- ¿La pantalla tiene una sola acción principal?
- ¿Podemos quitar algún elemento sin perder claridad?
- ¿La luz y el movimiento son suaves y no intrusivos?
- ¿Se puede usar sin sonido?
- ¿Se respeta `prefers-reduced-motion`?
- ¿La privacidad prometida coincide con la implementación?
- ¿La ayuda y la salida siguen accesibles?
- ¿El texto acompaña sin dar órdenes ni juzgar?

## Lo que no entra

- Rachas, puntos, metas, contadores de progreso o notificaciones para "volver".
- Cualquier cosa que guarde o envíe lo escrito en **Soltar**.
- Chat privado, perfiles públicos o datos que identifiquen a otras personas.
- Tracking o analítica de terceros.
- Esconder la pantalla de **Ayuda** detrás de un pago, un registro o un temporizador.

## Cómo trabajar

```bash
pnpm install
pnpm dev
pnpm typecheck && pnpm test
```

- Textos en español rioplatense, con voseo y frases cortas. Las frases de la app viven en `packages/core/src/copy.ts`.
- Cambios a las líneas de ayuda (`packages/core/src/help.ts`) solo con una fuente oficial en el PR.
- Abrí un issue antes de un cambio grande.

Al contribuir, aceptás que tu aporte se publique bajo la licencia AGPL-3.0-or-later del proyecto.
