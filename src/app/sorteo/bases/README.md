# Sorteo Bases Legal Route

## Overview
App Router static legal page for `/sorteo/bases` presenting the official terms and conditions of the Reyes 2027 giveaway.

## Interface
- `[page.tsx:metadata]` — Page metadata with canonical `/sorteo/bases` and OpenGraph configuration
- `[page.tsx:SorteoBasesPage]` — Server Component rendering the 10-section terms and conditions article using `SORTEO_CONFIG`, `CONTACT_EMAIL`, and `LOGISTICS_AGENCIES`

## Invariants
- None

## Side Effects
- None

## Verification
- Run: `pnpm test`
