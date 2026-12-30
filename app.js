(function () {
  "use strict";
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 7-7"/><circle cx="12" cy="12" r="1"/>',
    book: '<path d="M4 5.5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5v13c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5zM12 7v13"/>',
    tag: '<path d="m3 12 9-9h8v8l-9 10z"/><circle cx="16.5" cy="6.5" r="1.3"/>',
    flow: '<rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v5a3 3 0 0 0 3 3H14M10 6h5a3 3 0 0 1 3 3v6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    box: '<path d="m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"/>',
    flask: '<path d="M9 3h6m-5 0v7L4.5 19a1.3 1.3 0 0 0 1.2 2h12.6a1.3 1.3 0 0 0 1.2-2L14 10V3M7 15h10"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    link: '<path d="M10 13a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.8M14 11a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.8"/>'
  };
  const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || paths.tag) + '</svg>';
  document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const safeUrl = value => {
    try {
      const url = new URL(value);
      return /^(https?:)$/.test(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };
  const initial = window.FIELDNOTES_DATA || { mode: "public", entries: [] };
  const demo = initial.mode === "demo";
  const storageKey = "fieldnotes-radar-demo-v1";
  let entries = Array.isArray(initial.entries) ? initial.entries : [];
  if (demo) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (Array.isArray(saved)) {
        // Keep existing edits and add newly bundled editorial guides once by ID.
        const savedIds = new Set(saved.map(e => String(e.id)));
        entries = [...saved, ...entries.filter(e => String(e.id).startsWith("guide-") && !savedIds.has(String(e.id)))];
      }
    } catch (_) { /* The offline preview also works without browser storage. */ }
  }
  const persist = () => {
    if (!demo) return true;
    try { localStorage.setItem(storageKey, JSON.stringify(entries)); return true; }
    catch (_) { toast("保存失败，请检查浏览器存储。编辑内容仍在表单中。"); return false; }
  };
  const cats = window.FIELDNOTES_DOMAINS || ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];
  const topic = category => ({
    "科技与工程": ["tech", "chip"], "商业与产品": ["product", "box"],
    "经济与社会": ["economy", "layers"], "科学与自然": ["research", "flask"],
    "人与组织": ["people", "book"], "文化与历史": ["culture", "tag"]
  })[category] || ["other", "tag"];
  const names = { overview: "概览", radar: "情报雷达", library: "知识收藏", notes: "我的笔记", tags: "标签索引", sources: "订阅目录", search: "搜索结果" };
  const main = document.getElementById("main");
  const search = document.getElementById("search");
  const modal = document.getElementById("modal");
  const modalContent = document.getElementById("modal-content");
  const published = () => entries.filter(e => e.published === true);
  const pending = () => entries.filter(e => e.published !== true);
  const dateValue = e => Date.parse(e.publishedAt || e.capturedAt || "") || 0;
  const sorted = list => [...list].sort((a, b) => dateValue(b) - dateValue(a));
  const formatDate = value => {
    const d = new Date(value || "");
    return Number.isNaN(d.getTime()) ? "日期未知" : new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric" }).format(d);
  };
  const tagCounts = list => {
    const counts = new Map();
    list.forEach(e => (e.tags || []).forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"));
  };
  const route = () => {
    if (location.hash.startsWith("#entry=")) return { view: "library", params: new URLSearchParams() };
    const [view, query = ""] = location.hash.slice(1).split("?");
    return { view: Object.hasOwn(names, view) && view !== "search" ? view : "overview", params: new URLSearchParams(query) };
  };
  const go = (view, key, value) => {
    search.value = "";
    const hash = "#" + view + (key ? "?" + new URLSearchParams({ [key]: value }).toString() : "");
    if (location.hash === hash) render();
    else location.hash = hash;
  };
  const toast = message => {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
  };
  const art = '<svg class="radar-art" viewBox="0 0 340 230" fill="none" aria-hidden="true">' +
    '<defs><radialGradient id="glow"><stop stop-color="#89e2d6" stop-opacity=".32"/><stop offset="1" stop-color="#b8a0fa" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="sweep" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#70d8cb" stop-opacity=".03"/><stop offset="1" stop-color="#d5a8ff" stop-opacity=".5"/></linearGradient></defs>' +
    '<circle cx="176" cy="115" r="112" fill="url(#glow)"/>' +
    '<g stroke="#b2dcd9" stroke-width="1" opacity=".72"><circle cx="176" cy="115" r="25"/><circle cx="176" cy="115" r="48"/>' +
    '<circle cx="176" cy="115" r="72"/><circle cx="176" cy="115" r="96"/><circle cx="176" cy="115" r="108" stroke-dasharray="2 5"/>' +
    '<path d="M61 115h230M176 1v228M99 38l154 154M99 192 253 38" opacity=".55"/></g>' +
    '<path d="M176 115 253 38a109 109 0 0 1 29 48z" fill="url(#sweep)"/>' +
    '<path d="m176 115 77-77" stroke="#f3bb91" stroke-width="2"/>' +
    '<g fill="#d2b6ff"><circle cx="176" cy="115" r="4"/><circle cx="130" cy="80" r="3"/><circle cx="232" cy="138" r="3.5"/><circle cx="202" cy="48" r="2.5"/></g>' +
    '<g stroke="#8ce4d2" opacity=".75"><circle cx="130" cy="80" r="7"/><circle cx="232" cy="138" r="8"/></g></svg>';
  const tagButtons = tags => (tags || []).map(t =>
    '<button class="tag" data-tag="' + esc(t) + '"># ' + esc(t) + '</button>').join("");
  const card = (e, byCapture = false) => {
    const [color, symbol] = topic(e.category);
    return '<article class="entry-card"><span class="topic-icon topic-' + color + '">' + icon(symbol) + '</span>' +
      '<div class="entry-body"><div class="entry-meta"><span class="category-label">' + esc(e.category || "其他") +
      '</span><span>·</span><span>' + esc(e.source || "个人收藏") + '</span><span>·</span><time>' +
      esc((byCapture ? "收录 " : "") + formatDate(byCapture ? (e.capturedAt || e.publishedAt) : (e.publishedAt || e.capturedAt))) +
      '</time></div><button class="entry-title" data-entry="' + esc(e.id) + '">' +
      esc(e.title) + '</button><p class="entry-summary">' + esc(e.summary || "尚未填写摘要") +
      '</p><div class="tags">' + tagButtons(e.tags) + '</div></div></article>';
  };
  const listHtml = (list, byCapture = false) => {
    const ordered = byCapture
      ? [...list].sort((a, b) => captureTime(b) - captureTime(a))
      : sorted(list);
    return ordered.length ? '<div class="card-list">' + ordered.map(e => card(e, byCapture)).join("") + '</div>' :
      '<div class="empty">这里还没有匹配的内容。试试其他筛选条件。</div>';
  };
  const captureTime = e => Date.parse(e.capturedAt || e.publishedAt || "") || 0;
  const categoryPanel = list => {
    const counts = new Map();
    list.forEach(e => counts.set(e.category || "其他", (counts.get(e.category || "其他") || 0) + 1));
    return '<section class="panel"><h3>分类分布</h3><p class="panel-caption">已发布内容</p>' +
      [...counts].sort((a, b) => b[1] - a[1]).map(([c, n]) => '<button class="category-row" data-category="' + esc(c) +
      '"><span class="category-line">' + esc(c) + '<b>' + n + '</b></span><span class="track"><i class="' +
      topic(c)[0] + '" style="width:' + (n / Math.max(list.length, 1) * 100) + '%"></i></span></button>').join("") + '</section>';
  };
  const metric = (symbol, value, label) => '<div class="metric"><span class="metric-icon">' + icon(symbol) +
    '</span><span><strong>' + value + '</strong><small>' + label + '</small></span></div>';
  const domainDescriptions = {
    "科技与工程": "AI、模型与工程实践", "商业与产品": "用户、市场与产品决策",
    "经济与社会": "增长、价格与资源选择", "科学与自然": "地球、生命与科学方法",
    "人与组织": "学习、判断与团队协作", "文化与历史": "艺术、媒介与历史脉络"
  };
  function shelves(list) {
    return '<section class="shelves"><div class="section-heading"><div><div class="section-kicker">KNOWLEDGE SHELVES</div>' +
      '<h2>主题书架</h2><p>按领域进入知识库，探索不同视角。</p></div></div><div class="shelf-grid">' +
      cats.map(c => {
        const [color, symbol] = topic(c);
        const count = list.filter(e => e.category === c).length;
        return '<button class="shelf-card topic-' + color + '" data-category="' + esc(c) + '">' +
          '<span class="shelf-icon">' + icon(symbol) + '</span><strong>' + esc(c) + '</strong><small>' +
          esc(domainDescriptions[c] || "") + '</small><span class="shelf-count">' + count + ' 条 · 浏览 →</span></button>';
      }).join("") + '</div></section>';
  }
  function highlights(list) {
    const guides = list.filter(e => e.kind === "知识导读");
    const picks = cats.map(c => guides.find(e => e.category === c)).filter(Boolean).slice(0, 3);
    if (!picks.length) return "";
    return '<section class="highlights"><div class="section-heading"><div><div class="section-kicker">EDITORIAL PICKS</div>' +
      '<h2>精选导读</h2><p>从一个问题出发，带着实践线索阅读。</p></div>' +
      '<a class="text-link" href="#library">浏览知识库 →</a></div><div class="highlight-grid">' +
      picks.map(e => {
        const [color, symbol] = topic(e.category);
        return '<article class="highlight-card topic-' + color + '"><div class="highlight-top"><span>' + esc(e.category) +
          '</span>' + icon(symbol) + '</div><button data-entry="' + esc(e.id) + '">' + esc(e.title) +
          '</button><p>' + esc(e.summary) + '</p><small>知识导读 · 点击查看实践建议</small></article>';
      }).join("") + '</div></section>';
  }
  function overview() {
    const live = published(), tags = tagCounts(live);
    const action = demo ? '<button class="hero-action" data-new>' + icon("plus") + ' 收藏链接</button>' :
      '<button class="hero-action" data-library>浏览知识库 ' + icon("arrow") + '</button>';
    return '<section class="hero"><div class="hero-copy"><div class="eyebrow">PERSONAL INTELLIGENCE LIBRARY</div>' +
      '<h1>从前沿动态，到知识沉淀。</h1><p>追踪值得关注的变化，整理有价值的观点。</p>' +
      '<div class="hero-meta">' + action + '<span>' + (demo ? "本地演示数据" : "公开知识库") + '</span></div></div>' + art + '</section>' +
      '<div class="metrics">' + metric("book", live.length, demo ? "导读与收藏" : "已发布收藏") +
      metric(demo ? "radar" : "layers", demo ? pending().length : new Set(live.map(e => e.category)).size, demo ? "待整理条目" : "内容分类") +
      metric("tag", tags.length, "主题标签") + '</div>' + shelves(live) + highlights(live) +
      '<div class="columns"><section>' +
      '<div class="section-heading"><div><h2>最新知识</h2><p>最近整理并发布的内容</p></div>' +
      '<a class="text-link" href="#library">查看全部 →</a></div>' + listHtml(sorted(live).slice(0, 5)) +
      '</section><aside class="rail">' + categoryPanel(live) +
      '<section class="panel"><h3>常用标签</h3><div class="tags">' + tagButtons(tags.slice(0, 8).map(t => t[0])) +
      '</div><p class="panel-caption rail-caption"><a class="text-link" href="#tags">浏览标签索引 →</a></p></section></aside></div>';
  }
  function notesView() {
    const notes = entries.filter(e => String(e.privateNotes || "").trim() || String(e.id).startsWith("local-"));
    return '<div class="page-heading"><div><h1>我的笔记</h1><p>保存自己的理解、问题与阅读进度。笔记仅保存在当前浏览器。</p></div>' +
      '<button class="primary" data-new>＋ 收藏并记笔记</button></div>' +
      (notes.length ? listHtml(notes) : '<div class="empty">还没有个人笔记。打开任意导读，选择「整理条目」即可写下你的理解。</div>');
  }
  function listing(view, params) {
    const isRadar = view === "radar";
    const category = params.get("category") || "";
    const tag = params.get("tag") || "";
    let list = isRadar && demo ? pending() : published();
    const available = [...new Set(list.map(e => e.category || "其他"))].sort((a, b) => {
      const ai = cats.indexOf(a), bi = cats.indexOf(b);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });
    if (category) list = list.filter(e => e.category === category);
    if (tag) list = list.filter(e => (e.tags || []).includes(tag));
    const title = isRadar ? "情报雷达" : "知识收藏";
    const desc = isRadar && demo ? "待整理的线索。打开条目后可编辑并发布到演示库。" : "按分类和标签浏览已整理内容。";
    return '<div class="page-heading"><div><h1>' + title + '</h1><p>' + desc + '</p></div>' +
      (demo ? '<button class="primary" data-new>＋ 收藏链接</button>' : '') + '</div>' +
      '<div class="toolbar"><button class="filter ' + (!category && !tag ? "active" : "") + '" data-clear-filter>全部</button>' +
      available.map(c => '<button class="filter ' + (category === c ? "active" : "") + '" data-filter-category="' + esc(c) + '">' + esc(c) + '</button>').join("") +
      (tag ? '<button class="filter active" data-clear-filter># ' + esc(tag) + ' ×</button>' : '') +
      '</div>' + listHtml(list);
  }
  function tagsView() {
    const counts = tagCounts(published());
    return '<div class="page-heading"><div><h1>标签索引</h1><p>按主题发现已发布的知识。</p></div></div>' +
      (counts.length ? '<div class="tag-grid">' + counts.map(([t, n]) =>
        '<button class="tag-tile" data-tag="' + esc(t) + '"><strong># ' + esc(t) + '</strong><small>' + n + ' 篇内容</small></button>').join("") +
        '</div>' : '<div class="empty">暂无标签。</div>');
  }
  function publicRadar(params) {
    const range = ["7", "30", "all"].includes(params.get("range")) ? params.get("range") : "30";
    const cutoff = Date.now() - Number(range) * 86400000;
    const list = published().filter(e => range === "all" || captureTime(e) >= cutoff);
    return '<div class="page-heading"><div><h1>情报雷达</h1><p>按收录时间查看近期公开动态。</p></div></div>' +
      '<div class="toolbar">' + [["7", "近 7 天"], ["30", "近 30 天"], ["all", "全部"]].map(([value, label]) =>
        '<button class="filter ' + (range === value ? "active" : "") + '" data-range="' + value + '">' + label + '</button>'
      ).join("") + '</div>' + listHtml(list, true);
  }
  function sourcesView(params) {
    const domain = params.get("domain") || "";
    const sources = window.FIELDNOTES_SOURCES || [];
    const visible = domain ? sources.filter(s => s.domain === domain) : sources;
    return '<div class="page-heading"><div><h1>订阅目录</h1><p>跨领域阅读入口。RSS 标记的来源已列入采集配置。</p></div>' +
      '<button class="secondary" data-taxonomy>分类指南</button></div>' +
      '<div class="toolbar"><button class="filter ' + (!domain ? "active" : "") + '" data-domain="">全部</button>' +
      cats.map(c => '<button class="filter ' + (domain === c ? "active" : "") + '" data-domain="' + esc(c) + '">' + esc(c) + '</button>').join("") +
      '</div><div class="source-grid">' + visible.map(s => {
        const [color, symbol] = topic(s.domain);
        return '<article class="source-card"><div class="source-head"><span class="topic-icon topic-' + color + '">' + icon(symbol) +
          '</span><span class="tag">' + esc(s.kind) + '</span></div><div class="source-domain">' + esc(s.domain) +
          '</div><h2>' + esc(s.name) + '</h2><p>' + esc(s.note) + '</p><div class="source-actions">' +
          '<a class="text-link" target="_blank" rel="noopener noreferrer" href="' + esc(s.url) + '">访问来源 ↗</a>' +
          (s.feed ? '<a class="text-link" target="_blank" rel="noopener noreferrer" href="' + esc(s.feed) + '">RSS ↗</a>' : '') +
          (demo ? '<button class="text-link" data-source-save="' + esc(s.id) + '">收藏来源</button>' : '') + '</div></article>';
      }).join("") + '</div>';
  }
  function taxonomy() {
    const descriptions = {
      "科技与工程": "AI、软件、硬件、工程实践",
      "商业与产品": "产品设计、商业模式、增长与运营",
      "经济与社会": "经济数据、政策、人口与公共议题",
      "科学与自然": "基础科学、健康研究、气候与生态",
      "人与组织": "心理、学习、协作与管理",
      "文化与历史": "艺术、历史、文化与思想"
    };
    showModal('<h2 id="modal-title">分类指南</h2><p>每条内容选一个主分类，再加 2～4 个主题标签。</p><ul>' +
      cats.map(c => '<li><strong>' + esc(c) + '</strong> · ' + esc(descriptions[c] || "") + '</li>').join("") +
      '</ul><p>用内容类型和整理状态单独记录。遇到跨领域内容，按你收藏它的主要目的归类。</p>');
  }
  function searchView(query) {
    const normalize = value => String(value || "").normalize("NFKC").toLocaleLowerCase();
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    const pool = demo ? entries : published();
    const matches = pool.filter(e => {
      const text = normalize([e.title, e.summary, e.category, e.source, e.url, e.publicNotes,
        demo ? e.privateNotes : "", e.kind === "知识导读" ? e.practice : "",
        e.kind === "知识导读" ? e.question : "",
        ...(e.kind === "知识导读" && Array.isArray(e.points) ? e.points : []),
        demo ? e.readingStatus : "", ...(e.tags || [])].join(" "));
      return terms.every(term => text.includes(term));
    });
    return '<div class="page-heading"><div><h1>搜索结果</h1><p>“' + esc(query) + '” · ' + matches.length + ' 条匹配</p></div></div>' + listHtml(matches);
  }
  function render() {
    const r = route(), q = search.value.trim(), view = q ? "search" : r.view;
    document.getElementById("crumb").textContent = names[view];
    const kbd = document.querySelector(".search-box kbd");
    if (kbd) kbd.textContent = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘K" : "Ctrl+K";
    document.getElementById("mode-label").textContent = demo ? "本地演示" : "公开站点";
    document.getElementById("notes-nav").hidden = !demo;
    document.getElementById("nav-count").textContent = demo ? pending().length : "";
    document.querySelectorAll("[data-view]").forEach(el => {
      el.classList.toggle("active", el.dataset.view === view);
      if (el.dataset.view === view) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    main.innerHTML = q ? searchView(q) : view === "overview" ? overview() :
      view === "notes" ? (demo ? notesView() : overview()) :
      view === "tags" ? tagsView() : view === "sources" ? sourcesView(r.params) :
      view === "radar" && !demo ? publicRadar(r.params) : listing(view, r.params);
  }
  function showModal(html) {
    modalContent.innerHTML = html;
    if (!modal.open) modal.showModal();
  }
  function detail(id) {
    const e = entries.find(item => String(item.id) === id);
    if (!e) return;
    const url = safeUrl(e.url);
    const related = (demo ? entries : published())
      .filter(item => item.id !== e.id && item.category === e.category)
      .sort((a, b) => (b.tags || []).filter(t => (e.tags || []).includes(t)).length -
        (a.tags || []).filter(t => (e.tags || []).includes(t)).length).slice(0, 3);
    showModal('<div class="entry-meta">' + esc(e.category) + ' · ' + esc(e.source || "个人收藏") +
      (demo && !e.published ? " · 待整理" : "") + '</div><h2 id="modal-title">' + esc(e.title) +
      '</h2><p>' + esc(e.summary || "尚未填写摘要") + '</p><div class="tags">' + tagButtons(e.tags) + '</div>' +
      (e.kind === "知识导读" ? '<div class="guide-detail"><h3>核心要点</h3><ul>' +
        (Array.isArray(e.points) ? e.points : []).map(p => '<li>' + esc(p) + '</li>').join("") +
        '</ul><h3>实践建议</h3><p>' + esc(e.practice) +
        '</p><h3>思考问题</h3><p>' + esc(e.question) + '</p><p class="guide-credit">导读为整理示例，来源见下方原文链接。</p></div>' : '') +
      (demo && e.readingStatus ? '<p class="reading-status">阅读状态 · ' + esc(e.readingStatus) + '</p>' : '') +
      (e.publicNotes ? '<h3>公开笔记</h3><p>' + esc(e.publicNotes) + '</p>' : '') +
      (demo && e.privateNotes ? '<h3>私人笔记</h3><p>' + esc(e.privateNotes) + '</p>' : '') +
      '<div class="modal-actions">' + (url ? '<a class="primary" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">查看来源 ↗</a>' : '') +
      '<button class="secondary" data-share="' + esc(e.id) + '">复制条目链接</button>' +
      (demo ? '<button class="secondary" data-edit="' + esc(e.id) + '">整理条目</button>' : '') + '</div>' +
      (related.length ? '<div class="related-list"><h3>同领域关联条目</h3>' + related.map(item =>
        '<button data-entry="' + esc(item.id) + '">' + esc(item.title) + ' →</button>').join("") + '</div>' : ''));
  }
  function editor(id, preset) {
    if (!demo) return;
    const e = entries.find(item => String(item.id) === id) || preset || {};
    const options = [...new Set([...cats, ...entries.map(x => x.category).filter(Boolean)])];
    showModal('<h2 id="modal-title">' + (e.id ? "整理条目" : "收藏链接") + '</h2>' +
      '<form class="edit-form" id="edit-form"><label>标题<input name="title" required maxlength="200" value="' + esc(e.title) + '"></label>' +
      '<label>原文链接<input name="url" type="url" required placeholder="https://" value="' + esc(e.url) + '"></label>' +
      '<label>来源<input name="source" maxlength="100" value="' + esc(e.source) + '"></label>' +
      '<label>主分类<select name="category">' + options.map(c => '<option' + (c === e.category ? " selected" : "") + '>' + esc(c) + '</option>').join("") + '</select></label>' +
      '<label>标签（用逗号分隔）<input name="tags" value="' + esc((e.tags || []).join("，")) + '"></label>' +
      '<label>摘要<textarea name="summary">' + esc(e.summary) + '</textarea></label>' +
      '<label>阅读状态<select name="readingStatus">' + ["未读", "在读", "已读"].map(s =>
        '<option' + ((e.readingStatus || "未读") === s ? " selected" : "") + '>' + s + '</option>').join("") + '</select></label>' +
      '<label>私人笔记<textarea name="privateNotes">' + esc(e.privateNotes) + '</textarea></label>' +
      '<label>公开笔记<textarea name="publicNotes">' + esc(e.publicNotes) + '</textarea></label>' +
      '<label class="check-label"><input name="published" type="checkbox"' + (e.published ? " checked" : "") + '> 发布到演示知识库</label>' +
      '<button class="primary" type="submit">保存条目</button></form>');
    document.getElementById("edit-form").addEventListener("submit", event => {
      event.preventDefault();
      const f = new FormData(event.currentTarget), url = safeUrl(f.get("url"));
      if (!url) { toast("请输入有效的网页链接"); return; }
      const item = {
        ...e, id: e.id || ("local-" + Date.now() + "-" + Math.random().toString(36).slice(2)),
        title: String(f.get("title")).trim(), url, source: String(f.get("source")).trim(),
        category: f.get("category"), tags: [...new Set(String(f.get("tags")).split(/[,，]/).map(t => t.trim()).filter(Boolean))].slice(0, 8),
        summary: String(f.get("summary")).trim(), privateNotes: String(f.get("privateNotes")).trim(),
        publicNotes: String(f.get("publicNotes")).trim(), published: f.has("published"),
        readingStatus: ["未读", "在读", "已读"].includes(f.get("readingStatus")) ? f.get("readingStatus") : "未读",
        kind: e.kind || "个人收藏",
        capturedAt: e.capturedAt || new Date().toISOString()
      };
      if (!item.title) { toast("请填写标题"); return; }
      const previous = entries;
      if (e.id) entries = entries.map(x => x.id === e.id ? item : x);
      else entries = [item, ...entries];
      if (!persist()) { entries = previous; return; }
      modal.close(); render(); toast("条目已保存到本地演示");
    });
  }
  document.addEventListener("click", event => {
    const el = event.target.closest("button, a");
    if (!el) return;
    if (el.dataset.entry !== undefined) {
      const hash = "#entry=" + encodeURIComponent(el.dataset.entry);
      if (location.hash === hash) detail(el.dataset.entry);
      else location.hash = hash;
    }
    else if (el.dataset.edit !== undefined) editor(el.dataset.edit);
    else if (el.dataset.range !== undefined) go("radar", "range", el.dataset.range);
    else if (el.hasAttribute("data-backup")) {
      const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = "fieldnotes-demo-backup.json"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    else if (el.hasAttribute("data-taxonomy")) taxonomy();
    else if (el.dataset.domain !== undefined) {
      if (el.dataset.domain) go("sources", "domain", el.dataset.domain);
      else go("sources");
    }
    else if (el.dataset.sourceSave !== undefined) {
      const source = (window.FIELDNOTES_SOURCES || []).find(s => s.id === el.dataset.sourceSave);
      if (source) editor("", { title: source.name, source: source.name, url: source.url, category: source.domain });
    }
    else if (el.dataset.share !== undefined) {
      const url = new URL(location.href);
      url.hash = "entry=" + encodeURIComponent(el.dataset.share);
      if (navigator.clipboard) navigator.clipboard.writeText(url.href).then(() => toast("条目链接已复制"))
        .catch(() => toast("请复制地址栏中的条目链接"));
      else toast("请复制地址栏中的条目链接");
    }
    else if (el.hasAttribute("data-new")) editor("");
    else if (el.hasAttribute("data-library")) go("library");
    else if (el.dataset.tag !== undefined) { if (modal.open) modal.close(); go("library", "tag", el.dataset.tag); }
    else if (el.dataset.category !== undefined) go("library", "category", el.dataset.category);
    else if (el.dataset.filterCategory !== undefined) go(route().view, "category", el.dataset.filterCategory);
    else if (el.hasAttribute("data-clear-filter")) go(route().view);
    else if (el.matches("[data-view]")) { search.value = ""; if (modal.open) modal.close(); render(); }
  });
  document.getElementById("workflow-button").addEventListener("click", () => showModal(
    '<h2 id="modal-title">工作流说明</h2><p>RSS 采集和网页收藏进入 Notion。选中条目后可请求 AI 整理，核对摘要和公开笔记，再勾选发布。</p>' +
    '<ol><li>定时采集并按链接去重</li><li>在 Notion 中整理与审核</li><li>导出公开字段并部署静态站点</li></ol>' +
    '<p>当前演示的收藏和编辑仅保存在此浏览器。真实同步方式见项目 README。</p>' +
    (demo ? '<button class="secondary" data-backup>导出演示备份</button>' : '') +
    '<h3>工具组合</h3><p>推荐使用 Notion、GitHub Actions 和静态站点。偏好本地 Markdown 时，可选择 Obsidian、Quartz 和 GitHub Pages。</p>'));
  document.getElementById("close-modal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
  modal.addEventListener("close", () => { if (!modal.open && location.hash.startsWith("#entry=")) go("library"); });
  search.addEventListener("input", render);
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); search.focus(); }
    if (event.key === "Escape" && document.activeElement === search) { search.value = ""; render(); search.blur(); }
  });
  function openRouteEntry() {
    if (!location.hash.startsWith("#entry=")) return;
    const id = new URLSearchParams(location.hash.slice(1)).get("entry");
    if (id) detail(id);
  }
  window.addEventListener("hashchange", () => {
    search.value = "";
    if (modal.open) modal.close();
    render(); openRouteEntry(); window.scrollTo(0, 0);
  });
  render();
  openRouteEntry();
})();
