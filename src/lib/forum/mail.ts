import "server-only";
import { db } from "./db";

/*
 * Outgoing mail for the forum. Every message is written to the mail_outbox table first.
 * Delivery is pluggable: with no transport configured (today) messages simply wait in the outbox,
 * and `node scripts/forum-admin.mjs outbox` shows them. To turn delivery on, implement a
 * transport below (e.g. SMTP through the server's exim) and set FORUM_MAIL_TRANSPORT.
 */

export type Mail = { to: string; subject: string; text: string };

type Transport = (mail: Mail) => Promise<void>;

const TRANSPORTS: Record<string, Transport> = {
  // "smtp": async (mail) => { ... },   // to be added once delivery is set up
};

function transport(): Transport | null {
  const name = process.env.FORUM_MAIL_TRANSPORT;
  return name ? (TRANSPORTS[name] ?? null) : null;
}

/** Whether mail actually leaves the server. The UI only offers "send again" when it does. */
export const mailDeliveryEnabled = () => transport() !== null;

/** The site's public address, for links in mail (FORUM_SITE_URL overrides it for local testing). */
export const siteUrl = () => (process.env.FORUM_SITE_URL || "https://elaracore.eu").replace(/\/$/, "");

/** Queue a message and, when a transport is configured, send it now. Never throws to the caller. */
export async function sendMail(mail: Mail): Promise<void> {
  const r = db()
    .prepare("INSERT INTO mail_outbox (to_addr, subject, body, created_at) VALUES (?, ?, ?, ?)")
    .run(mail.to, mail.subject, mail.text, Date.now());
  const id = Number(r.lastInsertRowid);
  const send = transport();
  if (!send) return;
  try {
    await send(mail);
    db().prepare("UPDATE mail_outbox SET sent_at = ? WHERE id = ?").run(Date.now(), id);
  } catch (e) {
    db().prepare("UPDATE mail_outbox SET error = ? WHERE id = ?").run(String(e).slice(0, 500), id);
  }
}
