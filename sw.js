/* Knowledge v39 offline shell. API responses are never cached. */
const CACHE = "knowledge-v41";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/guestbook.html", "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v41", "/site.css?v=20261230-v41",
  "/styles.css?v=20261230-v41", "/write.css?v=20261230-v41", "/theme.css?v=20261230-v42",
  "/nav.css?v=20261230-v41", "/nav.js?v=20261230-v41",
  "/data.js?v=20261230-v41", "/posts.js?v=20261230-v41", "/sources.js?v=20261230-v41",
  "/works-data.js?v=20261230-v41", "/portfolio.js?v=20261230-v41", "/site.js?v=20261230-v41",
  "/app.js?v=20261230-v41", "/project.js?v=20261230-v41", "/write.js?v=20261230-v41",
  "/publish.js?v=20261230-v41", "/cloud.js?v=20261230-v41", "/site-boot.js?v=20261230-v41",
  "/hero.js?v=20261230-v41", "/particles.js?v=20261230-v42",
  "/assets/nature-lake.webp", "/assets/nature-forest.webp", "/assets/nature-coast.webp",
  "/assets/nature-ridge.webp", "/assets/og-cover.jpg", "/assets/icon-192.png",
  "/assets/interface-workspace.svg", "/assets/interface-radar.svg", "/assets/interface-shelf.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  const networkFirst = request.mode === "navigate" ||
    /\.(?:html|xml|webmanifest)$/.test(url.pathname) ||
    /(?:data|posts|sources|works-data)\.js$/.test(url.pathname);
  if (networkFirst) {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy));
      return response;
    }).catch(async () => (await caches.match(request)) || caches.match("/404.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached => {
    const network = fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => cached);
    return cached || network;
  }));
});
