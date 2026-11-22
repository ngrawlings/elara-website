import type { Lang } from "@/i18n/config";
import { MYTH_AUDIO, MYTH_SECONDS, mythChapters } from "./elara-myth";
import { MYTH_AUDIO_ES, MYTH_SECONDS_ES, mythChaptersEs } from "./elara-myth-es";

/** Audio, length and timed chapters of the "Who was Elara?" show in one language. */
export function mythFor(lang: Lang) {
  return lang === "es"
    ? { audio: MYTH_AUDIO_ES, seconds: MYTH_SECONDS_ES, chapters: mythChaptersEs }
    : { audio: MYTH_AUDIO, seconds: MYTH_SECONDS, chapters: mythChapters };
}
