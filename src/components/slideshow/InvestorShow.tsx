"use client";

import { INV_AUDIO_DIR, INV_SECONDS, invSlides } from "@/content/slideshow/investors-1";
import type { Lang } from "@/i18n/config";
import { InvestorScene } from "./InvestorScenes";
import { Slideshow, type ShowConfig } from "./Slideshow";

/* English only for now: every page language plays the English slides and clips. */
export function InvestorShow({ lang }: { lang: Lang }) {
  const show: ShowConfig = {
    title: "Investor & Partnership Information",
    slides: invSlides,
    enSlides: invSlides,
    audioDir: INV_AUDIO_DIR,
    seconds: INV_SECONDS,
    Scene: InvestorScene,
  };
  return <Slideshow lang={lang} show={show} />;
}
