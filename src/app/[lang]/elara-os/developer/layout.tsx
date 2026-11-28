import { DevSideNav } from "@/components/dev/DevSideNav";
import { devContent } from "@/content/developer";
import { getLang } from "@/i18n/config";

export default async function DeveloperLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await getLang(params);
  const pages = devContent(lang).devPages.map(({ slug, nav, group }) => ({ slug, nav, group }));
  return (
    <div className="dev-layout">
      <DevSideNav lang={lang} pages={pages} />
      <div className="dev-main">{children}</div>
    </div>
  );
}
