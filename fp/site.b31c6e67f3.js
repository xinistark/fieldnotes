(async function () {
  "use strict";
  if (window.KnowledgeCloud && window.KnowledgeCloud.state && window.KnowledgeCloud.state.ready) {
    try { await window.KnowledgeCloud.state.ready; } catch (_) {}
  }
  const CATEGORIES = ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];
  const COLORS = { "科技与工程": "#8fbfa8", "商业与产品": "#d4b483", "经济与社会": "#c5d4cc",
    "科学与自然": "#7fa892", "人与组织": "#b7c4b0", "文化与历史": "#c4a574" };
  const entries = [
    ...(((window.FIELDNOTES_DATA || {}).entries) || []),
    ...(Array.isArray(window.FIELDNOTES_POSTS) ? window.FIELDNOTES_POSTS : [])
  ].filter((e, index, rows) => e && e.published === true && e.id && e.title &&
    rows.findIndex(row => row && row.id === e.id) === index);
  const time = e => Date.parse(e.capturedAt || e.publishedAt || "") || 0;
  const byDateDesc = [...entries].sort((a, b) => time(b) - time(a));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g,
    c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dateText = e => {
    const d = new Date(time(e));
    return time(e) ? new Intl.DateTimeFormat("zh-CN",
      { year: "numeric", month: "long", day: "numeric" }).format(d) : "日期未知";
  };
  const articleHref = e => "/article?id=" + encodeURIComponent(e.id);
  const safeUrl = url => /^https?:\/\//i.test(String(url || "")) ? String(url) : "";
  const renderInline = text => {
    let out = esc(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[^*])\*([^\*\n]+)\*/g, "$1<em>$2</em>");
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      (match, label, url) => '<a href="' + url.replace(/"/g, "%22") +
        '" target="_blank" rel="noopener noreferrer">' + label + "</a>");
    return out.replace(/\[([^\]]+)\]\([^\s)]+\)/g, "$1");
  };
  const renderMarkdown = md => {
    const html = [];
    let list = null, quote = [];
    const flushList = () => { if (list) { html.push("</" + list + ">"); list = null; } };
    const flushQuote = () => {
      if (quote.length) {
        html.push("<blockquote>" + quote.map(renderInline).join("<br>") + "</blockquote>");
        quote = [];
      }
    };
    for (const line of String(md || "").split(/\r?\n/)) {
      const heading = line.match(/^(#{1,3})\s+(.*)$/);
      const ul = line.match(/^\s*[-*]\s+(.*)$/);
      const ol = line.match(/^\s*\d+[.、]\s+(.*)$/);
      const bq = line.match(/^>\s?(.*)$/);
      if (heading) {
        flushList(); flushQuote();
        html.push("<h" + heading[1].length + ">" + renderInline(heading[2]) + "</h" + heading[1].length + ">");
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
  };
  const tagCounts = () => {
    const m = new Map();
    entries.forEach(e => (e.tags || []).forEach(t => m.set(t, (m.get(t) || 0) + 1)));
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"));
  };

  function postCard(e) {
    const land = window.KnowledgeLandscapes;
    const cover = land ? land.src(land.categoryKey(e.category), true) : "";
    return '<article class="post-card" style="--cat:' + (COLORS[e.category] || "#8fbfa8") + (cover ? ";--cover:url('" + cover + "')" : "") + '">' +
      '<div class="post-cover" data-cat="' + esc(e.category || "") + '" aria-hidden="true"><span>' + esc(e.category || "知识导读") + "</span></div>" +
      '<div class="post-body"><p class="post-meta"><time>' + esc(dateText(e)) + "</time>" +
      "<span>" + esc(e.category || "") + "</span>" +
      (e.source ? "<span>" + esc(e.source) + "</span>" : "") + "</p>" +
      (e.featured ? '<p class="post-featured"><span class="featured-badge">编辑精选</span></p>' : "") +
      '<h3><a href="' + articleHref(e) + '">' + esc(e.title) + "</a></h3>" +
      "<p>" + esc(e.summary || "") + "</p>" +
      '<p class="post-tags">' + (e.tags || []).map(t =>
        '<a class="tag-chip" href="/blog?tag=' + encodeURIComponent(t) + '"># ' + esc(t) + "</a>").join("") +
      '</p><a class="read-more" href="' + articleHref(e) + '">阅读全文 →</a></div></article>';
  }

  /* 首页：最新文章 + 侧栏分类/标签 */
  const latest = document.getElementById("latest-posts");
  if (latest) latest.innerHTML = byDateDesc.slice(0, 4).map(postCard).join("");
  const sideCats = document.getElementById("side-categories");
  if (sideCats) sideCats.innerHTML = CATEGORIES.map(c =>
    '<li><a href="/blog?category=' + encodeURIComponent(c) + '">' + esc(c) +
    "<b>" + entries.filter(e => e.category === c).length + "</b></a></li>").join("");
  const sideTags = document.getElementById("side-tags");
  if (sideTags) sideTags.innerHTML = tagCounts().slice(0, 10).map(([t, n]) =>
    '<a class="tag-chip" href="/blog?tag=' + encodeURIComponent(t) + '"># ' + esc(t) + " " + n + "</a>").join("");

  /* 博客列表：筛选 / 搜索 / 排序 / 分页 */
  const blogList = document.getElementById("blog-list");
  if (blogList) {
    const params = new URLSearchParams(location.search);
    const state = { category: params.get("category") || "", tag: params.get("tag") || "",
      query: "", sort: "new", page: 1, pageSize: 6 };
    const catBox = document.getElementById("blog-categories");
    const tagBox = document.getElementById("blog-tags");
    const searchInput = document.getElementById("blog-search");
    const sortSelect = document.getElementById("blog-sort");
    const countBox = document.getElementById("blog-count");
    const pager = document.getElementById("blog-pager");

    function filtered() {
      let list = entries.filter(e =>
        (!state.category || (state.category === "__featured" ? e.featured === true : e.category === state.category)) &&
        (!state.tag || (e.tags || []).includes(state.tag)));
      if (state.query) {
        const q = state.query.toLowerCase();
        list = list.filter(e => [e.title, e.summary, e.category, e.source,
          ...(e.tags || [])].join(" ").toLowerCase().includes(q));
      }
      if (state.sort === "new") list.sort((a, b) => time(b) - time(a));
      else if (state.sort === "old") list.sort((a, b) => time(a) - time(b));
      else list.sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
      return list;
    }
    function render() {
      const list = filtered();
      const pages = Math.max(1, Math.ceil(list.length / state.pageSize));
      state.page = Math.min(state.page, pages);
      const pageItems = list.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
      blogList.innerHTML = pageItems.length ? pageItems.map(postCard).join("")
        : '<div class="empty-box">没有匹配的文章，换个筛选试试。</div>';
      if (countBox) countBox.textContent = "共 " + list.length + " 篇 · 第 " + state.page + " / " + pages + " 页";
      if (pager) {
        let html = '<button data-page="prev"' + (state.page <= 1 ? " disabled" : "") + ">← 上一页</button>";
        for (let i = 1; i <= pages; i++)
          html += '<button data-page="' + i + '"' + (i === state.page ? ' aria-current="page" class="active"' : "") + ">" + i + "</button>";
        html += '<button data-page="next"' + (state.page >= pages ? " disabled" : "") + ">下一页 →</button>";
        pager.innerHTML = html;
      }
      if (catBox) catBox.querySelectorAll("button").forEach(b =>
        b.setAttribute("aria-pressed", b.dataset.category === state.category ? "true" : "false"));
      if (tagBox) tagBox.querySelectorAll("button").forEach(b =>
        b.setAttribute("aria-pressed", b.dataset.tag === state.tag ? "true" : "false"));
    }
    if (catBox) {
      catBox.innerHTML = ["", "__featured", ...CATEGORIES].map(c =>
        '<button type="button" data-category="' + esc(c) + '">' +
        esc(c === "__featured" ? "编辑精选" : c || "全部") + "</button>").join("");
      catBox.addEventListener("click", ev => {
        const b = ev.target.closest("button"); if (!b) return;
        state.category = b.dataset.category; state.page = 1; render();
      });
    }
    if (tagBox) {
      const allTags = tagCounts();
      let tagsExpanded = false;
      const renderTags = () => {
        const visible = tagsExpanded ? allTags : allTags.slice(0, 10);
        const selected = state.tag && !visible.some(([t]) => t === state.tag)
          ? allTags.filter(([t]) => t === state.tag) : [];
        tagBox.innerHTML = '<button type="button" data-tag="">全部标签</button>' +
          [...visible, ...selected].map(([t]) =>
            '<button type="button" data-tag="' + esc(t) + '"># ' + esc(t) + "</button>").join("") +
          (allTags.length > 10
            ? '<button type="button" data-toggle-tags aria-expanded="' + tagsExpanded + '">' +
              (tagsExpanded ? "收起标签" : "展开全部 " + allTags.length + " 个标签") + "</button>"
            : "");
        tagBox.querySelectorAll("button[data-tag]").forEach(b =>
          b.setAttribute("aria-pressed", b.dataset.tag === state.tag ? "true" : "false"));
      };
      renderTags();
      tagBox.addEventListener("click", ev => {
        const b = ev.target.closest("button"); if (!b) return;
        if (b.hasAttribute("data-toggle-tags")) { tagsExpanded = !tagsExpanded; renderTags(); return; }
        state.tag = b.dataset.tag; state.page = 1; render(); renderTags();
      });
    }
    if (searchInput) searchInput.addEventListener("input", () => {
      state.query = searchInput.value.trim(); state.page = 1; render();
    });
    if (sortSelect) sortSelect.addEventListener("change", () => {
      state.sort = sortSelect.value; state.page = 1; render();
    });
    if (pager) pager.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.page === "prev") state.page--;
      else if (b.dataset.page === "next") state.page++;
      else state.page = Number(b.dataset.page);
      render();
    });
    render();
  }

  /* 文章详情 + 上下篇 + 相关 + 本机留言 */
  const articleBox = document.getElementById("article-main");
  if (articleBox) {
    const id = new URLSearchParams(location.search).get("id") || "";
    const idx = byDateDesc.findIndex(e => e.id === id);
    if (idx < 0) {
      articleBox.innerHTML = '<div class="empty-box"><h1>未找到这篇文章</h1>' +
        '<p>链接可能已变更。</p><a class="read-more" href="/blog">← 回到博客列表</a></div>';
    } else {
      const e = byDateDesc[idx];
      document.title = e.title + " · Knowledge";
      const canonicalUrl = "https://awmd23.xyz/article?id=" + encodeURIComponent(e.id);
      const setMeta = (selector, value) => {
        const node = document.querySelector(selector);
        if (node) node.setAttribute("content", value);
      };
      const canonicalNode = document.querySelector('link[rel="canonical"]');
      if (canonicalNode) canonicalNode.setAttribute("href", canonicalUrl);
      setMeta('meta[name="description"]', e.summary || "Knowledge 公开阅读导读。");
      setMeta('meta[property="og:title"]', e.title + " · Knowledge");
      setMeta('meta[property="og:description"]', e.summary || "Knowledge 公开阅读导读。");
      setMeta('meta[property="og:url"]', canonicalUrl);
      setMeta('meta[name="twitter:title"]', e.title + " · Knowledge");
      setMeta('meta[name="twitter:description"]', e.summary || "Knowledge 公开阅读导读。");
      const newer = byDateDesc[idx - 1], older = byDateDesc[idx + 1];
      const related = entries.filter(x => x.id !== e.id && x.category === e.category)
        .sort((a, b) => (b.tags || []).filter(t => (e.tags || []).includes(t)).length -
          (a.tags || []).filter(t => (e.tags || []).includes(t)).length).slice(0, 3);
      const land = window.KnowledgeLandscapes;
      const coverKey = land ? land.categoryKey(e.category) : "lake-winter";
      const coverSrc = land ? land.src(coverKey) : "/assets/landscapes/lake-winter.webp";
      const coverAlt = land ? land.alt(coverKey) : "冬日湖面倒映的群山";
      const banner = document.createElement("figure");
      banner.className = "page-banner article-banner";
      banner.innerHTML = '<img src="' + coverSrc + '" alt="' + esc(coverAlt) + '" decoding="async">' +
        '<figcaption class="page-banner-copy"><p class="post-meta"><a href="/blog">博客</a> / ' +
        '<a href="/blog?category=' + encodeURIComponent(e.category || "") + '">' + esc(e.category || "") + "</a></p>" +
        "<h1>" + esc(e.title) + "</h1>" +
        '<p class="post-meta"><time>' + esc(dateText(e)) + "</time> · " + esc(e.source || "") + " · Xavier Lin 整理</p></figcaption>";
      const main = document.getElementById("main-content");
      if (main && !document.querySelector(".page-banner")) main.parentNode.insertBefore(banner, main);
      articleBox.innerHTML =
        '<p class="post-tags">' + (e.tags || []).map(t =>
          '<a class="tag-chip" href="/blog?tag=' + encodeURIComponent(t) + '"># ' + esc(t) + "</a>").join("") + "</p>" +
        '<p class="article-lead">' + esc(e.summary || "") + "</p>" +
        (e.featured ? '<p><span class="featured-badge">编辑精选</span></p>' : "") +
        (e.bodyMarkdown ? '<div class="article-body">' + renderMarkdown(e.bodyMarkdown) + "</div>" : "") +
        ((e.points || []).length ? "<h2>核心要点</h2><ul>" +
          e.points.map(p => "<li>" + esc(p) + "</li>").join("") + "</ul>" : "") +
        (e.authorNote ? "<h2>作者注</h2><p>" + esc(e.authorNote) + "</p>" : "") +
        (e.publicNotes ? "<h2>公开笔记</h2><p>" + esc(e.publicNotes) + "</p>" : "") +
        (e.practice ? "<h2>实践建议</h2><p>" + esc(e.practice) + "</p>" : "") +
        (e.question ? "<h2>思考问题</h2><p>" + esc(e.question) + "</p>" : "") +
        (safeUrl(e.url) ? '<p><a class="read-more" target="_blank" rel="noopener noreferrer" href="' + esc(safeUrl(e.url)) + '">查看原文 ↗</a></p>' : "") +
        '<nav class="article-nav" aria-label="上一篇下一篇">' +
        (older ? '<a href="' + articleHref(older) + '">← 上一篇：' + esc(older.title) + "</a>" : "<span></span>") +
        (newer ? '<a href="' + articleHref(newer) + '">下一篇：' + esc(newer.title) + " →</a>" : "<span></span>") +
        "</nav>" +
        (related.length ? "<h2>相关文章</h2><div class=\"related-grid\">" + related.map(postCard).join("") + "</div>" : "") +
        '<section class="comments" data-guestbook data-article="' + esc(e.id) + '"><h2>留言</h2>' +
        '<p class="comment-note">留言会公开显示。站主可以隐藏或删除不当内容。</p>' +
        '<div data-guestbook-list id="comment-list"></div>' +
        '<form data-guestbook-form id="comment-form"><label>昵称<input name="name" maxlength="40" placeholder="你的名字"></label>' +
        '<label>留言<textarea name="body" required maxlength="1000" placeholder="写下你的想法…"></textarea></label>' +
        '<label class="hp-field">网站<input name="website" tabindex="-1" autocomplete="off"></label>' +
        '<button type="submit">发表留言</button><p data-guestbook-status role="status"></p></form></section>';
      if (window.KnowledgeCloud) window.KnowledgeCloud.mountGuestbook(articleBox.querySelector("[data-guestbook]"), e.id);
    }
  }

  /* 作品页：六大书架卡计数 */
  const shelves = document.getElementById("works-shelves");
  if (shelves) shelves.innerHTML = CATEGORIES.map(c =>
    '<a class="shelf-card" data-cat="' + esc(c) + '" style="--cat:' + COLORS[c] + (window.KnowledgeLandscapes ? ";--cover:url('" + window.KnowledgeLandscapes.src(window.KnowledgeLandscapes.categoryKey(c), true) + "')" : "") + '" href="/blog?category=' +
    encodeURIComponent(c) + '"><b>' + esc(c) + "</b><span>" +
    entries.filter(e => e.category === c).length + " 条导读 · 进入文章 →</span></a>").join("");
})();
