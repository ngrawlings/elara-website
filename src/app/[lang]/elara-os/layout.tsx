import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";
import { OsSubNav } from "@/components/os/OsSubNav";
import { getLang, type Lang } from "@/i18n/config";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

const en = {
  title: "Elara OS",
  template: "%s · Elara OS",
  description:
    "Elara OS: an authority-based operating system with a native glass desktop, a full app set and a command line, built on the Elara worker model.",
};

const copy = {
  en,
  es: {
    title: "Elara OS",
    template: "%s · Elara OS",
    description:
      "Elara OS: un sistema operativo basado en autoridades, con un escritorio de cristal nativo, un conjunto completo de aplicaciones y una línea de comandos, construido sobre el modelo de workers de Elara.",
  },
  de: {
    title: "Elara OS",
    template: "%s · Elara OS",
    description:
      "Elara OS: ein befugnisbasiertes Betriebssystem mit nativem Glas-Desktop, vollständigem App-Angebot und Kommandozeile, aufgebaut auf dem Worker-Modell von Elara.",
  },
} satisfies Record<Lang, typeof en>;

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = await getLang(params);
  const c = copy[lang];
  return {
    title: { default: c.title, template: c.template },
    description: c.description,
  };
}

export default async function ElaraOsLayout({ children, params }: Props) {
  const lang = await getLang(params);
  return (
    <>
      <Navigation lang={lang} />
      <main className="section-shell os-page">
        <OsSubNav lang={lang} />
        {children}
      </main>
      <Footer lang={lang} />
    </>
  );
}
