# Consume mymind-api

## Why
This monorepo's three apps (`next-app`, `nuxt-app`, `redwood-app`) each re-write
the same card/search/graph logic against the database — `next-app`'s
`src/app/api/cards/route.ts` and `nuxt-app`'s `server/utils/cardRepo.ts` are
parallel implementations of one thing, both leaning on the local `@mymind/db`
package. That logic now lives once in the shared `mymind-api` service
(github.com/stussysenik/mymind-api), the single data source for all five mymind
stack repos. Keeping private DB logic here means duplication, drift, and a second
place that holds database credentials.

## What Changes
- All three apps become thin clients of `mymind-api`, reading and writing through
  the Eden typed client (`import { createClient } from '@mymind/api/client'`),
  authenticated with the caller's SurrealDB JWT as `Authorization: Bearer <jwt>`.
- **REMOVED** local card/search/graph data logic and direct `@mymind/db` data
  usage from every app: `next-app/src/app/api/cards/route.ts`,
  `nuxt-app/server/utils/cardRepo.ts` + `nuxt-app/server/utils/surreal.ts`, and
  the equivalent `redwood-app` query layer. Per-framework server code, where it
  survives, is a thin pass-through that forwards the JWT.
- The repo README documents the dependency on `mymind-api` and links the contract.

## Impact
- Affected specs: `data-access` (ADDED)
- Affected apps: `apps/next-app`, `apps/nuxt-app`, `apps/redwood-app`
- Removes the local DB credential surface from this repo; the apps need only
  `mymind-api`'s base URL and a SurrealDB JWT.
- Depends on `mymind-api`'s `extract-shared-data-backend` change being deployed
  and publishing `@mymind/api` types + the OpenAPI doc.
