import type { Metadata } from "next";
import { InvestorShow } from "@/components/slideshow/InvestorShow";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Investor & Partnership Information",
    description: "The Elara ecosystem of cooperating enterprises, the risk and reward of each, and the current partnership opportunity with Elara Computers.",
  },
  es: {
    title: "Información para inversores y socios",
    description: "El ecosistema Elara de empresas que cooperan, el riesgo y la recompensa de cada una y la oportunidad actual de colaboración con Elara Computers.",
  },
  de: {
    title: "Informationen für Investoren und Partner",
    description: "Das Elara-Ökosystem kooperierender Unternehmen, Risiko und Chancen jedes einzelnen und die aktuelle Partnerschaftsmöglichkeit mit Elara Computers.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/slideshow/investors"),
    openGraph: { title: t.title, description: t.description, siteName: "Elara", type: "website", url: lp(lang, "/slideshow/investors") },
  };
}

export default async function InvestorSlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return <InvestorShow lang={lang} />;
}
