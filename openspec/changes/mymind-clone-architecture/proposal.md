# Proposal: MyMind Clone Architecture

## Objective
Build a "MyMind clone" – a highly visual, masonry-style bookmarking and asset management tool. It should allow users to save links, images, and notes, and view them in a dynamic, responsive grid.

## Tech Stack Decisions (Locked)
Multiple frontends (Redwood, Nuxt, Next) are clients of one shared headless core. The locked stack:

1. **Frontends**: `apps/redwood-app`, `apps/nuxt-app`, `apps/next-app`
   - All three are thin clients of the same Surreal Cloud + Temporal core. Redwood is the canonical reference for component conventions; the masonry/card UI is shared, not duplicated per app.
2. **Database**: **Cloud SurrealDB** (single source of truth)
   - Documents, `RELATE` graph edges, and the HNSW vector index live here. Convex is **not** used. Server IO is wrapped in `Effect.ts`. Cloud first; self-host later once mature.
3. **Async Orchestration**: **Temporal.io** (deterministic backend)
   - A standalone worker is the only place URL scraping, NVIDIA NIM enrichment, and embedding generation run. Frontends only `startWorkflow` via the client SDK.
4. **Frontend Orchestration**: **XState** (deterministic frontend)
   - The card lifecycle (idle → saving → enriching → enriched/failed) is one state machine — the frontend counterpart to Temporal. It drives the GSAP loading steps and consumes SurrealDB live events.
5. **Styling**: **UnoCSS with presets** (the only CSS engine)
   - A shared preset owns the Xerox-PARC design tokens. Variants are UnoCSS shortcuts, not CVA. Tailwind and `class-variance-authority` are removed. Components are co-located in one shared package that ships its preset alongside it ("cargo together").
6. **Animations**: **GSAP**
   - GSAP `step` functions and timelines render loading states and masonry transitions, advanced only by real XState transitions.

## Success Criteria
- [ ] All frontends connect to the same Surreal Cloud instance and trigger the same Temporal workflow.
- [ ] A shared UnoCSS preset is the only styling engine; no Tailwind/CVA remains in any app.
- [ ] The card lifecycle is an XState machine that drives the GSAP loading steps.
- [ ] A GSAP-animated masonry grid renders shared cards from SurrealDB live queries.
- [ ] Temporal worker enriches cards and writes back; UI updates via live events, not polling.
