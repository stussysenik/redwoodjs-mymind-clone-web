# Specs: Multi-Frontend Unified Architecture (MyMind Clone)

## 1. Objective
Establish a **unified, headless backend architecture** that allows multiple distinct frontends (Redwood, Nuxt, Next.js) to display and contribute to the exact same dataset. This solves the fragmented multi-repo problem and ensures that any client can seamlessly save a card, view the graph, and interact with the AI without duplicating backend logic.

## 2. The Unified Core (Data & Orchestration)

### A. Centralized Data Layer (Cloud SurrealDB)
- **Single Source of Truth:** All frontends will connect to the same **Surreal Cloud** instance. 
- **Universal Schema:** The SurrealDB schema (Cards, Spaces, Tags, and `RELATE` edges) is the universal contract. No frontend owns the database; they are all just clients.
- **HNSW Vector Index:** The embeddings live here, allowing any frontend to perform semantic "find similar" and graph queries identically.

### B. Shared Async Kernel (Temporal.io)
We must use **Temporal.io** properly by decoupling the workers from the frontends.
- **The Worker Package:** We will create a shared standalone Node/Bun service (e.g., `packages/temporal-worker`) that runs the Temporal workers.
- **Single Implementation:** This worker is the *only* place where NVIDIA NIM is called for text enrichment, OCR, and embedding generation.
- **Client-Only Frontends:** The Nuxt, Next.js, and Redwood applications will only use the `@temporalio/client` to **kick off** workflows. They will not execute the activities. This ensures the heavy AI lifting is identical regardless of which app the user saves a link from.

## 3. Frontend Ecosystem

1. **`apps/next-app` (Canonical Web):** The primary Vercel-hosted web interface.
2. **`apps/nuxt-app` (Experimental/Desktop):** A Carbon Vue / Xerox-PARC styled desktop PWA experiment with native-feeling offline capabilities.
3. **`apps/redwood-app` (Dashboard/Admin):** A Laravel/Inertia or RedwoodJS dashboard for heavy data management and curation.

*All three apps will share the same `.env` credentials for SurrealDB and Temporal.*

## 4. Key Capabilities & Proper Temporal Usage

### `shared-temporal-workflows`
- **Workflow:** `ProcessNewCardWorkflow`
- **Activities:** `scrapeMetadata`, `generateEmbeddings`, `extractTags`
- **Execution:** Frontends insert a partial row into SurrealDB, then trigger `ProcessNewCardWorkflow(cardId)`. The Temporal worker picks it up, runs the NIM activities, and updates the SurrealDB row directly. Frontends listen for SurrealDB realtime updates to see the enriched data.

### `unocss-design-system`
- **UnoCSS is the only CSS engine.** Tailwind and `class-variance-authority` are removed. A shared preset (`packages/ui/uno-preset.ts`) owns the Xerox-PARC tokens, and component variants are UnoCSS shortcuts — not CVA.
- Components are co-located in one Redwood-convention shared package that ships its preset alongside it ("cargo together"), consumed by all three apps.

### `xstate-ui-orchestration`
- **XState is the deterministic frontend mirror of Temporal.** The card lifecycle (idle → saving → enriching → enriched|failed) is one machine that is the single source of UI truth — no ad-hoc `isLoading` booleans.
- The machine drives the GSAP loading steps deterministically and reaches `enriched` only on a confirmed SurrealDB Live Query event, never by polling or optimism.

### `cross-client-graph`
- The 2D/3D knowledge graph (which was perfected in previous iterations using Three.js + GLSL) will be extracted into a framework-agnostic Web Component or shared package, so Nuxt and Next can both render the exact same rich visualizer using the SurrealDB `RELATE` edges.

## 5. Boundaries & Constraints
- **Never do:** Never write scraping or embedding generation logic inside the Next/Nuxt/Redwood API routes. This logic strictly belongs in the Temporal Worker.
- **Always do:** Frontends must only interact with Temporal via the Client SDK to signal intents (`startWorkflow`).
- **Always do:** Rely on SurrealDB's realtime capabilities (Live Queries) to push the finished Temporal job data back to the UI, instead of polling.
