/* Knowledge v32 offline shell.
   HTML/data: network first. Versioned assets/images: stale while revalidate. */
const CACHE = "knowledge-v32";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v32", "/site.css?v=20261230-v32",
  "/styles.css?v=20261230-v32", "/write.css?v=20261230-v32", "/cosmos.css?v=20261230-v32",
  "/data.js?v=20261230-v32", "/posts.js?v=20261230-v32", "/sources.js?v=20261230-v32",
  "/portfolio.js?v=20261230-v32", "/site.js?v=20261230-v32", "/app.js?v=20261230-v32",
  "/project.js?v=20261230-v32", "/write.js?v=20261230-v32", "/publish.js?v=20261230-v32",
  "/nav.css?v=20261230-v32", "/nav.js?v=20261230-v32",
  "/lab.css?v=20261230-v32", "/lab.js?v=20261230-v32", "/nature.css?v=20261230-v32", "/perf.css?v=20261230-v32", "/observatory.css?v=20261230-v32", "/apple.css?v=20261230-v32", "/ocean.css?v=20261230-v32", "/ocean.js?v=20261230-v32", "/assets/ocean-tank.svg",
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
