# MyYear

A private, offline-first yearbook for the moments, milestones and people that make a year yours. Built with React, TypeScript, Vite, Tailwind CSS, IndexedDB and Workbox.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Quality checks

```bash
npx tsc --noEmit
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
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

Vercel is configured with SPA rewrites and service-worker/manifest cache headers. GitHub Actions runs type checking, the production build and Playwright end-to-end tests on pushes and pull requests to `main`.
