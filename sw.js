/* Knowledge offline shell. API responses are never cached. */
const CACHE = "knowledge-v59";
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
  "/fp/home.3596ffb032.css",
  "/fp/page.1986f86ea2.css",
  "/fp/write.d1dd6764c2.css",
  "/fp/workspace.bc552ae9e1.css",
  "/fp/app.c72c8dd71e.js",
  "/fp/cloud.810bdb091d.js",
  "/fp/data.cef2de0e8e.js",
  "/fp/hero.460e1c0ffa.js",
  "/fp/landscapes.ac0178939a.js",
  "/fp/nav.27407630fa.js",
  "/fp/particles.135f6091b4.js",
  "/fp/portfolio.5e4eba1ff4.js",
  "/fp/posts.35f1e79d0a.js",
  "/fp/project.97eabbe818.js",
  "/fp/publish.325df7d381.js",
  "/fp/site-boot.31dcec72c0.js",
  "/fp/site.50e484cee2.js",
  "/fp/sources.6a33926838.js",
  "/fp/works-data.db75b086d7.js",
  "/fp/write.4327f06645.js",
  "/fp/books.48d4a0f503.js",
  "/fp/reader.0f83957e85.js",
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
  "/assets/books/caigen.webp",
  "/assets/books/chuanxi.webp",
  "/assets/books/daodejing.webp",
  "/assets/books/lunyu.webp",
  "/assets/books/mengxi.webp",
  "/assets/books/qimin.webp",
  "/assets/books/shiji.webp",
  "/assets/books/shijing.webp",
  "/assets/books/sunzi.webp",
  "/assets/books/tangshi.webp",
  "/assets/books/tiangong.webp",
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
