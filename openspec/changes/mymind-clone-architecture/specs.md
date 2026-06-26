# Specs: MyMind Clone Architecture

## 1. Objective
Build an AI-powered visual knowledge manager (a "MyMind clone") within the `apps/nuxt-app` directory of this monorepo. The application will serve as a self-hosted, personal-first thinking tool, moving away from managed services like Supabase/Pinecone to an owned **SurrealDB** instance. It will leverage **Temporal** for robust background processing, **UnoCSS** for highly portable design tokens, and **GSAP** for premium masonry and loading animations.

## 2. Core Stack & Systems

- **Frontend Application:** Nuxt 4 (`apps/nuxt-app`).
- **Data Layer:** **SurrealDB** as the single source of truth. It will store documents (cards/spaces), handle native `RELATE` graph edges, and manage HNSW vector indexes for semantic search. We will interact with it via the SurrealDB JS SDK and `Effect.ts` for typed, reliable IO.
- **Styling System:** **UnoCSS** with a unified preset. Rather than using Tailwind + CVA, all design tokens, variants, and utilities will be baked into a universal UnoCSS preset. This ensures maximum portability across the monorepo and enforces a strict, unified design system.
- **Animations:** **GSAP** `step` functions and timeline orchestration will be used for all complex transitions, specifically the loading states and the dynamic masonry grid layout.
- **Orchestration:** **Temporal.io** will handle all asynchronous workflows. When a user saves a link or uploads an image, Temporal workflows will orchestrate the metadata extraction, OCR, and AI enrichment reliably in the background.
- **AI Backbone:** **NVIDIA NIM** (`moonshotai/kimi-k2.6` or similar) will handle text enrichment, auto-tagging, and generating embeddings to be stored directly in SurrealDB.

## 3. Key Capabilities

### `surreal-data-layer`
- Define a strict schema in SurrealDB for `cards`, `spaces`, and `tags`.
- Implement `RELATE` edges to connect related thoughts dynamically.
- Setup the HNSW vector index on the `cards.embedding` field for similarity search.

### `temporal-orchestration`
- Implement Temporal workflows for processing new assets (extracting OG tags, generating summaries via NIM, and generating embeddings).
- Ensure retries, typed errors, and resource safety via `Effect.ts` integrated with Temporal activities.

### `unocss-ui-system`
- Create a `preset.ts` for UnoCSS that defines the Xerox-PARC / early-GUI aesthetic tokens (colors, typography, spacing).
- Replace any existing `@nuxt/ui` or Tailwind implementations in `apps/nuxt-app` with pure UnoCSS classes governed by the preset.

### `gsap-motion`
- Implement a custom masonry layout engine that calculates positions and animates them using GSAP.
- Use GSAP `step` functions for indexing/loading animations to give a mechanical, premium feel.

### `semantic-discovery`
- Build a vector search endpoint using SurrealDB's vector search capabilities.
- Implement "Find Similar" and "Chat with your mind" (RAG) features utilizing the NIM embeddings.

### `agentic-mcp`
- Expose the knowledge base via a Model Context Protocol (MCP) server so external AI clients can read/write cards, perform semantic searches, and query the graph.

## 4. Commands & Workflows
```bash
# Start the Nuxt app in dev mode (from monorepo root)
turbo run dev --filter=nuxt-app

# Start the Temporal worker
turbo run start:worker --filter=nuxt-app

# Run UnoCSS watcher (if running standalone)
npx unocss "apps/nuxt-app/**/*.vue" -c apps/nuxt-app/uno.config.ts -w
```

## 5. Boundaries & Constraints
- **Always do:** Use `Effect.ts` for any interactions with SurrealDB or external APIs (NIM) to guarantee type safety and error handling.
- **Always do:** Rely on the UnoCSS preset for styling. Do not use inline styles or raw CSS files for visual tokens.
- **Ask first:** Before introducing new database tables/collections, ensure they fit the graph/document model in SurrealDB.
- **Never do:** Use keyword-only (`ilike`) search for the main discovery experience—always default to the HNSW vector index.
