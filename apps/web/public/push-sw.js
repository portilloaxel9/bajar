// Aviso de carta (opcional, apagado por defecto). Lo suma el service worker de la app.
// El aviso nunca trae el texto de la carta ni quién la mandó: solo "Te llegó una carta".
self.addEventListener("push", (event) => {
  let d = { title: "quieto", body: "Te llegó una carta.", tag: "carta", url: "/?cartas" };
  try { d = { ...d, ...event.data.json() }; } catch (e) { /* aviso por defecto */ }
  event.waitUntil(self.registration.showNotification(d.title, {
    body: d.body, tag: d.tag, renotify: false, silent: true,
    icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/?cartas";
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if ("focus" in c) { await c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  })());
});
