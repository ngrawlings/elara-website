import type { Metadata } from "next";
import Link from "next/link";
import { LegalSections } from "@/components/LegalSections";
import { PageHeader } from "@/components/os/PageHeader";
import { downloadCopy } from "@/content/download";
import { EULA_PATH, RESTRICTED_PATH, eulaFor } from "@/content/eula";
import { alternates, getLang, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const p = eulaFor(lang);
  return { title: p.title, description: p.lede, alternates: alternates(lang, EULA_PATH) };
}

export default async function LicencePage({ params }: Props) {
  const lang = await getLang(params);
  const p = eulaFor(lang);
  const c = downloadCopy(lang);
  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
      <p className="section-sub" style={{ marginBottom: 20 }}>
        {p.updated} · <Link href={lp(lang, RESTRICTED_PATH)}>{c.readList}</Link> ·{" "}
        <Link href={lp(lang, "/elara-os/download")}>{c.backToDownload}</Link>
      </p>
      <LegalSections page={p} />
    </>
  );
}
