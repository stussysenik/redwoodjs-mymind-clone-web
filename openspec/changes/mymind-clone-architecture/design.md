# Design: MyMind Clone Architecture

## Overall Architecture
The system consists of a Nuxt 4 frontend serving as a desktop-class PWA, communicating with a self-hosted SurrealDB backend via Effect.ts for strict error handling. Asynchronous workloads (enrichment, embedding generation) are delegated to Temporal.io workflows.

## Component Breakdown
1. **SurrealDB Data Layer (`/server/utils/db.ts`)**
   - Wrapper over `surrealdb` client using `Effect.ts`.
   - Defines schema migrations and strict types for the `cards`, `spaces`, and `tags` tables.
   - Houses the queries for `match_cards()` using the HNSW index.

2. **Temporal Workflows (`/temporal`)**
   - `activities/enrichment.ts`: Calls NVIDIA NIM to extract metadata and tags.
   - `activities/embedding.ts`: Calls NIM embedding model to generate vectors for cards.
   - `workflows/process_card.ts`: Orchestrates enrichment -> embedding -> SurrealDB update.

3. **UI & Styling System (`uno.config.ts` & Vue Components)**
   - Custom UnoCSS preset encapsulating Xerox-PARC aesthetic tokens.
   - GSAP animation directives (e.g., `v-gsap-step`) for loading state micro-interactions.
   - Vue components for the Masonry Grid, computing layout dynamically and staggering GSAP entrances.

## Data Models (SurrealDB Schema concept)
```surql
DEFINE TABLE card SCHEMAFULL;
DEFINE FIELD title ON card TYPE string;
DEFINE FIELD content ON card TYPE string;
DEFINE FIELD url ON card TYPE option<string>;
DEFINE FIELD embedding ON card TYPE array<float> ASSERT array::len($value) == 1536;
DEFINE INDEX card_embedding ON card COLUMNS embedding TYPE HNSW DIMENSION 1536;

DEFINE TABLE space SCHEMAFULL;
-- edges:
DEFINE TABLE RELATE space_contains_card;
```

## Boundaries
- No Supabase clients or Edge Functions are to be used. Everything routes through our Nuxt Nitro server or Temporal workers.
- The UI must remain visually decoupled from the data layer via composables (Pinia stores).
