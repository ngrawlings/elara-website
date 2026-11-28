import type { Metadata } from "next";
import { HardwareShow } from "@/components/slideshow/HardwareShow";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Beyond Hardware Trust",
    description: "A narrated slide show on hardware security and communication sovereignty in Elara.",
  },
  es: {
    title: "Más allá de la confianza en el hardware",
    description: "Una presentación narrada sobre la seguridad del hardware y la soberanía de las comunicaciones en Elara.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/slideshow/hardware"),
    /* Unlisted until the narration is approved and recorded. */
    robots: { index: false, follow: false },
    openGraph: { title: t.title, description: t.description, siteName: "Elara", type: "website", url: lp(lang, "/slideshow/hardware") },
  };
}

export default async function HardwareSlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return <HardwareShow lang={lang} />;
}
