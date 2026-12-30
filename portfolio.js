(function () {
  "use strict";
  const legacy = /^(#entry=|#(?:overview|radar|library|notes|tags|sources)(?:\?|$))/;
  if (legacy.test(location.hash)) {
    location.replace("workspace.html" + location.hash);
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
  const entryHref = entry => "article.html?id=" + encodeURIComponent(entry.id);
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

  /* Hero 底部 marquee：六大分类卡 + 每类一条精选导读，无缝循环 */
  const track = document.getElementById("pf-marquee-track");
  if (track) {
    const cards = [];
    CATEGORIES.forEach(category => {
      const list = byCategory(category);
      cards.push({
        href: "blog.html?category=" + encodeURIComponent(category),
        color: CATEGORY_COLORS[category],
        small: CATEGORY_EN[category],
        title: category,
        meta: list.length + " 条导读 · 进入书架 →"
      });
      if (list[0]) {
        cards.push({
          href: entryHref(list[0]),
          color: "#ffffff",
          small: "精选导读 · " + category,
          title: list[0].title,
          meta: list[0].source || ""
        });
      }
    });
    const buildSet = hidden => cards.map(card => {
      const a = el("a", "pf-marquee-card");
      a.href = card.href;
      a.style.setProperty("--cat", card.color);
      if (hidden) { a.setAttribute("aria-hidden", "true"); a.tabIndex = -1; }
      a.append(el("small", "", card.small), el("b", "", card.title), el("span", "", card.meta));
      return a;
    });
    track.append(...buildSet(false), ...buildSet(true));
  }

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
      body.append(
        el("h3", "", entry.title),
        el("p", "", entry.summary || ""),
        ...(entry.featured ? [el("span", "featured-badge", "编辑精选")] : []),
        el("div", "pf-gallery-meta",
          [entry.category || "知识导读", dateText(entry), entry.source || ""].filter(Boolean).join(" · "))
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
        ? [...featured, ...sorted.filter(entry => !featuredIds.has(entry.id))].slice(0, 12)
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

  /* 导航高亮 */
  const navLinks = [...document.querySelectorAll(".pf-nav-links a")];
  const sections = [...document.querySelectorAll("main > section[id], footer[id]")];
  function updateNavigation() {
    const position = window.scrollY + 160;
    let current = "home";
    sections.forEach(section => { if (section.offsetTop <= position) current = section.id; });
    navLinks.forEach(link => {
      if (link.hash === "#" + current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateNavigation, { passive: true });
  updateNavigation();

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
