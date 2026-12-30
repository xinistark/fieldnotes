/* Knowledge v36 offline shell.
   HTML/data: network first. Versioned assets/images: stale while revalidate. */
const CACHE = "knowledge-v36";
const CORE = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  "/portfolio.css?v=20261230-v36", "/site.css?v=20261230-v36",
  "/styles.css?v=20261230-v36", "/write.css?v=20261230-v36", "/cosmos.css?v=20261230-v36",
  "/data.js?v=20261230-v36", "/posts.js?v=20261230-v36", "/sources.js?v=20261230-v36",
  "/portfolio.js?v=20261230-v36", "/site.js?v=20261230-v36", "/app.js?v=20261230-v36",
  "/project.js?v=20261230-v36", "/write.js?v=20261230-v36", "/publish.js?v=20261230-v36",
  "/nav.css?v=20261230-v36", "/nav.js?v=20261230-v36",
  "/lab.css?v=20261230-v36", "/lab.js?v=20261230-v36", "/nature.css?v=20261230-v36", "/perf.css?v=20261230-v36", "/observatory.css?v=20261230-v36", "/apple.css?v=20261230-v36", "/ocean.css?v=20261230-v36", "/ocean.js?v=20261230-v36", "/motion.css?v=20261230-v36", "/motion.js?v=20261230-v36", "/assets/deep-sea.svg",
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
