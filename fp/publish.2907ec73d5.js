/* Knowledge v18 data closure.
   - Build a public article entry/package from a writing record.
   - Publish it atomically to xinistark/fieldnotes through the GitHub Git Data API.
   - Export/import a complete local backup.
   - Upload/restore an AES-GCM encrypted backup; only ciphertext leaves the browser.
   Tokens and passphrases are never persisted by this module. */
(function (root) {
  "use strict";

  const REPO = { owner: "xinistark", name: "fieldnotes", branch: "main" };
  const SYNC_PATH = "sync/knowledge-encrypted-backup.json";
  const KEYS = {
    entries: "fieldnotes-radar-demo-v1",
    planning: "fieldnotes-personal-planning-v1",
    writing: "knowledge-writing-records-v1",
    comments: "knowledge-comments-v1",
    lastBackup: "knowledge-last-backup-at-v1"
  };
  const CATEGORIES = ["科技与工程", "商业与产品", "经济与社会", "科学与自然", "人与组织", "文化与历史"];

  const escXml = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[c]);
  const stripMarkdown = text => String(text || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>#-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const slugId = value => String(value || "record").toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 72) || "record";
  const isoDate = value => {
    const date = value instanceof Date ? value : new Date(value || Date.now());
    return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
  };

  function buildPublicEntry(record, now) {
    const tags = Array.isArray(record && record.tags) ? record.tags : [];
    const diary = record && (record.kind === "diary" || (record.kind !== "article" && (record.category === "随记" || tags.includes("日记"))));
    if (diary) throw new Error("日记只留给自己，不能公开发布");
    if (!record || !String(record.title || "").trim() || !String(record.body || "").trim()) {
      throw new Error("公开文章需要标题和正文");
    }
    const publishedAt = isoDate(now || record.publicUpdatedAt || Date.now());
    const paragraphs = String(record.body).split(/\n\s*\n/).map(stripMarkdown).filter(Boolean);
    const headings = String(record.body).split(/\r?\n/)
      .map(line => line.match(/^#{2,3}\s+(.+)$/))
      .filter(Boolean).map(match => stripMarkdown(match[1])).filter(Boolean);
    const bullets = String(record.body).split(/\r?\n/)
      .map(line => line.match(/^\s*[-*]\s+(.+)$/))
      .filter(Boolean).map(match => stripMarkdown(match[1])).filter(Boolean);
    const id = record.publicId || ("post-" + slugId(record.id));
    return {
      id,
      title: String(record.title).trim().slice(0, 160),
      category: CATEGORIES.includes(record.category) ? record.category : "文化与历史",
      tags: Array.isArray(record.tags) ? record.tags.filter(Boolean).slice(0, 8) : [],
      source: "Xavier Lin · Knowledge",
      url: "https://awmd23.xyz/article?id=" + encodeURIComponent(id),
      summary: (paragraphs[0] || stripMarkdown(record.body)).slice(0, 180),
      publishedAt,
      capturedAt: publishedAt,
      published: true,
      featured: false,
      publicNotes: "",
      authorNote: "",
      bodyMarkdown: String(record.body),
      kind: "我的文章",
      practice: "",
      question: "",
      points: [...headings, ...bullets].slice(0, 5)
    };
  }

  function feedItem(entry) {
    return [
      "    <item>",
      "      <title>" + escXml(entry.title) + "</title>",
      "      <link>" + escXml(entry.url) + "</link>",
      "      <guid isPermaLink=\"true\">" + escXml(entry.url) + "</guid>",
      "      <pubDate>" + new Date(entry.publishedAt).toUTCString() + "</pubDate>",
      "      <category>" + escXml(entry.category) + "</category>",
      "      <description>" + escXml(entry.summary) + "</description>",
      "    </item>"
    ].join("\n");
  }

  function buildPublishPackage(record, now) {
    const entry = buildPublicEntry(record, now);
    return {
      version: 1,
      generatedAt: isoDate(now),
      entry,
      markdown: "# " + entry.title + "\n\n" + entry.bodyMarkdown + "\n",
      feedItem: feedItem(entry),
      sitemapUrl: entry.url,
      instructions: [
        "将 entry 合并到 posts.js 的数组中（同 id 时替换）。",
        "将 feedItem 插入 feed.xml 的第一个 item 之前（同 guid 时替换）。",
        "将 sitemapUrl 加入 sitemap.xml。",
        "推送到 xinistark/fieldnotes main 后，Cloudflare Pages 会自动部署。"
      ]
    };
  }

  function parsePosts(text) {
    const match = String(text || "").match(/window\.FIELDNOTES_POSTS\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
    if (!match) return [];
    const rows = JSON.parse(match[1]);
    return Array.isArray(rows) ? rows.filter(row => row && row.id && row.title) : [];
  }
  function serializePosts(rows) {
    return "window.FIELDNOTES_POSTS = " + JSON.stringify(rows, null, 2) + ";\n";
  }
  function upsertPost(text, entry) {
    const rows = parsePosts(text).filter(row => row.id !== entry.id);
    rows.unshift(entry);
    rows.sort((a, b) => Date.parse(b.publishedAt || b.capturedAt || "") - Date.parse(a.publishedAt || a.capturedAt || ""));
    return serializePosts(rows);
  }
  function updateFeed(feed, entry) {
    let next = String(feed || "");
    const guid = escXml(entry.url);
    next = next.replace(new RegExp("\\s*<item>[\\s\\S]*?<guid[^>]*>" +
      guid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "</guid>[\\s\\S]*?</item>"), "");
    next = next.replace(/<lastBuildDate>[^<]*<\/lastBuildDate>/,
      "<lastBuildDate>" + new Date(entry.publishedAt).toUTCString() + "</lastBuildDate>");
    if (next.includes("<item>")) return next.replace("<item>", feedItem(entry) + "\n    <item>", 1);
    return next.replace("</channel>", feedItem(entry) + "\n  </channel>");
  }
  function updateSitemap(sitemap, entry) {
    let next = String(sitemap || "");
    const loc = escXml(entry.url);
    next = next.replace(new RegExp("\\s*<url>\\s*<loc>" +
      loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "</loc>[\\s\\S]*?</url>"), "");
    const block = [
      "  <url>",
      "    <loc>" + loc + "</loc>",
      "    <lastmod>" + entry.publishedAt.slice(0, 10) + "</lastmod>",
      "    <changefreq>monthly</changefreq>",
      "    <priority>0.8</priority>",
      "  </url>"
    ].join("\n");
    return next.replace("</urlset>", block + "\n</urlset>");
  }
  function updateUpdates(updates, entry) {
    let next = String(updates || "");
    const marker = 'data-post-id="' + escXml(entry.id) + '"';
    next = next.replace(new RegExp("\\s*<article " + marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
      ">[\\s\\S]*?</article>"), "");
    const date = new Date(entry.publishedAt);
    const dateText = date.getFullYear() + " 年 " + (date.getMonth() + 1) + " 月 " + date.getDate() + " 日";
    const block = [
      '        <article ' + marker + '>',
      '          <time datetime="' + entry.publishedAt.slice(0, 10) + '">' + dateText + "</time>",
      "          <h3>发布文章：" + escXml(entry.title) + "</h3>",
      "          <p>" + escXml(entry.summary) + ' <a href="article.html?id=' +
        encodeURIComponent(entry.id) + '">阅读全文 →</a></p>',
      "        </article>"
    ].join("\n");
    return next.replace('<div class="updates-list">', '<div class="updates-list">\n' + block, 1);
  }

  function bytesToBase64(bytes) {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }
  function base64ToBytes(value) {
    const binary = atob(String(value || "").replace(/\s/g, ""));
    return Uint8Array.from(binary, char => char.charCodeAt(0));
  }
  const textToBase64 = text => bytesToBase64(new TextEncoder().encode(text));
  const base64ToText = value => new TextDecoder().decode(base64ToBytes(value));

  async function githubRequest(path, token, options, fetchImpl) {
    const doFetch = fetchImpl || root.fetch;
    if (!doFetch) throw new Error("当前浏览器不支持网络请求");
    const response = await doFetch("https://api.github.com" + path, {
      ...(options || {}),
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28",
        ...((options && options.headers) || {})
      }
    });
    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.json();
        detail = body && body.message ? "：" + body.message : "";
      } catch (_) { /* Keep the HTTP status only. */ }
      const error = new Error("GitHub 请求失败（" + response.status + "）" + detail);
      error.status = response.status;
      throw error;
    }
    return response;
  }
  async function githubJson(path, token, options, fetchImpl) {
    const response = await githubRequest(path, token, options, fetchImpl);
    return response.status === 204 ? null : response.json();
  }
  async function githubFileText(path, token, fetchImpl) {
    try {
      const response = await githubRequest(
        "/repos/" + REPO.owner + "/" + REPO.name + "/contents/" + path + "?ref=" + REPO.branch,
        token,
        { headers: { Accept: "application/vnd.github.raw+json" } },
        fetchImpl
      );
      return await response.text();
    } catch (error) {
      if (error.status === 404) return "";
      throw error;
    }
  }

  async function publishToGitHub({ token, record, fetchImpl, onStatus }) {
    if (!token) throw new Error("请先填写 GitHub Token");
    const entry = buildPublicEntry(record);
    const status = message => { if (onStatus) onStatus(message); };
    status("正在读取 GitHub 仓库…");
    const ref = await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/git/ref/heads/" + REPO.branch,
      token, {}, fetchImpl);
    const headSha = ref.object.sha;
    const headCommit = await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/git/commits/" + headSha,
      token, {}, fetchImpl);
    const [posts, feed, sitemap, updates] = await Promise.all([
      githubFileText("posts.js", token, fetchImpl),
      githubFileText("feed.xml", token, fetchImpl),
      githubFileText("sitemap.xml", token, fetchImpl),
      githubFileText("updates.html", token, fetchImpl)
    ]);
    const files = {
      "posts.js": upsertPost(posts, entry),
      "feed.xml": updateFeed(feed, entry),
      "sitemap.xml": updateSitemap(sitemap, entry),
      "updates.html": updateUpdates(updates, entry)
    };
    status("正在生成公开文章提交…");
    const tree = [];
    for (const [path, content] of Object.entries(files)) {
      const blob = await githubJson(
        "/repos/" + REPO.owner + "/" + REPO.name + "/git/blobs",
        token,
        { method: "POST", body: JSON.stringify({ content, encoding: "utf-8" }) },
        fetchImpl);
      tree.push({ path, mode: "100644", type: "blob", sha: blob.sha });
    }
    const newTree = await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/git/trees",
      token,
      { method: "POST", body: JSON.stringify({ base_tree: headCommit.tree.sha, tree }) },
      fetchImpl);
    const commit = await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/git/commits",
      token,
      {
        method: "POST",
        body: JSON.stringify({
          message: "Publish article: " + entry.title,
          tree: newTree.sha,
          parents: [headSha]
        })
      },
      fetchImpl);
    await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/git/refs/heads/" + REPO.branch,
      token,
      { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) },
      fetchImpl);
    status("已提交到 GitHub，等待 Cloudflare 部署…");
    return { entry, commitSha: commit.sha, commitUrl: commit.html_url || "" };
  }

  function parseStored(storage, key, fallback) {
    try {
      const value = JSON.parse(storage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch (_) { return fallback; }
  }
  function collectLocalData(storage) {
    const store = storage || root.localStorage;
    return {
      version: 5,
      exportedAt: new Date().toISOString(),
      entries: parseStored(store, KEYS.entries, []),
      tools: parseStored(store, KEYS.planning, { favorites: [], collections: [], reviews: {} }),
      writing: parseStored(store, KEYS.writing, []),
      comments: parseStored(store, KEYS.comments, {})
    };
  }
  function privateScore(entry) {
    if (!entry || typeof entry !== "object") return -1;
    return String(entry.privateNotes || "").length +
      (Array.isArray(entry.excerpts) ? entry.excerpts.join("").length : 0) +
      (Number(entry.rating) || 0) * 10 + (Number(entry.progress) || 0);
  }
  function importLocalData(data, storage) {
    if (!data || typeof data !== "object") throw new Error("备份格式不正确");
    const store = storage || root.localStorage;
    const current = collectLocalData(store);
    const entryMap = new Map((Array.isArray(current.entries) ? current.entries : [])
      .filter(row => row && row.id).map(row => [String(row.id), row]));
    let entriesChanged = 0;
    for (const row of Array.isArray(data.entries) ? data.entries : []) {
      if (!row || !row.id || !row.title) continue;
      const id = String(row.id);
      const existing = entryMap.get(id);
      if (!existing || privateScore(row) > privateScore(existing)) {
        entryMap.set(id, row);
        entriesChanged++;
      }
    }
    const writingMap = new Map((Array.isArray(current.writing) ? current.writing : [])
      .filter(row => row && row.id).map(row => [String(row.id), row]));
    let writingChanged = 0;
    for (const row of Array.isArray(data.writing) ? data.writing : []) {
      if (!row || !row.id) continue;
      const existing = writingMap.get(String(row.id));
      if (!existing || (Number(row.updatedAt) || 0) > (Number(existing.updatedAt) || 0)) {
        writingMap.set(String(row.id), row);
        writingChanged++;
      }
    }
    const currentTools = current.tools || {};
    const importedTools = data.tools || {};
    const collections = new Map((Array.isArray(currentTools.collections) ? currentTools.collections : [])
      .filter(row => row && row.id).map(row => [String(row.id), row]));
    for (const row of Array.isArray(importedTools.collections) ? importedTools.collections : []) {
      if (!row || !row.id) continue;
      const existing = collections.get(String(row.id));
      collections.set(String(row.id), existing ? {
        ...existing,
        entryIds: [...new Set([...(existing.entryIds || []), ...(row.entryIds || [])])]
      } : row);
    }
    const tools = {
      favorites: [...new Set([...(currentTools.favorites || []), ...(importedTools.favorites || [])])],
      collections: [...collections.values()],
      reviews: { ...(importedTools.reviews || {}), ...(currentTools.reviews || {}) }
    };
    const comments = { ...(current.comments || {}) };
    for (const [id, rows] of Object.entries(data.comments || {})) {
      const seen = new Set((comments[id] || []).map(row => [row.name, row.text, row.at].join("\u0000")));
      comments[id] = [...(comments[id] || [])];
      for (const row of Array.isArray(rows) ? rows : []) {
        const key = [row.name, row.text, row.at].join("\u0000");
        if (!seen.has(key)) comments[id].push(row);
      }
    }
    store.setItem(KEYS.entries, JSON.stringify([...entryMap.values()]));
    store.setItem(KEYS.planning, JSON.stringify(tools));
    store.setItem(KEYS.writing, JSON.stringify([...writingMap.values()]
      .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))));
    store.setItem(KEYS.comments, JSON.stringify(comments));
    return { entriesChanged, writingChanged };
  }
  function markBackup(storage) {
    const store = storage || root.localStorage;
    store.setItem(KEYS.lastBackup, new Date().toISOString());
  }
  function lastBackupAt(storage) {
    const store = storage || root.localStorage;
    return store.getItem(KEYS.lastBackup) || "";
  }

  async function deriveKey(passphrase, salt) {
    if (!passphrase || passphrase.length < 12) throw new Error("同步口令至少需要 12 个字符");
    const material = await root.crypto.subtle.importKey(
      "raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return root.crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }
  async function encryptBackup(payload, passphrase) {
    const salt = root.crypto.getRandomValues(new Uint8Array(16));
    const iv = root.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const ciphertext = await root.crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(JSON.stringify(payload))
    );
    return {
      version: 1,
      algorithm: "AES-GCM-256",
      kdf: "PBKDF2-SHA256",
      iterations: 210000,
      createdAt: new Date().toISOString(),
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(ciphertext))
    };
  }
  async function decryptBackup(blob, passphrase) {
    if (!blob || blob.algorithm !== "AES-GCM-256") throw new Error("加密备份格式不正确");
    const key = await deriveKey(passphrase, base64ToBytes(blob.salt));
    try {
      const plaintext = await root.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: base64ToBytes(blob.iv) },
        key,
        base64ToBytes(blob.ciphertext)
      );
      return JSON.parse(new TextDecoder().decode(plaintext));
    } catch (_) {
      throw new Error("口令不正确，或加密备份已损坏");
    }
  }
  async function uploadEncryptedSync({ token, passphrase, payload, fetchImpl }) {
    if (!token) throw new Error("请先填写 GitHub Token");
    const encrypted = await encryptBackup(payload, passphrase);
    let sha = "";
    try {
      const existing = await githubJson(
        "/repos/" + REPO.owner + "/" + REPO.name + "/contents/" + SYNC_PATH + "?ref=" + REPO.branch,
        token, {}, fetchImpl);
      sha = existing.sha || "";
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    const result = await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/contents/" + SYNC_PATH,
      token,
      {
        method: "PUT",
        body: JSON.stringify({
          message: "Update encrypted Knowledge backup",
          content: textToBase64(JSON.stringify(encrypted, null, 2) + "\n"),
          branch: REPO.branch,
          ...(sha ? { sha } : {})
        })
      },
      fetchImpl);
    return { createdAt: encrypted.createdAt, commitSha: result.commit && result.commit.sha };
  }
  async function downloadEncryptedSync({ token, passphrase, fetchImpl }) {
    if (!token) throw new Error("请先填写 GitHub Token");
    const file = await githubJson(
      "/repos/" + REPO.owner + "/" + REPO.name + "/contents/" + SYNC_PATH + "?ref=" + REPO.branch,
      token, {}, fetchImpl);
    const encrypted = JSON.parse(base64ToText(file.content || ""));
    return decryptBackup(encrypted, passphrase);
  }

  function downloadJson(filename, value) {
    const blob = new Blob([JSON.stringify(value, null, 2) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const api = {
    REPO, SYNC_PATH, KEYS,
    buildPublicEntry, buildPublishPackage, feedItem,
    parsePosts, serializePosts, upsertPost, updateFeed, updateSitemap, updateUpdates,
    publishToGitHub, collectLocalData, importLocalData, markBackup, lastBackupAt,
    encryptBackup, decryptBackup, uploadEncryptedSync, downloadEncryptedSync, downloadJson
  };
  root.KnowledgePublish = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
