"use client";

import { INV_AUDIO_DIR, INV_SECONDS, INV_SECONDS_DE, INV_SECONDS_ES, invSlides, invSlidesDe, invSlidesEs } from "@/content/slideshow/investors-1";
import type { Lang } from "@/i18n/config";
import { InvestorScene } from "./InvestorScenes";
import { Slideshow, type ShowConfig } from "./Slideshow";

const title: Record<Lang, string> = {
  en: "Investor & Partnership Information",
  es: "Información para inversores y socios",
  de: "Informationen für Investoren und Partner",
};

/* Each slide plays its clip in the page language if it exists, else the English clip, else captions on a timer. */
export function InvestorShow({ lang }: { lang: Lang }) {
  const show: ShowConfig = {
    title: title[lang],
    slides: { en: invSlides, es: invSlidesEs, de: invSlidesDe }[lang],
    enSlides: invSlides,
    audioDir: INV_AUDIO_DIR,
    seconds: { en: INV_SECONDS, es: INV_SECONDS_ES, de: INV_SECONDS_DE }[lang],
    Scene: InvestorScene,
  };
  return <Slideshow lang={lang} show={show} />;
}
