import "server-only";
import crypto from "node:crypto";
import type { Lang } from "@/i18n/config";
import { newToken, sha256 } from "./auth";
import { db } from "./db";
import { siteUrl } from "./mail";

/*
 * "Sign in with Google": the OpenID Connect authorization-code flow with PKCE, without a library.
 * Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET; the OAuth client's redirect URI must be
 * <site>/api/auth/google/callback. The ID token comes straight from Google's token endpoint over
 * TLS, authenticated with the client secret, so its issuer, audience, expiry and nonce are checked
 * and its signature need not be (OpenID Connect Core 3.1.3.7).
 */

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
// FORUM_GOOGLE_TOKEN_URL exists only so the sign-in flow can be tested against a local stand-in.
const TOKEN_URL = process.env.FORUM_GOOGLE_TOKEN_URL || "https://oauth2.googleapis.com/token";
const STATE_MINUTES = 10;

export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const googleRedirectUri = () => `${siteUrl()}/api/auth/google/callback`;
const b64url = (b: Buffer) => b.toString("base64url");

/** Begin a sign-in: remember state, nonce and PKCE verifier, and return Google's URL and the state for the cookie. */
export function beginGoogle(lang: Lang, next: string): { url: string; state: string } {
  const state = newToken();
  const nonce = newToken();
  const verifier = b64url(crypto.randomBytes(48));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  db().prepare("DELETE FROM oauth_states WHERE expires_at < ?").run(Date.now());
  db()
    .prepare("INSERT INTO oauth_states (state_hash, verifier, nonce, lang, next, expires_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(sha256(state), verifier, nonce, lang, next, Date.now() + STATE_MINUTES * 60_000);
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return { url: `${AUTH_URL}?${q}`, state };
}

export type GoogleIdentity = { sub: string; email: string; name: string; lang: Lang; next: string };

/** Finish a sign-in: check the state, exchange the code and validate the ID token. Throws on any problem. */
export async function finishGoogle(code: string, state: string, cookieState: string | undefined): Promise<GoogleIdentity> {
  if (!state || !cookieState || state !== cookieState) throw new Error("state mismatch");
  const row = db().prepare("SELECT verifier, nonce, lang, next, expires_at FROM oauth_states WHERE state_hash = ?").get(sha256(state)) as
    | { verifier: string; nonce: string; lang: Lang; next: string; expires_at: number }
    | undefined;
  db().prepare("DELETE FROM oauth_states WHERE state_hash = ?").run(sha256(state));
  if (!row || row.expires_at < Date.now()) throw new Error("unknown or expired state");

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: googleRedirectUri(),
      grant_type: "authorization_code",
      code_verifier: row.verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`token endpoint ${res.status}`);
  const { id_token } = (await res.json()) as { id_token?: string };
  const payload = id_token?.split(".")[1];
  if (!payload) throw new Error("no id_token");
  const c = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<string, unknown>;

  if (c.iss !== "https://accounts.google.com" && c.iss !== "accounts.google.com") throw new Error("bad issuer");
  if (c.aud !== process.env.GOOGLE_CLIENT_ID) throw new Error("bad audience");
  if (typeof c.exp !== "number" || c.exp * 1000 < Date.now()) throw new Error("expired");
  if (c.nonce !== row.nonce) throw new Error("bad nonce");
  if (typeof c.sub !== "string" || typeof c.email !== "string") throw new Error("no subject or email");
  if (c.email_verified !== true) throw new Error("email not verified by Google");
  return { sub: c.sub, email: c.email.toLowerCase(), name: typeof c.name === "string" ? c.name : "", lang: row.lang, next: row.next };
}

export type GoogleOutcome = { kind: "signed-in"; userId: number } | { kind: "choose-username"; token: string } | { kind: "banned" };

/**
 * Decide what a verified Google identity means for the forum:
 * - already linked: sign in;
 * - same address as a verified account: link Google to it and sign in;
 * - same address as an unverified password account: the Google owner proves the address, so the
 *   account becomes theirs: Google is linked, the address is marked verified, and the unproven
 *   password and its sessions are cancelled (whoever chose it never showed they own the address);
 * - otherwise: a new member, who first chooses a username.
 */
export function resolveGoogle(id: GoogleIdentity): GoogleOutcome {
  type Row = { id: number; status: string; email_verified_at: number | null };
  const linked = db().prepare("SELECT id, status, email_verified_at FROM users WHERE google_sub = ?").get(id.sub) as Row | undefined;
  if (linked) return linked.status === "active" ? { kind: "signed-in", userId: linked.id } : { kind: "banned" };

  const byEmail = db().prepare("SELECT id, status, email_verified_at FROM users WHERE email = ?").get(id.email) as Row | undefined;
  if (byEmail) {
    if (byEmail.status !== "active") return { kind: "banned" };
    db().transaction(() => {
      if (byEmail.email_verified_at) {
        db().prepare("UPDATE users SET google_sub = ? WHERE id = ?").run(id.sub, byEmail.id);
      } else {
        db().prepare("UPDATE users SET google_sub = ?, email_verified_at = ?, password_hash = '' WHERE id = ?").run(id.sub, Date.now(), byEmail.id);
        db().prepare("DELETE FROM sessions WHERE user_id = ?").run(byEmail.id);
        db().prepare("DELETE FROM email_tokens WHERE user_id = ?").run(byEmail.id);
      }
    })();
    return { kind: "signed-in", userId: byEmail.id };
  }

  const token = newToken();
  db().prepare("DELETE FROM pending_signups WHERE expires_at < ?").run(Date.now());
  db()
    .prepare("INSERT INTO pending_signups (token_hash, google_sub, email, name, lang, next, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(sha256(token), id.sub, id.email, id.name, id.lang, id.next, Date.now() + 30 * 60_000);
  return { kind: "choose-username", token };
}

export type PendingSignup = { google_sub: string; email: string; name: string; lang: Lang; next: string };

export function pendingSignup(token: string | undefined): PendingSignup | null {
  if (!token) return null;
  return (
    (db()
      .prepare("SELECT google_sub, email, name, lang, next FROM pending_signups WHERE token_hash = ? AND expires_at > ?")
      .get(sha256(token), Date.now()) as PendingSignup | undefined) ?? null
  );
}

export function dropPendingSignup(token: string) {
  db().prepare("DELETE FROM pending_signups WHERE token_hash = ?").run(sha256(token));
}

/** A username suggestion from a Google display name ("Ana María López" -> "AnaMariaLopez"). */
export function suggestUsername(name: string, email: string): string {
  const base = (name || email.split("@")[0])
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 24);
  return base.length >= 3 ? base : "";
}
