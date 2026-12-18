# quieto para Android

La app de Android es la misma web de https://quieto-7zd.pages.dev, empaquetada como **Trusted Web Activity** con [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap). Abre a pantalla completa, sin barra de direcciones, y se actualiza sola con cada deploy de la web: solo hay que publicar una versión nueva en Play cuando cambia algo de acá (nombre, ícono, colores, atajos).

- Paquete: `ar.quieto.app` (no se puede cambiar una vez publicado).
- Atajo del ícono: "Necesito bajar ahora" (`/?ahora`).
- Sin notificaciones (cero presión).
- `enableSiteSettingsShortcut` va en `true`: con `false`, la librería (androidbrowserhelper 2.8) igual intenta sumar el atajo "Configuración del sitio" a una pantalla que no existe y la app se cierra al abrir. `.github/workflows/android-prueba.yml` lo prueba en un emulador después de cada build.

## Cómo se arma

`.github/workflows/android.yml` corre solo cuando cambia algo en esta carpeta, o a mano desde Actions → Android → Run workflow. Deja en los artefactos del run:

- `quieto.apk`: para instalar y probar en un celular. También queda en un link fijo: https://github.com/portilloaxel9/quieto/releases/download/android/quieto.apk
- `quieto.aab`: para subir a Google Play.

El número de versión es el número del run.

## La llave de firma

La firma usa una llave de subida (`quieto-upload.jks`, alias `quieto`) que **nunca va en el repo**. El workflow la toma de dos secrets del repo (Settings → Secrets and variables → Actions):

- `ANDROID_KEYSTORE_BASE64`: el archivo de la llave, en base64.
- `ANDROID_KEYSTORE_PASSWORD`: su clave (la misma para el almacén y la llave).

Guardá una copia de la llave y su clave en un lugar seguro. Con Play App Signing, si se pierde se puede pedir a Google que la reemplace, pero lleva tiempo.

## Pantalla completa (Digital Asset Links)

Para que Android confíe en la web y la abra sin barra de direcciones, `apps/web/public/.well-known/assetlinks.json` lista las huellas SHA-256 de los certificados que firman la app:

1. La de la llave de subida (ya está), que firma el `.apk` de prueba.
2. La de la llave de firma de la app que guarda Google Play. Cuando subas el primer `.aab`, Play la muestra en Configuración → Integridad de la app → Firma de apps. **Hay que sumarla a `assetlinks.json`** (y a `fingerprints` en `twa-manifest.json`); si no, la app de Play abre con la barra de direcciones.

## Publicar en Google Play

1. Crear la cuenta de desarrollador (USD 25, una sola vez) en https://play.google.com/console.
2. Crear la app "quieto" y subir `quieto.aab` a una prueba interna.
3. Completar la ficha: descripción, capturas, ícono 512, imagen destacada 1024×500, categoría (Salud y bienestar), clasificación de contenido, seguridad de los datos y la política de privacidad (https://quieto-7zd.pages.dev/privacidad).
4. Sumar la huella de Play a `assetlinks.json` (ver arriba) y probar la app instalada desde Play.
