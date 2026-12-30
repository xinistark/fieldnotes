/* Knowledge v29 offline shell.
   HTML/data: network first. Versioned assets/images: stale while revalidate. */
const CACHE = "knowledge-v29";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v29", "/site.css?v=20261230-v29",
  "/styles.css?v=20261230-v29", "/write.css?v=20261230-v29", "/cosmos.css?v=20261230-v29",
  "/data.js?v=20261230-v29", "/posts.js?v=20261230-v29", "/sources.js?v=20261230-v29",
  "/portfolio.js?v=20261230-v29", "/site.js?v=20261230-v29", "/app.js?v=20261230-v29",
  "/project.js?v=20261230-v29", "/write.js?v=20261230-v29", "/publish.js?v=20261230-v29",
  "/nav.css?v=20261230-v29", "/nav.js?v=20261230-v29",
  "/lab.css?v=20261230-v29", "/lab.js?v=20261230-v29", "/nature.css?v=20261230-v29", "/perf.css?v=20261230-v29", "/observatory.css?v=20261230-v29", "/apple.css?v=20261230-v29", "/ocean.css?v=20261230-v29", "/assets/ocean-cube.svg",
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
