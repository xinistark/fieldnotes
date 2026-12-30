/* Knowledge v39 offline shell. API responses are never cached. */
const CACHE = "knowledge-v39";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/guestbook.html", "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v39", "/site.css?v=20261230-v39",
  "/styles.css?v=20261230-v39", "/write.css?v=20261230-v39", "/theme.css?v=20261230-v39",
  "/nav.css?v=20261230-v39", "/nav.js?v=20261230-v39",
  "/data.js?v=20261230-v39", "/posts.js?v=20261230-v39", "/sources.js?v=20261230-v39",
  "/works-data.js?v=20261230-v39", "/portfolio.js?v=20261230-v39", "/site.js?v=20261230-v39",
  "/app.js?v=20261230-v39", "/project.js?v=20261230-v39", "/write.js?v=20261230-v39",
  "/publish.js?v=20261230-v39", "/cloud.js?v=20261230-v39", "/site-boot.js?v=20261230-v39",
  "/hero.js?v=20261230-v39",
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
