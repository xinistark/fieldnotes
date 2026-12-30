/* Knowledge v31 offline shell.
   HTML/data: network first. Versioned assets/images: stale while revalidate. */
const CACHE = "knowledge-v31";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v31", "/site.css?v=20261230-v31",
  "/styles.css?v=20261230-v31", "/write.css?v=20261230-v31", "/cosmos.css?v=20261230-v31",
  "/data.js?v=20261230-v31", "/posts.js?v=20261230-v31", "/sources.js?v=20261230-v31",
  "/portfolio.js?v=20261230-v31", "/site.js?v=20261230-v31", "/app.js?v=20261230-v31",
  "/project.js?v=20261230-v31", "/write.js?v=20261230-v31", "/publish.js?v=20261230-v31",
  "/nav.css?v=20261230-v31", "/nav.js?v=20261230-v31",
  "/lab.css?v=20261230-v31", "/lab.js?v=20261230-v31", "/nature.css?v=20261230-v31", "/perf.css?v=20261230-v31", "/observatory.css?v=20261230-v31", "/apple.css?v=20261230-v31", "/ocean.css?v=20261230-v31", "/ocean.js?v=20261230-v31", "/assets/ocean-tank.svg",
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
