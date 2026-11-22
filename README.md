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
