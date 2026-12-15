// Jhenaidah Farukiye - Lightweight Push Service Worker (v=ist30)
// Hanya menangani Web Push & klik notifikasi; tidak meng-cache HTML/JS/CSS agar update selalu 0ms segar.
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
    renotify: true,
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

  const scopeBase = (self.registration && self.registration.scope) || self.location.href;
  const iconUrl = new URL("favicon-192x192.png?v=2", scopeBase).href;
  const badgeUrl = new URL("favicon-32x32.png?v=2", scopeBase).href;
  const targetUrl = new URL(payload.url || "./", scopeBase).href;

  const options = {
    body: payload.body,
    icon: iconUrl,
    badge: badgeUrl,
    tag: payload.tag || "farukiye-notif",
    renotify: true,
    vibrate: [160, 80, 160],
    data: { url: targetUrl }
  };

  event.waitUntil(
    self.registration.showNotification(payload.title || "Jhenaidah Farukiye", options)
  );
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
