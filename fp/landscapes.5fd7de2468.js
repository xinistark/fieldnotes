(function () {
  "use strict";
  const root = "/assets/landscapes/";
  const shots = {
    "lake-mist": { file: "lake-mist", alt: "雾中的湖面与松林倒影" },
    "lake-clear": { file: "lake-clear", alt: "山谷湖泊与倒映的山脊" },
    "forest-path": { file: "forest-path", alt: "雾气中的林间小路" },
    "peaks-snow": { file: "peaks-snow", alt: "覆雪的山峰与松林" },
    "river-mist": { file: "river-mist", alt: "雾中的山谷与峭壁" },
    "peaks-dawn": { file: "peaks-dawn", alt: "晨光中的群峰" },
    "lake-mirror": { file: "lake-mirror", alt: "湖面倒映的雪山" },
    "lake-winter": { file: "lake-winter", alt: "冬日湖面倒映的群山" },
    "lake-autumn": { file: "lake-autumn", alt: "秋日湖面倒映的山谷" }
  };
  const categories = {
    "科技与工程": "peaks-snow",
    "商业与产品": "lake-autumn",
    "经济与社会": "river-mist",
    "科学与自然": "lake-clear",
    "人与组织": "lake-mist",
    "文化与历史": "lake-winter"
  };
  const pages = {
    "/": "lake-mirror",
    "/blog": "lake-mist",
    "/explore": "forest-path",
    "/shelves": "peaks-snow",
    "/article": "lake-winter",
    "/works": "lake-clear",
    "/project": "lake-mirror",
    "/about": "peaks-dawn",
    "/guestbook": "lake-winter",
    "/write": "lake-mist",
    "/workspace": "peaks-snow",
    "/updates": "lake-autumn",
    "/404": "river-mist"
  };
  const src = (key, small) => root + (shots[key] || shots["lake-mirror"]).file + (small ? "-900" : "") + ".webp";
  const alt = key => (shots[key] || shots["lake-mirror"]).alt;
  const categoryKey = category => categories[category] || "lake-clear";

  window.KnowledgeLandscapes = { shots, categories, pages, src, alt, categoryKey };

  const path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  const pageKey = pages[path] || (path.indexOf("404") >= 0 ? "river-mist" : "lake-mirror");
  document.documentElement.style.setProperty("--landscape", "url('" + src(pageKey) + "')");
  document.body && document.body.setAttribute("data-landscape", pageKey);

  const explore = document.querySelector('[data-nav-pane="explore"] .k-nav-pane-media img');
  const shelves = document.querySelector('[data-nav-pane="shelves"] .k-nav-pane-media img');
  if (explore) { explore.src = src("lake-mist"); explore.alt = alt("lake-mist"); }
  if (shelves) { shelves.src = src("lake-winter"); shelves.alt = alt("lake-winter"); }

  const skipBanner = path === "/" || path === "/article" || path === "/project" || path === "/read";
  if (!skipBanner && document.querySelector("main") && !document.querySelector(".page-banner")) {
    const banner = document.createElement("figure");
    banner.className = "page-banner" + (path === "/write" ? " page-banner-short" : "") + (path === "/shelves" || path === "/shelves.html" ? " page-banner-books" : "");
    const img = document.createElement("img");
    img.src = src(pageKey);
    img.srcset = src(pageKey, true) + " 900w, " + src(pageKey) + " 1600w";
    img.sizes = "100vw";
    img.alt = alt(pageKey);
    img.decoding = "async";
    const copy = document.createElement("figcaption");
    copy.className = "page-banner-copy";
    banner.append(img, copy);
    const head = document.querySelector(".page-head");
    const modes = document.querySelector(".write-modes");
    const main = document.querySelector("main");
    main.parentNode.insertBefore(banner, modes || main);
    if (head) copy.append(head);
    else if (modes) copy.append(modes);
  }

  document.querySelectorAll(".site-footer, .pf-footer-bar, .footer").forEach(footer => {
    if (footer.querySelector(".photo-credit")) return;
    const credit = document.createElement("p");
    credit.className = "photo-credit";
    credit.innerHTML = '风景摄影：<a href="https://commons.wikimedia.org/wiki/User:Dreamy_Pixel">Dreamy Pixel</a>、<a href="https://commons.wikimedia.org/wiki/User:Argenberg">Vyacheslav Argenberg</a>（<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>）；诗页暮湖：<a href="https://commons.wikimedia.org/wiki/File:Lago_di_Calaita_Sunset_Reflection_(52530010188).jpg">Eric Kilby</a>（<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>）';
    footer.append(credit);
  });
})();
