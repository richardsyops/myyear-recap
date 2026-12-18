# MyYear

A private, offline-first yearbook for the moments, milestones and people that make a year yours. Built with React, TypeScript, Vite, Tailwind CSS, IndexedDB and Workbox.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Production build

```bash
npx tsc --noEmit
npm run build
npm run preview
```

## Features

- IndexedDB persistence with one-time migration from the previous localStorage release.
- Memory capture, client-side image compression, search, category filtering, editing and deletion.
- Five-slide Wrapped story with keyboard navigation, tap navigation and autoplay.
- Chronological, print-ready yearbook and downloadable Story/Square PNG share cards.
- JSON backup and restore, sample-year preview, dark/light paper themes and install guidance.
- Offline PWA shell with automatic service-worker updates.

## Privacy

Memories and compressed photos remain in browser storage. There is no account or remote data collection. Export JSON backups regularly; imports are validated before replacing the current yearbook.

## Deployment

Vercel serves the production build with SPA rewrites and service-worker/manifest cache headers. Pushes to `main` are deployed through the connected Vercel Git integration.
