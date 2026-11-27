# MyMind Clone

Three frontend apps share one API service and none of them owns a database.

**Reviewed 2026-11-27** · 2026-06-26 → 2026-07-07 · 15 commits

- **What it is** — A MyMind-style memory board with next-app, nuxt-app and redwood-app frontends over the shared mymind-api.
- **Focus** — Keeping three framework stacks in lockstep by barring each from card, search and graph storage.
- **Learning outcome** — Wire a TypeScript app through an Eden typed client and run the Temporal worker that feeds it.
- **Innovation** — Every view goes through the Eden client and a SurrealDB Bearer JWT, so no frontend can grow its own competing schema.
- **Build** — 11 days, 15 commits

## Screenshots / evidence

No captured visual surface — the repo commits no screenshots; data lives in the sibling mymind-api service.

## Run

```shell
temporal server start-dev
npm run dev:temporal-worker
npm run dev:temporal-server
npm run dev
npm run release
```

## Details

- Open http://localhost:5173/ after all four tabs are running.
- The full API contract is the Eden client plus the OpenAPI document at mymind-api's `/openapi/json`.
- Deployed Temporal workers and the HTTP trigger need a Node host such as Render, Railway or AWS.
