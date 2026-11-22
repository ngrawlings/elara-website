import type { Lang } from "@/i18n/config";
import { AUDIO_DIR, NARRATED_SECONDS, slides as slidesEn } from "./security-1";
import { NARRATED_SECONDS_ES, slidesEs } from "./security-1-es";

export { AUDIO_DIR };
export type { Slide } from "./security-1";

export const slidesByLang: Record<Lang, typeof slidesEn> = { en: slidesEn, es: slidesEs };

/** Runtime of the recorded narration, in seconds. */
export const narratedSeconds = (lang: Lang) => (lang === "es" ? NARRATED_SECONDS_ES : NARRATED_SECONDS);
