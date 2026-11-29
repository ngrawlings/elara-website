import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { GoogleSignupForm } from "@/components/community/Forms";
import { PageHeader } from "@/components/os/PageHeader";
import { getLang, lp } from "@/i18n/config";
import { pendingSignup, suggestUsername } from "@/lib/forum/google";
import { BASE, communityCopy } from "../copy";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].googleAuth.welcomeTitle, robots: { index: false } };
}

/** After a first Google sign-in: the new member picks the username shown on their posts. */
export default async function WelcomePage({ params }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const pending = pendingSignup((await cookies()).get("elara_signup")?.value);
  if (!pending) {
    return (
      <>
        <PageHeader eyebrow={t.title} title={t.googleAuth.welcomeTitle} />
        <p className="forum-note">
          {t.googleAuth.expired}{" "}
          <Link className="forum-inline-link" href={lp(lang, `${BASE}/login`)}>
            {t.signIn}
          </Link>
        </p>
      </>
    );
  }
  return (
    <>
      <PageHeader eyebrow={t.title} title={t.googleAuth.welcomeTitle} lede={t.googleAuth.welcomeLede(pending.email)} />
      <GoogleSignupForm lang={lang} suggestion={suggestUsername(pending.name, pending.email)} />
    </>
  );
}
