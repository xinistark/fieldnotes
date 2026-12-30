/* Knowledge v22 offline shell.
   HTML/data: network first. Versioned assets/images: stale while revalidate. */
const CACHE = "knowledge-v22";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v22", "/site.css?v=20261230-v22",
  "/styles.css?v=20261230-v22", "/write.css?v=20261230-v22",
  "/fx.css?v=20261230-v22", "/cosmos.css?v=20261230-v22",
  "/data.js?v=20261230-v22", "/posts.js?v=20261230-v22", "/sources.js?v=20261230-v22",
  "/portfolio.js?v=20261230-v22", "/site.js?v=20261230-v22", "/app.js?v=20261230-v22",
  "/project.js?v=20261230-v22", "/write.js?v=20261230-v22", "/publish.js?v=20261230-v22",
  "/fx.js?v=20261230-v22", "/cosmos.js?v=20261230-v22",
  "/nav.css?v=20261230-v22", "/nav.js?v=20261230-v22",
  "/lab.css?v=20261230-v22", "/lab.js?v=20261230-v22", "/nature.css?v=20261230-v22", "/perf.css?v=20261230-v22",
  "/assets/nature-ridge.svg", "/assets/nature-forest.svg", "/assets/nature-lake.svg",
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
  const networkFirst = request.mode === "navigate" ||
    /\.(?:html|xml|webmanifest)$/.test(url.pathname) ||
    /(?:data|posts|sources)\.js$/.test(url.pathname);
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
