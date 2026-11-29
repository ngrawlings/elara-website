"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLang, lp, type Lang } from "@/i18n/config";
import {
  clientIp,
  createApiToken,
  currentUser,
  dummyHash,
  endSession,
  hashPassword,
  rateLimit,
  startSession,
  verifyPassword,
} from "@/lib/forum/auth";
import { categoryBySlug } from "@/lib/forum/categories";
import { db } from "@/lib/forum/db";
import { dropPendingSignup, pendingSignup } from "@/lib/forum/google";
import { mailDeliveryEnabled } from "@/lib/forum/mail";
import { sendVerification } from "@/lib/forum/verify";
import {
  LIMITS,
  createReply,
  createTopic,
  createUser,
  isReservedUsername,
  moderate,
  pollProblem,
  setPollClosed,
  vote,
  type NewPoll,
  removePost,
  setLocked,
  setSolved,
  userForLogin,
} from "@/lib/forum/store";
import { BASE, type ErrorCode } from "./copy";

export type FormState = { error?: ErrorCode; values?: Record<string, string> } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const langOf = (f: FormData): Lang => {
  const l = str(f, "lang");
  return isLang(l) ? l : "en";
};
/** Only same-site paths inside the forum may be returned to after signing in. */
const safeNext = (lang: Lang, next: string) => (next.startsWith(BASE) && !next.includes("//") ? lp(lang, next) : lp(lang, BASE));

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export async function registerAction(_: FormState, f: FormData): Promise<FormState> {
  const lang = langOf(f);
  const username = str(f, "username");
  const email = str(f, "email").toLowerCase();
  const password = String(f.get("password") ?? "");
  const values = { username, email };
  if (str(f, "website")) return { error: "rate", values }; // honeypot: people leave it empty
  if (!rateLimit(`register:${await clientIp()}`, 5, 3600_000)) return { error: "rate", values };
  const u = LIMITS.username;
  if (username.length < u.min || username.length > u.max || !u.pattern.test(username)) return { error: "username", values };
  if (isReservedUsername(username)) return { error: "taken", values };
  if (!EMAIL.test(email) || email.length > 254) return { error: "email", values };
  if (password.length < LIMITS.password.min || password.length > LIMITS.password.max) return { error: "password", values };
  const id = createUser(username, email, hashPassword(password));
  if (id === "taken") return { error: "taken", values };
  await sendVerification(id, lang); // waits in the outbox until mail delivery is set up
  await startSession(id);
  redirect(safeNext(lang, str(f, "next")));
}

/** A new member who signed in with Google chooses their username. */
export async function completeGoogleSignupAction(_: FormState, f: FormData): Promise<FormState> {
  const lang = langOf(f);
  const username = str(f, "username");
  const values = { username };
  const jar = await cookies();
  const token = jar.get("elara_signup")?.value;
  const pending = pendingSignup(token);
  if (!pending || !token) return { error: "google", values };
  const u = LIMITS.username;
  if (username.length < u.min || username.length > u.max || !u.pattern.test(username)) return { error: "username", values };
  if (isReservedUsername(username)) return { error: "taken", values };
  const id = createUser(username, pending.email, "", { googleSub: pending.google_sub, verified: true });
  if (id === "taken") return { error: "taken", values };
  dropPendingSignup(token);
  jar.delete("elara_signup");
  await startSession(id);
  redirect(lp(pending.lang === lang ? lang : pending.lang, pending.next));
}

export async function resendVerificationAction(_: { sent?: boolean; error?: ErrorCode } | undefined, f: FormData) {
  const lang = langOf(f);
  const user = await currentUser();
  if (!user) return { error: "signin" as const };
  if (!mailDeliveryEnabled() || user.email_verified_at) return {};
  if (!rateLimit(`verify-mail:${user.id}`, 3, 3600_000)) return { error: "rate" as const };
  await sendVerification(user.id, lang);
  return { sent: true };
}

export async function signInAction(_: FormState, f: FormData): Promise<FormState> {
  const lang = langOf(f);
  const login = str(f, "login");
  const password = String(f.get("password") ?? "");
  const values = { login };
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000) || !rateLimit(`login-user:${login.toLowerCase()}`, 10, 15 * 60_000)) {
    return { error: "rate", values };
  }
  const user = userForLogin(login);
  const ok = verifyPassword(password, user?.password_hash ?? dummyHash());
  if (!user || !ok || user.status !== "active") return { error: "login", values };
  await startSession(user.id);
  redirect(safeNext(lang, str(f, "next")));
}

export async function signOutAction(f: FormData): Promise<void> {
  await endSession();
  redirect(lp(langOf(f), BASE));
}

function checkBody(body: string): ErrorCode | null {
  return body.length < LIMITS.body.min || body.length > LIMITS.body.max ? "body" : null;
}

export async function newTopicAction(_: FormState, f: FormData): Promise<FormState> {
  const lang = langOf(f);
  const title = str(f, "title");
  const category = str(f, "category");
  const body = str(f, "body");
  const values = { title, category, body };
  const user = await currentUser();
  if (!user) return { error: "signin", values };
  if (title.length < LIMITS.title.min || title.length > LIMITS.title.max) return { error: "title", values };
  if (!categoryBySlug(category)) return { error: "category", values };
  const bad = checkBody(body);
  if (bad) return { error: bad, values };
  if (!rateLimit(`post:${user.id}`, 6, 10 * 60_000)) return { error: "rate", values };
  let poll: NewPoll | undefined;
  const question = str(f, "poll_question");
  if (user.role === "admin" && question) {
    const closes = str(f, "poll_closes");
    poll = {
      question,
      options: str(f, "poll_options").split("\n").map((o) => o.trim()).filter(Boolean),
      multi: f.get("poll_multi") === "on",
      // A date from <input type="date">: the poll closes at the end of that day, Central European time.
      closesAt: /^\d{4}-\d{2}-\d{2}$/.test(closes) ? Date.parse(`${closes}T23:59:59+01:00`) : null,
    };
    if (pollProblem(poll)) {
      return { error: "poll", values: { ...values, poll_question: question, poll_options: str(f, "poll_options"), poll_closes: closes } };
    }
  }
  const { topicId, status } = createTopic(user, lang, category, title, body, false, poll);
  redirect(lp(lang, `${BASE}/t/${topicId}${status === "pending" ? "?submitted=1" : ""}`));
}

export async function replyAction(_: FormState, f: FormData): Promise<FormState> {
  const lang = langOf(f);
  const topicId = Number(str(f, "topic"));
  const body = str(f, "body");
  const values = { body };
  const user = await currentUser();
  if (!user) return { error: "signin", values };
  const bad = checkBody(body);
  if (bad) return { error: bad, values };
  if (!rateLimit(`post:${user.id}`, 6, 10 * 60_000)) return { error: "rate", values };
  const r = createReply(user, topicId, body);
  if (r === "closed" || r === "missing") return { error: r, values };
  redirect(lp(lang, `${BASE}/t/${topicId}${r.status === "pending" ? "?submitted=1" : `#p${r.postId}`}`));
}

export async function voteAction(f: FormData): Promise<void> {
  const lang = langOf(f);
  const topicId = Number(str(f, "topic"));
  const user = await currentUser();
  if (!user) redirect(lp(lang, `${BASE}/login?next=${encodeURIComponent(`${BASE}/t/${topicId}`)}`));
  const choice = f.getAll("option").map((v) => Number(v)).filter((n) => Number.isSafeInteger(n));
  vote(user, topicId, f.get("withdraw") ? [] : choice);
  redirect(lp(lang, `${BASE}/t/${topicId}#poll`));
}

export async function solvedAction(f: FormData): Promise<void> {
  const lang = langOf(f);
  const topicId = Number(str(f, "topic"));
  const post = str(f, "post");
  const user = await currentUser();
  if (user) setSolved(user, topicId, post ? Number(post) : null);
  redirect(lp(lang, `${BASE}/t/${topicId}`));
}

/* ---- admin ---- */

async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect(lp("en", `${BASE}/login`));
  return user;
}

export async function moderateAction(f: FormData): Promise<void> {
  const admin = await requireAdmin();
  const lang = langOf(f);
  const post = Number(str(f, "post"));
  const decision = str(f, "decision");
  if (decision === "approve" || decision === "reject") moderate(admin, post, decision, str(f, "reason"));
  if (decision === "remove") removePost(admin, post, str(f, "reason"));
  redirect(lp(lang, str(f, "back") === "topic" ? `${BASE}/t/${str(f, "topic")}` : `${BASE}/admin`));
}

export async function lockAction(f: FormData): Promise<void> {
  await requireAdmin();
  const lang = langOf(f);
  const topicId = Number(str(f, "topic"));
  setLocked(topicId, str(f, "locked") === "1");
  redirect(lp(lang, `${BASE}/t/${topicId}`));
}

export async function pollCloseAction(f: FormData): Promise<void> {
  await requireAdmin();
  const lang = langOf(f);
  const topicId = Number(str(f, "topic"));
  setPollClosed(topicId, str(f, "closed") === "1");
  redirect(lp(lang, `${BASE}/t/${topicId}#poll`));
}

export async function createTokenAction(_: { token?: string } | undefined, f: FormData): Promise<{ token?: string }> {
  const admin = await requireAdmin();
  return { token: createApiToken(admin.id, str(f, "label")) };
}

export async function revokeTokenAction(f: FormData): Promise<void> {
  const admin = await requireAdmin();
  db().prepare("DELETE FROM api_tokens WHERE id = ? AND user_id = ?").run(Number(str(f, "id")), admin.id);
  redirect(lp(langOf(f), `${BASE}/admin`));
}
