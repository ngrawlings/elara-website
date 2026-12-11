import type { Metadata } from "next";
import { PitchShow } from "@/components/slideshow/PitchShow";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Elara in Four Minutes",
    description: "A short introduction to the Elara platform: the computer and its security, Elara Computers, and the future plans for a chip for native Elara Parallel Assembly execution.",
  },
  es: {
    title: "Elara en cuatro minutos",
    description: "Una breve introducción a la plataforma Elara: el ordenador y su seguridad, Elara Computers y los planes de futuro para un chip de ejecución nativa de Elara Parallel Assembly.",
  },
  de: {
    title: "Elara in vier Minuten",
    description: "Eine kurze Einführung in die Elara-Plattform: der Computer und seine Sicherheit, Elara Computers und die Zukunftspläne für einen Chip zur nativen Ausführung von Elara Parallel Assembly.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/slideshow/elara-introduction"),
    openGraph: { title: t.title, description: t.description, siteName: "Elara", type: "website", url: lp(lang, "/slideshow/elara-introduction") },
  };
}

export default async function PitchSlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return <PitchShow lang={lang} />;
}
