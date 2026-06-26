# Tasks: Multi-Frontend Unified Architecture

## Phase 1: Shared Core & Temporal Worker Setup
- [x] **Task 1: Scaffold `packages/temporal-worker`**
  - **Goal:** Create a standalone Node/Bun package in the monorepo to house the Temporal worker.
  - **Files:** `packages/temporal-worker/package.json`, `packages/temporal-worker/src/worker.ts`
- [x] **Task 2: Implement Core Activities**
  - **Goal:** Port the NVIDIA NIM and metadata extraction logic into the new shared worker.
  - **Files:** `packages/temporal-worker/src/activities/enrich.ts`, `packages/temporal-worker/src/activities/embed.ts`
- [x] **Task 3: Shared SurrealDB Client**
  - **Goal:** Create a `packages/db` or shared configuration so all apps and the worker use the same `Effect.ts` Surreal connection to the Cloud DB.
  - **Files:** `packages/db/src/client.ts`, `packages/db/schema.surql`

## Phase 2: Frontend Integrations
- [x] **Task 4: Next.js Client Integration**
  - **Goal:** Refactor `apps/next-app` to save directly to Surreal Cloud and kick off the Temporal workflow using `@temporalio/client`.
  - **Files:** `apps/next-app/app/api/cards/route.ts`
- [x] **Task 5: Nuxt Client Integration**
  - **Goal:** Ensure `apps/nuxt-app` connects to the exact same Surreal Cloud URL and triggers the exact same Temporal workflow.
  - **Files:** `apps/nuxt-app/server/api/save.post.ts` — updated to dispatch `ProcessNewCardWorkflow`
- [x] **Task 6: Realtime UI Subscriptions**
  - **Goal:** Implement SurrealDB Live Queries in both frontends so the UI updates automatically when the Temporal worker finishes processing a card.
  - **Files:** `apps/nuxt-app/app/composables/useCardLiveQuery.ts`

## Phase 3: Shared UI Package & UnoCSS Migration
- [x] **Task 7: Scaffold `packages/ui` (cargo-together components)**
  - **Goal:** Create the shared, Redwood-convention component package that all three apps import.
  - **Files:** `packages/ui/package.json`, `packages/ui/src/index.ts`
- [x] **Task 8: Author the shared UnoCSS preset**
  - **Goal:** Define Xerox-PARC tokens + variant shortcuts (`btn-*`, `card-*`) that replace CVA.
  - **Files:** `packages/ui/uno-preset.ts`
- [x] **Task 9: Migrate apps off Tailwind/CVA → UnoCSS**
  - **Goal:** Remove `tailwindcss`, `@tailwindcss/postcss`, and `class-variance-authority`; wire each app to the shared preset.
  - **Files:** `apps/next-app/uno.config.ts`, `apps/nuxt-app/uno.config.ts`, `apps/nuxt-app/app/design/variants.ts`
  - **Note:** `apps/nuxt-app` keeps `@nuxt/ui` (Tailwind-dependent) for now — removing it is a separate migration (break @nuxt/ui dep first).

## Phase 4: XState Frontend Orchestration
- [x] **Task 10: Define `cardMachine`**
  - **Goal:** Model idle → saving → enriching (scraping/embedding/tagging) → enriched|failed as the single source of UI truth.
  - **Files:** `packages/ui/src/machines/cardMachine.ts`
- [x] **Task 11: Bind machine to GSAP `LoadingSteps`**
  - **Goal:** Map each enriching sub-state to `currentStep`; animate only on real transitions.
  - **Files:** `packages/ui/src/adapters/loadingStepsAdapter.ts`
- [x] **Task 12: Feed SurrealDB live events into the machine**
  - **Goal:** Send `CARD_ENRICHED`/`CARD_FAILED` from Live Queries; reach `enriched` only on confirmed events.
  - **Files:** `apps/nuxt-app/app/composables/useCardLiveQuery.ts`

## Phase 5: Shared Visuals
- [ ] **Task 13: Port 3D Graph Component**
  - **Goal:** Extract the Three.js GLSL graph from the old Laravel/Redwood repo into a framework-agnostic package.
  - **Files:** `packages/graph-visualizer/src/index.ts`
