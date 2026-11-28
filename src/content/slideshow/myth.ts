import type { Lang } from "@/i18n/config";
import { MYTH_AUDIO, MYTH_SECONDS, mythChapters } from "./elara-myth";
import { MYTH_AUDIO_DE, MYTH_SECONDS_DE, mythChaptersDe } from "./elara-myth-de";
import { MYTH_AUDIO_ES, MYTH_SECONDS_ES, mythChaptersEs } from "./elara-myth-es";

/** Audio, length and timed chapters of the "Who was Elara?" show in one language. */
export function mythFor(lang: Lang) {
  return {
    en: { audio: MYTH_AUDIO, seconds: MYTH_SECONDS, chapters: mythChapters },
    es: { audio: MYTH_AUDIO_ES, seconds: MYTH_SECONDS_ES, chapters: mythChaptersEs },
    de: { audio: MYTH_AUDIO_DE, seconds: MYTH_SECONDS_DE, chapters: mythChaptersDe },
  }[lang];
}
