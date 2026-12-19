# Design System: GOLTEX.uy Store

Design system extracted from the **GOLTEX.uy** Next.js 16 + Tailwind CSS v4 codebase (`src/app/globals.css`, `src/app/layout.tsx`, and storefront components). GOLTEX.uy is an e-commerce store for football jerseys in Uruguay, styled in Uruguayan Spanish (`es-UY`) with prices in `$U`.

## 1. Visual Theme & Atmosphere

Bright, crisp athletic e-commerce built around **Uruguay Celeste** (`#24B3F0`) and **Pitch Near-Black** (`#0B0D10`) over a cool stadium-sky canvas (`#EEF2F6`). The aesthetic blends editorial sports-kit photography (high-contrast dark hero banners and dual league campaigns) with clean, high-legibility white retail cards, subtle `1px` borders, layered ambient shadows, and tabular numeric pricing for Uruguayan pesos (`$U`).

- **Surface polarity**: Cool light canvas (`#EEF2F6`) with crisp white surfaces (`#FFFFFF`) and dark pitch editorial accents (`#0B0D10` / `#1A1D21`) for heroes and overlays.
- **Density**: Structured retail catalog density — compact top header (`64px`), generous section rhythm (`32px–40px`), and scannable 4-column product grids on desktop.
- **Motion language**: Smooth spring-like deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`), subtle `-4px` card lift on hover, kinetic split-text header hovers, and full `prefers-reduced-motion` support.

## 2. Color Palette & Roles

### Primary Foundation
- **Canvas Cool Gray-Blue (`#EEF2F6`)**: Root page background providing cool contrast beneath white cards.
- **Surface White (`#FFFFFF`)**: Primary container surface for product cards, purchase boxes, modals, footer, and form panels.
- **Surface Elevated (`#F8FAFC`)**: Subtle elevated panels, dropdown inputs, and hover states.
- **Surface Subtle (`#F1F5F9`)**: Secondary button fills, muted chip backgrounds, and icon wells.
- **Pitch Black (`#0B0D10`)**: Near-black primary ink, hero backdrops, and high-contrast text on Celeste buttons/header.
- **Pitch Soft (`#1A1D21`)**: Dark editorial cards and overlay surfaces.
- **Pitch Muted (`#3A3F47`)**: Secondary dark gradient endpoint and muted ink on light tones.

### Accent & Interactive (Uruguay Celeste System)
- **Uruguay Celeste (`#24B3F0`)**: Core brand color — sticky top header background, primary CTA fill (`btn-primary` / `variant="celeste"`), favorite heart active fill, and hero progress accents.
- **Celeste Deep (`#0284C7`)**: Pressed/hover brand state, primary `Button` default fill (with `#FFFFFF` text), inline links, trust icons, and focus ring outlines.
- **Celeste Ink (`#0369A1`)**: High-contrast text and hover shade on light Celeste fills.
- **Celeste Soft (`#E0F4FD`)**: Subtle tinted icon containers, text selection highlight, and radial product-card hover glow.
- **Celeste Glow (`#7DD3FC`)**: Soft focus halo (`0 0 0 3px rgba(36, 179, 240, 0.35)`).

### Typography & Text Hierarchy
- **Primary Ink (`#0B0D10`)**: Headlines, product titles, prices, and primary labels.
- **Secondary Slate (`#52606D`)**: Supporting descriptions, subtitles, ratings metadata, and ghost button text.
- **Tertiary Slate (`#64748B`)**: Team/season eyebrow metadata, struck-through original prices, placeholders, and helper captions.
- **Border Subtle (`#E2E8F0`)**: `1px` card outlines, section dividers, and FAQ accordions.
- **Border Default (`#CBD5E1`)**: Form inputs, secondary buttons, and scrollbar thumbs.

### Functional States
- **Grass Green (`#00A650`) on Grass Soft (`#D1FADF`)**: Free shipping, Full delivery badges, stock confirmation, and checkout success states.
- **Sand Gold (`#D97706`) on Sand Soft (`#FEF3C7`)**: Discount percentage badges (`% OFF`), warnings, and special edition callouts.
- **Clay Orange-Red (`#E85D24`) on Clay Soft (`#FFEDD5`)**: Urgent badges (`Oferta del día`), destructive actions (`btn-danger`), and validation errors.

## 3. Typography Rules

- **Primary Sans — `Plus Jakarta Sans`** (`400`, `500`, `600`, `700`, `800`, OpenType stylistic features `cv02`, `cv03`, `cv04`, `cv11`, `ss01`): All UI copy, navigation, product titles, pricing, forms, and footer content.
- **Display Condensed — `Barlow Condensed`** (`700`, `800`): Uppercase editorial section headings (e.g. *OFERTAS DE LA SEMANA*, *TODAS LAS CAMISETAS*), hero campaign headlines, and bold promotional banners.
- **Monospace**: `ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace` for order codes and technical values.
- **Tabular Numerals**: `.tabular-nums` (`font-variant-numeric: tabular-nums`) enforced on all `$U` prices, struck-through original prices, counts, stock numbers, and ratings.
- **Fluid Scale (`clamp`)**:
  - `4xl` Display: `40px–64px` (`clamp(2.5rem, 2rem + 2.5vw, 4rem)`), bold uppercase `Barlow Condensed`.
  - `3xl` Hero Title: `32px–48px` (`clamp(2rem, 1.7rem + 1.5vw, 3rem)`).
  - `2xl` Section Heading: `24px–32px` (`clamp(1.5rem, 1.35rem + 0.75vw, 2rem)`), `700` weight, tight tracking.
  - `xl` Subheading: `20px–24px` (`clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem)`), `600–700` weight.
  - `lg` Price / Feature Title: `17px–18px`.
  - `base` Body Copy: `15px–16px`, `400` weight, `1.5` line-height.
  - `sm` Card Title / Controls: `13px–14px`, `400–600` weight (`1.35` line-height on 2-line product titles).
  - `xs` Eyebrows / Badges / Metadata: `11px–12px`, `500–700` weight.

## 4. Component Stylings

- **Sticky Brand Header**: Full-width `bg-[#24B3F0]` bar (`64px` height, `max-w-[1200px]` inner container), `border-b border-[#0B0D10]/10`, subtle scroll shadow (`0 12px 32px -12px rgba(11, 13, 16, 0.3)`), circular white-backed GOLTEX emblem + italic white/pitch wordmark (`GOLTEX.uy`), department location selector, nav links with animated SVG curve underline, and action icons (favorites, orders, cart badge, account).
- **Buttons**:
  - **Primary Celeste (`.btn-primary` / `variant="celeste"`)**: `#24B3F0` fill, `#0B0D10` bold text, `8px` (`--radius-md`) or `6px` radius, `10px 20px` padding, subtle Celeste drop shadow (`0 4px 14px -4px rgba(36, 179, 240, 0.5)`), darkens to `#0284C7` on hover, `scale(0.98)` press feedback.
  - **Primary Deep (`variant="default"`)**: `#0284C7` fill, `#FFFFFF` text, hover `#0369A1`, `36px` (`h-9`) default or `44px` (`h-11`) large height.
  - **Secondary / Outline**: `#FFFFFF` surface, `1px solid #CBD5E1` (or `#E2E8F0`) border, `#0B0D10` text; hover shifts to `#F8FAFC` with `#0284C7` border.
  - **Ghost**: Transparent background, `#52606D` text, `#F1F5F9` hover surface.
  - **Danger**: `#E85D24` fill, `#FFFFFF` text, hover `#D14520`.
- **Cards (`.card-base` / `Card`)**: `#FFFFFF` background, `1px solid #E2E8F0` border, `12px` (`--radius-lg`, or `10px` on UI primitives) border radius, layered shadow (`0 1px 2px rgba(11, 13, 16, 0.06), 0 1px 3px rgba(11, 13, 16, 0.04)`). Hover elevates to `--shadow-card-hover` with a `30%` Celeste tint border.
- **Inputs & Selects (`.input-base`)**: `40px` height, `8px` radius, `1px solid #CBD5E1` border, `#FFFFFF` background, `0 12px` horizontal padding, `#64748B` placeholder, `#0284C7` focus border with `3px` Celeste focus glow.
- **Product Card (Domain Component)**: `4:3` white image stage with subtle radial Celeste hover glow and `scale(1.02)` zoom; floating top-left pill badges (`#D97706` `% OFF`, `#E85D24` `Oferta del día`) and top-right `32px` circular favorite button; `16px` body padding with `Team · Season` eyebrow, 2-line clamped title, version label (`Hincha (Stadium)` / `Jugador (Authentic)`), tabular `$U` price block, and quick-add CTA.
- **Hero Carousel & Benefits Strip (Domain Component)**: Full-bleed `380px–500px` dark `#0B0D10` campaign slider with Embla swipe controls, glassmorphic overlays (`.glass-pitch`), and animated `6500ms` progress dots, overlapped at `-32px` (`-mt-8`) by a 3-column white `BenefitsStrip` featuring `48px` rounded-xl Celeste Soft icon badges (`Buena calidad`, `Envío rápido`, `Calce seguro`).
- **Product Purchase Box**: Sticky right-hand card (`8px` radius, `20px` padding, `1px solid #E5E5E5`) containing sold count, 5-star Celeste rating, `$U` price & installment summary, S–XXL size selector grid, quantity stepper, and dual stacked CTAs (`Comprar ahora` + `Agregar al carrito`).

## 5. Layout Principles

- **Container Budget**: Centered `max-w-[1200px]` shell with `16px` (`px-4`) horizontal padding across header, benefits strip, catalog, product detail, checkout, and footer; `1280x800` desktop canvas target.
- **Spacing Scale**: `4px` base unit (`--space-1: 4px` through `--space-12: 48px`), `16px` (`gap-4`) grid gutters, `32px–40px` vertical section rhythm (`py-8 space-y-10`), `16px–20px` internal card padding.
- **Grid Architecture**:
  - Benefits Strip & Trust Footer: `1` column mobile → `3` columns desktop (`sm:grid-cols-3` / `md:grid-cols-3`).
  - Dual League Promo Banners: `1` column mobile → `2` columns desktop (`md:grid-cols-2`).
  - Product Catalog Grid: `1` col mobile → `2` cols `sm:` → `4` cols `lg:` (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
  - Product Detail & Cart Checkout: Asymmetric 2-column desktop split (gallery/steps left + sticky purchase/summary box right), collapsing to single stack on mobile.
- **Accessibility & Focus**: Visible `2px solid #0284C7` focus rings with `2px` offset (`:focus-visible`), semantic landmarks, and Uruguayan Spanish (`es-UY`) copy throughout.

## 6. Design System Notes for Stitch Generation

- **Atmosphere keywords**: Uruguay Celeste athletic e-commerce, crisp white retail cards on cool `#EEF2F6` canvas, bold `Barlow Condensed` uppercase sports headers, clean `Plus Jakarta Sans` UI copy, dark `#0B0D10` editorial campaign hero banners, tabular `$U` pricing.
- **Canonical tokens**: Uruguay Celeste (`#24B3F0`), Celeste Deep (`#0284C7`), Celeste Soft (`#E0F4FD`), Pitch Black (`#0B0D10`), Canvas (`#EEF2F6`), Surface White (`#FFFFFF`), Grass Green (`#00A650`), Sand Gold (`#D97706`), Clay Alert (`#E85D24`).
- **Component prompts**:
  1. Sticky `#24B3F0` Celeste top navigation bar (`64px` high) with circular GOLTEX.uy emblem, italic white-and-black wordmark, department delivery selector (`Montevideo`), and crisp black action icons with cart count badge.
  2. 4-column jersey product card grid on `#EEF2F6` canvas: white `12px`-rounded cards with `1px solid #E2E8F0` border, `4:3` jersey photo, amber `% OFF` pill badge, heart toggle, `Team · Season` muted eyebrow, 2-line title, bold tabular `$U` price, and green `Envío gratis` tag.
  3. Full-width dark `#0B0D10` hero carousel (`440px` tall) showcasing Uruguayan and European football jerseys with uppercase `Barlow Condensed` headline, Celeste primary CTA button, and an overlapping 3-card white `BenefitsStrip` (`-32px` overlap) with `#E0F4FD` rounded icon tiles.
