# MyYear — Product Specification

## Product
MyYear turns a person's memories, milestones and reflections into a private, visually compelling annual recap that can be shared selectively.

## Target users
Individuals, families, creators and friend groups who want to preserve and reflect on a year.

## MVP journey
Create an account → create a yearbook → add milestones and memories → attach photos → organise entries by month/category → generate a recap → choose privacy settings → share a public read-only link or export a recap.

## MVP modules
1. Authentication and profile
2. Yearbooks and configurable date ranges
3. Memory entries with title, date, story, tags and optional media
4. Milestone categories and timeline
5. Recap editor with reorderable sections
6. Generated statistics based only on user-entered data
7. Share controls: private, unlisted link, public
8. Responsive recap presentation and export-ready print layout
9. Account export and deletion

## Core data model
User, Profile, Yearbook, Memory, MemoryMedia, Tag, MemoryTag, RecapSection, ShareLink.

## Privacy and safety
Yearbooks are private by default. Use private object storage and short-lived signed media URLs. Public shares must expose only explicitly selected content. Share links must be revocable. Validate file type and size, strip unsafe metadata where feasible, and provide deletion controls.

## Suggested stack
Next.js, TypeScript, Tailwind, PostgreSQL/Supabase Auth, private object storage, image processing worker, Vitest and Playwright.

## Non-goals for MVP
No automatic access to private social accounts, email inboxes or device photo libraries. No unsupported claims about music listening or screen time. No public social feed.

## Acceptance criteria
- Users can create, edit, reorder and delete memories.
- Recap metrics are reproducible from saved entries.
- Private content never appears in public share routes.
- Media upload validates type and size.
- Share links can be revoked.
- Mobile recap is accessible and shareable.
