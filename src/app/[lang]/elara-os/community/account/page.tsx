import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ResendVerificationForm } from "@/components/community/Forms";
import { ForumBar } from "@/components/community/ForumUi";
import { PageHeader } from "@/components/os/PageHeader";
import { getLang, lp } from "@/i18n/config";
import { currentUser } from "@/lib/forum/auth";
import { mailDeliveryEnabled } from "@/lib/forum/mail";
import { APPROVAL_THRESHOLD, approvedCount } from "@/lib/forum/store";
import { BASE, communityCopy, formatDate } from "../copy";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].account.title, robots: { index: false } };
}

export default async function AccountPage({ params }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const a = t.account;
  const user = await currentUser();
  if (!user) redirect(lp(lang, `${BASE}/login?next=${encodeURIComponent(`${BASE}/account`)}`));
  const methods = [user.has_password ? a.password : null, user.has_google ? a.google : null].filter(Boolean).join(", ");
  return (
    <>
      <PageHeader eyebrow={t.title} title={a.title} />
      <ForumBar lang={lang} user={user} next={`${BASE}/account`} />
      <dl className="forum-account">
        <dt>{a.username}</dt>
        <dd>{user.username}</dd>
        <dt>{a.email}</dt>
        <dd>{user.email}</dd>
        <dt>{a.status}</dt>
        <dd>
          {user.email_verified_at ? (
            <span className="forum-badge forum-badge--solved">{a.verified}</span>
          ) : (
            <span className="forum-badge forum-badge--pending">{a.unverified}</span>
          )}
        </dd>
        <dt>{a.methods}</dt>
        <dd>{methods}</dd>
        <dt>{a.joined}</dt>
        <dd>{formatDate(lang, user.created_at)}</dd>
      </dl>
      {user.role !== "admin" ? <p className="forum-note">{a.approved(approvedCount(user.id), APPROVAL_THRESHOLD)}</p> : null}
      {user.email_verified_at ? null : (
        <>
          <p className="forum-note">{a.unverifiedNote}</p>
          {mailDeliveryEnabled() ? <ResendVerificationForm lang={lang} /> : <p className="forum-note">{a.noDelivery}</p>}
        </>
      )}
    </>
  );
}
