// Jhenaidah Farukiye - Offline-First App Shell + Enhanced Web Push Service Worker (v=ist37)
// 1) Network-First + Cache Fallback: İnternet varken her zaman taze sürümü çeker;
//    internet koptuğunda yerel önbellekten 0ms açılır (çevrimdışı yoklama kuyruğu ile tam uyumlu).
// 2) Android Bildirim Düzeltmesi: Şeffaf tek renkli notif-badge.png (boş beyaz kutu sorununu çözer).

const SHELL_CACHE = "farukiye-shell-ist37";
const PRECACHE_ASSETS = [
  "./",
  "index.html",
  "style.css?v=ist29",
  "app.js?v=ist37",
  "manifest.json?v=2",
  "favicon-192x192.png?v=2",
  "favicon-32x32.png?v=2",
  "notif-badge.png?v=1",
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
  const badgeUrl = new URL("notif-badge.png?v=1", scopeBase).href;
  const targetUrl = new URL(payload.url || "./", scopeBase).href;

  const options = {
    body: payload.body,
    icon: iconUrl,
    badge: badgeUrl,
    tag: payload.tag || `farukiye-${Date.now()}`,
    renotify: true,
    silent: false,
    timestamp: Date.now(),
    vibrate: [220, 100, 220],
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
