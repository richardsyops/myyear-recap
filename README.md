# MyYear — Your year, in moments

A private, local-first yearbook built with vanilla HTML, CSS and JavaScript. Capture memories, build a visual timeline, move through a cinematic recap, create share cards and keep backups on your device.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run check
npm run test:e2e
npm run build
node scripts/serve.mjs dist
```

Open http://127.0.0.1:4173.

## Product views

- **Memories:** month-grouped timeline, category badges, quick edit, compressed photos and local-storage usage meter.
- **Wrapped Story:** five data-driven slides, keyboard and touch navigation, swipe gestures, autoplay and animated progress.
- **Year Bento:** dynamic highlight quote, category/month filters, empty-filter recovery and click-to-edit cards.
- **Share Studio:** story/square layouts, three themes, personal sign-off, photo-aware Canvas PNG export and native file sharing where supported.

## Privacy and backups

Memories and compressed photos stay in browser localStorage. No account, remote sync or server upload is used. Browser storage limits vary; export JSON backups regularly. Imports are validated before replacing the current yearbook.

## Quality and deployment

- `npm run check` runs syntax preflight, ESLint, Vitest and the production build.
- `npm run test:e2e` runs Chromium Playwright workflows.
- Pushes to `main` run verification and deploy `dist/` to GitHub Pages only after all checks pass.

Enable GitHub Pages in repository Settings → Pages → Build and deployment → Source: **GitHub Actions**.
