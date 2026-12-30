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
  const clampRating = value => Math.min(5, Math.max(0, Math.round(Number(value) || 0)));
  const clampProgress = value => Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  const excerptList = entry => {
    const raw = entry && entry.excerpts;
    const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/\r?\n/) : [];
    return list.filter(x => typeof x === "string").map(x => x.trim()).filter(Boolean).slice(0, 100);
  };
  const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) ? value : "";
  const todayStr = () => {
    const d = new Date(), pad = n => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  };
  const starsText = rating => rating > 0 ? "★".repeat(rating) + "☆".repeat(5 - rating) : "未评分";
  // Progress/status automation: 100% means finished; reading stamps the start date.
  const applyReadingRules = item => {
    item.rating = clampRating(item.rating);
    item.progress = clampProgress(item.progress);
    item.excerpts = excerptList(item);
    item.startedAt = validDate(item.startedAt);
    item.finishedAt = validDate(item.finishedAt);
    if (item.progress >= 100) item.readingStatus = "已读";
    if (item.readingStatus === "已读") {
      item.progress = 100;
      if (!item.finishedAt) item.finishedAt = todayStr();
      if (!item.startedAt) item.startedAt = item.finishedAt;
    } else if (item.readingStatus === "在读" && !item.startedAt) {
      item.startedAt = todayStr();
    }
    return item;
  };
  const normalizeUrlKey = value => {
    try {
      const url = new URL(value);
      [...url.searchParams.keys()].forEach(key => {
        if (/^utm_/i.test(key) || ["fbclid", "gclid", "mc_cid", "mc_eid"].includes(key.toLowerCase())) {
          url.searchParams.delete(key);
        }
      });
      url.hash = "";
      url.hostname = url.hostname.toLowerCase();
      url.pathname = url.pathname.replace(/\/+$/, "") || "/";
      return url.href.replace(/\/$/, "");
    } catch (_) { return ""; }
  };
  const titleFromUrl = value => {
    try {
      const url = new URL(value);
      const path = decodeURIComponent(url.pathname).replace(/\/+$/, "");
      return (url.hostname.replace(/^www\./, "") + (path && path !== "/" ? path : "")).slice(0, 120);
    } catch (_) { return "未命名收藏"; }
  };
  const initialData = window.FIELDNOTES_DATA || { mode: "public", entries: [] };
  const initial = {
    ...initialData,
    entries: [
      ...(Array.isArray(initialData.entries) ? initialData.entries : []),
      ...(Array.isArray(window.FIELDNOTES_POSTS) ? window.FIELDNOTES_POSTS : [])
    ].filter((entry, index, rows) => entry && entry.id &&
      rows.findIndex(row => row && row.id === entry.id) === index)
  };
  const workspaceMode = new URLSearchParams(location.search || "").get("workspace");
  const personal = workspaceMode === "personal";
  const demo = personal || (workspaceMode !== "public" && initial.mode === "demo");
  const storageKey = "fieldnotes-radar-demo-v1";
  const planningKey = "fieldnotes-personal-planning-v1";
  function normalizePlanning(value) {
    const raw = value && typeof value === "object" ? value : {};
    const ids = list => Array.isArray(list) ? [...new Set(list.filter(id => typeof id === "string" && id.length <= 160))].slice(0, 5000) : [];
    const collections = Array.isArray(raw.collections) ? raw.collections.filter(c =>
      c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim()
    ).slice(0, 100).map(c => ({ id: c.id.slice(0, 160), name: c.name.trim().slice(0, 60), entryIds: ids(c.entryIds) })) : [];
    const reviews = Object.create(null);
    for (const [id, review] of Object.entries(raw.reviews || {}).slice(0, 5000)) {
      if (!review || !Number.isFinite(review.dueAt) || id.length > 160) continue;
      reviews[id] = { dueAt: review.dueAt, interval: Math.max(0, Number(review.interval) || 0),
        count: Math.max(0, Number(review.count) || 0),
        reflection: typeof review.reflection === "string" ? review.reflection : "" };
    }
    return { favorites: ids(raw.favorites), collections, reviews };
  }
  let planning = normalizePlanning(null);
  if (personal) {
    try { planning = normalizePlanning(JSON.parse(localStorage.getItem(planningKey) || "null")); }
    catch (_) { /* Start with an empty planning workspace. */ }
  }
  function savePlanning(next) {
    if (!personal) return false;
    try {
      const normalized = normalizePlanning(next);
      localStorage.setItem(planningKey, JSON.stringify(normalized));
      planning = normalized;
      if (window.KnowledgeCloud) window.KnowledgeCloud.schedulePush();
      return true;
    } catch (_) { toast("保存失败，请检查浏览器存储。"); return false; }
  }
  let entries = Array.isArray(initial.entries) ? initial.entries : [];
  const baselineById = new Map(entries.map(entry => [String(entry.id), entry]));
  if (demo) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (Array.isArray(saved)) {
        // Keep existing edits and add newly bundled editorial guides once by ID.
        const savedIds = new Set(saved.map(e => String(e.id)));
        entries = [...saved, ...entries.filter(e => /^(guide|post)-/.test(String(e.id)) && !savedIds.has(String(e.id)))];
      }
    } catch (_) { /* The offline preview also works without browser storage. */ }
  }
  const persist = () => {
    if (!demo) return true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
      if (window.KnowledgeCloud) window.KnowledgeCloud.schedulePush();
      return true;
    }
    catch (_) { toast("保存失败，请检查浏览器存储。"); return false; }
  };
  async function restoreBackup(file) {
    if (!demo || !file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw Error("size");
      const backup = JSON.parse(await file.text());
      const rows = Array.isArray(backup) ? backup : backup && backup.entries;
      if (!Array.isArray(rows) || rows.length > 5000) throw Error("format");
      const next = [...entries];
      let added = 0, restored = 0, skipped = 0;
      for (const row of rows) {
        if (!row || typeof row !== "object" || !row.id || !row.title || !safeUrl(row.url)) {
          skipped++; continue;
        }
        const id = String(row.id).slice(0, 160), url = safeUrl(row.url);
        const text = key => typeof row[key] === "string" ? row[key] : "";
        const item = {
          id, url, title: text("title"), source: text("source"), category: text("category") || "其他",
          tags: Array.isArray(row.tags) ? row.tags.filter(t => typeof t === "string").slice(0, 8) : [],
          summary: text("summary"), privateNotes: text("privateNotes"), publicNotes: text("publicNotes"),
          published: row.published === true, capturedAt: text("capturedAt"), publishedAt: text("publishedAt"),
          readingStatus: ["未读", "在读", "已读"].includes(row.readingStatus) ? row.readingStatus : "未读",
          kind: text("kind") || "个人收藏", practice: text("practice"), question: text("question"),
          rating: clampRating(row.rating), progress: clampProgress(row.progress),
          excerpts: excerptList(row), startedAt: validDate(row.startedAt), finishedAt: validDate(row.finishedAt),
          points: Array.isArray(row.points) ? row.points.filter(p => typeof p === "string").slice(0, 10) : []
        };
        const index = next.findIndex(e => String(e.id) === id);
        if (index >= 0) {
          const baseline = baselineById.get(id);
          if (!baseline || JSON.stringify(next[index]) !== JSON.stringify(baseline)) { skipped++; continue; }
          next[index] = item; restored++;
        } else {
          if (next.some(e => safeUrl(e.url) === url)) { skipped++; continue; }
          next.push(item); added++;
        }
      }
      if (added || restored) {
        const previous = entries;
        entries = next;
        if (!persist()) { entries = previous; return; }
      }
      if (personal && !Array.isArray(backup) && backup.tools) {
        const imported = normalizePlanning(backup.tools);
        const collections = planning.collections.map(c => ({ ...c, entryIds: [...c.entryIds] }));
        for (const group of imported.collections) {
          const existing = collections.find(c => c.id === group.id);
          if (existing) existing.entryIds = [...new Set([...existing.entryIds, ...group.entryIds])];
          else collections.push(group);
        }
        const merged = { favorites: [...new Set([...planning.favorites, ...imported.favorites])],
          collections, reviews: { ...imported.reviews, ...planning.reviews } };
        if (!savePlanning(merged)) { render(); return; }
      }
      let writingMerged = 0;
      if (personal && !Array.isArray(backup) && Array.isArray(backup.writing)) {
        try {
          const key = "knowledge-writing-records-v1";
          const existing = JSON.parse(localStorage.getItem(key) || "[]");
          const byId = new Map((Array.isArray(existing) ? existing : []).map(r => [String(r.id), r]));
          for (const row of backup.writing.slice(0, 5000)) {
            if (!row || typeof row !== "object" || typeof row.id !== "string" || !row.id) continue;
            const prev = byId.get(row.id);
            if (!prev || (Number(row.updatedAt) || 0) > (Number(prev.updatedAt) || 0)) {
              byId.set(row.id, row); writingMerged++;
            }
          }
          localStorage.setItem(key, JSON.stringify([...byId.values()]
            .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))));
        } catch (_) { /* Writing records are optional in a backup. */ }
      }
      if (personal && !Array.isArray(backup) && backup.comments && typeof backup.comments === "object") {
        try {
          const key = "knowledge-comments-v1";
          const existing = JSON.parse(localStorage.getItem(key) || "{}");
          for (const [id, rows] of Object.entries(backup.comments)) {
            const seen = new Set((existing[id] || []).map(row => [row.name, row.text, row.at].join("\u0000")));
            existing[id] = [...(existing[id] || [])];
            for (const row of Array.isArray(rows) ? rows : []) {
              const marker = [row.name, row.text, row.at].join("\u0000");
              if (!seen.has(marker)) existing[id].push(row);
            }
          }
          localStorage.setItem(key, JSON.stringify(existing));
        } catch (_) { /* Comments are optional in a backup. */ }
      }
      if (modal.open) modal.close();
      render();
      toast("备份合并完成，新增 " + added + "，恢复 " + restored + "，跳过 " + skipped +
        (writingMerged ? "，写作记录 " + writingMerged : ""));
    } catch (_) { toast("无法读取备份，请选择有效的 JSON 备份文件。"); }
  }
  const cats = window.FIELDNOTES_DOMAINS || ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];
  const topic = category => ({
    "科技与工程": ["tech", "chip"], "商业与产品": ["product", "box"],
    "经济与社会": ["economy", "layers"], "科学与自然": ["research", "flask"],
    "人与组织": ["people", "book"], "文化与历史": ["culture", "tag"]
  })[category] || ["other", "tag"];
  const names = { overview: "概览", radar: "情报雷达", library: "知识收藏", notes: "我的笔记", tags: "标签索引", sources: "订阅目录",
    bookshelf: "我的书架", reading: "阅读计划", favorites: "星标收藏", collections: "主题合集", review: "学习回顾", insights: "学习概览", search: "搜索结果" };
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
    return Number.isNaN(d.getTime()) ? "日期未知" : new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(d);
  };
  const tagCounts = list => {
    const counts = new Map();
    list.forEach(e => (e.tags || []).forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"));
  };
  const route = () => {
    if (location.hash.startsWith("#entry=")) return { view: "library", params: new URLSearchParams() };
    const [view, query = ""] = location.hash.slice(1).split("?");
    const personalViews = ["bookshelf", "reading", "favorites", "collections", "review", "insights"];
    const valid = Object.hasOwn(names, view) && view !== "search" && (personal || !personalViews.includes(view));
    return { view: valid ? view : "overview", params: new URLSearchParams(query),
      unknown: Boolean(view) && !valid };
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
  const highlight = (text, terms) => {
    const raw = String(text == null ? "" : text);
    const usable = (terms || []).filter(Boolean);
    if (!usable.length) return esc(raw);
    const pattern = new RegExp("(" + usable.map(t =>
      t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    return raw.split(pattern).map((part, i) =>
      i % 2 === 1 ? "<mark>" + esc(part) + "</mark>" : esc(part)).join("");
  };
  const card = (e, byCapture = false, terms = null) => {
    const [color, symbol] = topic(e.category);
    return '<article class="entry-card"><span class="topic-icon topic-' + color + '">' + icon(symbol) + '</span>' +
      '<div class="entry-body"><div class="entry-meta"><span class="category-label">' + esc(e.category || "其他") +
      '</span><span>·</span><span>' + esc(e.source || "个人收藏") + '</span><span>·</span><time>' +
      esc((byCapture ? "收录 " : "") + formatDate(byCapture ? (e.capturedAt || e.publishedAt) : (e.publishedAt || e.capturedAt))) +
      '</time></div><button class="entry-title" data-entry="' + esc(e.id) + '">' +
      highlight(e.title, terms) + '</button><p class="entry-summary">' + highlight(e.summary || "尚未填写摘要", terms) +
      '</p><div class="tags">' + tagButtons(e.tags) + '</div>' +
      (personal ? '<div class="entry-actions"><button class="mini-action" data-favorite="' + esc(e.id) +
        '" aria-pressed="' + planning.favorites.includes(String(e.id)) + '">' +
        (planning.favorites.includes(String(e.id)) ? "★ 已星标" : "☆ 星标") + '</button></div>' : '') +
      '</div></article>';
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
      '<div class="hero-meta">' + action + '<span>' + (personal ? "本机个人工作区" : demo ? "本机工作区数据" : "公开知识库") + '</span></div></div>' + art + '</section>' +
      '<div class="metrics">' + metric("book", live.length, demo ? "导读与收藏" : "已发布收藏") +
      metric(demo ? "radar" : "layers", demo ? pending().length : new Set(live.map(e => e.category)).size, demo ? "待整理条目" : "内容分类") +
      metric("tag", tags.length, "主题标签") + '</div>' + (personal ? personalDashboard() : '') + shelves(live) + highlights(live) +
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
  const findEntry = id => entries.find(e => String(e.id) === String(id));
  const readStatus = e => ["未读", "在读", "已读"].includes(e.readingStatus) ? e.readingStatus : "未读";
  const dueReviews = () => Object.entries(planning.reviews)
    .filter(([id]) => findEntry(id)).sort((a, b) => a[1].dueAt - b[1].dueAt);
  const toolHeading = (kicker, title, caption, action = "") =>
    '<div class="page-heading tool-heading"><div><div class="section-kicker">' + esc(kicker) +
    '</div><h1>' + esc(title) + '</h1><p>' + esc(caption) + '</p></div>' + action + '</div>';
  function personalDashboard() {
    const due = dueReviews().filter(([, r]) => r.dueAt <= Date.now()).length;
    const pool = entries.filter(e => readStatus(e) !== "已读");
    const candidates = pool.length ? pool : entries;
    const day = Math.floor(Date.now() / 86400000);
    const daily = candidates.length ? candidates[day % candidates.length] : null;
    const shortcuts = [["bookshelf", "我的书架", "按分类陈列全部条目"], ["reading", "阅读计划", "按进度安排阅读"],
      ["favorites", "星标收藏", "快速找回重要条目"], ["collections", "主题合集", "组织自己的专题"],
      ["review", "学习回顾", due + " 条待回顾"], ["insights", "学习概览", "查看阅读与回顾统计"]];
    return '<section class="personal-tools"><div class="section-heading"><div><div class="section-kicker">PERSONAL TOOLS</div>' +
      '<h2>个人学习工具</h2><p>安排阅读、整理主题并定期回顾。</p></div></div><div class="tool-grid">' +
      shortcuts.map(([view, title, desc], i) => '<a class="tool-tile tool-tone-' + i + '" href="#' + view +
        '"><span class="tool-number">0' + (i + 1) + '</span><strong>' + title + '</strong><small>' + desc +
        '</small></a>').join("") + '</div>' +
      (daily ? '<div class="daily-pick"><div><div class="section-kicker">DAILY READING</div><strong>今日阅读建议</strong><p>' +
        esc(daily.title) + '</p></div><span class="daily-actions"><button class="secondary" data-random>随机翻一条</button>' +
        '<button class="secondary" data-entry="' + esc(daily.id) +
        '">打开条目 →</button></span></div>' : '') + '</section>';
  }
  const statusLabel = status => status === "未读" ? "想读" : status === "已读" ? "读完" : "在读";
  function bookshelfView(params) {
    const status = ["未读", "在读", "已读"].includes(params.get("status")) ? params.get("status") : "";
    const list = entries.filter(e => !status || readStatus(e) === status);
    const groups = [...cats, ...new Set(list.map(e => e.category || "其他").filter(c => !cats.includes(c)))];
    const bookCard = e => {
      const [color] = topic(e.category);
      const progress = clampProgress(e.progress), rating = clampRating(e.rating);
      return '<article class="book-card"><span class="book-spine topic-' + color + '" aria-hidden="true"></span>' +
        '<div class="book-body"><button class="book-title" data-entry="' + esc(e.id) + '">' + esc(e.title) + '</button>' +
        '<p class="book-source">' + esc(e.source || "个人收藏") + '</p>' +
        '<div class="book-meta"><span class="status-badge status-' + esc(readStatus(e)) + '">' +
        statusLabel(readStatus(e)) + '</span><span class="book-stars" aria-label="评分 ' + rating + ' 星">' +
        starsText(rating) + '</span></div>' +
        '<div class="book-progress"><span class="track"><i style="width:' + progress + '%"></i></span>' +
        '<small>' + progress + '%</small></div></div></article>';
    };
    return toolHeading("MY BOOKSHELF", "我的书架", "按分类陈列你的全部条目，评分、进度与阅读状态一目了然。",
      '<span class="heading-actions"><button class="secondary" data-random>随机翻一条</button>' +
      '<button class="secondary" data-export-md>导出 Markdown 笔记</button>' +
      '<button class="primary" data-new>＋ 收藏链接</button></span>') +
      '<div class="toolbar">' + [["", "全部"], ["未读", "想读"], ["在读", "在读"], ["已读", "读完"]].map(([value, label]) =>
        '<button class="filter ' + (value === status ? "active" : "") + '" data-bookshelf-filter="' + esc(value) + '">' +
        label + '</button>').join("") + '</div>' +
      (list.length ? groups.map(category => {
        const items = sorted(list.filter(e => (e.category || "其他") === category));
        if (!items.length) return "";
        return '<section class="bookshelf-group"><div class="section-heading"><div><h2>' + esc(category) +
          '</h2><p>' + items.length + ' 条</p></div></div><div class="book-grid">' +
          items.map(bookCard).join("") + '</div></section>';
      }).join("") : '<div class="empty">这个状态下书架还是空的。收藏一条链接，或切换到其他状态看看。</div>');
  }
  function readingView(params) {
    const status = ["未读", "在读", "已读"].includes(params.get("status")) ? params.get("status") : "";
    const list = entries.filter(e => !status || readStatus(e) === status);
    return toolHeading("READING PLAN", "阅读计划", "按阅读状态筛选，直接更新进度。") +
      '<div class="toolbar">' + ["", "未读", "在读", "已读"].map(s =>
        '<button class="filter ' + (s === status ? "active" : "") + '" data-reading-filter="' + esc(s) + '">' +
        esc(s || "全部") + '</button>').join("") + '</div>' +
      (list.length ? '<div class="plan-list">' + sorted(list).map(e =>
        '<article class="plan-row"><button class="entry-title" data-entry="' + esc(e.id) + '">' + esc(e.title) +
        '</button><div class="plan-controls">' + ["未读", "在读", "已读"].map(s =>
          '<button class="filter ' + (readStatus(e) === s ? "active" : "") + '" data-read-id="' + esc(e.id) +
          '" data-read-status="' + esc(s) + '">' + s + '</button>').join("") + '</div></article>').join("") +
        '</div>' : '<div class="empty">这个阅读状态下暂无条目。</div>');
  }
  function favoritesView() {
    return toolHeading("STARRED", "星标收藏", "在条目详情中标记星号，重要内容会集中显示在这里。") +
      listHtml(entries.filter(e => planning.favorites.includes(String(e.id))));
  }
  function collectionsView(params) {
    const id = params.get("collection") || "";
    const group = planning.collections.find(c => c.id === id);
    if (group) return toolHeading("TOPIC COLLECTION", group.name, "按自己的主题组织条目。",
      '<button class="secondary" data-clear-collections>全部合集</button>') +
      listHtml(entries.filter(e => group.entryIds.includes(String(e.id))));
    return toolHeading("TOPIC COLLECTIONS", "主题合集", "创建专题，把不同领域的条目放在同一个合集。",
      '<button class="primary" data-new-collection>＋ 新建合集</button>') +
      (planning.collections.length ? '<div class="collection-grid">' + planning.collections.map(c =>
        '<button class="collection-tile" data-collection="' + esc(c.id) + '"><span class="section-kicker">COLLECTION</span><strong>' +
        esc(c.name) + '</strong><small>' + c.entryIds.filter(id => findEntry(id)).length + ' 个条目 · 打开 →</small></button>'
      ).join("") + '</div>' : '<div class="empty">还没有主题合集。新建合集后，在条目详情中选择「加入合集」。</div>');
  }
  function collectionForm(entryId) {
    showModal('<h2 id="modal-title">新建主题合集</h2><form class="edit-form" id="collection-form">' +
      '<label>合集名称<input name="name" required maxlength="60" placeholder="例如 AI 产品研究"></label>' +
      '<button class="primary" type="submit">创建合集</button></form>');
    document.getElementById("collection-form").addEventListener("submit", event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get("name") || "").trim();
      if (!name || planning.collections.some(c => c.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
        toast("请填写未使用的合集名称"); return;
      }
      const group = { id: "group-" + Date.now() + "-" + Math.random().toString(36).slice(2), name,
        entryIds: entryId ? [String(entryId)] : [] };
      if (!savePlanning({ ...planning, collections: [...planning.collections, group] })) return;
      modal.close(); render(); toast("合集已创建");
    });
  }
  function collectionPicker(id) {
    showModal('<h2 id="modal-title">加入主题合集</h2><form class="edit-form" id="collection-picker">' +
      planning.collections.map(c => '<label class="check-label"><input type="checkbox" name="groups" value="' +
        esc(c.id) + '"' + (c.entryIds.includes(String(id)) ? " checked" : "") + '> ' + esc(c.name) + '</label>').join("") +
      (planning.collections.length ? '<button class="primary" type="submit">保存选择</button>' : '<p>请先创建一个合集。</p>') +
      '<button class="secondary" type="button" data-new-collection data-for-entry="' + esc(id) + '">＋ 新建合集</button></form>');
    document.getElementById("collection-picker").addEventListener("submit", event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const selected = new Set(form.getAll("groups").map(String));
      const collections = planning.collections.map(c => ({ ...c, entryIds: selected.has(c.id)
        ? [...new Set([...c.entryIds, String(id)])] : c.entryIds.filter(x => x !== String(id)) }));
      if (!savePlanning({ ...planning, collections })) return;
      modal.close(); render(); toast("合集选择已保存");
    });
  }
  function reviewView() {
    const reviews = dueReviews(), now = Date.now();
    return toolHeading("ACTIVE RECALL", "学习回顾", "先尝试回忆，再查看笔记，并选择下一次回顾时间。") +
      (reviews.length ? '<div class="plan-list">' + reviews.map(([id, r]) => {
        const e = findEntry(id);
        return '<article class="plan-row"><div><strong>' + esc(e.title) + '</strong><small>' +
          (r.dueAt <= now ? "现在可以回顾" : "下次 " + formatDate(r.dueAt)) + ' · 已回顾 ' + r.count +
          ' 次</small></div><button class="secondary" data-review-open="' + esc(id) + '">开始回顾</button></article>';
      }).join("") + '</div>' : '<div class="empty">打开任意条目，选择「加入回顾」来安排学习。</div>');
  }
  function reviewCard(id, revealed = false, reflection = "") {
    const e = findEntry(id);
    if (!e) return;
    showModal('<h2 id="modal-title">学习回顾</h2><p><strong>' + esc(e.title) + '</strong></p><p>' +
      esc(e.question || "不看原文，试着用自己的话复述核心观点。") + '</p>' +
      '<label class="recall-label">我的回忆<textarea id="recall-text">' + esc(reflection) + '</textarea></label>' +
      (revealed ? '<div class="guide-detail"><h3>对照笔记</h3><p>' + esc(e.privateNotes || e.summary || "暂无摘要") +
        '</p></div><div class="modal-actions">' +
        '<button class="secondary" data-review-id="' + esc(id) + '" data-review-grade="again">再练一次</button>' +
        '<button class="primary" data-review-id="' + esc(id) + '" data-review-grade="good">记住了</button></div>' :
        '<button class="primary" data-review-reveal="' + esc(id) + '">查看参考笔记</button>'));
  }
  function insightsView() {
    const counts = ["未读", "在读", "已读"].map(s => [s, entries.filter(e => readStatus(e) === s).length]);
    const reviewCount = dueReviews().reduce((n, [, r]) => n + r.count, 0);
    const now = new Date();
    const monthPrefix = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    const finishedThisMonth = entries.filter(e => validDate(e.finishedAt).startsWith(monthPrefix)).length;
    const rated = entries.filter(e => clampRating(e.rating) > 0);
    const avgRating = rated.length ?
      (rated.reduce((n, e) => n + clampRating(e.rating), 0) / rated.length).toFixed(1) : null;
    const excerptTotal = entries.reduce((n, e) => n + excerptList(e).length, 0);
    const categoryRates = cats.map(category => {
      const items = entries.filter(e => e.category === category);
      const done = items.filter(e => readStatus(e) === "已读").length;
      return [category, done, items.length];
    }).filter(([, , total]) => total > 0);
    return toolHeading("LEARNING OVERVIEW", "学习概览", "基于本机条目的阅读状态、评分、摘录与回顾记录。") +
      '<div class="metrics">' + metric("book", entries.length, "全部条目") +
      metric("spark", planning.favorites.length, "星标") + metric("clock", reviewCount, "回顾次数") + '</div>' +
      '<div class="metrics">' + metric("book", finishedThisMonth, "本月读完") +
      metric("spark", avgRating === null ? "—" : avgRating, "平均评分") +
      metric("tag", excerptTotal, "摘录总数") + '</div>' +
      (finishedThisMonth || rated.length || excerptTotal ? "" :
        '<p class="range-note">还没有读完记录、评分或摘录。读完一条、在整理条目时打个分或摘一句金句，这里就会开始统计。</p>') +
      '<section class="panel insight-panel"><h3>阅读进度</h3>' + counts.map(([label, count]) =>
        '<div class="insight-row"><span>' + label + '</span><b>' + count + '</b><div class="track"><i style="width:' +
        (entries.length ? count / entries.length * 100 : 0) + '%"></i></div></div>').join("") +
      '</section><section class="panel insight-panel"><h3>各分类完成率</h3>' +
      (categoryRates.length ? categoryRates.map(([category, done, total]) =>
        '<div class="insight-row insight-row-wide"><span>' + esc(category) + '</span><b>' + done + "/" + total +
        '</b><div class="track"><i style="width:' + (total ? done / total * 100 : 0) + '%"></i></div></div>').join("") :
        '<p class="panel-caption">暂无条目。</p>') +
      '</section><div class="insight-categories">' + categoryPanel(entries) + '</div>';
  }
  function buildMarkdown() {
    const clean = value => String(value == null ? "" : value).replace(/\s*\n\s*/g, " ").trim();
    const lines = ["# Knowledge 笔记导出", "", "导出日期：" + todayStr() + " · 共 " + entries.length + " 条", ""];
    const ordered = [...entries].sort((a, b) =>
      String(a.category || "").localeCompare(String(b.category || ""), "zh-CN") ||
      String(a.title).localeCompare(String(b.title), "zh-CN"));
    for (const e of ordered) {
      const rating = clampRating(e.rating), progress = clampProgress(e.progress);
      lines.push("## " + clean(e.title), "");
      lines.push("- 分类：" + clean(e.category || "其他"));
      if ((e.tags || []).length) lines.push("- 标签：" + e.tags.map(t => "#" + clean(t)).join(" "));
      lines.push("- 阅读状态：" + statusLabel(readStatus(e)) + "（进度 " + progress + "%）");
      if (rating) lines.push("- 评分：" + starsText(rating) + "（" + rating + "/5）");
      if (validDate(e.startedAt)) lines.push("- 开始日期：" + e.startedAt);
      if (validDate(e.finishedAt)) lines.push("- 完成日期：" + e.finishedAt);
      if (e.summary) lines.push("", "摘要：" + clean(e.summary));
      if (e.privateNotes) lines.push("", "### 我的笔记", "", String(e.privateNotes).trim());
      const excerpts = excerptList(e);
      if (excerpts.length) {
        lines.push("", "### 摘录", "");
        excerpts.forEach(x => lines.push("> " + clean(x), ""));
      }
      if (safeUrl(e.url)) lines.push("原文：" + safeUrl(e.url));
      lines.push("", "---", "");
    }
    return lines.join("\n");
  }
  function listing(view, params) {
    const isRadar = view === "radar";
    const category = params.get("category") || "";
    const tag = params.get("tag") || "";
    const sort = ["newest", "oldest", "title"].includes(params.get("sort")) ? params.get("sort") : "newest";
    let list = isRadar && demo ? pending() : published();
    const available = [...new Set(list.map(e => e.category || "其他"))].sort((a, b) => {
      const ai = cats.indexOf(a), bi = cats.indexOf(b);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });
    if (category) list = list.filter(e => e.category === category);
    if (tag) list = list.filter(e => (e.tags || []).includes(tag));
    const title = isRadar ? "情报雷达" : "知识收藏";
    const desc = isRadar && demo ? "待整理的线索。打开条目后可编辑并加入本机知识收藏。" : "按分类和标签浏览已整理内容。";
    const ordered = [...list].sort((a, b) => sort === "oldest" ? dateValue(a) - dateValue(b) :
      sort === "title" ? String(a.title).localeCompare(String(b.title), "zh-CN") : dateValue(b) - dateValue(a));
    const hasFilter = Boolean(category || tag);
    return '<div class="page-heading"><div><h1>' + title + '</h1><p>' + desc + '</p></div>' +
      (demo ? '<button class="primary" data-new>＋ 收藏链接</button>' : '') + '</div>' +
      '<div class="toolbar"><button class="filter ' + (!hasFilter ? "active" : "") + '" data-clear-filter>全部</button>' +
      available.map(c => '<button class="filter ' + (category === c ? "active" : "") + '" data-filter-category="' + esc(c) + '">' + esc(c) + '</button>').join("") +
      (tag ? '<button class="filter active" data-clear-filter># ' + esc(tag) + ' ×</button>' : '') +
      '</div><div class="list-controls"><span class="result-count">共 ' + ordered.length + ' 条' +
      (hasFilter ? '（已筛选）' : '') + '</span><span class="sort-group" role="group" aria-label="排序方式">' +
      [["newest", "最新"], ["oldest", "最早"], ["title", "标题"]].map(([value, label]) =>
        '<button class="filter ' + (sort === value ? "active" : "") + '" data-sort="' + value + '">' + label + '</button>').join("") +
      '</span>' + (hasFilter ? '<button class="clear-filter" data-clear-filter>清除筛选</button>' : '') +
      '</div>' + (ordered.length ? '<div class="card-list">' + ordered.map(e => card(e)).join("") + '</div>' :
        '<div class="empty">这里还没有匹配的内容。试试其他筛选条件。</div>');
  }
  function tagsView() {
    const counts = tagCounts(published());
    return '<div class="page-heading"><div><h1>标签索引</h1><p>按主题发现已发布的知识。</p></div></div>' +
      (counts.length ? '<div class="tag-grid">' + counts.map(([t, n]) =>
        '<button class="tag-tile" data-tag="' + esc(t) + '"><strong># ' + esc(t) + '</strong><small>' + n + ' 篇内容</small></button>').join("") +
        '</div>' : '<div class="empty">暂无标签。</div>');
  }
  function publicRadar(params) {
    const requested = ["7", "30", "all"].includes(params.get("range")) ? params.get("range") : "30";
    const all = published();
    const inRange = value => value === "all" ? all :
      all.filter(e => captureTime(e) >= Date.now() - Number(value) * 86400000);
    let range = requested, list = inRange(requested), fellBack = false;
    if (!list.length && requested !== "all" && all.length) {
      range = "all"; list = all; fellBack = true;
    }
    const latest = list.length ? formatDate(new Date(Math.max(...list.map(captureTime))).toISOString()) : "";
    return '<div class="page-heading"><div><h1>情报雷达</h1><p>按收录时间查看公开动态。' +
      (latest ? '最近收录于 ' + esc(latest) + '。' : '') + '</p></div></div>' +
      '<div class="toolbar">' + [["7", "近 7 天"], ["30", "近 30 天"], ["all", "全部"]].map(([value, label]) =>
        '<button class="filter ' + (range === value ? "active" : "") + '" data-range="' + value + '">' + label + '</button>'
      ).join("") + '</div>' +
      (fellBack ? '<p class="range-note">近 ' + esc(requested) + ' 天暂无新收录，已为你显示全部 ' + list.length + ' 条。</p>' : '') +
      '<div class="list-controls"><span class="result-count">共 ' + list.length + ' 条</span></div>' +
      listHtml(list, true);
  }
  function sourcesView(params) {
    const domain = params.get("domain") || "";
    const sources = window.FIELDNOTES_SOURCES || [];
    const visible = domain ? sources.filter(s => s.domain === domain) : sources;
    return '<div class="page-heading"><div><h1>订阅目录</h1><p>跨领域阅读入口，共 ' + sources.length + ' 个来源，其中 ' + sources.filter(s => s.feed).length + ' 个可通过 RSS 订阅，其余通过网站或通讯访问。</p></div>' +
      '<button class="secondary" data-taxonomy>分类指南</button></div>' +
      '<div class="toolbar"><button class="filter ' + (!domain ? "active" : "") + '" data-domain="">全部</button>' +
      cats.map(c => '<button class="filter ' + (domain === c ? "active" : "") + '" data-domain="' + esc(c) + '">' + esc(c) + '</button>').join("") +
      '</div><div class="list-controls"><span class="result-count">共 ' + visible.length + ' 个来源</span></div><div class="source-grid">' + visible.map(s => {
        const [color, symbol] = topic(s.domain);
        return '<article class="source-card"><div class="source-head"><span class="topic-icon topic-' + color + '">' + icon(symbol) +
          '</span><span class="tag">' + esc(s.feed ? "RSS 可订阅" : s.kind === "通讯" ? "邮件通讯" : "网站访问") + '</span></div><div class="source-domain">' + esc(s.domain) +
          '</div><h2>' + esc(s.name) + '</h2><p>' + esc(s.note) + '</p><div class="source-actions">' +
          '<a class="text-link" target="_blank" rel="noopener noreferrer" href="' + esc(s.url) + '">访问来源 ↗</a>' +
          (s.feed ? '<a class="text-link" target="_blank" rel="noopener noreferrer" href="' + esc(s.feed) + '">RSS 订阅 ↗</a>' :
            '<span class="source-access">' + esc(s.kind === "通讯" ? "在来源站内订阅通讯" : "通过网站阅读") + '</span>') +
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
        demo ? e.readingStatus : "", ...(demo ? excerptList(e) : []), ...(e.tags || [])].join(" "));
      return terms.every(term => text.includes(term));
    });
    return '<div class="page-heading"><div><h1>搜索结果</h1><p>“' + esc(query) + '” · ' + matches.length + ' 条匹配</p></div></div>' +
      (matches.length ? '<div class="card-list">' + sorted(matches).map(e => card(e, false, terms)).join("") + '</div>' :
        '<div class="empty">没有匹配的内容，换个关键词试试。</div>');
  }
  function render() {
    const r = route(), q = search.value.trim(), view = q ? "search" : r.view;
    document.getElementById("crumb").textContent = names[view];
    document.getElementById("mode-label").textContent = personal ? "本机工作区" : demo ? "本机工作区" : "公开站点";
    const switchLink = document.getElementById("workspace-switch");
    switchLink.href = personal ? "workspace.html?workspace=public#overview" : "workspace.html?workspace=personal#overview";
    switchLink.textContent = personal ? "返回公开浏览" : "打开本机工作区";
    document.getElementById("notes-nav").hidden = !demo;
    document.getElementById("personal-nav").hidden = !personal;
    document.getElementById("nav-count").textContent = demo ? pending().length : "";
    document.querySelectorAll("[data-view]").forEach(el => {
      el.classList.toggle("active", el.dataset.view === view);
      if (el.dataset.view === view) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    main.innerHTML = q ? searchView(q) : view === "overview" ? overview() :
      view === "notes" ? (demo ? notesView() : overview()) :
      view === "bookshelf" ? bookshelfView(r.params) : view === "reading" ? readingView(r.params) : view === "favorites" ? favoritesView() :
      view === "collections" ? collectionsView(r.params) : view === "review" ? reviewView() :
      view === "insights" ? insightsView() :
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
        '</p><h3>思考问题</h3><p>' + esc(e.question) + '</p><p class="guide-credit">本条为公开整理导读，原文与出处见下方来源链接。</p></div>' : '') +
      (demo && e.readingStatus ? '<p class="reading-status">阅读状态 · ' + esc(e.readingStatus) + '</p>' : '') +
      (e.publicNotes ? '<h3>' + (personal ? "补充笔记" : "公开笔记") + '</h3><p>' + esc(e.publicNotes) + '</p>' : '') +
      (demo && e.privateNotes ? '<h3>私人笔记</h3><p>' + esc(e.privateNotes) + '</p>' : '') +
      (personal ? '<div class="personal-detail"><h3>我的阅读</h3><p class="book-stars">' +
        starsText(clampRating(e.rating)) + (clampRating(e.rating) ? "（" + clampRating(e.rating) + "/5）" : "") +
        ' · ' + statusLabel(readStatus(e)) + ' · 进度 ' + clampProgress(e.progress) + '%</p>' +
        '<div class="book-progress"><span class="track"><i style="width:' + clampProgress(e.progress) + '%"></i></span></div>' +
        (validDate(e.startedAt) || validDate(e.finishedAt) ? '<p class="reading-status">' +
          (validDate(e.startedAt) ? "开始 " + esc(e.startedAt) : "") +
          (validDate(e.startedAt) && validDate(e.finishedAt) ? " · " : "") +
          (validDate(e.finishedAt) ? "完成 " + esc(e.finishedAt) : "") + '</p>' : '') +
        (excerptList(e).length ? '<h3>摘录</h3>' + excerptList(e).map(x =>
          '<blockquote class="excerpt">' + esc(x) + '</blockquote>').join("") : '') + '</div>' : '') +
      '<div class="modal-actions">' + (url ? '<a class="primary" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">查看来源 ↗</a>' : '') +
      (personal ? '' : '<button class="secondary" data-share="' + esc(e.id) + '">复制条目链接</button>') +
      (demo ? '<button class="secondary" data-edit="' + esc(e.id) + '">整理条目</button>' : '') +
      (personal ? '<button class="secondary" data-favorite="' + esc(e.id) + '">' +
        (planning.favorites.includes(String(e.id)) ? "取消星标" : "★ 星标") + '</button>' +
        '<button class="secondary" data-pick-collection="' + esc(e.id) + '">加入合集</button>' +
        '<button class="secondary" data-review-add="' + esc(e.id) + '">加入回顾</button>' : '') + '</div>' +
      (related.length ? '<div class="related-list"><h3>同领域关联条目</h3>' + related.map(item =>
        '<button data-entry="' + esc(item.id) + '">' + esc(item.title) + ' →</button>').join("") + '</div>' : ''));
  }
  function editor(id, preset) {
    if (!demo) return;
    const e = entries.find(item => String(item.id) === id) || preset || {};
    const options = [...new Set([...cats, ...entries.map(x => x.category).filter(Boolean)])];
    showModal('<h2 id="modal-title">' + (e.id ? "整理条目" : "收藏链接") + '</h2>' +
      '<form class="edit-form" id="edit-form"><div id="dup-warning"></div>' +
      '<label>标题（可留空，将按链接生成）<input name="title" maxlength="200" value="' + esc(e.title) + '"></label>' +
      '<label>原文链接<input name="url" type="url" required placeholder="https://" value="' + esc(e.url) + '"></label>' +
      '<label>来源<input name="source" maxlength="100" value="' + esc(e.source) + '"></label>' +
      '<label>主分类<select name="category">' + options.map(c => '<option' + (c === e.category ? " selected" : "") + '>' + esc(c) + '</option>').join("") + '</select></label>' +
      '<label>标签（用逗号分隔）<input name="tags" value="' + esc((e.tags || []).join("，")) + '"></label>' +
      '<label>摘要<textarea name="summary">' + esc(e.summary) + '</textarea></label>' +
      '<label>阅读状态<select name="readingStatus">' + ["未读", "在读", "已读"].map(s =>
        '<option' + ((e.readingStatus || "未读") === s ? " selected" : "") + '>' + s + '</option>').join("") + '</select></label>' +
      '<label>私人笔记<textarea name="privateNotes">' + esc(e.privateNotes) + '</textarea></label>' +
      (personal ? '<div class="form-row"><label>评分（0–5 星）<input name="rating" type="number" min="0" max="5" step="1" value="' +
        clampRating(e.rating) + '"></label>' +
        '<label>阅读进度（%）<input name="progress" type="number" min="0" max="100" step="1" value="' +
        clampProgress(e.progress) + '"></label></div>' +
        '<label>摘录（每行一条金句）<textarea name="excerpts" placeholder="一行一条，读到好句子就摘下来">' +
        esc(excerptList(e).join("\n")) + '</textarea></label>' +
        '<div class="form-row"><label>开始日期<input name="startedAt" type="date" value="' + esc(validDate(e.startedAt)) + '"></label>' +
        '<label>完成日期<input name="finishedAt" type="date" value="' + esc(validDate(e.finishedAt)) + '"></label></div>' : '') +
      '<label>' + (personal ? "补充笔记（仅本机）" : "公开笔记") + '<textarea name="publicNotes">' + esc(e.publicNotes) + '</textarea></label>' +
      '<label class="check-label"><input name="published" type="checkbox"' + ((e.published || (personal && !e.id)) ? " checked" : "") +
      '> ' + (personal ? "整理完成，加入本机知识收藏" : "发布到本机知识库") + '</label>' +
      '<button class="primary" type="submit">保存条目</button></form>');
    const formEl = document.getElementById("edit-form");
    formEl.querySelector('[name="url"]').addEventListener("change", event => {
      const titleInput = formEl.querySelector('[name="title"]');
      if (!titleInput.value.trim() && safeUrl(event.target.value)) {
        titleInput.value = titleFromUrl(event.target.value);
      }
    });
    formEl.addEventListener("submit", event => {
      event.preventDefault();
      const f = new FormData(event.currentTarget), url = safeUrl(f.get("url"));
      if (!url) { toast("请输入有效的网页链接"); return; }
      const duplicate = normalizeUrlKey(url) === normalizeUrlKey(e.url || "") ? null :
        entries.find(x => String(x.id) !== String(e.id || "") &&
          normalizeUrlKey(x.url) && normalizeUrlKey(x.url) === normalizeUrlKey(url));
      if (duplicate) {
        document.getElementById("dup-warning").innerHTML =
          '<p class="range-note">这个链接已经收藏过了：「' + esc(duplicate.title) + '」，没有重复创建。' +
          '<button type="button" class="text-link" data-entry="' + esc(duplicate.id) + '">打开已有条目 →</button></p>';
        toast("链接已收藏，未重复创建");
        return;
      }
      const item = applyReadingRules({
        ...e, id: e.id || ("local-" + Date.now() + "-" + Math.random().toString(36).slice(2)),
        title: String(f.get("title") || "").trim() || titleFromUrl(url), url,
        source: String(f.get("source")).trim(),
        category: f.get("category"), tags: [...new Set(String(f.get("tags")).split(/[,，]/).map(t => t.trim()).filter(Boolean))].slice(0, 8),
        summary: String(f.get("summary")).trim(), privateNotes: String(f.get("privateNotes")).trim(),
        publicNotes: String(f.get("publicNotes")).trim(), published: f.has("published"),
        readingStatus: ["未读", "在读", "已读"].includes(f.get("readingStatus")) ? f.get("readingStatus") : "未读",
        rating: personal ? f.get("rating") : e.rating,
        progress: personal ? f.get("progress") : e.progress,
        excerpts: personal ? String(f.get("excerpts") || "").split(/\r?\n/) : e.excerpts,
        startedAt: personal ? f.get("startedAt") : e.startedAt,
        finishedAt: personal ? f.get("finishedAt") : e.finishedAt,
        kind: e.kind || "个人收藏",
        capturedAt: e.capturedAt || new Date().toISOString()
      });
      const previous = entries;
      if (e.id) entries = entries.map(x => x.id === e.id ? item : x);
      else entries = [item, ...entries];
      if (!persist()) { entries = previous; return; }
      modal.close(); render(); toast("条目已保存到本机工作区");
    });
  }
  document.addEventListener("change", event => {
    if (event.target.id === "restore-file") return restoreBackup(event.target.files[0]);
  });
  document.addEventListener("click", event => {
    const el = event.target.closest("button, a");
    if (!el) return;
    if (personal && el.dataset.favorite !== undefined) {
      const id = String(el.dataset.favorite);
      if (!findEntry(id)) return;
      const has = planning.favorites.includes(id);
      const favorites = has ? planning.favorites.filter(x => x !== id) : [...planning.favorites, id];
      if (savePlanning({ ...planning, favorites })) {
        render();
        if (modal.open && location.hash.startsWith("#entry=")) detail(id);
        toast(has ? "已取消星标" : "已加入星标收藏");
      }
    }
    else if (personal && el.dataset.readingFilter !== undefined) {
      if (el.dataset.readingFilter) go("reading", "status", el.dataset.readingFilter);
      else go("reading");
    }
    else if (personal && el.dataset.readId !== undefined) {
      const status = el.dataset.readStatus;
      if (!["未读", "在读", "已读"].includes(status)) return;
      const previous = entries;
      entries = entries.map(e => String(e.id) === el.dataset.readId ?
        applyReadingRules({ ...e, readingStatus: status }) : e);
      if (!persist()) { entries = previous; return; }
      render(); toast("阅读状态已更新");
    }
    else if (personal && el.dataset.bookshelfFilter !== undefined) {
      if (el.dataset.bookshelfFilter) go("bookshelf", "status", el.dataset.bookshelfFilter);
      else go("bookshelf");
    }
    else if (personal && el.hasAttribute("data-random")) {
      const noted = entries.filter(e => String(e.privateNotes || "").trim() || excerptList(e).length);
      const pool = noted.length ? noted : entries;
      if (!pool.length) { toast("书架还是空的，先收藏一条吧"); return; }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const hash = "#entry=" + encodeURIComponent(pick.id);
      if (location.hash === hash) detail(String(pick.id)); else location.hash = hash;
    }
    else if (personal && el.hasAttribute("data-export-md")) {
      const blob = new Blob([buildMarkdown()], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = "knowledge-notes-" + todayStr().replace(/-/g, "") + ".md"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Markdown 笔记已导出");
    }
    else if (personal && el.dataset.collection !== undefined) go("collections", "collection", el.dataset.collection);
    else if (personal && el.hasAttribute("data-clear-collections")) go("collections");
    else if (personal && el.hasAttribute("data-new-collection")) collectionForm(el.dataset.forEntry);
    else if (personal && el.dataset.pickCollection !== undefined) collectionPicker(el.dataset.pickCollection);
    else if (personal && el.dataset.reviewAdd !== undefined) {
      const id = String(el.dataset.reviewAdd);
      if (!findEntry(id)) return;
      if (!planning.reviews[id] && !savePlanning({ ...planning, reviews: {
        ...planning.reviews, [id]: { dueAt: Date.now(), interval: 0, count: 0, reflection: "" }
      } })) return;
      reviewCard(id, false, (planning.reviews[id] || {}).reflection || "");
    }
    else if (personal && el.dataset.reviewOpen !== undefined) {
      const id = el.dataset.reviewOpen;
      reviewCard(id, false, (planning.reviews[id] || {}).reflection || "");
    }
    else if (personal && el.dataset.reviewReveal !== undefined) {
      reviewCard(el.dataset.reviewReveal, true, document.getElementById("recall-text").value || "");
    }
    else if (personal && el.dataset.reviewGrade !== undefined) {
      const id = el.dataset.reviewId, previous = planning.reviews[id];
      if (!findEntry(id) || !previous) return;
      const intervals = [1, 3, 7, 14, 30];
      const interval = el.dataset.reviewGrade === "again" ? 0 : (intervals.find(n => n > previous.interval) || 30);
      const reflection = document.getElementById("recall-text").value || "";
      const review = { dueAt: Date.now() + (interval ? interval * 86400000 : 600000),
        interval, count: previous.count + 1, reflection };
      if (savePlanning({ ...planning, reviews: { ...planning.reviews, [id]: review } })) {
        modal.close(); render(); toast(interval ? "已安排 " + interval + " 天后回顾" : "已安排 10 分钟后回顾");
      }
    }
    else if (el.dataset.entry !== undefined) {
      const hash = "#entry=" + encodeURIComponent(el.dataset.entry);
      if (location.hash === hash) detail(el.dataset.entry);
      else location.hash = hash;
    }
    else if (el.dataset.edit !== undefined) editor(el.dataset.edit);
    else if (el.dataset.range !== undefined) go("radar", "range", el.dataset.range);
    else if (el.dataset.sort !== undefined) {
      const r = route(), params = new URLSearchParams(r.params);
      params.set("sort", el.dataset.sort);
      const hash = "#" + r.view + "?" + params.toString();
      if (location.hash === hash) render(); else location.hash = hash;
    }
    else if (el.hasAttribute("data-backup")) {
      let writing = [];
      try { writing = JSON.parse(localStorage.getItem("knowledge-writing-records-v1") || "[]"); } catch (_) { writing = []; }
      let comments = {};
      try { comments = JSON.parse(localStorage.getItem("knowledge-comments-v1") || "{}"); } catch (_) { comments = {}; }
      const backup = personal ? {
        version: 5, exportedAt: new Date().toISOString(), entries, tools: planning,
        writing: Array.isArray(writing) ? writing : [], comments
      } : entries;
      try { localStorage.setItem("knowledge-last-backup-at-v1", new Date().toISOString()); } catch (_) {}
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = personal ? "knowledge-personal-backup.json" : "knowledge-local-backup.json"; link.click();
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
    else if (el.dataset.filterCategory !== undefined) {
      const r = route(), params = new URLSearchParams();
      params.set("category", el.dataset.filterCategory);
      if (r.params.get("sort")) params.set("sort", r.params.get("sort"));
      const hash = "#" + r.view + "?" + params.toString();
      if (location.hash === hash) render(); else location.hash = hash;
    }
    else if (el.hasAttribute("data-clear-filter")) go(route().view);
    else if (el.matches("[data-view]")) { search.value = ""; if (modal.open) modal.close(); render(); }
  });
  document.getElementById("workflow-button").addEventListener("click", () => showModal(personal ?
    '<h2 id="modal-title">本机工作区与备份</h2><p>收藏、私人笔记和阅读状态保存在当前浏览器。清除浏览器数据可能导致记录丢失。</p>' +
    '<p>换设备时先导出 JSON，再在另一台设备导入。导入会保留已有修改，合并未修改的导读和新条目。</p>' +
    '<div class="modal-actions"><button class="secondary" data-backup>导出备份</button>' +
    '<button class="secondary" data-export-md>导出 Markdown 笔记</button></div>' +
    '<p><label>导入备份 <input id="restore-file" type="file" accept=".json,application/json"></label></p>' +
    '<p>完整备份包含条目、规划、写作记录与本机留言。写作台还可把备份加密后同步到 GitHub，换设备时用同一口令恢复。</p>' :
    '<h2 id="modal-title">工作流说明</h2><p>公开导读按固定流程整理：先从订阅来源与日常阅读中收集线索，再核对原文、写摘要与要点，最后发布到这个静态站点。</p>' +
    '<ol><li>从订阅目录与阅读中收集线索，按链接去重</li><li>核对来源，整理摘要、要点、实践建议与公开笔记</li><li>发布为静态页面，并通过 RSS 提供更新</li></ol>' +
    '<p>公开页面只展示已整理内容；收藏与私人笔记保存在本机工作区，不会出现在公开站点上。</p>' +
    (demo ? '<div class="modal-actions"><button class="secondary" data-backup>导出本机备份</button></div>' +
      '<p><label>导入备份 <input id="restore-file" type="file" accept=".json,application/json"></label></p>' : '') +
    '<p>订阅更新：<a href="feed.xml">RSS feed.xml</a> · 更新记录：<a href="updates.html">updates.html</a></p>'));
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
  let lastUnknownHash = "";
  function warnUnknownRoute() {
    if (route().unknown && location.hash !== lastUnknownHash) {
      lastUnknownHash = location.hash;
      toast("未找到该页面，已返回概览");
    }
  }
  window.addEventListener("hashchange", () => {
    search.value = "";
    if (modal.open) modal.close();
    render(); openRouteEntry(); warnUnknownRoute(); window.scrollTo(0, 0);
  });
  render();
  openRouteEntry();
  warnUnknownRoute();
  window.addEventListener("knowledge:cloud-sync", () => { location.reload(); });
})();
