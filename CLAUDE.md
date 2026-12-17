# quieto: contexto para Claude

quieto es una app para bajar el volumen del mundo: un espacio de pausa para momentos de ansiedad, soledad o saturación. Frase central: **"no tenés que hacer nada"**. Es código abierto (AGPL-3.0-or-later) y pertenece a Axel Portillo (portilloaxel9).

## Principios (no negociables)

- **Oscuridad como refugio:** luz baja y cálida, nunca negro frío ni pasteles.
- **Cero presión:** sin rachas, puntos, metas, contadores, recordatorios ni notificaciones para volver.
- **Privacidad radical:** lo que se escribe en Soltar nunca se guarda ni se envía.
- **Compañía sin exposición:** sin nombres, perfiles públicos ni chat privado.
- **La interfaz desaparece:** los controles se atenúan, pero la salida y la Ayuda siempre quedan accesibles.
- **Cuenta con Google, Ayuda libre:** se entra con Google. Por ahora, mientras se prueba, también se puede "Entrar sin cuenta" (luz anónima; `accountRequired = false` en `session.ts`). La Ayuda se abre siempre, sin cuenta, desde la Bienvenida y desde adentro. Sin cuenta se usan Descansar, Soltar, Ayuda y Mi plan; Compañía y Personalizar muestran una pantalla tranquila para entrar con Google (`ConCuenta`), y la luz anónima no aparece en el cielo de Compañía (`useCompania` recibe el id solo si `isLinked`).
- **Ayuda** siempre a mano, sin pago ni registro: discreta, nunca protagonista. No está en Inicio; se abre desde arriba en cada espacio, desde Personalizar y desde la Bienvenida.
- Regla final: si un elemento no ayuda a bajar el volumen del mundo, no va.

Ver el checklist en CONTRIBUTING.md antes de sumar cualquier feature.

## Identidad

La guía oficial está en `brand/README.md`. Los valores viven en `packages/core/src/brand.ts` y las piezas (logotipo, isotipo, íconos, og) se generan con `python brand/generar.py`. La marca no explica: acompaña, con menos texto en cada pantalla.

- **Paleta:** Noche #07080C (fondo), Refugio #111522 (superficies), Profundidad #252B3B (bordes), Luz #A9B8FF (acento, ≤5%), Niebla #C3C8D6 (texto).
- **Tipografía:** Figtree, Light y Regular (Medium solo para los teléfonos de Ayuda).
- **Logo: la q.** La luz se recoge en la panza y el palo la ancla abajo: quieto. Una sola forma, llena de luz lavanda (`brand/isotipo.svg`; logo completo `brand/logo.svg`; íconos, favicon e imagen para compartir con `python brand/generar.py`). La forma vive en `LOGO_Q_PATH` (`brand.ts`). En el logo completo la q hace de q de la palabra (se lee "quieto" una vez; geometría en `LOCKUP`). En la app, `LogoQ` es la q sola (pantalla de carga) y `Lockup` el logo completo (Inicio y Bienvenida); se encienden despacio y respiran con el alma. En Inicio, solo "Necesito bajar ahora" lleva el brillo lavanda; los espacios van neutros. (La app se llamó bajar, con una b; de ahí quedan las claves viejas `bajar.*` del dispositivo, que `main.tsx` pasa a `quieto.*`, y el valor `author = 'bajar'` de las notas de la casa en la base, que en pantalla dice "de quieto".)
- **Las luces son "almas", con la estética de la q:** un cuerpo de luz lavanda lleno, con brillo interno abajo a la derecha, reflejo tenue arriba a la izquierda, resplandor y halo sin borde. Se mueven de forma orgánica (vagan, titilan y respiran). Nunca son un disco duro: el borde siempre se apaga. El alma grande se dibuja en canvas (`lib/soulLight.ts`), cada capa movida por ruido de Perlin (nunca repite, nunca salta), apenas ovalada y girando. Respira con el reloj compartido y se pausa fuera de pantalla. Todas las demás luces (Compañía, la Bienvenida y sus escenas, Ayuda y Personalizar) usan el mismo motor en modo chico (`MiniSoul`: halo, resplandor, cuerpo y brillo); encendidas crecen y brillan más. No hay almas hechas con CSS ni SVG. Cada capa se pinta como un círculo cuyo degradé termina en 0 exacto: con un cuadrado, o con un 1% al final, se ven recuadros girados.
- **Movimiento:** lento (4–10 s; lo ambiental nunca entra en menos de 1,2 s, lo que responde a un toque puede ir más rápido), nada que parpadee, siempre respetando `prefers-reduced-motion`. Las animaciones en bucle no se reinician de golpe: cada parte tiene su ritmo y arranca ya andando.
- **La luz del alma nunca queda quieta:** aunque respire, el núcleo vaga y titila. Con movimiento reducido no se desplaza, pero su brillo late apenas (solo opacidad).
- **Animaciones sin cortes:** nada se reemplaza de golpe. La respiración, el encendido y el atenuado del alma entran y salen con una constante de tiempo, sin cambiar de animación. Las frases se funden y cada pantalla entra con un fundido corto que se aclara desde un desenfoque; los botones principales tienen el brillo lavanda de la q; en Soltar las letras se iluminan lavanda al subir y, mientras algo se va, lo demás se apaga en su lugar (no se saca del DOM). En Soltar, las letras salen en ola por palabras enteras, con WAAPI, y la caja vuelve cuando terminó la última. La luciérnaga vuela por una curva con vaivén.
- **Voz:** español rioplatense, con voseo, frases cortas y verbos suaves ("Respirá. Todo baja.", "Podés quedarte un rato."). Nada motivacional, clínico ni de urgencia.
- **Iconos:** SVG de línea fina. Sin emojis. Cada ícono dice una sola cosa: el mar (≈) es Descansar y el sonido de mar; "Necesito bajar ahora" es una luz que baja al mar (ver `brand/README.md`).

## Espacios

- **Bienvenida (sin cuenta):** un onboarding muy calmo que apela a la emoción. Tu alma aparece sola en la oscuridad y el recorrido avanza solo: "A veces todo pesa un poco más. / Y está bien que pase." y "Por eso existe este lugar. / Para bajar un rato, sin tener que hacer nada.". Después tres escenas, con el mismo trazo fino de los íconos (nada de lápiz ni texturas), ocupan el mismo lugar, sin bordes ni círculos dibujados, y tu alma viaja a su sitio en cada una: Descansar (tu alma sobre el horizonte, su reflejo en el agua, olas que se pierden a los costados y sonido que se abre), Soltar (frases que se escriben letra por letra y cuyas letras suben hasta tu luz) y Compañía (otras almas que respiran a su ritmo; por un hilo viaja una chispa y el alma que la recibe se enciende; compañía sin nombres, nunca "chatear"). Avanzan con "Seguir". Las almas de las escenas son dibujos. Al final tu alma vuelve a crecer, llegan las almas conectadas de verdad ("Este lugar es para vos.", y abajo cuántas almas hay de verdad; si no hay nadie, no se inventan) y queda "Continuar con Google" (y, por ahora, "Entrar sin cuenta" donde estaba "Saltear"). "Saltear" lleva directo a ese final, y quien vuelve sin cuenta aparece ahí. "Pedir ayuda profesional" (un texto chico y tenue, sin botón) y el ícono del mar están siempre. El mar viene prendido: entra despacio con el primer toque en cualquier lado (los navegadores no dejan sonar antes), salvo que ese toque sea para apagarlo. Los bucles nunca se reinician todos juntos, y "Seguir" y Google comparten un lugar de alto fijo para que nada salte. En desarrollo, `?almas=N` simula almas, y sin backend se puede entrar sin cuenta.
- **Navegación y foco:** cada pantalla entra al historial (`history.pushState`), así el Atrás del celular vuelve en vez de cerrar quieto. La pestaña dice "Descansar · quieto", y al entrar el foco va al título (h1 con `tabIndex={-1}`), para que el lector de pantalla anuncie dónde estás. Descansar, Soltar y Compañía tienen Ayuda arriba a la derecha, con la palabra "Ayuda" (no un ícono), en Tenue. En modo quieto, Volver y Ayuda quedan al 35%, nunca desaparecen. Los campos de texto no llevan contorno propio: se ilumina la caja que los contiene. Textos tenues con contraste ≥ 4,5:1.
- **Inicio:** "quieto", el alma, el tagline, "Necesito bajar ahora" (un toque y Descansar arranca solo, respirando, con lo último elegido; también es el atajo del ícono instalado, `/?ahora`), y los tres espacios (sin la Ayuda, que está adentro de cada espacio). Arriba a la derecha está "Personalizar", con su palabra visible.
- **Descansar** (en el código, `apagar`): modos Respirar (4 s inhalar / 6 s exhalar, con el alma que respira) y Anclar (frases de grounding cada 14 s). Sonidos generados con Web Audio: lluvia, mar, ruido marrón o silencio, que entran despacio. La lluvia se arma con un colchón suave y gotas que resuenan (`lib/rain.ts`), para que no suene a ruido. Duración de 10, 20 o 30 minutos, 1 hora o sin fin, con un apagado gradual de 30 s. "Empezar" arranca con un toque, con el último sonido y la duración elegidos (quedan solo en el dispositivo, `localStorage` `quieto.apagar`). Antes de empezar solo se ven Empezar y "Ajustar", que despliega modo, sonido, duración, volumen, Vibración (marca inhalar y exhalar; solo en celulares que vibran, o sea Android) y Voz (lee las frases de Anclar con la voz en español del dispositivo; `lib/guide.ts`); Empezar y la frase comparten lugar para que nada salte.
- **Soltar:** texto que se disuelve. Se suelta con un gesto: hay que mantener apretado "Soltar" (~1 s) mientras lo escrito se levanta; con teclado alcanza con Enter. Los campos van sin corrector ni autocompletar, para que el navegador no mande el texto a ningún lado. Opción "Mirarlo antes de soltarlo" con tres preguntas de reencuadre.
- **Compañía:** luces de las personas conectadas, ubicadas con la secuencia R2 para no amontonarse. Todas respiran con un reloj compartido (Date.now() % 10000). Tocar una luz manda un pulso de compañía (límite: 1 cada 4 s). El pulso lleva la semilla de quien lo manda, así se puede "Devolver la luz" con un toque desde el aviso o tocando su luz, que queda encendida un rato; una luz devuelta no se puede volver a devolver. Las notas anónimas se moderan antes de publicarse, se pueden reportar y llegan como luciérnaga. Una nota recién aprobada viaja a una sola persona conectada. **Luces de quieto** (`houseLights` en `sky.ts`): para que nunca esté vacío, hasta 4 luces automáticas completan el cielo y dejan lugar a medida que entra gente real. Se ven y se mueven igual que las demás, van y vienen solas, devuelven la luz cuando las tocás y de vez en cuando te acompañan. Nunca se presentan como personas: los avisos dicen "Una luz de quieto…", el lector de pantalla las nombra así, abajo del cielo dice "Algunas luces son de quieto" y no entran en ningún conteo de personas (ni en las almas que cuenta la Bienvenida).
- **¿Qué te está pasando? (personalizar):** opcional, desde "Personalizar", arriba a la derecha en Inicio (donde antes estaba "Tu luz"). Esa pantalla junta lo que te está pasando y Tu luz (la cuenta: guardarla con Google). Hasta tres temas de una lista cerrada (`packages/core/src/situation.ts`), nunca texto libre. Se guarda en la cuenta (tabla `situations`, cada persona solo lee y borra lo suyo, ni quienes moderan); sin backend o sin la migración, queda en el dispositivo (`quieto.situacion`) y la pantalla lo dice. Cambia las frases de Anclar (`anchorsFor`), el disparador y las preguntas de Soltar (`soltarFor`) y el orden de las notas de Compañía (`sortNotesFor`); al dejar una nota se puede elegir para quién ("Para alguien que pasa por…"). "Pienso en hacerme daño" no se guarda: lleva directo a Ayuda.
- **Ayuda:** líneas de Argentina (135, 0800 345 1435 y 911). Cualquier cambio necesita una fuente oficial.
- **Mi plan para cuando todo pesa** (desde Ayuda): plan de seguridad con la estructura de Stanley y Brown (señales, lo que ayuda, personas y lugares, a quién pedirle ayuda con su teléfono, lo que puedo alejar de mí, mis razones), más las líneas de Ayuda. Queda solo en el dispositivo (`quieto.plan`), nunca en la cuenta ni en la red. Pendiente: revisión de un profesional antes de difundir.
- **Lo mismo:** en "¿Qué te está pasando?" se puede activar "Que quien pasa por lo mismo sepa que vos también" (apagado por defecto, `quieto.mismo`). Entonces cada luz que mandás en Compañía lleva tus temas (`t` en el `pulse`), y si quien la recibe comparte alguno ve "Alguien que pasa por lo mismo te acompaña". Nunca se muestra qué tema ni quién.
- **Términos y Privacidad** (`packages/core/src/legal.ts`, pantalla `Legal`): primera versión, en la voz de quieto, pendiente de revisión legal (el borrador completo con las preguntas para un abogado está en un doc aparte). Se abren con o sin cuenta: desde la Bienvenida ("Al entrar aceptás los Términos y la Privacidad", aparece junto con Google) y desde Personalizar. Quien vuelve de leerlos en la Bienvenida vuelve al final, no al principio. Los datos que faltan (mail de contacto) van en `LEGAL_CONTACT`; vacíos, se ven entre corchetes.
- **Sin conexión:** es instalable y abre sin internet (`vite-plugin-pwa`, service worker con todo precargado; `/sw.js` y `/registerSW.js` sin caché en `_headers`). Compañía y la cuenta necesitan red.

## Stack y estructura

Monorepo pnpm (Node 18+):

```
apps/web        Vite + React + TS (primero la web)
packages/core   lógica compartida: breath.ts, copy.ts, help.ts, sky.ts (+ tests con vitest)
supabase/       migrations (notes, pending_notes, reports, moderators, note_log, approve_note), seed.sql
```

- **Auth:** se entra con Google. Sin sesión, `signInWithOAuth`; si había una sesión anónima de antes, `linkIdentity` (el id no cambia). Si esa cuenta de Google ya tenía su luz, vuelve con `identity_already_exists` y se entra con `signInWithOAuth`. `App.tsx` muestra solo la Bienvenida y la Ayuda hasta que `session.isLinked`, y espera `session.ready` para no mostrar la Bienvenida un instante a quien ya tiene sesión. El mail necesita un SMTP propio (el de Supabase solo manda a la organización) y Apple su propia config: `session.linkEmail` y `linkProvider("apple")` quedan listos, sin botones. El Client ID de Google está en `supabase/config.jsonc`; el secret vive solo en Supabase (`config push` no lo toca porque el archivo no lo declara).
- **Realtime:** el canal `compania` usa presence (semilla al azar por persona) y broadcast (`pulse` con `to`, `from` y `back`, y `note`). Por broadcast solo viajan semillas e ids, nunca el texto: la nota siempre se lee de la tabla moderada.
- **Límites:** una nota pendiente por persona y tres por día, y solo con cuenta de Google (las luces anónimas no escriben notas ni reportan). Una nota con tres reportes deja de mostrarse hasta que alguien que modera la revise. Las pendientes, los registros y las luces anónimas sin uso se borran a los 30 días.
- **Lo que llega por Realtime no se confía:** semillas entre 0 y 1, sin repetir y con tope; temas solo de la lista cerrada; ids con forma de uuid.
- **Sin variables de entorno** la app funciona, pero sin Compañía en vivo (`apps/web/.env.example`).
- **Proyecto de Supabase:** ref `xaywoegaqesgoghdhjqi` (São Paulo). La config de Auth vive en `supabase/config.jsonc` y se aplica con `supabase config push`. Las migraciones se aplican con `supabase db push`. La limpieza de 30 días corre con pg_cron (`bajar-limpieza-diaria`).
- **Deploy:** Cloudflare Pages, proyecto `quieto`, en https://quieto-7zd.pages.dev. Cada push a `main` se chequea y se publica solo con `.github/workflows/deploy.yml`, que necesita los secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Los PR solo se chequean. A mano: `pnpm build` y después `npx wrangler pages deploy <ruta absoluta>/apps/web/dist --project-name quieto --branch main`, desde una carpeta fuera del monorepo (adentro, wrangler intenta autoconfigurar Vite y falla). El resplandor del fondo es un `body::before` fijo (no un fondo del body, que se repetía y se cortaba al scrollear). `apps/web/public/_headers` define la CSP: si se suma un origen nuevo (otro Supabase, una API), hay que agregarlo ahí. La tipografía se sirve local (`@fontsource/figtree`), sin Google Fonts.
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

1. Crear `apps/mobile` con Expo, reutilizando `@quieto/core`, y sumar audio en segundo plano y háptica.
2. Hacer revisión de accesibilidad (contraste, tamaño de texto, lectores de pantalla) y de los protocolos de crisis con asesoramiento profesional local, incluido "Mi plan".
3. Volver a sumar el mail (SMTP propio: Gmail con contraseña de aplicación, o Resend con un dominio) con plantillas en español, y Apple, en la Bienvenida y en "Tu luz".
