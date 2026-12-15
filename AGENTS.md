# GOLTEX.uy Store — Project Guidelines

## Overview
**GOLTEX.uy** is an e-commerce store for sports jerseys in Uruguay, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

## Package Manager & Workspace Rules
- **Package manager**: Use `pnpm` exclusively (`pnpm-lock.yaml` and `pnpm-workspace.yaml`).
- **Customizations location**: Keep all workspace customizations in `.agents/` and `AGENTS.md`. Do not create or restore `.agent/`, `.claude/`, `.cursor/`, `.gemini/`, or `.github/` skill directories (`pnpm-workspace.yaml` restricts `skills.dirs` to `.agents/skills`).
- **Key scripts**:
  - `pnpm dev` — Start Next.js dev server on port `3000`
  - `pnpm lint` — Run TypeScript typecheck (`tsc --noEmit`)
  - `pnpm build` — Build production bundle
  - `pnpm start` — Start production server

## Architecture & Key Paths
- `src/app/` — Next.js App Router pages (`/`, `/producto/[slug]`, `/carrito`, `/mis-compras`, `/ingresar`, `/mi-cuenta`, `/admin`), `layout.tsx`, and `globals.css`.
- `src/components/` — UI components and client views (`StoreShell`, `Header`, `CatalogSection`, `ProductCard`, `ProductDetailView`, `CartCheckoutView`, `OrdersView`, `AdminView`, etc.).
- `src/context/StoreContext.tsx` — Global store state (cart, orders, auth/account, shipping).
- `src/hooks/useLocalStorage.ts` — SSR-safe `localStorage` persistence hook.
- `src/services/catalogService.ts` — Product catalog, sizes, and payment/shipping data.
- `src/utils/formatters.ts` — Uruguayan peso (`$U`) formatting, installment calculations, and shipping helpers.

## Domain & Code Conventions
- **Locale & Copy**: Keep user-facing UI copy in natural Uruguayan Spanish (`es-UY`), prices in `$U`, and shipping logic aligned with Uruguay's 19 departments.
- **SSR Hydration**: Client state backed by `localStorage` must remain hydration-safe (avoid reading `window`/`localStorage` during initial SSR render).
- **TypeScript**: Keep `pnpm lint` (`tsc --noEmit`) passing with zero errors before finishing any code change.
- **Images**: `next.config.ts` sets `images.unoptimized: true`; keep local catalog/campaign assets under `public/` or `src/assets/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
