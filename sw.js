// Jhenaidah Farukiye - Lightweight Push Service Worker (v=ist29)
// Hanya menangani Web Push & klik notifikasi; tidak meng-cache aset HTML/JS/CSS agar update selalu 0ms segar.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "Jhenaidah Farukiye",
    body: "Yeni bir bildirim var.",
    tag: "farukiye-notif",
    url: "./"
  };
  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch (_) {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: "favicon-192x192.png?v=2",
    badge: "favicon-32x32.png?v=2",
    tag: payload.tag || "farukiye-notif",
    renotify: Boolean(payload.renotify),
    data: { url: payload.url || "./" }
  };

  event.waitUntil(self.registration.showNotification(payload.title || "Jhenaidah Farukiye", options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
