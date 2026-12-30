const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS docs (
    key TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS guestbook (
    id TEXT PRIMARY KEY,
    article_id TEXT,
    name TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'visible',
    ip_hash TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    bucket TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`
];

export async function ensureDb(env) {
  if (!env || !env.DB) return null;
  for (const sql of SCHEMA) await env.DB.prepare(sql).run();
  return env.DB;
}

export async function getDoc(db, key) {
  const row = await db.prepare("SELECT payload, updated_at FROM docs WHERE key = ?").bind(key).first();
  if (!row) return null;
  try { return { payload: JSON.parse(row.payload), updatedAt: row.updated_at }; }
  catch (_) { return { payload: null, updatedAt: row.updated_at }; }
}

export async function putDoc(db, key, payload, updatedAt = Date.now()) {
  await db.prepare(
    "INSERT INTO docs (key, payload, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at"
  ).bind(key, JSON.stringify(payload), updatedAt).run();
}

export async function hitRateLimit(db, bucket, limit, windowMs) {
  const now = Date.now();
  const row = await db.prepare("SELECT count, reset_at FROM rate_limits WHERE bucket = ?").bind(bucket).first();
  if (!row || row.reset_at < now) {
    await db.prepare(
      "INSERT INTO rate_limits (bucket, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET count = 1, reset_at = excluded.reset_at"
    ).bind(bucket, now + windowMs).run();
    return false;
  }
  if (row.count >= limit) return true;
  await db.prepare("UPDATE rate_limits SET count = count + 1 WHERE bucket = ?").bind(bucket).run();
  return false;
}
