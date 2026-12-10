"use client";

import { PITCH_AUDIO_DIR, PITCH_SECONDS, PITCH_SECONDS_DE, PITCH_SECONDS_ES, pitchSlides, pitchSlidesDe, pitchSlidesEs } from "@/content/slideshow/pitch-1";
import type { Lang } from "@/i18n/config";
import { PitchScene } from "./PitchScenes";
import { Slideshow, type ShowConfig } from "./Slideshow";

/* English in every language until the translations are made (es: "Elara en cuatro minutos", de: "Elara in vier Minuten"). */
const title: Record<Lang, string> = {
  en: "Elara in Four Minutes",
  es: "Elara in Four Minutes",
  de: "Elara in Four Minutes",
};

/* Each slide plays its clip in the page language if it exists, else the English clip, else captions on a timer.
 * There are no Spanish or German slides yet (pitchSlidesEs / pitchSlidesDe are the English ones), so /es and /de
 * play the English narration with English captions. */
export function PitchShow({ lang }: { lang: Lang }) {
  const show: ShowConfig = {
    title: title[lang],
    slides: { en: pitchSlides, es: pitchSlidesEs, de: pitchSlidesDe }[lang],
    enSlides: pitchSlides,
    audioDir: PITCH_AUDIO_DIR,
    seconds: { en: PITCH_SECONDS, es: PITCH_SECONDS_ES, de: PITCH_SECONDS_DE }[lang],
    Scene: PitchScene,
  };
  return <Slideshow lang={lang} show={show} />;
}
