import { GuideSidebar } from "@/components/os/GuideSidebar";
import { GROUP_LABEL, guideSidebar } from "@/content/elara-os";
import { getLang, type Lang } from "@/i18n/config";

const en = { usingApps: "Using the apps" };

const copy = {
  en,
  es: { usingApps: "Usar las aplicaciones" },
  de: { usingApps: "Apps nutzen" },
} satisfies Record<Lang, typeof en>;

export default async function UserGuideLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await getLang(params);
  const groups = guideSidebar(lang).map(({ group, links }) => ({
    title: group ? GROUP_LABEL[lang][group] : copy[lang].usingApps,
    links,
  }));
  return (
    <div className="doc-layout">
      <GuideSidebar groups={groups} lang={lang} />
      <div className="doc-article">{children}</div>
    </div>
  );
}
