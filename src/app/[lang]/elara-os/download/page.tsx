import type { Metadata } from "next";
import { LegalSections } from "@/components/LegalSections";
import { DownloadGate } from "@/components/os/DownloadGate";
import { PageHeader } from "@/components/os/PageHeader";
import { EDITIONS, downloadCopy } from "@/content/download";
import { EULA_PATH, EULA_VERSION, RESTRICTED_PATH, eulaFor } from "@/content/eula";
import { alternates, getLang, lp } from "@/i18n/config";
import { currentAcceptance, downloadGeo, editionSize } from "@/lib/download";

type Props = { params: Promise<{ lang: string }> };

// Reads this browser's acceptance cookie and which images are on the server, so it renders per request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await getLang(params);
  const c = downloadCopy(lang);
  return { title: c.title, description: c.lede, alternates: alternates(lang, "/elara-os/download") };
}

export default async function DownloadPage({ params }: Props) {
  const lang = await getLang(params);
  const c = downloadCopy(lang);
  const acc = await currentAcceptance();
  const geo = await downloadGeo();
  const editions = EDITIONS.map((e) => ({
    id: e.id,
    name: e.name[lang],
    body: e.body[lang],
    note: e.note?.[lang],
    href: `/api/download/file/${e.file}`,
    size: editionSize(e.file),
  }));
  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title} lede={c.lede} />
      <DownloadGate
        lang={lang}
        geo={geo}
        copy={c}
        version={EULA_VERSION}
        accepted={acc?.version === EULA_VERSION}
        stale={!!acc && acc.version !== EULA_VERSION}
        editions={editions}
        eulaHref={lp(lang, EULA_PATH)}
        listHref={lp(lang, RESTRICTED_PATH)}
        privacyHref={lp(lang, "/privacy#downloads")}
      >
        <LegalSections page={eulaFor(lang)} compact />
      </DownloadGate>
    </>
  );
}
