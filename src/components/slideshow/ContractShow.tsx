"use client";

import { CONTRACT_AUDIO_DIR, CONTRACT_SECONDS, CONTRACT_SECONDS_DE, CONTRACT_SECONDS_ES, contractSlides, contractSlidesDe, contractSlidesEs } from "@/content/slideshow/contract-1";
import type { Lang } from "@/i18n/config";
import { ContractScene } from "./ContractScenes";
import { Slideshow, type ShowConfig } from "./Slideshow";

export const CONTRACT_TITLE: Record<Lang, string> = {
  en: "Elara Contract",
  es: "Elara Contract",
  de: "Elara Contract",
};

/* The slides show the narrated text itself, so captions start off (C or CC turns them on). */
export function ContractShow({ lang }: { lang: Lang }) {
  const show: ShowConfig = {
    title: CONTRACT_TITLE[lang],
    slides: { en: contractSlides, es: contractSlidesEs, de: contractSlidesDe }[lang],
    enSlides: contractSlides,
    audioDir: CONTRACT_AUDIO_DIR,
    seconds: { en: CONTRACT_SECONDS, es: CONTRACT_SECONDS_ES, de: CONTRACT_SECONDS_DE }[lang],
    captionsOff: true,
    finalStill: true,
    Scene: ContractScene,
  };
  return <Slideshow lang={lang} show={show} />;
}
