import type { Metadata } from "next";
import { MythShow } from "@/components/slideshow/MythShow";
import { alternates, getLang, lp, type Lang } from "@/i18n/config";

const copy: Record<Lang, { title: string; description: string; og: string }> = {
  en: {
    title: "Who was Elara?",
    description: "The Greek myth behind the name: a princess hidden from a goddess, a giant born of the earth, and a small moon that carries her name.",
    og: "A narrated three-minute animation of the Greek myth behind the name Elara.",
  },
  es: {
    title: "¿Quién fue Elara?",
    description: "El mito griego detrás del nombre: una princesa oculta de una diosa, un gigante nacido de la tierra y una pequeña luna que lleva su nombre.",
    og: "Una animación narrada de tres minutos sobre el mito griego que hay detrás del nombre Elara.",
  },
  de: {
    title: "Wer war Elara?",
    description: "Der griechische Mythos hinter dem Namen: eine Prinzessin, vor einer Göttin versteckt, ein Riese, aus der Erde geboren, und ein kleiner Mond, der ihren Namen trägt.",
    og: "Eine dreiminütige Animation mit Erzählstimme über den griechischen Mythos hinter dem Namen Elara.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await getLang(params);
  const t = copy[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/slideshow/elara"),
    openGraph: {
      title: t.title,
      description: t.og,
      siteName: "Elara",
      type: "website",
      url: lp(lang, "/slideshow/elara"),
      /* No German share image yet, so German uses the English one. */
      images: [{ url: `/og/elara-myth-${lang === "de" ? "en" : lang}.png`, width: 1200, height: 630, alt: t.title }],
    },
  };
}

export default async function ElaraMythShow({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await getLang(params);
  return <MythShow lang={lang} />;
}
