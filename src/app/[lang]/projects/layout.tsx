import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";
import { getLang } from "@/i18n/config";
import { requireInternal } from "@/lib/pm/access";

/* The internal project tracker. Everything below this layout is for internal developers only. */

export const metadata: Metadata = {
  title: { default: "Projects", template: "%s · Projects · Elara" },
  robots: { index: false, follow: false },
};

export default async function ProjectsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  await requireInternal(); // each page and action checks again
  return (
    <>
      <Navigation lang={lang} />
      <main className="section-shell os-page pm-page">{children}</main>
      <Footer lang={lang} />
    </>
  );
}
