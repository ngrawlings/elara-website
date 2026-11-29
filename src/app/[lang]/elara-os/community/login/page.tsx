import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/community/Forms";
import { GoogleButton } from "@/components/community/ForumUi";
import { PageHeader } from "@/components/os/PageHeader";
import { googleEnabled } from "@/lib/forum/google";
import { getLang, lp } from "@/i18n/config";
import { BASE, communityCopy } from "../copy";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string; error?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].pages.signInTitle, robots: { index: false } };
}

export default async function SignInPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const sp = await searchParams;
  const next = String(sp.next ?? BASE);
  const error = sp.error === "google" || sp.error === "rate" || sp.error === "login" ? t.errors[sp.error] : null;
  return (
    <>
      <PageHeader eyebrow={t.title} title={t.pages.signInTitle} />
      {error ? (
        <p className="forum-error" role="alert">
          {error}
        </p>
      ) : null}
      {googleEnabled() ? <GoogleButton lang={lang} next={next} /> : null}
      <SignInForm lang={lang} next={next} />
      <p className="forum-note">
        {t.form.noAccount}{" "}
        <Link className="forum-inline-link" href={lp(lang, `${BASE}/register?next=${encodeURIComponent(next)}`)}>
          {t.register}
        </Link>
      </p>
    </>
  );
}
