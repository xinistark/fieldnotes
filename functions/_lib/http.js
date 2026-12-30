const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extra }
  });
}

export function unavailable(message) {
  return json({
    ok: false,
    degraded: true,
    error: message || "后端尚未配置，站点仍可浏览。"
  }, 503);
}

export function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export function clientIp(request) {
  return request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "0.0.0.0";
}

export function sameOrigin(request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) return origin === url.origin;
  const referer = request.headers.get("referer");
  if (!referer) return request.method === "GET" || request.method === "HEAD";
  try { return new URL(referer).origin === url.origin; }
  catch (_) { return false; }
}

export async function readJson(request, limit = 1_500_000) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > limit) throw new Error("too_large");
  const text = await request.text();
  if (text.length > limit) throw new Error("too_large");
  if (!text) return {};
  return JSON.parse(text);
}

export function clampText(value, max) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
}
