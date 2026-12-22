import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";
import { PageHeader } from "@/components/os/PageHeader";
import { RESTRICTED, downloadCopy } from "@/content/download";
import { EULA_PATH, RESTRICTED_PATH } from "@/content/eula";
import { alternates, getLang, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const c = downloadCopy(lang);
  return { title: c.listTitle, description: c.listLede, alternates: alternates(lang, RESTRICTED_PATH) };
}

export default async function RestrictedPage({ params }: Props) {
  const lang = await getLang(params);
  const c = downloadCopy(lang);
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.listTitle} lede={c.listLede} />
      <p className="section-sub" style={{ marginBottom: 20 }}>
        {c.listUpdated} · <Link href={lp(lang, EULA_PATH)}>{c.openFull}</Link> ·{" "}
        <Link href={lp(lang, "/elara-os/download")}>{c.backToDownload}</Link>
      </p>
      <GlassPanel className="topic-card" variant="subtle">
        <p>{c.listWhy}</p>
        <ul className="bullets">
          {RESTRICTED.map((r) => (
            <li key={r.code}>
              <strong>{r.name[lang]}</strong> ({r.code})
              {r.law ? ` · ${r.law}` : null}
              {r.reason ? ` · ${r.reason[lang]}` : null}
              {r.effective ? ` · ${r.effective[lang]}` : null}
            </li>
          ))}
        </ul>
        <p>{c.listIp}</p>
        <p>{c.listChanges}</p>
      </GlassPanel>
    </>
  );
}
