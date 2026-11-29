import "server-only";
import type { Lang } from "@/i18n/config";
import { lp } from "@/i18n/config";
import { newToken, sha256 } from "./auth";
import { db } from "./db";
import { sendMail, siteUrl } from "./mail";

/*
 * Email verification. A password account starts unverified; a link with a one-time token
 * confirms the address. Google accounts arrive verified (Google has already confirmed the address).
 */

const TOKEN_HOURS = 48;

const MAIL: Record<Lang, { subject: string; text: (name: string, link: string) => string }> = {
  en: {
    subject: "Confirm your email for the Elara community",
    text: (name, link) =>
      `Hello ${name},\n\nPlease confirm your email address for the Elara community forum by opening this link:\n\n${link}\n\nThe link works for ${TOKEN_HOURS} hours. If you did not register, you can ignore this message.\n\nThe Elara team\nhttps://elaracore.eu`,
  },
  es: {
    subject: "Confirma tu correo para la comunidad de Elara",
    text: (name, link) =>
      `Hola, ${name}:\n\nConfirma tu dirección de correo para el foro de la comunidad de Elara abriendo este enlace:\n\n${link}\n\nEl enlace funciona durante ${TOKEN_HOURS} horas. Si no te has registrado, puedes ignorar este mensaje.\n\nEl equipo de Elara\nhttps://elaracore.eu/es`,
  },
  de: {
    subject: "Bestätigen Sie Ihre E-Mail für die Elara-Community",
    text: (name, link) =>
      `Hallo ${name},\n\nbitte bestätigen Sie Ihre E-Mail-Adresse für das Elara-Community-Forum über diesen Link:\n\n${link}\n\nDer Link ist ${TOKEN_HOURS} Stunden gültig. Falls Sie sich nicht registriert haben, können Sie diese Nachricht ignorieren.\n\nIhr Elara-Team\nhttps://elaracore.eu/de`,
  },
};

/** Create a verification token for the user's current address and mail the link. */
export async function sendVerification(userId: number, lang: Lang): Promise<void> {
  const user = db().prepare("SELECT username, email, email_verified_at FROM users WHERE id = ?").get(userId) as
    | { username: string; email: string; email_verified_at: number | null }
    | undefined;
  if (!user || user.email_verified_at) return;
  const token = newToken();
  db().prepare("DELETE FROM email_tokens WHERE expires_at < ? OR (user_id = ? AND used_at IS NULL)").run(Date.now(), userId);
  db()
    .prepare("INSERT INTO email_tokens (token_hash, user_id, email, purpose, expires_at) VALUES (?, ?, ?, 'verify', ?)")
    .run(sha256(token), userId, user.email, Date.now() + TOKEN_HOURS * 3600_000);
  const link = `${siteUrl()}${lp(lang, `/elara-os/community/verify?token=${token}`)}`;
  const m = MAIL[lang];
  await sendMail({ to: user.email, subject: m.subject, text: m.text(user.username, link) });
}

export type VerifyResult = "verified" | "already" | "invalid";

/** Confirm an address from a link. Tokens are single-use, expire, and only count for the address they were sent to. */
export function confirmEmail(token: string): VerifyResult {
  const row = db()
    .prepare(
      `SELECT t.user_id, t.email, t.expires_at, t.used_at, u.email AS current_email, u.email_verified_at
         FROM email_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ? AND t.purpose = 'verify'`,
    )
    .get(sha256(token)) as
    | { user_id: number; email: string; expires_at: number; used_at: number | null; current_email: string; email_verified_at: number | null }
    | undefined;
  if (!row) return "invalid";
  if (row.used_at || row.email_verified_at) return "already";
  if (row.expires_at < Date.now() || row.email.toLowerCase() !== row.current_email.toLowerCase()) return "invalid";
  const now = Date.now();
  db().transaction(() => {
    db().prepare("UPDATE email_tokens SET used_at = ? WHERE token_hash = ?").run(now, sha256(token));
    db().prepare("UPDATE users SET email_verified_at = ? WHERE id = ?").run(now, row.user_id);
  })();
  return "verified";
}
