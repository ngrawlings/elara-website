import type { Metadata } from "next";
import { ArchSubNav } from "@/components/arch/ArchSubNav";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";
import { getLang, type Lang } from "@/i18n/config";

const copy = {
  en: {
    title: "Architecture",
    template: "%s · Elara Architecture",
    description:
      "How the Elara Parallel Assembly (EPA) virtual machine works: execution model, instruction set, memory, messaging, security, language and silicon status.",
  },
  es: {
    title: "Arquitectura",
    template: "%s · Arquitectura de Elara",
    description:
      "Cómo funciona la máquina virtual Elara Parallel Assembly (EPA): modelo de ejecución, conjunto de instrucciones, memoria, mensajería, seguridad, lenguaje y estado del silicio.",
  },
  de: {
    title: "Architektur",
    template: "%s · Elara-Architektur",
    description:
      "Wie die virtuelle Maschine Elara Parallel Assembly (EPA) funktioniert: Ausführungsmodell, Befehlssatz, Speicher, Nachrichten, Sicherheit, Sprache und Stand des Siliziums.",
  },
} satisfies Record<Lang, { title: string; template: string; description: string }>;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const t = copy[await getLang(params)];
  return { title: { default: t.title, template: t.template }, description: t.description };
}

export default async function ArchitectureLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await getLang(params);
  return (
    <>
      <Navigation lang={lang} />
      <main className="section-shell os-page">
        <ArchSubNav lang={lang} />
        {children}
      </main>
      <Footer lang={lang} />
    </>
  );
}
