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
  let drag = null;
  const library = document.getElementById("books") || carousel;
  const controls = [carousel, filters, activeBox];
  const AUTO_MS = 3500;
  const RESUME_MS = 3000;
  let hovered = false;
  let focused = false;
  let holding = false;
  let pointerInput = false;
  let inView = !("IntersectionObserver" in window);
  let cooldownUntil = 0;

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
    el.setAttribute("aria-label", "打开" + book.title);
    const cover = '/assets/books/' + book.id;
    el.innerHTML =
      '<span class="book-3d">' +
        '<span class="book-pages" aria-hidden="true"></span>' +
        '<span class="book-cover book-cover-photo">' +
          '<picture><source srcset="' + cover + '.webp" type="image/webp"><img src="' + cover + '.jpg" alt="" draggable="false"></picture>' +
        '</span>' +
      '</span>' +
      '<span class="book-reflect" aria-hidden="true"><img src="' + cover + '.webp" alt="" draggable="false"></span>';
    el.addEventListener("click", function (event) {
      if (carousel.dataset.dragged === "1") {
        event.preventDefault();
        return;
      }
      const i = Number(el.dataset.index);
      location.href = readHref(books[i]);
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
      const gap = mobile ? (d > 0 ? 156 : 108) : 214;
      const x = d * gap;
      const z = -ad * (mobile ? 80 : 150);
      const rot = Math.max(-48, Math.min(48, -d * (mobile ? 28 : 42)));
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
    if (timer) clearTimeout(timer);
    timer = 0;
  }
  function blocked() {
    return reduced.matches || books.length < 2 || hovered || focused || holding || document.hidden || !inView;
  }
  function syncAuto() {
    const wait = cooldownUntil - Date.now();
    activeBox.setAttribute("aria-live", blocked() || wait > 0 ? "polite" : "off");
    if (blocked()) {
      stopAuto();
      carousel.dataset.autoplay = "paused";
      return;
    }
    if (timer) return;
    carousel.dataset.autoplay = wait > 0 ? "waiting" : "playing";
    if (wait > 0) {
      timer = setTimeout(function () {
        timer = 0;
        // Let the reader see the book for a moment before advancing again.
        if (blocked()) { syncAuto(); return; }
        carousel.dataset.autoplay = "playing";
        activeBox.setAttribute("aria-live", "off");
        timer = setTimeout(autoTick, AUTO_MS - RESUME_MS);
      }, wait);
      return;
    }
    timer = setTimeout(autoTick, AUTO_MS);
  }
  function autoTick() {
    timer = 0;
    if (!blocked()) go(1);
    syncAuto();
  }
  function restartAuto(delay) {
    stopAuto();
    cooldownUntil = Date.now() + (delay == null ? RESUME_MS : delay);
    syncAuto();
  }
  function pauseTemporarily() {
    restartAuto(RESUME_MS);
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

  library.addEventListener("pointerdown", function (e) {
    pointerInput = true;
    if (!controls.some(function (c) { return c.contains(e.target); })) return;
    holding = true;
    focused = false;
    stopAuto();
    syncAuto();
  }, true);
  document.addEventListener("pointerdown", function (e) {
    pointerInput = true;
    if (focused && !controls.some(function (c) { return c.contains(e.target); })) {
      focused = false;
      restartAuto(RESUME_MS);
    }
  }, true);
  document.addEventListener("keydown", function () {
    pointerInput = false;
  }, true);

  carousel.addEventListener("pointerdown", function (e) {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    carousel.dataset.dragged = "0";
    pauseTemporarily();
  });
  window.addEventListener("pointerup", function (e) {
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag = null;
      if (Math.abs(dx) > 12) carousel.dataset.dragged = "1";
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }
    if (holding) {
      holding = false;
      restartAuto(RESUME_MS);
    }
  });
  function cancelPointer() {
    drag = null;
    if (holding) {
      holding = false;
      restartAuto(RESUME_MS);
    }
  }
  window.addEventListener("pointercancel", cancelPointer);
  window.addEventListener("blur", cancelPointer);

  controls.forEach(function (control) {
    control.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      hovered = true;
      syncAuto();
    });
    control.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || hovered) return;
      hovered = true;
      syncAuto();
    });
    control.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      hovered = false;
      restartAuto(RESUME_MS);
    });
    control.addEventListener("focusin", function () {
      if (pointerInput) return;
      focused = true;
      syncAuto();
    });
    control.addEventListener("focusout", function (e) {
      if (e.relatedTarget && controls.some(function (c) { return c.contains(e.relatedTarget); })) return;
      if (!focused) return;
      focused = false;
      restartAuto(RESUME_MS);
    });
    control.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") {
        focused = true;
        syncAuto();
      }
    });
  });

  function onVisibility() {
    if (document.hidden || !inView) syncAuto();
    else restartAuto(RESUME_MS);
  }
  document.addEventListener("visibilitychange", onVisibility);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      const entry = entries[entries.length - 1];
      const visible = entry.isIntersecting && entry.intersectionRatio > 0;
      if (visible === inView) return;
      inView = visible;
      if (visible) {
        stopAuto();
        syncAuto();
      } else syncAuto();
    }, { threshold: 0.1 });
    observer.observe(carousel);
  }

  window.addEventListener("resize", layout);
  reduced.addEventListener("change", function () {
    carousel.classList.toggle("is-reduced", reduced.matches);
    stopAuto();
    syncAuto();
  });
  if (reduced.matches) carousel.classList.add("is-reduced");

  fetch("/books/catalog.json").then(function (r) { return r.json(); }).then(function (data) {
    catalog = data;
    buildFilters();
    setShelf("全部");
    syncAuto();
  }).catch(function () {
    activeBox.innerHTML = "<p>书籍暂时无法载入。</p>";
  });
})();
