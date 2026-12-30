(function () {
  "use strict";
  const RECORDS_KEY = "knowledge-writing-records-v1";
  const ENTRIES_KEY = "fieldnotes-radar-demo-v1";
  const CATEGORIES = ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];
  const MOODS = ["平静", "愉快", "低落", "疲惫", "兴奋"];
  const WEATHERS = ["晴", "阴", "雨", "雪", "风"];
  const dateFromTs = ts => {
    const d = new Date(ts);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  function inferKind(raw) {
    if (raw && (raw.kind === "diary" || raw.kind === "article")) return raw.kind;
    const tags = Array.isArray(raw && raw.tags) ? raw.tags : [];
    if ((raw && raw.category === "随记") || tags.includes("日记")) return "diary";
    return "article";
  }
  function isDiary(record) {
    return inferKind(record) === "diary";
  }
  const esc = value => String(value == null ? "" : value).replace(/[&<>\"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const pad = n => String(n).padStart(2, "0");
  const todayStr = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const timeStr = ts => { const d = new Date(ts); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  const uid = () => "rec-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);

  function normalizeRecord(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !raw.id) return null;
    const kind = inferKind(raw);
    const createdAt = Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now();
    const diaryDate = typeof raw.diaryDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.diaryDate)
      ? raw.diaryDate : dateFromTs(createdAt);
    return {
      id: raw.id.slice(0, 80),
      kind,
      title: typeof raw.title === "string" ? raw.title.slice(0, 160) : "",
      category: kind === "diary" ? "随记" : (CATEGORIES.includes(raw.category) ? raw.category : "文化与历史"),
      tags: Array.isArray(raw.tags) ? raw.tags.filter(t => typeof t === "string").map(t => t.trim()).filter(Boolean).slice(0, 8)
        : typeof raw.tags === "string" ? raw.tags.split(/[,，]/).map(t => t.trim()).filter(Boolean).slice(0, 8) : [],
      body: typeof raw.body === "string" ? raw.body : "",
      diaryDate,
      mood: MOODS.includes(raw.mood) ? raw.mood : "",
      weather: WEATHERS.includes(raw.weather) ? raw.weather : "",
      status: kind === "diary" ? "draft" : (raw.status === "published" ? "published" : "draft"),
      visibility: kind === "diary" ? "private" : (raw.visibility === "public" ? "public" : "private"),
      createdAt,
      updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : Date.now(),
      publishedAt: kind === "diary" ? null : (Number.isFinite(raw.publishedAt) ? raw.publishedAt : null),
      publicId: typeof raw.publicId === "string" ? raw.publicId.slice(0, 100) : "",
      publicUrl: typeof raw.publicUrl === "string" ? raw.publicUrl.slice(0, 300) : "",
      publicUpdatedAt: Number.isFinite(raw.publicUpdatedAt) ? raw.publicUpdatedAt : null
    };
  }
  function loadRecords() {
    try {
      const rows = JSON.parse(localStorage.getItem(RECORDS_KEY) || "[]");
      return Array.isArray(rows) ? rows.map(normalizeRecord).filter(Boolean)
        .sort((a, b) => b.updatedAt - a.updatedAt) : [];
    } catch (_) { return []; }
  }
  function saveRecords(records) {
    try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); return true; }
    catch (_) { return false; }
  }
  function wordCount(text) {
    const s = String(text || "").replace(/\s/g, "");
    return s.length;
  }
  function readingMinutes(text) {
    const n = wordCount(text);
    return n === 0 ? 0 : Math.max(1, Math.ceil(n / 400));
  }
  // Minimal, safe Markdown: escape first, then apply inline/block rules.
  function renderInline(text) {
    let out = esc(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      (m, label, url) => '<a href="' + url.replace(/"/g, "%22") + '" target="_blank" rel="noopener noreferrer">' + label + "</a>");
    // Non-http(s) link syntax degrades to plain label text.
    out = out.replace(/\[([^\]]+)\]\([^\s)]+\)/g, "$1");
    return out;
  }
  function renderMarkdown(md) {
    const lines = String(md || "").split(/\r?\n/);
    const html = [];
    let list = null, quote = [];
    const flushList = () => { if (list) { html.push("</" + list + ">"); list = null; } };
    const flushQuote = () => {
      if (quote.length) { html.push("<blockquote>" + quote.map(renderInline).join("<br>") + "</blockquote>"); quote = []; }
    };
    for (const line of lines) {
      const heading = line.match(/^(#{1,3})\s+(.*)$/);
      const ul = line.match(/^\s*[-*]\s+(.*)$/);
      const ol = line.match(/^\s*\d+[.、]\s+(.*)$/);
      const bq = line.match(/^>\s?(.*)$/);
      if (heading) {
        flushList(); flushQuote();
        const level = heading[1].length;
        html.push("<h" + level + ">" + renderInline(heading[2]) + "</h" + level + ">");
      } else if (ul || ol) {
        flushQuote();
        const type = ul ? "ul" : "ol";
        if (list !== type) { flushList(); html.push("<" + type + ">"); list = type; }
        html.push("<li>" + renderInline((ul || ol)[1]) + "</li>");
      } else if (bq) {
        flushList(); quote.push(bq[1]);
      } else if (!line.trim()) {
        flushList(); flushQuote();
      } else {
        flushList(); flushQuote();
        html.push("<p>" + renderInline(line) + "</p>");
      }
    }
    flushList(); flushQuote();
    return html.join("\n");
  }
  function recordMarkdown(record) {
    const lines = ["# " + (record.title || "未命名记录"), ""];
    lines.push("- 分类：" + record.category);
    if (record.tags.length) lines.push("- 标签：" + record.tags.map(t => "#" + t).join(" "));
    lines.push("- 创建：" + todayStr(new Date(record.createdAt)) + " · 更新：" + todayStr(new Date(record.updatedAt)));
    lines.push("- 状态：" + (record.status === "published" ? "已发布到本机书架" : "草稿"), "");
    lines.push(record.body || "", "");
    return lines.join("\n");
  }
  function allMarkdown(records) {
    const lines = ["# Knowledge 我的记录导出", "", "导出日期：" + todayStr() + " · 共 " + records.length + " 篇", ""];
    for (const r of records) lines.push(recordMarkdown(r), "---", "");
    return lines.join("\n");
  }
  function loadEntries() {
    try {
      const rows = JSON.parse(localStorage.getItem(ENTRIES_KEY) || "null");
      return Array.isArray(rows) ? rows : [];
    } catch (_) { return []; }
  }
  function publishRecord(record) {
    if (isDiary(record)) return null;
    const entries = loadEntries();
    const entryId = "writing-" + record.id;
    const firstLine = String(record.body || "").split(/\r?\n/).map(s => s.replace(/^#+\s*/, "").trim()).find(Boolean) || "";
    const entry = {
      id: entryId,
      title: record.title || "未命名记录",
      category: record.category === "随记" ? "文化与历史" : record.category,
      tags: record.tags.length ? record.tags : ["我的记录"],
      source: "我的记录 · 写作台",
      url: new URL("write.html", location.href).href + "#" + encodeURIComponent(record.id),
      summary: firstLine.slice(0, 120) || "自己写的一篇记录。",
      publishedAt: "", capturedAt: new Date(record.publishedAt || Date.now()).toISOString(),
      published: true, publicNotes: "", privateNotes: record.body || "",
      kind: "我的记录", practice: "", question: "", points: [],
      readingStatus: "已读", rating: 0, progress: 100, excerpts: [],
      startedAt: todayStr(new Date(record.createdAt)), finishedAt: todayStr()
    };
    const idx = entries.findIndex(e => String(e.id) === entryId);
    if (idx >= 0) entries[idx] = { ...entries[idx], ...entry, rating: entries[idx].rating || 0,
      excerpts: entries[idx].excerpts || [] };
    else entries.unshift(entry);
    try { localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries)); return entry; }
    catch (_) { return null; }
  }
  function unpublishRecord(record) {
    const entries = loadEntries().filter(e => String(e.id) !== "writing-" + record.id);
    try { localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries)); return true; }
    catch (_) { return false; }
  }

  const api = { RECORDS_KEY, ENTRIES_KEY, CATEGORIES, normalizeRecord, loadRecords, saveRecords,
    wordCount, readingMinutes, renderMarkdown, recordMarkdown, allMarkdown, publishRecord, unpublishRecord, todayStr,
    inferKind, isDiary };
  if (typeof window !== "undefined") window.KnowledgeWrite = api;
  if (typeof document === "undefined" || !document.getElementById("field-body")) return;

  const $ = id => document.getElementById(id);
  const els = {
    list: $("record-list"), count: $("record-count"), search: $("record-search"), filters: $("category-filters"),
    title: $("field-title"), category: $("field-category"), tags: $("field-tags"), body: $("field-body"),
    date: $("field-date"), mood: $("field-mood"), weather: $("field-weather"),
    preview: $("write-preview"), panes: $("write-panes"), status: $("save-status"), stats: $("write-stats"),
    publishState: $("publish-state"), toast: $("write-toast"),
    exportOneBtn: $("export-one"), deleteBtn: $("delete-record"),
    exportAllBtn: $("export-all"), publicBtn: $("publish-public"), unpublishBtn: $("unpublish-public"),
    backupStatus: $("backup-status"), dataStatus: $("data-status"),
    heading: $("write-heading"), kicker: $("write-kicker"),
    articleMeta: $("article-meta"), diaryMeta: $("diary-meta"),
    todayBtn: $("today-record"), newBtn: $("new-record")
  };
  let records = loadRecords().map(normalizeRecord).filter(Boolean);
  saveRecords(records);
  let mode = new URLSearchParams(location.search).get("mode") === "article" ? "article" : "diary";
  let currentId = null;
  let filterCategory = "";
  let saveTimer = null;
  const deletedIds = [];

  const toast = message => {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => els.toast.classList.remove("show"), 2400);
  };
  const inMode = record => mode === "diary" ? isDiary(record) : !isDiary(record);
  const visibleRecords = () => records.filter(inMode);
  const current = () => records.find(r => r.id === currentId && inMode(r)) || null;

  els.category.innerHTML = CATEGORIES.map(c => '<option value="' + esc(c) + '">' + esc(c) + "</option>").join("");

  function setMode(next, push) {
    if (current()) { collect(); persist(false); }
    mode = next === "article" ? "article" : "diary";
    $("mode-diary").setAttribute("aria-selected", String(mode === "diary"));
    $("mode-article").setAttribute("aria-selected", String(mode === "article"));
    els.heading.textContent = mode === "diary" ? "写日记" : "写文章";
    els.kicker.textContent = mode === "diary" ? "DIARY" : "ARTICLE";
    els.articleMeta.hidden = mode !== "article";
    els.diaryMeta.hidden = mode !== "diary";
    els.todayBtn.hidden = mode !== "diary";
    els.newBtn.hidden = mode === "diary";
    els.newBtn.textContent = "＋ 新建文章";
    document.body.classList.toggle("is-diary", mode === "diary");
    if (mode === "diary") setPane("edit");
    else if (window.innerWidth >= 900) setPane("split");
    els.publicBtn.hidden = mode !== "article";
    els.unpublishBtn.hidden = mode !== "article";
    els.filters.hidden = mode !== "article";
    els.publishState.hidden = mode !== "article";
    const pool = visibleRecords();
    currentId = pool.length ? pool[0].id : null;
    if (push !== false) {
      const url = new URL(location.href);
      url.searchParams.set("mode", mode);
      history.replaceState(null, "", url);
    }
    renderEditor();
    renderList();
  }

  function updateActionState() {
    const r = current();
    const hasContent = !!(els.title.value.trim() || els.body.value.trim());
    els.exportOneBtn.disabled = !hasContent;
    els.deleteBtn.disabled = !r;
    els.publicBtn.disabled = mode !== "article" || !(els.title.value.trim() && els.body.value.trim());
    els.unpublishBtn.disabled = !(r && r.visibility === "public");
    els.exportAllBtn.disabled = !records.some(x => x.title.trim() || x.body.trim());
  }
  function renderFilters() {
    if (mode !== "article") { els.filters.innerHTML = ""; return; }
    els.filters.innerHTML = ["", ...CATEGORIES].map(c =>
      '<button type="button" class="write-chip' + (c === filterCategory ? " active" : "") +
      '" data-filter="' + esc(c) + '">' + (c || "全部") + "</button>").join("");
  }
  function renderList() {
    const q = els.search.value.trim().toLowerCase();
    const pool = visibleRecords().filter(r =>
      (mode !== "article" || !filterCategory || r.category === filterCategory) &&
      (!q || (r.title + " " + r.body + " " + r.tags.join(" ") + " " + (r.diaryDate || "")).toLowerCase().includes(q)));
    els.count.textContent = pool.length + " 篇";
    if (mode === "diary") {
      const groups = new Map();
      pool.sort((a, b) => String(b.diaryDate).localeCompare(String(a.diaryDate)) || b.updatedAt - a.updatedAt);
      pool.forEach(r => {
        const key = r.diaryDate || todayStr(new Date(r.createdAt));
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(r);
      });
      els.list.innerHTML = pool.length ? [...groups.entries()].map(([date, rows]) =>
        '<section class="diary-day"><h2>' + esc(date) + "</h2>" + rows.map(r =>
          '<button type="button" class="write-item' + (r.id === currentId ? " active" : "") + '" data-open="' + esc(r.id) + '">' +
          "<strong>" + esc(r.title || date + " 日记") + "</strong><small>" +
          esc([r.mood, r.weather].filter(Boolean).join(" · ") || "未记心情天气") +
          " · " + wordCount(r.body) + " 字</small></button>").join("") + "</section>").join("")
        : '<div class="write-empty">还没有日记。<br>点「今日日记」写下今天。</div>';
    } else {
      els.list.innerHTML = pool.length ? pool.map(r =>
        '<button type="button" class="write-item' + (r.id === currentId ? " active" : "") + '" data-open="' + esc(r.id) + '">' +
        "<strong>" + esc(r.title || "未命名文章") + "</strong><small>" +
        '<span class="write-badge' + (r.visibility === "public" ? "" : " draft") + '">' +
        (r.visibility === "public" ? "已公开" : "草稿") + "</span>" +
        esc(r.category) + " · " + todayStr(new Date(r.updatedAt)) +
        " · " + wordCount(r.body) + " 字</small></button>").join("")
        : '<div class="write-empty">还没有文章。<br>点「新建文章」开始写。</div>';
    }
    updateActionState();
    renderFilters();
  }
  function renderEditor() {
    const r = current();
    els.title.value = r ? r.title : "";
    els.category.value = r && CATEGORIES.includes(r.category) ? r.category : CATEGORIES[0];
    els.tags.value = r ? r.tags.join("，") : "";
    els.body.value = r ? r.body : "";
    els.date.value = r ? r.diaryDate : todayStr();
    els.mood.value = r ? r.mood : "";
    els.weather.value = r ? r.weather : "";
    updatePreview();
    els.publishState.textContent = r && r.visibility === "public" ? "已公开" : "草稿 · 仅自己可见";
    els.publishState.classList.toggle("published", !!(r && r.visibility === "public"));
    updateActionState();
  }
  function updatePreview() {
    const body = els.body.value;
    els.preview.innerHTML = body.trim() ? renderMarkdown(body)
      : '<p class="preview-empty">预览会出现在这里。</p>';
    els.stats.textContent = wordCount(body) + " 字 · 约 " + readingMinutes(body) + " 分钟";
    updateActionState();
  }
  function persist(showStatus = true) {
    if (saveRecords(records)) {
      if (showStatus) els.status.textContent = "已保存 " + timeStr(Date.now());
      if (window.KnowledgeCloud) window.KnowledgeCloud.schedulePush(deletedIds);
      return true;
    }
    els.status.textContent = "保存失败，请检查浏览器存储";
    return false;
  }
  function collect() {
    let r = current();
    if (!r) {
      const now = Date.now();
      r = normalizeRecord({
        id: uid(), kind: mode, title: "", category: mode === "diary" ? "随记" : CATEGORIES[0],
        tags: [], body: "", status: "draft", visibility: "private",
        diaryDate: todayStr(), createdAt: now, updatedAt: now
      });
      records.unshift(r);
      currentId = r.id;
    }
    r.kind = mode;
    r.title = els.title.value.trim();
    r.body = els.body.value;
    r.updatedAt = Date.now();
    if (mode === "diary") {
      r.category = "随记";
      r.diaryDate = els.date.value || todayStr();
      r.mood = MOODS.includes(els.mood.value) ? els.mood.value : "";
      r.weather = WEATHERS.includes(els.weather.value) ? els.weather.value : "";
      r.visibility = "private";
      r.status = "draft";
      r.publishedAt = null;
      if (!r.title) r.title = r.diaryDate + " 日记";
    } else {
      r.category = CATEGORIES.includes(els.category.value) ? els.category.value : CATEGORIES[0];
      r.tags = els.tags.value.split(/[,，]/).map(t => t.trim()).filter(Boolean).slice(0, 8);
    }
    records.sort((a, b) => b.updatedAt - a.updatedAt);
    return r;
  }
  function scheduleSave() {
    els.status.textContent = "编辑中…";
    updatePreview();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { collect(); if (persist()) renderList(); }, 600);
  }
  function openRecord(id) {
    if (current()) { collect(); persist(false); }
    currentId = id;
    renderEditor();
    renderList();
    els.status.textContent = "已保存 " + timeStr((current() || {}).updatedAt || Date.now());
  }
  function newRecord(template) {
    if (current()) { collect(); persist(false); }
    const now = Date.now();
    const r = normalizeRecord({
      id: uid(), kind: mode, status: "draft", visibility: "private",
      createdAt: now, updatedAt: now, diaryDate: todayStr(), ...(template || {})
    });
    records.unshift(r);
    currentId = r.id;
    persist();
    renderEditor();
    renderList();
    els.title.focus();
    return r;
  }
  function download(name, text) {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  [els.title, els.category, els.tags, els.body, els.date, els.mood, els.weather].forEach(el =>
    el.addEventListener("input", scheduleSave));
  els.search.addEventListener("input", renderList);
  els.filters.addEventListener("click", e => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    filterCategory = btn.dataset.filter;
    renderList();
  });
  els.list.addEventListener("click", e => {
    const btn = e.target.closest("[data-open]");
    if (btn) openRecord(btn.dataset.open);
  });
  $("mode-diary").addEventListener("click", () => setMode("diary"));
  $("mode-article").addEventListener("click", () => setMode("article"));
  els.newBtn.addEventListener("click", () => newRecord(mode === "diary"
    ? { kind: "diary", title: todayStr() + " 日记", category: "随记", diaryDate: todayStr() }
    : { kind: "article", category: CATEGORIES[0] }));
  els.todayBtn.addEventListener("click", () => {
    const date = todayStr();
    const existing = records.find(r => isDiary(r) && r.diaryDate === date);
    if (existing) { openRecord(existing.id); toast("已打开今日日记"); return; }
    newRecord({ kind: "diary", title: date + " 日记", category: "随记", diaryDate: date, tags: ["日记"] });
  });
  const setPane = pane => {
    els.panes.className = "write-panes mode-" + pane;
    for (const m of ["edit", "split", "preview"])
      $("tab-" + m).setAttribute("aria-selected", String(m === pane));
    updatePreview();
  };
  $("tab-edit").addEventListener("click", () => setPane("edit"));
  $("tab-split").addEventListener("click", () => setPane("split"));
  $("tab-preview").addEventListener("click", () => setPane("preview"));
  if (window.innerWidth < 900) setPane("edit");

  $("delete-record").addEventListener("click", () => {
    const r = current();
    if (!r) return;
    if (!window.confirm("删除「" + (r.title || "未命名") + "」？此操作不可恢复。")) return;
    if (r.status === "published") unpublishRecord(r);
    deletedIds.push(r.id);
    records = records.filter(x => x.id !== r.id);
    const pool = visibleRecords();
    currentId = pool.length ? pool[0].id : null;
    persist(); renderEditor(); renderList(); toast("已删除");
  });
  $("export-one").addEventListener("click", () => {
    const r = collect(); persist(false); renderList();
    download((r.title || "未命名").replace(/[\\/:*?"<>|]/g, "-") + ".md", recordMarkdown(r));
    toast("本篇已导出");
  });
  $("export-all").addEventListener("click", () => {
    if (current()) { collect(); persist(false); }
    if (!records.length) { toast("还没有内容可导出"); return; }
    download("knowledge-records-" + todayStr().replace(/-/g, "") + ".md", allMarkdown(records));
    toast("Markdown 已导出");
  });

  const publishApi = window.KnowledgePublish;
  const setDataStatus = message => { if (els.dataStatus) els.dataStatus.textContent = message; };
  const reloadFromCloud = () => {
    records = loadRecords().map(normalizeRecord).filter(Boolean);
    const pool = visibleRecords();
    if (!currentId || !pool.some(r => r.id === currentId)) currentId = pool[0] ? pool[0].id : null;
    renderEditor();
    renderList();
  };
  window.addEventListener("knowledge:cloud-sync", reloadFromCloud);
  window.addEventListener("knowledge:owner-login", reloadFromCloud);

  $("export-backup").addEventListener("click", () => {
    if (current()) { collect(); persist(false); }
    publishApi.downloadJson("knowledge-complete-backup-" + todayStr().replace(/-/g, "") + ".json",
      publishApi.collectLocalData());
    publishApi.markBackup();
    toast("完整备份已导出");
  });
  $("import-backup").addEventListener("change", async event => {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!window.confirm("导入会合并备份与当前数据，写作记录保留更新时间较新的一版。继续吗？")) return;
    try {
      const result = publishApi.importLocalData(JSON.parse(await file.text()));
      records = loadRecords().map(normalizeRecord).filter(Boolean);
      saveRecords(records);
      const pool = visibleRecords();
      currentId = pool.length ? pool[0].id : null;
      renderEditor(); renderList();
      toast("备份已合并：条目 " + result.entriesChanged + "，写作记录 " + result.writingChanged);
    } catch (error) {
      toast(error.message || "无法导入备份");
    }
  });
  els.publicBtn.addEventListener("click", async () => {
    const record = collect(); persist(false); renderList();
    if (isDiary(record)) { toast("日记不能公开发布"); return; }
    if (!window.KnowledgeCloud || !window.KnowledgeCloud.state.owner) {
      toast("请先登录站主账号，再公开发布");
      return;
    }
    if (!window.confirm("将把《" + record.title + "》公开发布到网站。继续吗？")) return;
    els.publicBtn.disabled = true;
    setDataStatus("正在公开发布…");
    try {
      await window.KnowledgeCloud.pushNow(deletedIds);
      const result = await window.KnowledgeCloud.publishRecord(record.id, "public");
      if (!result.httpOk) throw new Error(result.error || "公开发布失败");
      record.visibility = "public";
      record.status = "published";
      record.publishedAt = Date.now();
      persist(); renderEditor(); renderList();
      setDataStatus("已公开发布。访客可在博客中看到这篇文章。");
      toast("已公开发布");
    } catch (error) {
      setDataStatus(error.message || "公开发布失败");
    } finally {
      updateActionState();
    }
  });
  els.unpublishBtn.addEventListener("click", async () => {
    const record = current();
    if (!record) return;
    if (!window.KnowledgeCloud || !window.KnowledgeCloud.state.owner) {
      toast("请先登录站主账号");
      return;
    }
    const result = await window.KnowledgeCloud.publishRecord(record.id, "private");
    if (!result.httpOk) { toast(result.error || "取消公开失败"); return; }
    record.visibility = "private";
    record.status = "draft";
    persist(); renderEditor(); renderList();
    toast("已取消公开");
  });

  window.addEventListener("beforeunload", () => { if (current()) { collect(); persist(false); } });

  const hashId = decodeURIComponent((location.hash || "").slice(1));
  if (hashId && records.some(r => r.id === hashId)) {
    mode = isDiary(records.find(r => r.id === hashId)) ? "diary" : "article";
    currentId = hashId;
  }
  setMode(mode, false);
  if (hashId && records.some(r => r.id === hashId)) openRecord(hashId);
  if (current()) els.status.textContent = "已保存 " + timeStr(current().updatedAt);
})();
