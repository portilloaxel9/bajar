// bajar ahora se llama quieto. Este service worker reemplaza al de bajar:
// se desinstala, borra lo que bajar guardó en caché y lleva cada pestaña abierta a la dirección nueva.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) client.navigate("https://quieto-7zd.pages.dev/");
  })());
});
