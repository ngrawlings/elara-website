import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/os/PageHeader";
import { getLang, lp } from "@/i18n/config";
import { clientIp, rateLimit } from "@/lib/forum/auth";
import { confirmEmail } from "@/lib/forum/verify";
import { BASE, communityCopy } from "../copy";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ token?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  return { title: communityCopy[lang].verify.title, robots: { index: false } };
}

/** The link in the confirmation email lands here. */
export default async function VerifyPage({ params, searchParams }: Props) {
  const lang = await getLang(params);
  const t = communityCopy[lang].verify;
  const token = String((await searchParams).token ?? "");
  const ok = token && rateLimit(`verify:${await clientIp()}`, 30, 3600_000);
  const result = ok ? confirmEmail(token) : "invalid";
  return (
    <>
      <PageHeader eyebrow={communityCopy[lang].title} title={t.title} lede={t[result]} />
      <p>
        <Link className="button button--primary" href={lp(lang, BASE)}>
          {t.toForum}
        </Link>
      </p>
    </>
  );
}
