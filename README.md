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

English is served at the root and Spanish under `/es`. Pages live in `src/app/[lang]`; `src/proxy.ts` rewrites unprefixed URLs to `/en/…` and redirects direct `/en/…` addresses back to the unprefixed form. Helpers are in `src/i18n/config.ts` (`lp()` adds the language prefix to a link, `alternates()` gives canonical and hreflang metadata).

- Page text that lives in components is a `copy` object per language next to the component.
- Spanish content data mirrors the English data in `es/` folders (`src/content/*/es/`), same exports and structure; the build fails if the two sets of slugs differ.
- The slide show has English and Spanish narration: `public/audio/vo1/vo1-slide-NN.mp3` and `vo1-es-slide-NN.mp3`. Sentence texts and start times are in `src/content/slideshow/security-1.ts` and `security-1-es.ts`; scene text for Spanish is in `src/components/slideshow/scenes-es.ts`.
- The Spanish is written for Spain (ordenador, «tú»). Text the real Elara OS interface shows (app names, menu labels, commands) stays in English.
