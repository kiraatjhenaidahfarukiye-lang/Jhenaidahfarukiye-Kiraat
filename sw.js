// Jhenaidah Farukiye - Offline-First App Shell + TV Slow-WiFi Media Cache + Push SW (v=ist106)
const SHELL_CACHE = "farukiye-shell-ist106";
const MEDIA_CACHE = "farukiye-tv-media-v1";
const PRECACHE_ASSETS = [
  "./",
  "index.html",
  "style.css?v=ist93",
  "app.js?v=ist106",
  "tv.html",
  "tv.css?v=ist103",
  "tv.js?v=ist106",
  "manifest.json?v=3",
  "favicon-192x192.png?v=2",
  "favicon-32x32.png?v=2",
  "notif-badge.png?v=2",
  "notif-badge-192.png?v=2",
  "logo.png?v=2",
  "medrese.jpg",
  "tv-assets/tv-hs-stage-verdict.jpg",
  "tv-assets/tv-hs-stage-podium.jpg",
  "tv-assets/tv-hs-stage-legends.jpg",
  "tv-assets/tv-hs-stage-muhasabah.jpg"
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
        keys.filter((k) => k !== SHELL_CACHE && k !== MEDIA_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window", includeUncontrolled: true }))
      .then((clients) => {
        clients.forEach((client) => {
          try { client.postMessage({ type: "FARUKIYE_SW_UPDATED", version: "ist106" }); } catch (_) {}
        });
      })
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

  // Slow-WiFi Smart TV Protection: Cache-First for Supabase `tv-media` images/audio (NOT huge range videos) & local `tv-assets/`
  const isRemoteTvMedia = url.pathname.includes("/storage/v1/object/public/tv-media/")
    && !req.headers.get("range")
    && !/\.(mp4|webm)(\?|$)/i.test(url.pathname);
  const isLocalTvAsset = (url.origin === self.location.origin) && url.pathname.includes("/tv-assets/");

  if (isRemoteTvMedia || isLocalTvAsset) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit && !(req.mode === "cors" && hit.type === "opaque")) return hit;
        try {
          const netResp = isRemoteTvMedia
            ? await fetch(new Request(req.url, { mode: "cors", credentials: "omit" })).catch(() => fetch(req))
            : await fetch(req);
          if (netResp && (netResp.ok || netResp.type === "opaque")) {
            if (isRemoteTvMedia) {
              cache.keys().then((keys) => {
                keys.forEach((k) => {
                  try {
                    const ku = new URL(k.url);
                    if (ku.pathname === url.pathname && k.url !== req.url) {
                      cache.delete(k).catch(() => {});
                    }
                  } catch (_) {}
                });
              }).catch(() => {});
            }
            cache.put(req, netResp.clone()).catch(() => {});
          }
          return netResp;
        } catch (_) {
          return (await cache.match(req, { ignoreSearch: true })) || new Response("", { status: 503 });
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/rest/v1/") || url.pathname.includes("/functions/v1/")) return;

  event.respondWith(
    fetch(new Request(req, { cache: "no-cache" }))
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
          if (url.pathname.endsWith("/tv.html") || url.pathname.endsWith("tv.html")) {
            return (await caches.match("tv.html")) || new Response("Offline", { status: 503 });
          }
          return (await caches.match("index.html")) || (await caches.match("./"));
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});

self.addEventListener("push", (event) => {
  let payload = { title: "Jhenaidah Farukiye", body: "Yeni bir bildirim var.", tag: "farukiye-notif", renotify: true, urgent: false, url: "./" };
  if (event.data) {
    try { payload = { ...payload, ...event.data.json() }; }
    catch (_) { payload.body = event.data.text() || payload.body; }
  }
  const scopeBase = (self.registration && self.registration.scope) || self.location.href;
  const iconUrl = new URL("favicon-192x192.png?v=2", scopeBase).href;
  const badgeUrl = new URL("notif-badge.png?v=2", scopeBase).href;
  const targetUrl = new URL(payload.url || "./", scopeBase).href;
  const isUrgent = Boolean(payload.urgent) || String(payload.title || "").includes("ACİL DURUM");

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(payload.title || "Jhenaidah Farukiye", {
        body: payload.body, icon: iconUrl, badge: badgeUrl,
        tag: payload.tag || `farukiye-${Date.now()}`, renotify: true, silent: false,
        requireInteraction: isUrgent, timestamp: Date.now(),
        vibrate: isUrgent ? [350, 120, 350, 120, 450] : [220, 100, 220],
        data: { url: targetUrl, urgent: isUrgent }
      }),
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
        clients.forEach((client) => {
          try { client.postMessage({ type: "FARUKIYE_PUSH_RECEIVED", payload: { title: payload.title || "Jhenaidah Farukiye", body: payload.body || "", urgent: isUrgent } }); } catch (_) {}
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
      for (const client of clientList) { if ("focus" in client) return client.focus(); }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
