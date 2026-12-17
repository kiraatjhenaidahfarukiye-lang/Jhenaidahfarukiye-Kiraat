// Jhenaidah Farukiye - Offline-First App Shell + Enhanced Android/iOS Web Push SW (v=ist43)
// 1) Network-First + Cache Fallback: İnternet varken taze sürüm, internet koptuğunda 0ms çevrimdışı açılış.
// 2) Android Durum Çubuğu Düzeltmesi: Orijinal logodan türetilen şeffaf beyaz DAİMİ silueti (notif-badge.png?v=2).
// 3) Uygulama Açıkken Canlı Kayan Banner: Açık pencerelere FARUKIYE_PUSH_RECEIVED mesajı iletir.

const SHELL_CACHE = "farukiye-shell-ist43";
const PRECACHE_ASSETS = [
  "./",
  "index.html",
  "style.css?v=ist33",
  "app.js?v=ist43",
  "tv.html",
  "tv.css?v=ist43",
  "tv.js?v=ist43",
  "manifest.json?v=3",
  "favicon-192x192.png?v=2",
  "favicon-32x32.png?v=2",
  "notif-badge.png?v=2",
  "notif-badge-192.png?v=2",
  "logo.png?v=2",
  "medrese.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.all(
        PRECACHE_ASSETS.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => {}))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/rest/v1/") || url.pathname.includes("/functions/v1/")) return;

  event.respondWith(
    fetch(req)
      .then((netResp) => {
        if (netResp && netResp.ok && netResp.type === "basic") {
          const clone = netResp.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return netResp;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: false })
          || await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === "navigate") {
          return (await caches.match("index.html")) || (await caches.match("./"));
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "Jhenaidah Farukiye",
    body: "Yeni bir bildirim var.",
    tag: "farukiye-notif",
    renotify: true,
    urgent: false,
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
  const badgeUrl = new URL("notif-badge.png?v=2", scopeBase).href;
  const targetUrl = new URL(payload.url || "./", scopeBase).href;
  const isUrgent = Boolean(payload.urgent) || String(payload.title || "").includes("ACİL DURUM");

  const options = {
    body: payload.body,
    icon: iconUrl,
    badge: badgeUrl,
    tag: payload.tag || `farukiye-${Date.now()}`,
    renotify: true,
    silent: false,
    requireInteraction: isUrgent,
    timestamp: Date.now(),
    vibrate: isUrgent ? [350, 120, 350, 120, 450] : [220, 100, 220],
    data: { url: targetUrl, urgent: isUrgent }
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(payload.title || "Jhenaidah Farukiye", options),
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
        clients.forEach((client) => {
          try {
            client.postMessage({
              type: "FARUKIYE_PUSH_RECEIVED",
              payload: {
                title: payload.title || "Jhenaidah Farukiye",
                body: payload.body || "",
                urgent: isUrgent
              }
            });
          } catch (_) {}
        });
      }).catch(() => {})
    ])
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
