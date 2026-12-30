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
    "科技与工程": "#8fbfa8",
    "商业与产品": "#d4b483",
    "经济与社会": "#c5d4cc",
    "科学与自然": "#7fa892",
    "人与组织": "#b7c4b0",
    "文化与历史": "#c4a574"
  };
  const CATEGORY_EN = {
    "科技与工程": "TECH & ENGINEERING",
    "商业与产品": "BUSINESS & PRODUCT",
    "经济与社会": "ECONOMY & SOCIETY",
    "科学与自然": "SCIENCE & NATURE",
    "人与组织": "PEOPLE & TEAMS",
    "文化与历史": "CULTURE & HISTORY"
  };

  function collectPublished() {
    const rows = [
      ...(((window.FIELDNOTES_DATA || {}).entries) || []),
      ...(Array.isArray(window.FIELDNOTES_POSTS) ? window.FIELDNOTES_POSTS : [])
    ].filter((entry, index, list) => entry && entry.id &&
      list.findIndex(item => item && item.id === entry.id) === index);
    return rows.filter(entry => entry.published === true && entry.id && entry.title);
  }
  let published = collectPublished();
  const byCategory = category => published.filter(entry => entry.category === category);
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

  /* 知识索引：按书架列出全部公开导读，整卡进入文章 */
  const gallery = document.getElementById("pf-gallery");
  const filtersBox = document.getElementById("pf-filters");
  const countBox = document.getElementById("pf-gallery-count");
  if (gallery && filtersBox) {
    let currentFilter = "全部";
    const categoryHref = category => "/blog?category=" + encodeURIComponent(category);

    function indexItem(entry) {
      const card = el("a", "pf-index-item");
      card.href = entryHref(entry);
      card.style.setProperty("--cat", CATEGORY_COLORS[entry.category] || "#8fbfa8");
      const head = el("div", "pf-index-item-head");
      head.append(el("h3", "", entry.title));
      if (entry.featured) head.append(el("span", "featured-badge", "编辑精选"));
      const meta = el("p", "pf-index-meta");
      meta.textContent = [dateText(entry), entry.source || "", entry.category || "知识导读"].filter(Boolean).join(" · ");
      const land = window.KnowledgeLandscapes;
      if (land) {
        const cover = el("span", "pf-index-cover");
        cover.style.setProperty("--cover", "url('" + land.src(land.categoryKey(entry.category), true) + "')");
        cover.setAttribute("aria-hidden", "true");
        card.append(cover);
      }
      const copy = el("span", "pf-index-copy");
      copy.append(head, meta);
      if (entry.summary) copy.append(el("p", "pf-index-summary", entry.summary));
      const points = Array.isArray(entry.points) ? entry.points.filter(Boolean).slice(0, 2) : [];
      if (points.length) {
        const list = el("ul", "pf-index-points");
        points.forEach(point => list.append(el("li", "", point)));
        copy.append(list);
      }
      const tags = Array.isArray(entry.tags) ? entry.tags.filter(Boolean).slice(0, 4) : [];
      if (tags.length) {
        const tagRow = el("p", "pf-index-tags");
        tags.forEach(tag => tagRow.append(el("span", "", tag)));
        copy.append(tagRow);
      }
      card.append(copy);
      return card;
    }

    function shelfSection(category, items) {
      const section = el("section", "pf-shelf");
      section.id = "shelf-" + category;
      const head = el("a", "pf-shelf-head");
      head.href = categoryHref(category);
      head.append(
        el("strong", "", category),
        el("span", "", items.length + " 条 · 查看该书架")
      );
      const list = el("div", "pf-shelf-list");
      items.forEach(entry => list.append(indexItem(entry)));
      section.append(head, list);
      return section;
    }

    function renderFilters() {
      const names = ["全部", ...CATEGORIES];
      const extras = [...new Set(published.map(entry => entry.category).filter(name => name && !CATEGORIES.includes(name)))];
      filtersBox.replaceChildren(...[...names, ...extras].map(name => {
        const count = name === "全部" ? published.length : byCategory(name).length;
        const button = el("button", "pf-filter", name + " · " + count);
        button.type = "button";
        button.dataset.filter = name;
        button.setAttribute("aria-pressed", name === currentFilter ? "true" : "false");
        button.addEventListener("click", () => renderGallery(name));
        return button;
      }));
    }

    function renderGallery(filter) {
      currentFilter = filter || "全部";
      published = collectPublished();
      renderFilters();
      const groups = currentFilter === "全部"
        ? [...CATEGORIES, ...new Set(published.map(entry => entry.category).filter(name => name && !CATEGORIES.includes(name)))]
        : [currentFilter];
      const sections = groups.map(category => {
        const items = byCategory(category).sort((a, b) => entryTime(b) - entryTime(a));
        return items.length ? shelfSection(category, items) : null;
      }).filter(Boolean);
      gallery.replaceChildren(...sections);
      if (countBox) {
        countBox.textContent = currentFilter === "全部"
          ? "共 " + published.length + " 条公开内容，按六个书架排列。点任意一条进入文章。"
          : "「" + currentFilter + "」共 " + byCategory(currentFilter).length + " 条。点分类标题可打开博客中的该书架。";
      }
    }

    renderGallery("全部");
    const refresh = () => renderGallery(currentFilter);
    if (window.KnowledgeCloud && window.KnowledgeCloud.state && window.KnowledgeCloud.state.ready) {
      Promise.resolve(window.KnowledgeCloud.state.ready).then(refresh).catch(() => {});
    }
    window.addEventListener("knowledge:cloud-ready", refresh);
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
