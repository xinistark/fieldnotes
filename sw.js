/* Knowledge v34 offline shell.
   HTML/data: network first. Versioned assets/images: stale while revalidate. */
const CACHE = "knowledge-v34";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v34", "/site.css?v=20261230-v34",
  "/styles.css?v=20261230-v34", "/write.css?v=20261230-v34", "/cosmos.css?v=20261230-v34",
  "/data.js?v=20261230-v34", "/posts.js?v=20261230-v34", "/sources.js?v=20261230-v34",
  "/portfolio.js?v=20261230-v34", "/site.js?v=20261230-v34", "/app.js?v=20261230-v34",
  "/project.js?v=20261230-v34", "/write.js?v=20261230-v34", "/publish.js?v=20261230-v34",
  "/nav.css?v=20261230-v34", "/nav.js?v=20261230-v34",
  "/lab.css?v=20261230-v34", "/lab.js?v=20261230-v34", "/nature.css?v=20261230-v34", "/perf.css?v=20261230-v34", "/observatory.css?v=20261230-v34", "/apple.css?v=20261230-v34", "/ocean.css?v=20261230-v34", "/ocean.js?v=20261230-v34", "/motion.css?v=20261230-v34", "/motion.js?v=20261230-v34", "/assets/ocean-tank.svg",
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
