# Sorteo Components (`src/components/sorteo`)

## Overview
Client components for the Goltex.uy giveaway (`/sorteo`) and home-page giveaway modal: registration form with client-side validation, referral link sharing, live countdown timer, and cross-tab modal state synchronization.

## Interface
- `[src/components/sorteo/HomeSorteoModal.tsx:HomeSorteoModal]` — Client modal component accepting `{ sorteoCount: number; sorteoClosed: boolean }`.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:SorteoRegistrationCardProps]` — Exported props interface (`initialCount: number`, `isClosed: boolean`, `showOfferHeader?: boolean`, `onRegistered?: () => void`, `idPrefix?: string`).
- `[src/components/sorteo/SorteoRegistrationCard.tsx:SorteoRegistrationCard]` — Client registration form and referral-share card.
- `[src/components/sorteo/SorteoView.tsx:SorteoFeaturedProduct]` — Exported interface (`id`, `slug`, `title`, `team`, `priceUYU`, `image`).
- `[src/components/sorteo/SorteoView.tsx:SorteoView]` — Client landing view for `/sorteo` accepting `{ initialCount, initialClosed, featuredProducts }`.

## Invariants
- `[src/components/sorteo/HomeSorteoModal.tsx:isOpen]` Modal opens only when `!sorteoClosed && status === 'unauthenticated' && !isRegistered && !isDismissed`; `[src/components/sorteo/HomeSorteoModal.tsx:getServerSnapshot]` returns `'0:1'` (dismissed) during SSR to prevent hydration flash.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:validateField]` Requires `nombre` trimmed length `>= 2`, `email` matching `EMAIL_REGEX`, `whatsapp` passing `normalizeUyWhatsapp`, and `mayor18 === true`; `consentimiento` is optional.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:handleSubmit]` Intercepts submission when `!emailSuggestionDismissed && suggestEmailTypo(email)` returns a suggestion, focusing `emailSuggestionBtnRef` instead of posting.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:utmSource]` When `ref` search param is present without `utm_source`/`utm_medium`, they default to `'compartido'` and `'referido'`.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:participantCount]` Participant count text renders only when `participantCount >= SORTEO_CONFIG.minVisibleParticipantsCount`.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:isClosed]` When `isClosed` is `true`, renders the closed state instead of the form or registered confirmation.
- `[src/components/sorteo/SorteoView.tsx:computeCountdown]` Returns `closed: true` when `!Number.isFinite(closeMs) || closeMs - nowMs <= 0`, and `urgent: true` when `diff < 3 * 24 * 60 * 60 * 1000`.
- `[src/components/sorteo/SorteoView.tsx:hasRegistered]` Link to `/catalogo` in featured products renders only after `hasRegistered` is `true`, and sticky mobile CTA renders only when `showStickyCta && !isClosed && !hasRegistered`.

## Side Effects
- `[src/components/sorteo/HomeSorteoModal.tsx:subscribeStorage]` Subscribes to `window` `'storage'` and `'goltex-sorteo-modal-sync'` events and reads `localStorage` keys `'goltex_sorteo_registered_v1'` and `'goltex_sorteo_modal_dismissed_v1'`.
- `[src/components/sorteo/HomeSorteoModal.tsx:setStorageFlag]` Writes `'1'` to `localStorage` (`'goltex_sorteo_modal_dismissed_v1'` or `'goltex_sorteo_registered_v1'`) and dispatches `window` Event `'goltex-sorteo-modal-sync'`.
- `[src/components/sorteo/HomeSorteoModal.tsx:useEffect]` Registers a `window` `'keydown'` listener for `Escape` to dismiss the modal while `isOpen` is `true`.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:submitRegistration]` Sends `POST /api/sorteo` with form fields, honeypot `sitio_web`, `ref`, and UTM parameters, and calls `trackMetaLead({ contentName: SORTEO_CONFIG.campaignSlug, eventId: 'sorteo_' + referralCode })` for new registrations plus `onRegistered?.()`.
- `[src/components/sorteo/SorteoRegistrationCard.tsx:handleCopyReferral]` Writes `referralUrl` to `navigator.clipboard` and schedules a `2500ms` `window.setTimeout` to reset `copiedLink`.
- `[src/components/sorteo/SorteoView.tsx:useEffect]` Starts a `1000ms` `window.setInterval` to update countdown state and observes `formSectionRef` with `IntersectionObserver` to toggle `showStickyCta`.

## Verification
- Run: `pnpm test`
