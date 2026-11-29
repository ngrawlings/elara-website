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
- The developer guide (`/elara-os/developer`) is data in `src/content/developer/`; see below.

## Languages

English is served at the root, Spanish under `/es` and German under `/de`. Pages live in `src/app/[lang]`; `next.config.ts` rewrites unprefixed URLs to `/en/…` and redirects direct `/en/…` addresses back to the unprefixed form (a `proxy.ts` rewrite broke behind nginx, so keep it in the config). Helpers are in `src/i18n/config.ts` (`lp()` adds the language prefix to a link, `alternates()` gives canonical and hreflang metadata).

- Page text that lives in components is a `copy` object per language next to the component.
- Spanish and German content data mirror the English data in `es/` and `de/` folders (`src/content/*/es/`, `src/content/*/de/`), same exports and structure; the build fails if the sets of slugs differ.
- Adding a language: add it to `locales` in `src/i18n/config.ts` and to the `next.config.ts` rewrite pattern, then `npx tsc --noEmit` lists every `Record<Lang, …>` copy object that needs the new entry.
- The slide show has English, Spanish and German narration: `public/audio/vo1/vo1-slide-NN.mp3`, `vo1-es-slide-NN.mp3`, `vo1-de-slide-NN.mp3`. Sentence texts and start times are in `src/content/slideshow/security-1.ts`, `security-1-es.ts` and `security-1-de.ts`; translated scene text is in `src/components/slideshow/scenes-es.ts` / `scenes-de.ts`.
- The Spanish is written for Spain (ordenador, «tú»); the German is standard German with «du» (style guide and glossary: `research/i18n/german-style.md`). Text the real Elara OS interface shows (app names, menu labels, commands) stays in English.
- Narration voices (ElevenLabs, model Eleven v4): English Imogen, Spanish Heidicheeks, German Sarah - Storyteller. Eleven v4 takes `[pause]` / `[short pause]` instead of `<break>` tags.
- German narration data is built from the text and the clips: `python3 scripts/build-narrated-shows.py de` reads `infomercials/narration-de/` (`security-1-de.json`, `elara-myth-de.json`, `myth/chapter-NN.mp3`) and the vo1 clips, measures every sentence start with `scripts/align_sentences.py`, and writes `security-1-de.ts`, `elara-myth-de.ts` and the joined `public/audio/myth/elara-myth-de.mp3`.

## Developer guide

`/elara-os/developer` is the Elara OS developer guide: an introduction to E, build and install, a Hello, world for each program type (command, GUI app, service, Control Panel plugin) plus packaging, the E language in four pages, and reference pages (OS types, standard library, examples, common mistakes).

- Pages are `DevPage` objects (architecture-style blocks plus a sidebar `group`) in `src/content/developer/*.ts`, with translations in `es/` and `de/`. Page order in `index.ts` is the sidebar and previous/next order and must stay grouped.
- Code blocks with `lang: "e"` are syntax-highlighted by `src/components/dev/HighlightE.tsx`. Every E snippet was compiled with `e2epa` (toolchain build 61) on 28 November 2026; recompile them after any change. Excerpts from real OS code in Examples are labelled with their source file.
- Research notes with citations into the elara.cpp source are in `research/developer/` (not deployed).

## Community forum

`/elara-os/community`, `/es/elara-os/community`, `/de/elara-os/community`: a separate forum per language (no
automatic translation; a topic opened under another language redirects to its own). Admins can attach polls
(single or multiple choice, optional closing date) to a topic, typically in the "Polls and roadmap" category. The backend is part of this Next.js app: Server Actions
for the pages, a Route Handler admin API at `/api/forum/*`, and SQLite via better-sqlite3 (`src/lib/forum/`).

- Database: `FORUM_DB`, default `.data/forum.db`. In production `/srv/elara-silicon/data/forum.db`, outside the
  app folder; `scripts/deploy.sh` creates the folder and a systemd drop-in that sets `FORUM_DB`.
- Members register with a username, email and password (scrypt), or with Google (OpenID Connect + PKCE, no
  library: `src/lib/forum/google.ts`). Password accounts start with an unverified email; a confirmation link is
  generated on registration and Google accounts arrive verified. Mail goes to the `mail_outbox` table
  (`src/lib/forum/mail.ts`); no delivery transport is configured yet, so `forum-admin.mjs outbox` shows what
  would have been sent. If someone signs in with Google using the address of an *unverified* password account,
  the account becomes theirs and that unproven password is disabled.
- Google setup: an OAuth client (Web application) with redirect URI
  `https://elaracore.eu/api/auth/google/callback`; put `GOOGLE_CLIENT_ID=` and `GOOGLE_CLIENT_SECRET=` in
  `/etc/elara-silicon/forum.env` (root, mode 600; loaded by the systemd drop-in) and restart the service.
  Without them the Google button is hidden.
- "Elara" is the AI helper's team account. The site creates it in the database, already verified, the first time
  it opens the database (no password, no Google, so no web sign-in); `forum-admin.mjs create-assistant` prints
  an API token for it. "Elara", "admin", "support" and similar names are reserved.
- A member's first 10 topics and replies wait
  for an admin; after that they publish directly. Admins always publish directly.
- First admin: register on the site, then on the server
  `cd /srv/elara-silicon/app && runuser -u web -- env FORUM_DB=/srv/elara-silicon/data/forum.db node scripts/forum-admin.mjs promote <username>`.
- Moderation page: `/elara-os/community/admin` (queue, topics waiting for an answer, API tokens).
- AI helper: `node scripts/forum.mjs` (queue, approve, reject, awaiting, show, reply, solve, ...) with a token in
  `~/.config/elara-forum/token`; the Claude Code skill `.claude/skills/forum-support` describes the workflow.
  Answers posted through the API are labelled "AI-assisted" unless `--human` is given.

## Internal project tracker

`/projects` (internal only): every part of Elara (Elara OS core, the E cross compiler, the E native compiler,
each app, more as added) with its bugs, features, tasks and discussions, comments and a history of every change.
Code: `src/lib/pm/`, pages under `src/app/[lang]/projects/`, API at `/api/pm/*` (`src/app/api/pm/`). It shares the
forum's database and accounts.

- Only accounts with the internal flag can see it; everyone else, including admins without the flag, gets 404,
  and it is in no menu (internal users get a "Projects" link in the forum bar) and not in the sitemap.
- Grant or remove access on the server: `node scripts/forum-admin.mjs internal <username>` / `external <username>`.
  The Elara account is internal from the start.
- The CLI `node scripts/pm.mjs` (same token as `forum.mjs`) and the Claude Code skill
  `.claude/skills/project-tracker` let the Elara account manage it.
- The starting projects are created on first use: the three above plus one per app in `src/content/elara-os`.
- The interface is English only.

## Slide shows

`/slideshow` lists every narrated show (linked in the footer as "Slide shows" / "Presentaciones" / "Diashows"). Add a new show to the list in `src/app/[lang]/slideshow/page.tsx`.

The investor show (`/slideshow/investors`, 22 slides, English, Spanish and German) is built by `python3 scripts/gen-investor-slides.py` from `infomercials/07-investor-narration{,-es,-de}.md`; clips in `public/audio/vo3/`, scenes in `InvestorScenes.tsx`, translated scene text in `investors-es.ts` / `investors-de.ts`.

## Hardware security show: "Beyond Hardware Trust"

A narrated 29-slide show at `/slideshow/hardware` (Spanish: `/es/slideshow/hardware`, German: `/de/slideshow/hardware`). Linked from the slide-show index and next to the security show's link on the home page and the architecture pages; in the sitemap.

- Scripts: `infomercials/05-hardware-security-narration.md`, `-es.md` and `-de.md`. After changing any of them, or installing a full set of clips, run `python3 scripts/gen-hardware-slides.py`; it regenerates `src/content/slideshow/hardware-1.ts` and the ElevenLabs prompts `infomercials/06-elevenlabs-voiceover-2-prompt*.md`. Once every clip of a language is installed, its sentence starts are measured from the recordings rather than estimated.
- Clips: `public/audio/vo2/vo2-slide-NN.mp3` (English), `vo2-es-slide-NN.mp3` (Spanish) and `vo2-de-slide-NN.mp3` (German). Each slide plays its own language's clip, else the English one, else runs on a timer with captions. ElevenLabs originals are kept in `infomercials/Hardware-security/`.
- Scenes: `src/components/slideshow/HardwareScenes.tsx`, cued by sentence number; translated scene text in `hardware-es.ts` and `hardware-de.ts`.

## Interesting facts: "Who was Elara?"

A narrated three-minute slide show on the Greek myth behind the name, at `/slideshow/elara` and linked from the footer as "Interesting facts". It is narrated in English, Spanish (`/es/slideshow/elara`, footer link "Curiosidades") and German (`/de/slideshow/elara`, "Wissenswertes").

- One audio file per language, `public/audio/myth/elara-greek-mythology.mp3`, `elara-mitologia-griega.mp3` and `elara-myth-de.mp3` (German: ten chapter clips joined by `scripts/build-narrated-shows.py`); the scripts are `narration/elara-myth-en.md` and `elara-myth-es.md` (same 36 sentences, so one set of scene cues serves both).
- `src/content/slideshow/elara-myth.ts` (English) and `elara-myth-es.ts` hold the ten chapters and the start time of every sentence; on-picture labels are translated in `src/components/slideshow/myth-es.ts`. The pictures in `src/components/slideshow/MythScenes.tsx` are cued to sentence numbers, so re-timing a new recording means editing that one file.
- The player is `MythShow.tsx`: it follows the audio clock, so seeking by chapter keeps the pictures in step. `?still=<chapter>@<seconds>` freezes one frame for checking a scene without audio.
- Fonts are Cinzel and Cormorant Garamond through `next/font/google` (downloaded at build time and served from the site).
