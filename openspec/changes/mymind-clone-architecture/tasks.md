# Tasks: MyMind Clone Architecture

## Phase 1: Infrastructure & Data Layer
- [ ] **Task 1: Setup SurrealDB & Effect.ts plumbing**
  - **Goal:** Establish connection to SurrealDB using `Effect.ts` typed IO.
  - **Files:** `apps/nuxt-app/server/utils/db.ts`
- [ ] **Task 2: Define SurrealDB Schema**
  - **Goal:** Write and run initialization queries for `cards` (with HNSW index), `spaces`, and relations.
  - **Files:** `apps/nuxt-app/server/db/schema.surql`

## Phase 2: Design System & UI Foundation
- [ ] **Task 3: Configure UnoCSS Presets**
  - **Goal:** Build the UnoCSS preset with the Xerox-PARC tokens and replace any existing styling setups.
  - **Files:** `apps/nuxt-app/uno.config.ts`, `apps/nuxt-app/assets/css/main.css`
- [ ] **Task 4: Build GSAP Masonry Grid**
  - **Goal:** Create the core masonry layout component with GSAP entrance staggering and step animations.
  - **Files:** `apps/nuxt-app/components/MasonryGrid.vue`, `apps/nuxt-app/components/CardItem.vue`

## Phase 3: Orchestration & AI
- [ ] **Task 5: Setup Temporal Worker & Workflows**
  - **Goal:** Initialize Temporal client in Nuxt and setup a standalone worker to handle background jobs.
  - **Files:** `apps/nuxt-app/temporal/worker.ts`, `apps/nuxt-app/temporal/workflows.ts`
- [ ] **Task 6: NVIDIA NIM Activities**
  - **Goal:** Write Temporal activities that call the NIM APIs for text enrichment and embedding generation.
  - **Files:** `apps/nuxt-app/temporal/activities.ts`

## Phase 4: Integration
- [ ] **Task 7: Connect UI to Server API**
  - **Goal:** Wire up the frontend "Save" action to the server API, which triggers the Temporal workflow and returns optimistic UI updates.
  - **Files:** `apps/nuxt-app/server/api/cards/create.post.ts`, `apps/nuxt-app/stores/cards.ts`
- [ ] **Task 8: Semantic Discovery Endpoint**
  - **Goal:** Create the vector search API endpoint that queries the SurrealDB HNSW index.
  - **Files:** `apps/nuxt-app/server/api/cards/search.post.ts`, `apps/nuxt-app/pages/index.vue`
