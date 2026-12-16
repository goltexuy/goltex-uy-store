# ADR 0001: Separate Web Order and Omnichannel Admin Sale Entities

- **Status**: Accepted
- **Date**: 2026-12-16
- **Context**: GOLTEX.uy operates both a self-service e-commerce storefront (`/carrito` -> `/api/orders`) and an active omnichannel back-office sales operation (Instagram DM, WhatsApp, TikTok, Facebook, and in-person sales via `/api/admin/sales`).

## Decision

Keep **`Order`** (self-service storefront orders) and **`AdminSale`** (back-office omnichannel sales) as two separate persistence models in `prisma/schema.prisma`, and unify them only at read time inside the owner analytics dashboard (`src/app/api/admin/dashboard/route.ts`).

## Context & Forces

1. **Divergent lifecycle and operational needs**:
   - Storefront **`Order`** records require 5-stage fulfillment tracking (`TrackingStage` `0..4`, `TrackingEvent[]`), shipping method/ETA metadata, installment counts, promotional coupon codes, and optional association with a registered storefront `User`.
   - Back-office **`AdminSale`** records represent sales already negotiated or closed across social channels. They require sales channel attribution (`Instagram`, `WhatsApp`, `TikTok`, `Facebook`, etc.), social handle capture (`buyerInstagram`, `buyerFacebook`, `buyerTiktok`), free-form operator notes, manual sale-date backdating, explicit per-line `unitCost` and `netProfit` accounting, and optional stock decrement (`decrementStock` flag).
2. **Guest and non-account buyers**:
   - Social buyers rarely have a storefront `User` account. Forcing `AdminSale` into `Order` would either pollute `Order` with nullable fulfillment/tracking fields and ad-hoc channel columns, or require creating synthetic `User` accounts for every DM buyer.
3. **Catalog decoupling**:
   - Both `OrderItem` and `AdminSaleItem` keep `productId` nullable (`onDelete: SetNull`) and snapshot `title`/`productTitle`, `team`, `size`, `unitPrice`, and `customLabel` so historical financial records survive catalog edits or deletions.

## Trade-offs & Consequences

- **Positive**:
  - Each workflow stays clean: storefront checkout enforces server-side price/coupon recalculation and transactional stock decrements (`prisma.$transaction`), while admin sales entry supports rapid back-office logging of historical or custom-priced social sales.
  - Zero risk of leaking internal cost/profit fields (`unitCost`, `totalCost`, `netProfit`) into storefront order DTOs or customer-facing endpoints.
- **Negative / Hard to Reverse**:
  - Any cross-channel reporting, customer lifetime value (LTV), or unified order search must query and normalize both `Order` and `AdminSale` tables (as done via `UnifiedSale` in `src/app/api/admin/dashboard/route.ts`).
  - `Order` does not store `unitCost` at purchase time; web order profit in the dashboard is derived from the linked `Product.costPrice` at read time, meaning historical web margin shifts if `Product.costPrice` is later edited.
  - Merging these models later would require migrating `saleCode` (`VTA-*`) and `orderCode` (`UY-*`), reconciling status semantics, and backfilling missing tracking/cost fields.
