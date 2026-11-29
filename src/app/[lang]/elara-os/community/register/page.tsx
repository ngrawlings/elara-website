import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/community/Forms";
import { GoogleButton } from "@/components/community/ForumUi";
import { PageHeader } from "@/components/os/PageHeader";
import { googleEnabled } from "@/lib/forum/google";
import { getLang, lp } from "@/i18n/config";
import { APPROVAL_THRESHOLD } from "@/lib/forum/store";
import { BASE, communityCopy } from "../copy";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].pages.registerTitle, robots: { index: false } };
}

export default async function RegisterPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang];
  const next = String((await searchParams).next ?? BASE);
  return (
    <>
      <PageHeader eyebrow={t.title} title={t.pages.registerTitle} lede={t.firstPosts(APPROVAL_THRESHOLD)} />
      {googleEnabled() ? <GoogleButton lang={lang} next={next} /> : null}
      <RegisterForm lang={lang} next={next} />
      <p className="forum-note">
        {t.form.haveAccount}{" "}
        <Link className="forum-inline-link" href={lp(lang, `${BASE}/login?next=${encodeURIComponent(next)}`)}>
          {t.signIn}
        </Link>
      </p>
    </>
  );
}
