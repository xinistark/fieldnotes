/* Knowledge offline shell. API responses are never cached. */
const CACHE = "knowledge-v57";
/* fp:start */
const CORE = [
  "/",
  "/index.html",
  "/blog.html",
  "/article.html",
  "/works.html",
  "/about.html",
  "/guestbook.html",
  "/project.html",
  "/updates.html",
  "/workspace.html",
  "/write.html",
  "/404.html",
  "/fp/home.44ceba7a43.css",
  "/fp/page.081f994c8e.css",
  "/fp/write.71eff6cb8c.css",
  "/fp/workspace.2cae6a07de.css",
  "/fp/app.89f43248e7.js",
  "/fp/cloud.2fd742cd2c.js",
  "/fp/data.9d4951b009.js",
  "/fp/hero.ec24eb6e62.js",
  "/fp/landscapes.5fd7de2468.js",
  "/fp/nav.ff8f8eb7a2.js",
  "/fp/particles.73ef708610.js",
  "/fp/portfolio.df7dcc1abb.js",
  "/fp/posts.8436fb93c4.js",
  "/fp/project.e772bee81b.js",
  "/fp/publish.2907ec73d5.js",
  "/fp/site-boot.e880f36a55.js",
  "/fp/site.b31c6e67f3.js",
  "/fp/sources.4777975687.js",
  "/fp/works-data.eab3751681.js",
  "/fp/write.50c61bf5ca.js",
  "/fp/books.05f0a0da66.js",
  "/fp/reader.43ffe5948b.js",
  "/assets/landscapes/lake-mirror.webp",
  "/assets/landscapes/forest-path.webp",
  "/assets/landscapes/river-mist.webp",
  "/assets/landscapes/peaks-snow.webp",
  "/assets/landscapes/lake-dusk.webp",
  "/assets/fonts/poem-wenkai.woff2",
  "/assets/og-cover.jpg",
  "/shelves",
  "/shelves.html",
  "/read",
  "/read.html",
  "/books/caigen.json",
  "/books/catalog.json",
  "/books/chuanxi.json",
  "/books/daodejing.json",
  "/books/lunyu.json",
  "/books/mengxi.json",
  "/books/qimin.json",
  "/books/shiji.json",
  "/books/shijing.json",
  "/books/sunzi.json",
  "/books/tangshi.json",
  "/books/tiangong.json",
  "/books/zhuangzi.json",
  "/assets/books/caigen.jpg",
  "/assets/books/caigen.webp",
  "/assets/books/chuanxi.jpg",
  "/assets/books/chuanxi.webp",
  "/assets/books/daodejing.jpg",
  "/assets/books/daodejing.webp",
  "/assets/books/lunyu.jpg",
  "/assets/books/lunyu.webp",
  "/assets/books/mengxi.jpg",
  "/assets/books/mengxi.webp",
  "/assets/books/qimin.jpg",
  "/assets/books/qimin.webp",
  "/assets/books/shiji.jpg",
  "/assets/books/shiji.webp",
  "/assets/books/shijing.jpg",
  "/assets/books/shijing.webp",
  "/assets/books/sunzi.jpg",
  "/assets/books/sunzi.webp",
  "/assets/books/tangshi.jpg",
  "/assets/books/tangshi.webp",
  "/assets/books/tiangong.jpg",
  "/assets/books/tiangong.webp",
  "/assets/books/zhuangzi.jpg",
  "/assets/books/zhuangzi.webp",
  "/assets/icon-192.png"
];
/* fp:end */
const HASHED = /\/fp\/[^/]+\.[a-f0-9]{10}\.(?:css|js)$/;

function contentType(response) {
  return (response.headers.get("content-type") || "").toLowerCase();
}

function cacheable(request, response) {
  if (!response || !response.ok || response.type === "opaque") return false;
  const path = new URL(request.url).pathname;
  const type = contentType(response);
  if (path.endsWith(".css")) return type.includes("text/css");
  if (path.endsWith(".js")) return type.includes("javascript") || type.includes("ecmascript");
  if (request.mode === "navigate" || path.endsWith(".html") || path === "/") return type.includes("text/html");
  if (path.endsWith(".webp") || path.endsWith(".png") || path.endsWith(".jpg") || path.endsWith(".jpeg") || path.endsWith(".svg")) {
    return type.startsWith("image/");
  }
  if (path.endsWith(".webmanifest")) return type.includes("manifest") || type.includes("json");
  if (path.endsWith(".xml")) return type.includes("xml") || type.includes("text/");
  if (path.endsWith(".json")) return type.includes("json");
  return false;
}

async function put(request, response) {
  if (!cacheable(request, response)) return;
  const cache = await caches.open(CACHE);
  await cache.put(request, response.clone());
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async url => {
      const response = await fetch(url, { cache: "reload" });
      const request = new Request(url);
      if (cacheable(request, response)) await cache.put(request, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (request.headers.has("range") || /\.(?:mp4|webm|m4a|mp3)$/i.test(url.pathname)) return;

  if (HASHED.test(url.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached && cacheable(request, cached)) return cached;
      try {
        const response = await fetch(request);
        await put(request, response);
        return response;
      } catch (error) {
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      await put(request, response);
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached && cacheable(request, cached)) return cached;
      if (request.mode === "navigate") {
        const fallback = await caches.match("/404.html");
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
