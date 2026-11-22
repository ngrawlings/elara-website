# Elara

The Elara website: a Next.js (App Router) site with the project overview and the Elara OS section (apps, user guide, commands, platform).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
./scripts/deploy.sh   # sync, build and restart on the server
```

- Logos live in `public/images/`; the favicon and app icons are `src/app/icon.png`, `apple-icon.png` and `favicon.ico`.
- Elara OS content is data in `src/content/elara-os/`.
- Architecture content is data in `src/content/architecture/`.

## Languages

English is served at the root and Spanish under `/es`. Pages live in `src/app/[lang]`; `next.config.ts` rewrites unprefixed URLs to `/en/…` and redirects direct `/en/…` addresses back to the unprefixed form (a `proxy.ts` rewrite broke behind nginx, so keep it in the config). Helpers are in `src/i18n/config.ts` (`lp()` adds the language prefix to a link, `alternates()` gives canonical and hreflang metadata).

- Page text that lives in components is a `copy` object per language next to the component.
- Spanish content data mirrors the English data in `es/` folders (`src/content/*/es/`), same exports and structure; the build fails if the two sets of slugs differ.
- The slide show has English and Spanish narration: `public/audio/vo1/vo1-slide-NN.mp3` and `vo1-es-slide-NN.mp3`. Sentence texts and start times are in `src/content/slideshow/security-1.ts` and `security-1-es.ts`; scene text for Spanish is in `src/components/slideshow/scenes-es.ts`.
- The Spanish is written for Spain (ordenador, «tú»). Text the real Elara OS interface shows (app names, menu labels, commands) stays in English.

## Interesting facts: "Who was Elara?"

A narrated three-minute slide show on the Greek myth behind the name, at `/slideshow/elara` and linked from the footer as "Interesting facts". It is narrated in English and Spanish (`/es/slideshow/elara`, footer link "Curiosidades").

- One audio file per language, `public/audio/myth/elara-greek-mythology.mp3` and `elara-mitologia-griega.mp3`; the scripts are `narration/elara-myth-en.md` and `elara-myth-es.md` (same 36 sentences, so one set of scene cues serves both).
- `src/content/slideshow/elara-myth.ts` (English) and `elara-myth-es.ts` hold the ten chapters and the start time of every sentence; on-picture labels are translated in `src/components/slideshow/myth-es.ts`. The pictures in `src/components/slideshow/MythScenes.tsx` are cued to sentence numbers, so re-timing a new recording means editing that one file.
- The player is `MythShow.tsx`: it follows the audio clock, so seeking by chapter keeps the pictures in step. `?still=<chapter>@<seconds>` freezes one frame for checking a scene without audio.
- Fonts are Cinzel and Cormorant Garamond through `next/font/google` (downloaded at build time and served from the site).
