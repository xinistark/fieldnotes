/* Knowledge cloud client: owner session, record sync, guestbook. */
(function (root) {
  "use strict";

  const KEYS = {
    writing: "knowledge-writing-records-v1",
    entries: "fieldnotes-radar-demo-v1",
    planning: "fieldnotes-personal-planning-v1",
    comments: "knowledge-comments-v1"
  };

  const state = {
    backend: false,
    owner: false,
    authConfigured: false,
    ready: null
  };

  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);

  async function api(path, options) {
    const opts = options || {};
    const response = await fetch("/api/" + path, {
      credentials: "same-origin",
      headers: opts.body ? { "content-type": "application/json" } : undefined,
      method: opts.method || "GET",
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    let data = {};
    try { data = await response.json(); } catch (_) { data = {}; }
    data.status = response.status;
    data.httpOk = response.ok;
    return data;
  }

  function readLocal() {
    const parse = (key, fallback) => {
      try {
        const value = JSON.parse(localStorage.getItem(key) || "null");
        return value == null ? fallback : value;
      } catch (_) { return fallback; }
    };
    return {
      writing: parse(KEYS.writing, []),
      entries: parse(KEYS.entries, []),
      planning: parse(KEYS.planning, { favorites: [], collections: [], reviews: {} }),
      comments: parse(KEYS.comments, {})
    };
  }

  function writeLocal(store) {
    if (Array.isArray(store.writing)) localStorage.setItem(KEYS.writing, JSON.stringify(store.writing));
    if (Array.isArray(store.entries)) localStorage.setItem(KEYS.entries, JSON.stringify(store.entries));
    if (store.planning) localStorage.setItem(KEYS.planning, JSON.stringify(store.planning));
  }

  async function refreshSession() {
    try {
      const health = await api("health");
      state.backend = Boolean(health.db);
      state.authConfigured = Boolean(health.authConfigured);
      if (!health.db) {
        state.owner = false;
        return state;
      }
      const session = await api("auth/session");
      state.backend = Boolean(session.backend);
      state.owner = Boolean(session.owner);
      state.authConfigured = Boolean(session.authConfigured);
    } catch (_) {
      state.backend = false;
      state.owner = false;
    }
    return state;
  }

  function mergeLocalRemote(local, remote) {
    const writingMap = new Map((remote.writing || []).filter(row => row && row.id).map(row => [String(row.id), row]));
    for (const row of local.writing || []) {
      if (!row || !row.id) continue;
      const existing = writingMap.get(String(row.id));
      if (!existing || (Number(row.updatedAt) || 0) >= (Number(existing.updatedAt) || 0)) {
        writingMap.set(String(row.id), row);
      }
    }
    const entryMap = new Map((remote.entries || []).filter(row => row && row.id).map(row => [String(row.id), row]));
    for (const row of local.entries || []) {
      if (row && row.id && !entryMap.has(String(row.id))) entryMap.set(String(row.id), row);
    }
    return {
      writing: [...writingMap.values()],
      entries: [...entryMap.values()],
      planning: remote.planning || local.planning
    };
  }

  async function pullIfOwner() {
    if (!state.owner) return null;
    const remote = await api("records");
    if (!remote.httpOk) return null;
    const merged = mergeLocalRemote(readLocal(), remote);
    writeLocal(merged);
    await api("records", { method: "PUT", body: merged });
    root.dispatchEvent(new CustomEvent("knowledge:cloud-sync", { detail: merged }));
    return merged;
  }

  let pushTimer = 0;
  function schedulePush(deletedIds) {
    if (!state.owner) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushNow(deletedIds).catch(() => {}); }, 700);
  }

  async function pushNow(deletedIds) {
    if (!state.owner) return null;
    const local = readLocal();
    return api("records", {
      method: "PUT",
      body: {
        writing: local.writing,
        entries: local.entries,
        planning: local.planning,
        deletedIds: deletedIds || []
      }
    });
  }

  async function login(secret) {
    const result = await api("auth/login", { method: "POST", body: { secret } });
    if (result.httpOk) {
      await refreshSession();
      await pullIfOwner();
    }
    return result;
  }

  async function logout() {
    await api("auth/logout", { method: "POST", body: {} });
    state.owner = false;
  }

  async function migrateLocal() {
    const local = readLocal();
    const result = await api("migrate", { method: "POST", body: local });
    if (result.httpOk) writeLocal(result);
    return result;
  }

  async function importBackup(data) {
    const result = await api("migrate", { method: "POST", body: data });
    if (result.httpOk) writeLocal(result);
    return result;
  }

  async function publishRecord(id, visibility) {
    return api("records/publish", { method: "POST", body: { id, visibility } });
  }

  async function loadPublicRecords() {
    try {
      const data = await api("public-records");
      const records = Array.isArray(data.records) ? data.records : [];
      if (!records.length) return records;
      const existing = Array.isArray(root.FIELDNOTES_POSTS) ? root.FIELDNOTES_POSTS : [];
      const ids = new Set(existing.map(row => row && row.id));
      root.FIELDNOTES_POSTS = [...existing, ...records.filter(row => row && row.id && !ids.has(row.id))];
      return records;
    } catch (_) {
      return [];
    }
  }

  function formatTime(ts) {
    try { return new Date(ts).toLocaleString("zh-CN"); }
    catch (_) { return ""; }
  }

  function renderMessages(list, owner) {
    if (!list.length) return '<p class="comment-note">还没有留言。</p>';
    return list.map(item =>
      '<article class="comment" data-id="' + esc(item.id) + '">' +
      "<b>" + esc(item.name || "访客") + "</b> <time>" + esc(formatTime(item.createdAt)) + "</time>" +
      (item.status === "hidden" ? ' <span class="write-badge draft">已隐藏</span>' : "") +
      "<p>" + esc(item.body) + "</p>" +
      (owner ? '<div class="comment-mod"><button type="button" data-hide="' + esc(item.id) + '">' +
        (item.status === "hidden" ? "恢复显示" : "隐藏") +
        '</button> <button type="button" data-del="' + esc(item.id) + '">删除</button></div>' : "") +
      "</article>"
    ).join("");
  }

  async function mountGuestbook(box, articleId) {
    if (!box) return;
    const listBox = box.querySelector("[data-guestbook-list]") || box;
    const form = box.querySelector("[data-guestbook-form]");
    const status = box.querySelector("[data-guestbook-status]");
    const setStatus = text => { if (status) status.textContent = text || ""; };

    async function reload() {
      const params = new URLSearchParams();
      if (articleId) params.set("article", articleId);
      if (state.owner) params.set("moderate", "1");
      const query = "guestbook" + (params.toString() ? "?" + params.toString() : "");
      const data = await api(query);
      if (data.degraded || data.status === 503) {
        listBox.innerHTML = '<p class="comment-note">留言板暂时不可用。站点仍可浏览，稍后再来看看。</p>';
        if (form) form.hidden = true;
        return;
      }
      if (form) form.hidden = false;
      listBox.innerHTML = renderMessages(data.messages || [], state.owner);
    }

    if (form) {
      form.addEventListener("submit", async event => {
        event.preventDefault();
        const fields = new FormData(form);
        setStatus("正在提交…");
        const result = await api("guestbook", {
          method: "POST",
          body: {
            name: fields.get("name"),
            body: fields.get("body"),
            website: fields.get("website"),
            articleId: articleId || null
          }
        });
        if (!result.httpOk) {
          setStatus(result.error || "提交失败");
          return;
        }
        form.reset();
        setStatus("已发布");
        await reload();
      });
    }

    listBox.addEventListener("click", async event => {
      const hide = event.target.closest("[data-hide]");
      const del = event.target.closest("[data-del]");
      if (!hide && !del) return;
      const id = (hide || del).getAttribute(hide ? "data-hide" : "data-del");
      if (del) {
        if (!confirm("确定删除这条留言？")) return;
        await api("guestbook/" + encodeURIComponent(id), { method: "DELETE", body: {} });
      } else {
        const hidden = hide.textContent.indexOf("恢复") === -1;
        await api("guestbook/" + encodeURIComponent(id), {
          method: "PATCH",
          body: { status: hidden ? "hidden" : "visible" }
        });
      }
      await reload();
    });

    await reload();
  }

  function bindOwnerPanel() {
    const panel = document.querySelector("[data-owner-panel]");
    const entry = document.querySelector("[data-owner-entry]");
    if (entry && panel) {
      entry.addEventListener("click", () => {
        panel.hidden = false;
        panel.classList.add("is-open");
        panel.querySelector("[data-owner-secret]")?.focus();
      });
    }
    if (!panel) return;
    const status = panel.querySelector("[data-owner-status]");
    const secret = panel.querySelector("[data-owner-secret]");
    const paint = () => {
      if (!status) return;
      if (!state.backend) status.textContent = "云端同步尚未启用。记录仍保存在这台设备，导出功能可用。";
      else if (!state.authConfigured) status.textContent = "数据库已连接，但还没有设置站主口令。";
      else if (state.owner) status.textContent = "已登录。笔记、书架和阅读规划会自动同步。";
      else status.textContent = "登录后可跨设备同步，并公开发布记录。";
      panel.classList.toggle("is-owner", state.owner);
      if (panel.hasAttribute("hidden") || panel.dataset.ownerPanel === "") {
        const discreet = Boolean(entry);
        if (discreet) panel.hidden = !(state.owner || panel.classList.contains("is-open"));
      }
      if (state.owner && panel.tagName === "DETAILS") panel.open = true;
    };
    panel.querySelector("[data-owner-login]")?.addEventListener("click", async () => {
      const result = await login(secret && secret.value);
      if (secret) secret.value = "";
      paint();
      if (!result.httpOk && status) status.textContent = result.error || "登录失败";
      else {
        root.dispatchEvent(new CustomEvent("knowledge:owner-login"));
        location.reload();
      }
    });
    panel.querySelector("[data-owner-logout]")?.addEventListener("click", async () => {
      await logout();
      location.reload();
    });
    panel.querySelector("[data-owner-migrate]")?.addEventListener("click", async () => {
      await refreshSession();
      if (!state.owner) { if (status) status.textContent = "请先登录站主账号。"; return; }
      if (status) status.textContent = "正在合并本机记录…";
      const result = await migrateLocal();
      if (status) status.textContent = result.httpOk
        ? "迁移完成：写作 " + result.counts.writing + " 篇，书架 " + result.counts.entries + " 条。本机原数据仍保留。"
        : (result.error || "迁移失败");
      if (result.httpOk) root.dispatchEvent(new CustomEvent("knowledge:cloud-sync", { detail: result }));
    });
    panel.querySelector("[data-owner-import]")?.addEventListener("change", async event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        await refreshSession();
        if (!state.owner) throw new Error("请先登录站主账号。");
        const result = await importBackup(data);
        if (status) status.textContent = result.httpOk ? "备份已合并到云端和本机，没有覆盖未包含的记录。" : (result.error || "导入失败");
        if (result.httpOk) root.dispatchEvent(new CustomEvent("knowledge:cloud-sync", { detail: result }));
      } catch (error) {
        if (status) status.textContent = error.message || "导入失败";
      }
      event.target.value = "";
    });
    paint();
  }

  async function boot() {
    await refreshSession();
    await loadPublicRecords();
    if (state.owner) await pullIfOwner();
    bindOwnerPanel();
    const guestbook = document.querySelector("[data-guestbook]");
    if (guestbook) await mountGuestbook(guestbook, guestbook.dataset.article || "");
    root.dispatchEvent(new CustomEvent("knowledge:cloud-ready", { detail: state }));
  }

  root.KnowledgeCloud = {
    state, api, readLocal, writeLocal, refreshSession, pullIfOwner, schedulePush, pushNow,
    login, logout, migrateLocal, importBackup, publishRecord, mountGuestbook, KEYS
  };

  state.ready = document.readyState === "loading"
    ? new Promise(resolve => document.addEventListener("DOMContentLoaded", () => boot().then(resolve), { once: true }))
    : boot();
})(window);
