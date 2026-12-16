# quieto

Una app para bajar el volumen del mundo. No tenés que hacer nada.

Espacio de pausa para momentos de ansiedad, soledad o saturación: sin rachas, métricas ni notificaciones.

## Espacios

- **Descansar:** un alma de luz que respira (4 s inhalar, 6 s exhalar), con lluvia, mar, ruido marrón o silencio. También tiene el modo **Anclar** y duraciones de 10, 20 o 30 minutos, 1 hora o sin fin.
- **Soltar:** escribís lo que te pesa y se disuelve. Nunca se guarda ni se envía.
- **Compañía:** luces de las personas conectadas que respiran juntas. Podés tocar una para acompañarla. Las notas anónimas se moderan antes de publicarse y viajan a una sola persona.
- **Ayuda:** líneas reales y siempre visibles, sin pago ni registro.

## Entrada

Para usar quieto se entra con Google, al final de una bienvenida corta (por ahora, mientras se prueba, también se puede entrar sin cuenta). Nunca se muestra el nombre ni el mail de nadie. La pantalla de **Ayuda** es la excepción: se abre siempre, sin cuenta.

## Estructura

```
apps/web        Vite + React (primero la web)
packages/core   lógica compartida: reloj de respiración, textos, ayuda, ubicación de luces
supabase/       migraciones, RLS y seed
```

La app con Expo se va a sumar en `apps/mobile` y reutiliza `@quieto/core`.

## Desarrollo

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # completar con tu proyecto de Supabase
pnpm dev
pnpm test
```

Sin variables de entorno, la app funciona igual, pero sin Compañía en vivo.

## Supabase

1. Creá un proyecto y activá **Anonymous sign-ins** (Authentication → Providers).
2. Para guardar la luz, activá Google y Apple, y **Manual linking** en Authentication → Settings.
3. Aplicá `supabase/migrations` y `supabase/seed.sql`.
4. Entrá una vez a la app y agregá tu `auth.uid()` a `public.moderators`.

Presencia y pulsos viajan por Realtime. Por broadcast solo viajan semillas e ids: el texto de una nota siempre se lee de la tabla moderada.

## Principios

Están en el manual de identidad. Regla final: si un elemento no ayuda a bajar el volumen del mundo, probablemente no necesita estar en la pantalla.

## Código abierto

quieto es código abierto bajo [AGPL-3.0-or-later](LICENSE): podés usarlo, estudiarlo y modificarlo. Si ofrecés una versión modificada como app o servicio, también tenés que publicar su código. Así nadie puede cerrar un fork que rompa la promesa de privacidad.

Para sumarte, leé [CONTRIBUTING.md](CONTRIBUTING.md). Los problemas de seguridad o privacidad se reportan de forma privada según [SECURITY.md](SECURITY.md).

> quieto es una herramienta de bienestar, no un servicio de salud. Los mensajes y protocolos de crisis deben revisarse con asesoramiento profesional local.
