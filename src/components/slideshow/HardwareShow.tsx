"use client";

import { HW_AUDIO_DIR, HW_SECONDS, HW_SECONDS_DE, HW_SECONDS_ES, hwSlides, hwSlidesDe, hwSlidesEs } from "@/content/slideshow/hardware-1";
import type { Lang } from "@/i18n/config";
import { HardwareScene } from "./HardwareScenes";
import { Slideshow, type ShowConfig } from "./Slideshow";

/* Each slide plays its clip in the page language if it exists, else the English clip, else captions on a timer. */
const title: Record<Lang, string> = { en: "Beyond Hardware Trust", es: "Más allá de la confianza en el hardware", de: "Jenseits des Hardware-Vertrauens" };

export function HardwareShow({ lang }: { lang: Lang }) {
  const show: ShowConfig = {
    title: title[lang],
    slides: { en: hwSlides, es: hwSlidesEs, de: hwSlidesDe }[lang],
    enSlides: hwSlides,
    audioDir: HW_AUDIO_DIR,
    seconds: { en: HW_SECONDS, es: HW_SECONDS_ES, de: HW_SECONDS_DE }[lang],
    Scene: HardwareScene,
  };
  return <Slideshow lang={lang} show={show} />;
}
