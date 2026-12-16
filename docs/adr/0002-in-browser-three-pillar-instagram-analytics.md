# ADR 0002: Run Three-Pillar Instagram Analytics Engine In-Browser

- **Status**: Accepted
- **Date**: 2026-12-16
- **Context**: The admin panel includes an Instagram Intelligence module (`src/utils/instagramAiEngine.ts`) that ingests exported Instagram post stats, daily stats, and account snapshots (persisted via `/api/admin/instagram-ai` into `InstagramPostStat`, `InstagramDailyStat`, and `SocialMetric`), evaluates performance across three pillars (Distribution, Response, Growth), classifies captions by catalog topic, and answers owner questions.

## Decision

Execute the entire 3-pillar diagnostic scoring, topic/format/time-slot aggregation, tomorrow-plan generation, and owner Q&A (`runInstagramInBrowserAi` and `answerOwnerQuestion`) deterministically **in-browser** using TypeScript heuristics and keyword rules, rather than calling a server-side LLM API or running an async ML pipeline.

## Context & Forces

1. **Latency, cost, and operational simplicity**:
   - The store runs as a lean Next.js + PostgreSQL application without external AI API keys, vector stores, or background job queues. Running deterministic analysis in-browser gives instant (<10 ms) feedback as soon as CSV/JSON/HTML exports are parsed or loaded from `/api/admin/instagram-ai`.
2. **Domain-specific Uruguayan sports-retail semantics**:
   - Caption topic classification (`classifyTopic`) relies on curated domain keywords (*Peñarol*, *Nacional*, *Celeste*, *retro*, *sorteo*, *conjunto*) and timezone-aware bucketing (`America/Montevideo` UTC-3) that are transparent, predictable, and free of LLM hallucination risk.
3. **Guardrails against misleading vanity metrics**:
   - The engine embeds explicit statistical caveats (e.g., `formatCaveat` when a media format has `< 3` posts, separating organic catalog topics from `Sorteos y Promos`, and distinguishing `postsWithFollowerData` "Sin dato" from zero) directly in deterministic rules.

## Trade-offs & Consequences

- **Positive**:
  - Zero external API cost, zero rate-limit or third-party outage exposure, and full data privacy (Instagram exports never leave the store's own database and browser session).
  - Reproducible scores (`0–100` for Distribution, Response, Growth) and auditable recommendations.
- **Negative / Hard to Reverse**:
  - Topic classification and owner Q&A (`answerOwnerQuestion`) are bounded by regex/keyword rules; novel slang, image-only posts without descriptive captions, or open-ended strategic questions fall back to generic summaries.
  - Because scoring thresholds (e.g., `avgReachPerPost >= 250`, `profileVisitRatePercent >= 8`, `visitToFollowerRatePercent >= 12`) and diagnostic copy live in client code, historical reports are not versioned/persisted—changing a formula immediately alters how past imported periods are scored.
  - Moving to server-side or LLM-backed analysis later would require introducing async job/API orchestration, prompt/model versioning, and persisted report snapshots.
