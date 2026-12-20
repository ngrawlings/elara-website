import type { Metadata } from "next";
import { ContractShow } from "@/components/slideshow/ContractShow";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Elara Contract",
    description: "Custom business software for virtual Elara phones: design your application free, test it free on two virtual phones, and pay only to deploy it to your business.",
  },
  es: {
    title: "Elara Contract",
    description: "Software empresarial a medida para teléfonos Elara virtuales: diseña tu aplicación gratis, pruébala gratis en dos teléfonos virtuales y paga solo para implantarla en tu empresa.",
  },
  de: {
    title: "Elara Contract",
    description: "Maßgeschneiderte Unternehmenssoftware für virtuelle Elara-Telefone: Entwirf deine Anwendung kostenlos, teste sie kostenlos auf zwei virtuellen Telefonen und zahle erst für den Einsatz in deinem Unternehmen.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/slideshow/elara-contract"),
    openGraph: { title: t.title, description: t.description, siteName: "Elara", type: "website", url: lp(lang, "/slideshow/elara-contract") },
  };
}

export default async function ContractSlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return <ContractShow lang={lang} />;
}
