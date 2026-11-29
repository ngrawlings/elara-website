import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "./db";

export type ForumUser = {
  id: number;
  username: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "banned";
  created_at: number;
  email_verified_at: number | null;
  has_password: number;
  has_google: number;
  is_internal: number;
};

const SESSION_COOKIE = "elara_forum";
const SESSION_DAYS = 30;

/* ---- passwords: scrypt with a per-password salt ---- */

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64"), key.toString("base64")].join("$");
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, n, r, p, salt, key] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !key) return false;
  const expected = Buffer.from(key, "base64");
  const actual = crypto.scryptSync(password, Buffer.from(salt, "base64"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return crypto.timingSafeEqual(expected, actual);
}

let dummy: string | undefined;
/** A hash to check against when the user does not exist, so a login takes the same time either way. */
export const dummyHash = () => (dummy ??= hashPassword(crypto.randomBytes(12).toString("hex")));

/* ---- tokens: random, stored only as a SHA-256 ---- */

export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const newToken = (prefix = "") => prefix + crypto.randomBytes(32).toString("base64url");

/* ---- sessions ---- */

export async function startSession(userId: number): Promise<void> {
  const token = newToken();
  const expires = Date.now() + SESSION_DAYS * 86400_000;
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db().prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(sha256(token), userId, expires);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // nginx terminates TLS and says so in X-Forwarded-Proto; a plain local server gets a non-secure cookie.
    secure: (await headers()).get("x-forwarded-proto") === "https",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
  jar.delete(SESSION_COOKIE);
}

const USER_COLS =
  "u.id, u.username, u.email, u.role, u.status, u.created_at, u.email_verified_at, (u.password_hash <> '') AS has_password, (u.google_sub IS NOT NULL) AS has_google, u.is_internal";

/** The signed-in user, or null. Banned users count as signed out. */
export async function currentUser(): Promise<ForumUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const user = db()
    .prepare(
      `SELECT ${USER_COLS} FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(sha256(token), Date.now()) as ForumUser | undefined;
  return user && user.status === "active" ? user : null;
}

/** The admin that an "Authorization: Bearer <token>" header belongs to, or null. */
export function adminForApiToken(authorization: string | null): ForumUser | null {
  const m = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!m) return null;
  const hash = sha256(m[1]);
  const user = db()
    .prepare(`SELECT ${USER_COLS} FROM api_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ?`)
    .get(hash) as ForumUser | undefined;
  if (!user || user.role !== "admin" || user.status !== "active") return null;
  db().prepare("UPDATE api_tokens SET last_used = ? WHERE token_hash = ?").run(Date.now(), hash);
  return user;
}

/** The internal developer that an "Authorization: Bearer <token>" header belongs to, or null. */
export function internalForApiToken(authorization: string | null): ForumUser | null {
  const m = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!m) return null;
  const hash = sha256(m[1]);
  const user = db()
    .prepare(`SELECT ${USER_COLS} FROM api_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ?`)
    .get(hash) as ForumUser | undefined;
  if (!user || !user.is_internal || user.status !== "active") return null;
  db().prepare("UPDATE api_tokens SET last_used = ? WHERE token_hash = ?").run(Date.now(), hash);
  return user;
}

/** Create an API token for an admin. The token itself is returned once and never stored. */
export function createApiToken(userId: number, label: string): string {
  const token = newToken("efa_");
  db()
    .prepare("INSERT INTO api_tokens (token_hash, user_id, label, created_at) VALUES (?, ?, ?, ?)")
    .run(sha256(token), userId, label.slice(0, 60) || "token", Date.now());
  return token;
}

/* ---- rate limiting: in memory, per key, a fixed window ---- */

const buckets = new Map<string, { count: number; reset: number }>();

/** True if the action is allowed; false once `limit` uses have been made within `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

/** The client address nginx passes on. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
