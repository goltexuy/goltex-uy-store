# Domain Glossary — GOLTEX.uy

This glossary defines the canonical business terms and domain boundaries of **GOLTEX.uy**, an Uruguayan sports jersey e-commerce and omnichannel retail operation. All terms are described in business language, independent of technical implementation.

---

## 1. Merchandising & Catalog

### Catalog Jersey
A sports jersey offered by GOLTEX.uy, identified by a unique web slug, team, league, season, brand, category, and **Jersey Version**. Each Catalog Jersey carries a retail price in Uruguayan pesos (`$U`), an optional original (list) price used to compute promotional discounts, an optional wholesale **Cost Price** used for margin accounting, and a set of **Stock Units** across five standard sizes (`S`, `M`, `L`, `XL`, `XXL`).

### Jersey Category
The top-level merchandising taxonomy used to organize the storefront:
- **Fútbol Uruguayo**: Domestic clubs and local Uruguayan football.
- **Selecciones**: National teams (CONMEBOL, UEFA, and international).
- **Clubes Europeos**: European club competitions.
- **Retro y Colección**: Heritage and archive editions.

### Jersey Version
The garment specification tier of a Catalog Jersey:
- **Hincha (Stadium)**: Standard supporter cut and fabric for everyday wear.
- **Jugador (Authentic)**: Slimmer athletic cut and match-grade breathable construction.

### Stock Unit
The available sellable inventory count for a specific combination of **Catalog Jersey** and size (`S`, `M`, `L`, `XL`, `XXL`). Inventory is tracked per size rather than as a single aggregate product total. Both **Web Orders** and **Omnichannel Admin Sales** (when linked to a Catalog Jersey) decrement Stock Units and increment the jersey's historical sold count.

### Personalization
An optional per-unit customization consisting of a player/custom name and/or squad number applied to a jersey. Adding Personalization incurs a fixed surcharge of **$U 490** per customized jersey unit, reflected in the item's unit price at checkout and preserved as a descriptive label on the resulting order line item.

### Storefront Q&A
A public question submitted by a shopper on a Catalog Jersey's detail page regarding sizing, stock, shipping, or customization, paired with an official store answer. Questions may be asked by either authenticated **Users** or anonymous visitors.

---

## 2. Customers, Users & Accounts

### User
A registered storefront account holder with an email address, credentials, and a role (**Standard Shopper** or **Administrator**). A User maintains saved shipping details (department, locality, street address, postal code), optional Uruguayan identity document, favorites, persistent shopping cart, and access to their **Web Order** history.

### Customer
Any individual who purchases from GOLTEX.uy, regardless of whether they hold a registered **User** account. A Customer may be:
- A registered **User** checking out on the storefront.
- A guest shopper checking out on the storefront without signing in.
- An **Omnichannel Buyer** purchasing through Instagram, WhatsApp, TikTok, Facebook, or in-person, recorded by an administrator with contact details and social handles rather than a storefront account.

---

## 3. Orders, Sales & Financials

### Web Order
A self-service purchase placed through the GOLTEX.uy online storefront checkout. A Web Order:
- Carries a unique order code (prefixed `UY-`), itemized jersey snapshots (preserving title, team, size, unit price, and **Personalization** at the moment of purchase), applied **Promotional Coupon** discount, **Shipping Tier** selection, and installment payment details.
- Progresses through a 5-stage **Fulfillment Lifecycle** (`0` to `4`) with timestamped tracking events.
- May or may not be linked to a registered **User** (supporting guest checkout).

### Omnichannel Admin Sale
A sale recorded directly by an administrator in the back-office management portal for transactions originating outside the self-service storefront—such as Instagram DM, WhatsApp, TikTok, Facebook, or in-person/direct sales (or manual adjustments). Unlike a **Web Order**, an Omnichannel Admin Sale:
- Carries a distinct sale code (prefixed `VTA-`), sales channel attribution, lifecycle status (e.g., Confirmed, Cancelled), and **Customer** social handles.
- Explicitly captures **Unit Cost**, **Total Cost**, and **Net Profit** per transaction.
- Optionally decrements **Stock Units** when the sold item maps to a **Catalog Jersey**.

### Unified Revenue Stream
The combined commercial view used in executive analytics, merging **Web Orders** and non-cancelled **Omnichannel Admin Sales** into a single financial and unit-volume stream across all channels and Uruguayan departments.

### Promotional Coupon
A discount code applied at storefront checkout that reduces the merchandise subtotal by a fixed percentage before shipping is added (for example, `GOLTEX10` for 10% off or `CELESTE15` for 15% off).

### Cost Price & Net Profit
**Cost Price** is the wholesale acquisition cost of a jersey in `$U`. For **Omnichannel Admin Sales**, net profit is computed as total revenue minus item costs and shipping cost. For **Web Orders**, gross profit is derived in analytics using the linked Catalog Jersey's Cost Price. Store-wide **Net Profit After Ads** further deducts recorded social advertising spend.

---

## 4. Logistics & Fulfillment (Uruguay)

### Shipping Tier
The delivery method and rate structure determined by Uruguay's 19 departments, grouped into three geographic zones, and a free-shipping order threshold of **$U 3.900** (after coupon discounts):
- **Geographic Zones**:
  - *Metropolitana*: Montevideo, Canelones, San José.
  - *Cercano*: Maldonado, Colonia, Florida, Lavalleja, Rocha, Flores.
  - *Interior*: Salto, Paysandú, Rivera, Tacuarembó, Soriano, Durazno, Cerro Largo, Treinta y Tres, Río Negro, Artigas.
- **Delivery Methods**:
  - *Envío Full Express (Domicilio Express)*: Same/next-day courier in Metropolitana (`$U 240`) or 24–48 business hours in Cercano (`$U 320`) and Interior (`$U 390`); free at or above `$U 3.900`.
  - *Envío Estándar por Agencia*: Third-party carrier delivery (DAC / Mirtrans) with 48h to 4-business-day ETA (`$U 170` / `$U 240` / `$U 290` by zone); free at or above `$U 3.900`.
  - *Retiro en Sucursal / Punto Pickit*: Always free (`$U 0`), available for pickup at the Montevideo Centro branch (within 2 hours) or partner pickup points nationwide (24–48 business hours).

### Envío Full
The store's priority fulfillment designation indicating that a Catalog Jersey is stocked for immediate dispatch from the central Montevideo warehouse, enabling next-day delivery in the Metropolitana zone and priority dispatch nationwide.

### Fulfillment Stage
The five-step operational progression of a **Web Order** from confirmation to delivery:
- **Stage 0**: Payment approved and stock reserved.
- **Stage 1**: Packing and quality control at the Full warehouse.
- **Stage 2**: Dispatched in transit toward the destination department or pickup point.
- **Stage 3**: Out for local delivery or ready for branch pickup.
- **Stage 4**: Delivered to the customer or collected at the pickup point.

---

## 5. Social Media & Instagram Intelligence

### Social Metric
A periodic, channel-level marketing snapshot for a social platform (such as Instagram, TikTok, Facebook, or WhatsApp) capturing followers, reach, non-follower reach, views, profile visits, interactions, customer inquiries, and advertising spend (`$U`) for a labeled period. Social Metrics feed into executive ROI calculations alongside attributed **Omnichannel Admin Sales**.

### Instagram Post & Daily Telemetry
Granular Instagram performance records imported from platform exports:
- **Post Telemetry**: Per-publication metrics including media format (Carousel, Image, Reel/Video), publication timestamp (evaluated in Uruguay local time, `America/Montevideo`), caption summary, reach, views, impressions, likes, comments, saves, shares, profile visits, and attributed new followers.
- **Daily Telemetry**: Per-day account-level metrics including accounts reached, views, viewers, profile visits, content interactions, follows, unfollows, and active followers.

### The Three Instagram Diagnostic Pillars
The analytical framework used to evaluate Instagram performance on a `0–100` score and qualitative status (*Excelente*, *Bien*, *A mejorar*, *Crítico*), intentionally prioritizing commercial intent over vanity metrics such as likes:

1. **Distribution Pillar (Distribución)**: Measures top-of-funnel discovery—total account reach, total views, share of reach from non-followers, average reach per post, and views per person. It also identifies the best-performing media format (with sample-size caveats) and optimal Uruguay time slot.
2. **Response Pillar (Respuesta)**: Measures commercial intent and content resonance—profile visit rate relative to reach, saves per 1,000 reach, overall save rate, and engagement rate. It ranks catalog topics (such as *Conjuntos / Entrenamiento*, *Fútbol Uruguayo*, *Selecciones*, *Clubes Europeos*, *Retro*) by profile-visit generation while separating organic catalog topics from giveaways/promotions.
3. **Growth Pillar (Crecimiento)**: Measures audience conversion and retention—total followers, net follower gain (follows minus unfollows), visit-to-follower conversion rate, and followers attributed directly to posts.

### Content Topic Taxonomy
Deterministic classification of Instagram posts based on caption keywords into commercial categories: *Sorteos y Promos*, *Conjuntos / Entrenamiento*, *Fútbol Uruguayo*, *Selecciones*, *Retro - Clubes Europeos*, *Clubes Europeos*, and *Otros / Catálogo General*.
