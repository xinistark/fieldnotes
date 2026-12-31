import { readCookie } from "./http.js";

const COOKIE = "kn_owner";
const MAX_AGE = 60 * 60 * 24 * 14;

function encoder() {
  return new TextEncoder();
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw", encoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder().encode(data));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a, b) {
  const left = encoder().encode(String(a));
  const right = encoder().encode(String(b));
  const len = Math.max(left.length, right.length);
  let diff = left.length === right.length ? 0 : 1;
  for (let i = 0; i < len; i++) diff |= (left[i] || 0) ^ (right[i] || 0);
  return diff === 0;
}

export function ownerSecret(env) {
  return typeof env.OWNER_SECRET === "string" ? env.OWNER_SECRET.trim() : "";
}

export async function secretsMatch(provided, expected) {
  if (!expected) return false;
  const left = await hmac(expected, "owner-check:" + String(provided || ""));
  const right = await hmac(expected, "owner-check:" + expected);
  return timingSafeEqual(left, right);
}

export async function signSession(secret, exp) {
  const payload = "v1." + exp;
  return payload + "." + await hmac(secret, payload);
}

export async function verifySession(secret, token) {
  if (!secret || !token) return false;
  const parts = String(token).split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = await signSession(secret, parts[1]);
  return timingSafeEqual(token, expected);
}

export function sessionCookie(token, request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return COOKIE + "=" + encodeURIComponent(token) +
    "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + MAX_AGE + secure;
}

export function clearCookie(request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return COOKIE + "=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0" + secure;
}

export async function isOwner(request, env) {
  const secret = ownerSecret(env);
  if (!secret) return false;
  return verifySession(secret, readCookie(request, COOKIE));
}

export async function hashIp(secret, ip) {
  const material = (secret || "knowledge-guestbook") + ":" + ip;
  const digest = await crypto.subtle.digest("SHA-256", encoder().encode(material));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export { COOKIE, MAX_AGE };
