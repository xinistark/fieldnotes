import { json, unavailable, sameOrigin, readJson, clampText, clientIp } from "../_lib/http.js";
import {
  ownerSecret, secretsMatch, signSession, sessionCookie, clearCookie, isOwner, hashIp, MAX_AGE
} from "../_lib/auth.js";
import { ensureDb, getDoc, putDoc, hitRateLimit } from "../_lib/db.js";
import { mergeWriting, mergeEntries, mergePlanning, publicWriting, isDiaryRecord, sealDiary } from "../_lib/merge.js";

const KEYS = {
  writing: "writing",
  entries: "entries",
  planning: "planning"
};

function pathOf(params) {
  const raw = params.path;
  if (Array.isArray(raw)) return raw.join("/");
  return String(raw || "");
}

async function loadStore(db) {
  const writing = await getDoc(db, KEYS.writing);
  const entries = await getDoc(db, KEYS.entries);
  const planning = await getDoc(db, KEYS.planning);
  return {
    writing: Array.isArray(writing && writing.payload) ? writing.payload : [],
    entries: Array.isArray(entries && entries.payload) ? entries.payload : [],
    planning: planning && planning.payload && typeof planning.payload === "object"
      ? planning.payload : { favorites: [], collections: [], reviews: {} },
    updatedAt: Math.max(writing?.updatedAt || 0, entries?.updatedAt || 0, planning?.updatedAt || 0)
  };
}

async function saveStore(db, store) {
  const now = Date.now();
  await putDoc(db, KEYS.writing, store.writing, now);
  await putDoc(db, KEYS.entries, store.entries, now);
  await putDoc(db, KEYS.planning, store.planning, now);
  return now;
}

function requireWriteOrigin(request) {
  if (request.method === "GET" || request.method === "HEAD") return null;
  if (!sameOrigin(request)) return json({ ok: false, error: "请求来源无效" }, 403);
  return null;
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const path = pathOf(params);
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  }

  const originError = requireWriteOrigin(request);
  if (originError) return originError;

  if (path === "health" && method === "GET") {
    return json({
      ok: true,
      db: Boolean(env.DB),
      authConfigured: Boolean(ownerSecret(env))
    });
  }

  const db = await ensureDb(env);
  const secret = ownerSecret(env);

  if (path === "auth/session" && method === "GET") {
    if (!db) return json({ ok: true, backend: false, owner: false, authConfigured: Boolean(secret) });
    return json({
      ok: true,
      backend: true,
      owner: await isOwner(request, env),
      authConfigured: Boolean(secret)
    });
  }

  if (path === "auth/login" && method === "POST") {
    if (!db) return unavailable("数据库尚未绑定，无法登录。");
    if (!secret) return unavailable("尚未设置 OWNER_SECRET，无法登录。");
    if (await hitRateLimit(db, "login:" + await hashIp(secret, clientIp(request)), 8, 15 * 60 * 1000)) {
      return json({ ok: false, error: "尝试次数过多，请稍后再试。" }, 429);
    }
    let body;
    try { body = await readJson(request, 4000); }
    catch (_) { return json({ ok: false, error: "请求无效" }, 400); }
    const provided = typeof body.secret === "string" ? body.secret : "";
    if (!(await secretsMatch(provided, secret))) {
      return json({ ok: false, error: "口令不正确" }, 401);
    }
    const exp = Date.now() + MAX_AGE * 1000;
    const token = await signSession(secret, exp);
    return json({ ok: true, owner: true }, 200, { "set-cookie": sessionCookie(token, request) });
  }

  if (path === "auth/logout" && method === "POST") {
    return json({ ok: true, owner: false }, 200, { "set-cookie": clearCookie(request) });
  }

  if (path === "public-records" && method === "GET") {
    if (!db) return json({ ok: true, degraded: true, records: [] });
    const store = await loadStore(db);
    return json({ ok: true, records: publicWriting(store.writing) });
  }

  if (path === "guestbook" && method === "GET") {
    if (!db) return json({ ok: true, degraded: true, messages: [] });
    const url = new URL(request.url);
    const article = url.searchParams.get("article");
    const owner = await isOwner(request, env);
    const moderate = owner && url.searchParams.get("moderate") === "1";
    let rows;
    if (article) {
      rows = await db.prepare(
        moderate
          ? "SELECT id, article_id, name, body, created_at, status FROM guestbook WHERE article_id = ? ORDER BY created_at DESC LIMIT 200"
          : "SELECT id, article_id, name, body, created_at, status FROM guestbook WHERE article_id = ? AND status = 'visible' ORDER BY created_at DESC LIMIT 200"
      ).bind(article).all();
    } else {
      rows = await db.prepare(
        moderate
          ? "SELECT id, article_id, name, body, created_at, status FROM guestbook WHERE article_id IS NULL ORDER BY created_at DESC LIMIT 200"
          : "SELECT id, article_id, name, body, created_at, status FROM guestbook WHERE article_id IS NULL AND status = 'visible' ORDER BY created_at DESC LIMIT 200"
      ).all();
    }
    return json({
      ok: true,
      owner,
      messages: (rows.results || []).map(row => ({
        id: row.id,
        articleId: row.article_id,
        name: row.name,
        body: row.body,
        createdAt: row.created_at,
        status: row.status
      }))
    });
  }

  if (path === "guestbook" && method === "POST") {
    if (!db) return unavailable("留言板暂时不可用，请稍后再试。");
    if (await hitRateLimit(db, "gb:" + await hashIp(secret, clientIp(request)), 5, 10 * 60 * 1000)) {
      return json({ ok: false, error: "留言太频繁，请稍后再试。" }, 429);
    }
    let body;
    try { body = await readJson(request, 8000); }
    catch (_) { return json({ ok: false, error: "请求无效" }, 400); }
    if (clampText(body.website, 80)) return json({ ok: true }); // honeypot
    const name = clampText(body.name, 40) || "访客";
    const text = String(body.body || "").trim();
    if (text.length < 2) return json({ ok: false, error: "请填写留言内容" }, 400);
    if (text.length > 1000) return json({ ok: false, error: "留言请控制在 1000 字以内" }, 400);
    const articleId = body.articleId ? clampText(body.articleId, 80) : null;
    const id = "gb-" + Date.now().toString(36) + "-" + crypto.randomUUID().slice(0, 8);
    await db.prepare(
      "INSERT INTO guestbook (id, article_id, name, body, created_at, status, ip_hash) VALUES (?, ?, ?, ?, ?, 'visible', ?)"
    ).bind(id, articleId, name, text.slice(0, 1000), Date.now(), await hashIp(secret, clientIp(request))).run();
    return json({ ok: true, id });
  }

  const guestbookMatch = path.match(/^guestbook\/([A-Za-z0-9._-]+)$/);
  if (guestbookMatch && (method === "PATCH" || method === "DELETE")) {
    if (!db) return unavailable();
    if (!(await isOwner(request, env))) return json({ ok: false, error: "需要站主登录" }, 401);
    const id = guestbookMatch[1];
    if (method === "DELETE") {
      await db.prepare("DELETE FROM guestbook WHERE id = ?").bind(id).run();
      return json({ ok: true });
    }
    let body;
    try { body = await readJson(request, 2000); }
    catch (_) { return json({ ok: false, error: "请求无效" }, 400); }
    const status = body.status === "hidden" ? "hidden" : "visible";
    await db.prepare("UPDATE guestbook SET status = ? WHERE id = ?").bind(status, id).run();
    return json({ ok: true, status });
  }

  if (path === "records" && method === "GET") {
    if (!db) return unavailable("数据库尚未绑定，个人记录仍保存在本机。");
    if (!(await isOwner(request, env))) return json({ ok: false, error: "需要站主登录" }, 401);
    return json({ ok: true, ...(await loadStore(db)) });
  }

  if (path === "records" && method === "PUT") {
    if (!db) return unavailable("数据库尚未绑定，个人记录仍保存在本机。");
    if (!(await isOwner(request, env))) return json({ ok: false, error: "需要站主登录" }, 401);
    let body;
    try { body = await readJson(request); }
    catch (_) { return json({ ok: false, error: "请求无效" }, 400); }
    const current = await loadStore(db);
    const deleted = new Set(Array.isArray(body.deletedIds) ? body.deletedIds.map(String) : []);
    const next = {
      writing: (Array.isArray(body.writing) ? mergeWriting(current.writing, body.writing) : current.writing)
        .filter(row => !deleted.has(String(row.id)))
        .map(sealDiary),
      entries: Array.isArray(body.entries) ? mergeEntries(current.entries, body.entries) : current.entries,
      planning: body.planning ? mergePlanning(current.planning, body.planning) : current.planning
    };
    const updatedAt = await saveStore(db, next);
    return json({ ok: true, updatedAt, ...next });
  }

  if (path === "records/publish" && method === "POST") {
    if (!db) return unavailable();
    if (!(await isOwner(request, env))) return json({ ok: false, error: "需要站主登录" }, 401);
    let body;
    try { body = await readJson(request, 20000); }
    catch (_) { return json({ ok: false, error: "请求无效" }, 400); }
    const id = String(body.id || "");
    if (!id) return json({ ok: false, error: "缺少记录" }, 400);
    const store = await loadStore(db);
    const record = store.writing.find(row => String(row.id) === id);
    if (!record) return json({ ok: false, error: "找不到这条记录" }, 404);
    if (isDiaryRecord(record)) {
      record.kind = "diary";
      record.visibility = "private";
      record.status = "draft";
      record.publishedAt = null;
      await saveStore(db, store);
      return json({ ok: false, error: "日记只留给自己，不能公开发布" }, 403);
    }
    const publish = body.visibility !== "private";
    if (publish && (!String(record.title || "").trim() || !String(record.body || "").trim())) {
      return json({ ok: false, error: "公开文章需要标题和正文" }, 400);
    }
    record.visibility = publish ? "public" : "private";
    record.status = publish ? "published" : "draft";
    record.publishedAt = publish ? Date.now() : null;
    record.updatedAt = Date.now();
    record.publicId = record.publicId || ("post-" + record.id);
    await saveStore(db, store);
    return json({ ok: true, record });
  }

  if (path === "migrate" && method === "POST") {
    if (!db) return unavailable("数据库尚未绑定，无法迁移。");
    if (!(await isOwner(request, env))) return json({ ok: false, error: "需要站主登录" }, 401);
    let body;
    try { body = await readJson(request); }
    catch (_) { return json({ ok: false, error: "备份格式不正确" }, 400); }
    const current = await loadStore(db);
    const next = {
      writing: mergeWriting(current.writing, body.writing).map(sealDiary),
      entries: mergeEntries(current.entries, body.entries),
      planning: mergePlanning(current.planning, body.tools || body.planning)
    };
    const updatedAt = await saveStore(db, next);
    return json({
      ok: true,
      updatedAt,
      counts: {
        writing: next.writing.length,
        entries: next.entries.length
      },
      ...next
    });
  }

  return json({ ok: false, error: "未找到接口" }, 404);
}
