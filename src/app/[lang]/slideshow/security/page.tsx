import type { Metadata } from "next";
import { Slideshow } from "@/components/slideshow/Slideshow";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy: Record<Lang, { title: string; description: string; og: string }> = {
  en: {
    title: "Why Elara is secure",
    description: "A short animated explanation of how Elara isolates programs by design.",
    og: "A narrated five-minute animation: how Elara keeps programs isolated by design.",
  },
  es: {
    title: "Por qué Elara es segura",
    description: "Una breve explicación animada de cómo Elara aísla los programas por diseño.",
    og: "Una animación narrada de cinco minutos: cómo Elara mantiene los programas aislados por diseño.",
  },
  de: {
    title: "Warum Elara sicher ist",
    description: "Eine kurze animierte Erklärung, wie Elara Programme von Grund auf isoliert.",
    og: "Eine fünfminütige Animation mit Erzählstimme: wie Elara Programme von Grund auf voneinander isoliert hält.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/slideshow/security"),
    openGraph: {
      title: t.title,
      description: t.og,
      siteName: "Elara",
      type: "website",
      url: lp(lang, "/slideshow/security"),
      /* No German share image yet, so German uses the English one. */
      images: [{ url: `/og/security-${lang === "de" ? "en" : lang}.png`, width: 1200, height: 630, alt: t.title }],
    },
  };
}

export default async function SecuritySlideshow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return <Slideshow lang={lang} />;
}
