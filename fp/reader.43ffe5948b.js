(function () {
  "use strict";
  const article = document.getElementById("reader-article");
  if (!article) return;
  const toc = document.getElementById("reader-toc");
  const params = new URLSearchParams(location.search);
  const bookId = params.get("book") || "";
  const KEY = "knowledge-reader";
  let book = null;
  let index = 0;
  let font = 20;
  let vertical = false;
  let saveTimer = 0;

  function loadState() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); }
    catch (e) { return {}; }
  }
  function saveState(patch) {
    const all = loadState();
    const cur = all[bookId] || {};
    all[bookId] = Object.assign(cur, patch);
    all.prefs = Object.assign(all.prefs || {}, patch.prefs || {});
    if (patch.prefs) all[bookId] = cur;
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  }
  function saveProgress() {
    if (!book) return;
    const all = loadState();
    all[bookId] = {
      chapter: book.chapters[index].id,
      scroll: vertical ? (article.scrollLeft || window.scrollX) : window.scrollY,
      vertical: vertical
    };
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  }

  function applyPrefs() {
    document.documentElement.style.setProperty("--reader-size", font + "px");
    document.body.classList.toggle("is-vertical", vertical);
    const btn = document.getElementById("toggle-vertical");
    btn.setAttribute("aria-pressed", vertical ? "true" : "false");
    btn.textContent = vertical ? "横排" : "竖排";
  }

  function chapterIndexById(id) {
    if (!id) return -1;
    return book.chapters.findIndex(function (c) { return c.id === id; });
  }

  function renderToc() {
    toc.innerHTML = "<p class=\"reader-toc-title\">目录</p>" + book.chapters.map(function (c, i) {
      return '<button type="button" data-i="' + i + '"' + (i === index ? ' aria-current="true"' : "") + ">" + c.title + "</button>";
    }).join("");
    toc.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        show(Number(btn.dataset.i), true);
        if (window.innerWidth <= 820) {
          toc.hidden = true;
          document.getElementById("toggle-toc").setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  function show(i, resetScroll) {
    index = Math.max(0, Math.min(book.chapters.length - 1, i));
    const ch = book.chapters[index];
    const paras = ch.paragraphs.map(function (p) {
      return p ? "<p>" + escapeHtml(p) + "</p>" : "<p class=\"reader-gap\"></p>";
    }).join("");
    const source = ch.source || book.source;
    article.innerHTML =
      '<p class="reader-book">' + escapeHtml(book.title) + (book.selection ? " · 节选" : "") + "</p>" +
      "<h1>" + escapeHtml(ch.title) + "</h1>" +
      '<div class="reader-body">' + paras + "</div>" +
      '<p class="reader-source">文本来源：<a href="' + source + '" rel="noopener noreferrer">' + escapeHtml(book.sourceLabel) + "</a>。原文属公版，本页转为简体。</p>";
    document.title = ch.title + " · " + book.title + " · Knowledge";
    document.getElementById("prev-chapter").disabled = index === 0;
    document.getElementById("next-chapter").disabled = index === book.chapters.length - 1;
    document.getElementById("chapter-pos").textContent = (index + 1) + " / " + book.chapters.length;
    renderToc();
    const url = new URL(location.href);
    url.searchParams.set("book", book.id);
    url.searchParams.set("chapter", ch.id);
    history.replaceState(null, "", url);
    if (resetScroll) window.scrollTo(0, 0);
    saveProgress();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  document.getElementById("font-dec").addEventListener("click", function () {
    font = Math.max(16, font - 1);
    applyPrefs();
    const all = loadState(); all.prefs = Object.assign(all.prefs || {}, { font: font });
    localStorage.setItem(KEY, JSON.stringify(all));
  });
  document.getElementById("font-inc").addEventListener("click", function () {
    font = Math.min(30, font + 1);
    applyPrefs();
    const all = loadState(); all.prefs = Object.assign(all.prefs || {}, { font: font });
    localStorage.setItem(KEY, JSON.stringify(all));
  });
  document.getElementById("toggle-vertical").addEventListener("click", function () {
    vertical = !vertical;
    applyPrefs();
    const all = loadState(); all.prefs = Object.assign(all.prefs || {}, { vertical: vertical });
    localStorage.setItem(KEY, JSON.stringify(all));
  });
  document.getElementById("toggle-toc").addEventListener("click", function () {
    const open = toc.hidden;
    toc.hidden = !open;
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.getElementById("prev-chapter").addEventListener("click", function () { show(index - 1, true); });
  document.getElementById("next-chapter").addEventListener("click", function () { show(index + 1, true); });
  window.addEventListener("scroll", function () {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveProgress, 180);
  }, { passive: true });
  window.addEventListener("pagehide", saveProgress);

  if (!bookId) {
    article.innerHTML = '<p class="reader-status">没有指定书籍。<a href="/shelves#books">回到书架</a></p>';
    return;
  }
  fetch("/books/" + encodeURIComponent(bookId) + ".json").then(function (r) {
    if (!r.ok) throw new Error("missing");
    return r.json();
  }).then(function (data) {
    book = data;
    const all = loadState();
    const prefs = all.prefs || {};
    if (prefs.font) font = prefs.font;
    if (typeof prefs.vertical === "boolean") vertical = prefs.vertical;
    applyPrefs();
    const saved = all[bookId];
    const wanted = params.get("chapter") || (saved && saved.chapter);
    let i = chapterIndexById(wanted);
    if (i < 0) i = 0;
    if (window.innerWidth > 820) toc.hidden = false;
    show(i, false);
    const restore = !params.get("chapter") && saved && saved.chapter === book.chapters[i].id;
    if (saved && (restore || params.get("chapter") === saved.chapter)) {
      requestAnimationFrame(function () { window.scrollTo(0, saved.scroll || 0); });
    }
  }).catch(function () {
    article.innerHTML = '<p class="reader-status">这本书暂时无法打开。<a href="/shelves#books">回到书架</a></p>';
  });
})();
