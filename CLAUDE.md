# bajar: contexto para Claude

Bajar es una app para bajar el volumen del mundo: un espacio de pausa para momentos de ansiedad, soledad o saturación. Frase central: **"no tenés que hacer nada"**. Es código abierto (AGPL-3.0-or-later) y pertenece a Axel Portillo (portilloaxel9).

## Principios (no negociables)

- **Oscuridad como refugio:** luz baja y cálida, nunca negro frío ni pasteles.
- **Cero presión:** sin rachas, puntos, metas, contadores, recordatorios ni notificaciones para volver.
- **Privacidad radical:** lo que se escribe en Soltar nunca se guarda ni se envía.
- **Compañía sin exposición:** sin nombres, perfiles públicos ni chat privado.
- **La interfaz desaparece:** los controles se atenúan, pero la salida y la Ayuda siempre quedan accesibles.
- **Ayuda** siempre visible, sin pago ni registro.
- Regla final: si un elemento no ayuda a bajar el volumen del mundo, no va.

Ver el checklist en CONTRIBUTING.md antes de sumar cualquier feature.

## Identidad

- **Paleta:** Noche #07080C (fondo), Refugio #111522 (superficies), Profundidad #252B3B (bordes), Luz #A9B8FF (acento, ≤5%), Niebla #C3C8D6 (texto).
- **Tipografía:** Figtree, Light y Regular.
- **Las luces son "almas":** núcleo claro y difuso con halo lavanda, sin borde definido. Se mueven de forma orgánica (vagan por recorridos irregulares, titilan suave y respiran). Nunca son bolas sólidas ni niebla sin núcleo.
- **Movimiento:** lento (4–10 s), nada que parpadee, siempre respetando `prefers-reduced-motion`.
- **Voz:** español rioplatense, con voseo, frases cortas y verbos suaves ("Respirá. Todo baja.", "Podés quedarte un rato."). Nada motivacional, clínico ni de urgencia.
- **Iconos:** SVG de línea fina. Sin emojis.

## Espacios

- **Bienvenida (primera vez):** una respiración juntos con el alma, luego los tres lugares y Entrar. Siempre se puede saltear con "Entrar directo".
- **Inicio:** "bajar", el alma, el tagline, los tres espacios y "Hablar con alguien". Arriba a la derecha está "Tu luz" (cuenta opcional).
- **Apagar:** modos Respirar (4 s inhalar / 6 s exhalar, con el alma que respira) y Anclar (frases de grounding cada 14 s). Sonidos generados con Web Audio: lluvia, mar, ruido marrón o silencio, que entran despacio. Duración de 1, 5 o 20 minutos, o sin fin, con apagado gradual.
- **Soltar:** texto que se disuelve. Opción "Mirarlo antes de soltarlo" con tres preguntas de reencuadre.
- **Compañía:** luces de las personas conectadas, ubicadas con la secuencia R2 para no amontonarse. Todas respiran con un reloj compartido (Date.now() % 10000). Tocar una luz manda un pulso de compañía (límite: 1 cada 4 s). Las notas anónimas se moderan antes de publicarse, se pueden reportar y llegan como luciérnaga. Una nota recién aprobada viaja a una sola persona conectada.
- **Ayuda:** líneas de Argentina (135, 0800 345 1435 y 911). Cualquier cambio necesita una fuente oficial.

## Stack y estructura

Monorepo pnpm (Node 18+):

```
apps/web        Vite + React + TS (primero la web)
packages/core   lógica compartida: breath.ts, copy.ts, help.ts, sky.ts (+ tests con vitest)
supabase/       migrations (notes, pending_notes, reports, moderators, note_log, approve_note), seed.sql
```

- **Auth:** sesión anónima de Supabase con un toque (`signInAnonymously`). "Tu luz" permite vincular Google, Apple o un link mágico por mail (`linkIdentity` / `updateUser`), siempre de forma opcional.
- **Realtime:** el canal `compania` usa presence (semilla al azar por persona) y broadcast (`pulse`, `note`). Por broadcast solo viajan semillas e ids, nunca el texto: la nota siempre se lee de la tabla moderada.
- **Límites:** una nota pendiente por persona y tres por día. Las pendientes y los registros se borran a los 30 días.
- **Sin variables de entorno** la app funciona, pero sin Compañía en vivo (`apps/web/.env.example`).
- Todos los textos de la app viven en `packages/core/src/copy.ts`.

## Comandos

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck
pnpm test
pnpm build
```

Axel trabaja en Windows con PowerShell: no usar `&&` en los comandos que le pases, poner uno por línea.

## Próximos pasos

1. Crear el proyecto de Supabase: activar Anonymous sign-ins y Manual linking, aplicar migraciones y seed, configurar `.env.local` y agregar a Axel en `moderators`.
2. Sumar una voz suave (TTS) para las frases de Anclar.
3. Crear `apps/mobile` con Expo, reutilizando `@bajar/core`, y sumar audio en segundo plano y háptica.
4. Hacer revisión de accesibilidad (contraste, tamaño de texto, lectores de pantalla) y de los protocolos de crisis con asesoramiento profesional local.
5. Deploy de la web (Vercel o Netlify).
