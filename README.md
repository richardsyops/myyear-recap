# MyYear — Your year, in moments

A private, local-first personal yearbook. Add memories, attach compressed photos, browse an automatically generated year recap, and export a share card.

## Run locally
Requires Node.js 20+.

\`\`\`bash
npm install
npm run check
npm run test:e2e
npm run build
node scripts/serve.mjs dist
\`\`\`

Open http://127.0.0.1:4173.

## Product views
- Memories: create, edit, delete, categorise and attach compressed images.
- Wrapped Story: five generated slides, segmented progress, keyboard and touch-zone navigation.
- Year Bento: category/month filtering and data-derived memory cards.
- Share Card: 9:16 or square layouts, three themes and high-resolution PNG export.

## Privacy and backups
Memories and compressed images are stored in this browser's localStorage. No account, remote sync, or server upload is provided. Export JSON regularly; import replaces the current yearbook after confirmation. Clear browser storage only after exporting a backup.

## Quality checks
- \`npm run typecheck\` — JavaScript syntax preflight (this project has no TypeScript source).
- \`npm run lint\` — ESLint.
- \`npm test\` — Vitest state and calculation tests.
- \`npm run test:e2e\` — Chromium Playwright workflows.
- \`npm run build\` — static production build to \`dist/\`.

This is a local-first personal product, not a cloud-backed account service.
