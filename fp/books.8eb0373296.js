(function () {
  "use strict";
  const stage = document.getElementById("book-stage");
  if (!stage) return;
  const carousel = document.getElementById("book-carousel");
  const filters = document.getElementById("book-filters");
  const activeBox = document.getElementById("book-active");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tones = {
    "科技与工程": ["#1c2a33", "#8fb4c4"],
    "商业与产品": ["#2a2418", "#d7b57a"],
    "经济与社会": ["#2a1e1c", "#d7a08a"],
    "科学与自然": ["#17261f", "#9dcaa8"],
    "人与组织": ["#241c2a", "#cbb6d8"],
    "文化与历史": ["#2a2118", "#e0c48a"]
  };
  let catalog = [];
  let books = [];
  let active = 0;
  let shelf = "全部";
  let timer = 0;
  let paused = false;
  let drag = null;

  function progress(id) {
    try {
      const all = JSON.parse(localStorage.getItem("knowledge-reader") || "{}");
      return all[id] || null;
    } catch (e) { return null; }
  }

  function readHref(book) {
    const saved = progress(book.id);
    const chapter = saved && saved.chapter ? "&chapter=" + encodeURIComponent(saved.chapter) : "";
    return "/read?book=" + encodeURIComponent(book.id) + chapter;
  }

  function cover(book, index) {
    const tone = tones[book.shelf] || ["#1b1b1b", "#d7c39a"];
    const el = document.createElement("button");
    el.type = "button";
    el.className = "book-card";
    el.dataset.index = String(index);
    el.setAttribute("aria-label", book.title);
    el.innerHTML =
      '<span class="book-3d">' +
        '<span class="book-spine" aria-hidden="true"></span>' +
        '<span class="book-pages" aria-hidden="true"></span>' +
        '<span class="book-cover" style="--cover:' + tone[0] + ';--ink:' + tone[1] + '">' +
          '<span class="book-cover-era">' + book.era + '</span>' +
          '<span class="book-cover-title">' + book.title + '</span>' +
          '<span class="book-cover-author">' + book.author + '</span>' +
        '</span>' +
      '</span>' +
      '<span class="book-reflect" aria-hidden="true"><span class="book-cover" style="--cover:' + tone[0] + ';--ink:' + tone[1] + '">' +
        '<span class="book-cover-title">' + book.title + '</span>' +
      '</span></span>';
    el.addEventListener("click", function () {
      const i = Number(el.dataset.index);
      if (i === active) location.href = readHref(books[active]);
      else {
        active = i;
        render();
        pauseTemporarily();
      }
    });
    return el;
  }

  function shortest(i) {
    const n = books.length;
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  }

  function layout() {
    const mobile = window.innerWidth <= 640;
    const cards = stage.querySelectorAll(".book-card");
    const limit = mobile ? 2 : 3;
    cards.forEach(function (card, i) {
      const d = shortest(i);
      const ad = Math.abs(d);
      const gap = mobile ? 72 : 156;
      const x = d * gap;
      const z = -ad * (mobile ? 80 : 150);
      const rot = Math.max(-62, Math.min(62, -d * (mobile ? 46 : 52)));
      const scale = d === 0 ? 1 : Math.max(0.68, 0.9 - (ad - 1) * 0.08);
      const hidden = ad > limit;
      card.style.transform = "translate(-50%, -50%) translateX(" + x + "px) translateZ(" + z + "px) rotateY(" + rot + "deg) scale(" + scale + ")";
      card.style.opacity = hidden ? "0" : String(Math.max(0.42, 1 - ad * 0.16));
      card.style.filter = d === 0 ? "none" : "brightness(" + Math.max(0.62, 0.92 - ad * 0.08) + ")";
      card.style.zIndex = String(20 - ad);
      card.style.pointerEvents = hidden ? "none" : "auto";
      card.classList.toggle("is-active", d === 0);
      card.setAttribute("aria-hidden", hidden ? "true" : "false");
      card.tabIndex = d === 0 ? 0 : -1;
    });
  }

  function renderMeta() {
    const book = books[active];
    if (!book) {
      activeBox.innerHTML = "<p>这一架暂时没有书。</p>";
      return;
    }
    const saved = progress(book.id);
    const label = saved ? "继续阅读" : "开始阅读";
    activeBox.innerHTML =
      '<p class="book-active-kicker">' + book.shelf + (book.selection ? " · 节选" : "") + '</p>' +
      '<h3>' + book.title + '</h3>' +
      '<p class="book-active-meta">' + book.author + ' · ' + book.era + '</p>' +
      '<p class="book-active-blurb">' + book.blurb + '</p>' +
      '<a class="book-read" href="' + readHref(book) + '">' + label + '</a>';
  }

  function render() {
    stage.innerHTML = "";
    books.forEach(function (book, i) { stage.appendChild(cover(book, i)); });
    layout();
    renderMeta();
  }

  function go(step) {
    if (!books.length) return;
    active = (active + step + books.length) % books.length;
    layout();
    renderMeta();
  }

  function setShelf(name) {
    shelf = name;
    books = name === "全部" ? catalog.slice() : catalog.filter(function (b) { return b.shelf === name; });
    active = 0;
    filters.querySelectorAll("button").forEach(function (btn) {
      const on = btn.dataset.shelf === name;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    render();
  }

  function buildFilters() {
    const names = ["全部"];
    catalog.forEach(function (b) { if (names.indexOf(b.shelf) < 0) names.push(b.shelf); });
    filters.innerHTML = "";
    names.forEach(function (name) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "book-filter";
      btn.dataset.shelf = name;
      btn.setAttribute("role", "tab");
      btn.textContent = name;
      btn.addEventListener("click", function () { setShelf(name); pauseTemporarily(); });
      filters.appendChild(btn);
    });
  }

  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = 0;
  }
  function startAuto() {
    stopAuto();
    if (reduced.matches || paused || books.length < 2) return;
    timer = setInterval(function () { go(1); }, 5200);
  }
  function pauseTemporarily() {
    paused = true;
    stopAuto();
    clearTimeout(pauseTemporarily.t);
    pauseTemporarily.t = setTimeout(function () {
      paused = false;
      startAuto();
    }, 9000);
  }

  document.querySelector(".book-prev").addEventListener("click", function () { go(-1); pauseTemporarily(); });
  document.querySelector(".book-next").addEventListener("click", function () { go(1); pauseTemporarily(); });
  carousel.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); pauseTemporarily(); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); pauseTemporarily(); }
    if (e.key === "Enter" && books[active]) location.href = readHref(books[active]);
  });
  carousel.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) && Math.abs(e.deltaY) < 8) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    e.preventDefault();
    const now = Date.now();
    if (now - (carousel._wheelAt || 0) < 420) return;
    carousel._wheelAt = now;
    go(delta > 0 ? 1 : -1);
    pauseTemporarily();
  }, { passive: false });

  carousel.addEventListener("pointerdown", function (e) {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    pauseTemporarily();
  });
  carousel.addEventListener("pointerup", function (e) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  });
  carousel.addEventListener("pointercancel", function () { drag = null; });
  carousel.addEventListener("mouseenter", function () { paused = true; stopAuto(); });
  carousel.addEventListener("mouseleave", function () { paused = false; startAuto(); });
  window.addEventListener("resize", layout);
  reduced.addEventListener("change", function () {
    carousel.classList.toggle("is-reduced", reduced.matches);
    startAuto();
  });
  if (reduced.matches) carousel.classList.add("is-reduced");

  fetch("/books/catalog.json").then(function (r) { return r.json(); }).then(function (data) {
    catalog = data;
    buildFilters();
    setShelf("全部");
    startAuto();
  }).catch(function () {
    activeBox.innerHTML = "<p>书籍暂时无法载入。</p>";
  });
})();
