(function () {
  "use strict";
  const legacy = /^(#entry=|#(?:overview|radar|library|notes|tags|sources)(?:\?|$))/;
  if (legacy.test(location.hash)) {
    location.replace("/workspace" + location.hash);
    return;
  }
  if (location.hash === "#knowledge") {
    history.replaceState(null, "", "#collection");
  }

  const CATEGORIES = ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];
  const CATEGORY_COLORS = {
    "科技与工程": "#8fc2ff",
    "商业与产品": "#e6c37c",
    "经济与社会": "#b9d9ff",
    "科学与自然": "#dbe7f5",
    "人与组织": "#a9c6e8",
    "文化与历史": "#cbb27a"
  };
  const CATEGORY_EN = {
    "科技与工程": "TECH & ENGINEERING",
    "商业与产品": "BUSINESS & PRODUCT",
    "经济与社会": "ECONOMY & SOCIETY",
    "科学与自然": "SCIENCE & NATURE",
    "人与组织": "PEOPLE & TEAMS",
    "文化与历史": "CULTURE & HISTORY"
  };

  const entries = [
    ...(((window.FIELDNOTES_DATA || {}).entries) || []),
    ...(Array.isArray(window.FIELDNOTES_POSTS) ? window.FIELDNOTES_POSTS : [])
  ].filter((entry, index, rows) => entry && entry.id &&
    rows.findIndex(row => row && row.id === entry.id) === index);
  const published = entries.filter(e => e.published === true && e.id && e.title);
  const byCategory = category => published.filter(e => e.category === category);
  const entryHref = entry => "/article?id=" + encodeURIComponent(entry.id);
  const entryTime = entry => Date.parse(entry.capturedAt || entry.publishedAt || "") || 0;
  document.querySelectorAll("[data-site-count]").forEach(node => {
    node.textContent = node.dataset.siteCount === "categories"
      ? String(new Set(published.map(e => e.category).filter(Boolean)).size)
      : String(published.length);
  });
  const dateText = entry => {
    const when = new Date(entry.capturedAt || entry.publishedAt || "");
    return Number.isNaN(when.getTime()) ? "" :
      new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(when);
  };
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let revealObserver = null;
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  /* 个人收藏画廊：最近精选 + 分类筛选 */
  const gallery = document.getElementById("pf-gallery");
  const filtersBox = document.getElementById("pf-filters");
  const countBox = document.getElementById("pf-gallery-count");
  if (gallery && filtersBox) {
    const filterNames = ["全部", ...CATEGORIES];
    const buttons = filterNames.map(name => {
      const count = name === "全部" ? published.length : byCategory(name).length;
      const button = el("button", "pf-filter", name + " · " + count);
      button.type = "button";
      button.dataset.filter = name;
      button.setAttribute("aria-pressed", name === "全部" ? "true" : "false");
      button.addEventListener("click", () => renderGallery(name));
      filtersBox.append(button);
      return button;
    });

    function galleryCard(entry) {
      const card = el("a", "pf-gallery-card pf-reveal");
      card.href = entryHref(entry);
      card.style.setProperty("--cat", CATEGORY_COLORS[entry.category] || "#8fc2ff");
      const cover = el("div", "pf-gallery-cover", CATEGORY_EN[entry.category] || "KNOWLEDGE");
      cover.dataset.cat = entry.category || "";
      const body = el("div", "pf-gallery-body");
      const meta = el("div", "pf-gallery-meta");
      meta.append(
        el("span", "", entry.category || "知识导读"),
        el("span", "", dateText(entry)),
        ...(entry.source ? [el("span", "", entry.source)] : [])
      );
      body.append(
        el("h3", "", entry.title),
        el("p", "", entry.summary || ""),
        ...(entry.featured ? [el("span", "featured-badge", "编辑精选")] : []),
        meta
      );
      card.append(cover, body);
      return card;
    }

    function renderGallery(filter) {
      buttons.forEach(button =>
        button.setAttribute("aria-pressed", button.dataset.filter === filter ? "true" : "false"));
      const sorted = [...published].sort((a, b) => entryTime(b) - entryTime(a));
      const featured = sorted.filter(entry => entry.featured);
      const featuredIds = new Set(featured.map(entry => entry.id));
      const list = filter === "全部"
        ? [...featured, ...sorted.filter(entry => !featuredIds.has(entry.id))].slice(0, 6)
        : byCategory(filter);
      gallery.replaceChildren(...list.map(galleryCard));
      if (countBox) {
        countBox.textContent = filter === "全部"
          ? "编辑精选与最近更新 " + list.length + " 条 · 全部 " + published.length + " 条在博客"
          : "「" + filter + "」共 " + list.length + " 条导读";
      }
      observeReveals(gallery.querySelectorAll(".pf-reveal"));
    }
    renderGallery("全部");
  }

  /* 滚动 reveal */
  function observeReveals(nodes) {
    if (!("IntersectionObserver" in window) || motionPreference.matches) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(items => {
        for (const item of items) {
          if (item.isIntersecting) {
            item.target.classList.remove("pf-awaiting");
            revealObserver.unobserve(item.target);
          }
        }
      }, { threshold: .06, rootMargin: "0px 0px -6% 0px" });
    }
    nodes.forEach(node => {
      node.classList.add("pf-awaiting");
      revealObserver.observe(node);
    });
  }
  observeReveals(document.querySelectorAll("main .pf-reveal:not(.pf-gallery-card)"));
  motionPreference.addEventListener("change", () => {
    if (!motionPreference.matches) return;
    document.querySelectorAll(".pf-awaiting").forEach(node => node.classList.remove("pf-awaiting"));
    if (revealObserver) revealObserver.disconnect();
  });
})();
