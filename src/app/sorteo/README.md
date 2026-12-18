# Sorteo Route

## Overview
App Router page for `/sorteo` that loads live giveaway participant count, campaign closure state, and up to 3 featured products for `<SorteoView />`.

## Interface
- `[page.tsx:dynamic]` — Route segment config set to `'force-dynamic'`
- `[page.tsx:metadata]` — Page metadata with canonical `/sorteo` and OpenGraph `/og-image.png`
- `[page.tsx:SorteoPage]` — Async Server Component querying `prisma.giveawayEntry.count` and `getActiveProducts()`, rendering `<SorteoView />` inside `<Suspense>`
- Subdirectories:
  - `./bases/README.md` — Legal terms and conditions for the giveaway (`/sorteo/bases`)

## Invariants
- `[page.tsx:dynamic]` — Always dynamically rendered (`'force-dynamic'`)
- `[page.tsx:SorteoPage]` — Falls back gracefully to `SORTEO_CONFIG.baseParticipantsCount` and `[]` if database queries fail

## Side Effects
- `[page.tsx:SorteoPage]` — Queries `prisma.giveawayEntry.count` and `getActiveProducts()`

## Verification
- Run: `pnpm test`
