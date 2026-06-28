# Spec Delta: data-access

## ADDED Requirements

### Requirement: Apps consume mymind-api as the data source
Every app in this repo (`next-app`, `nuxt-app`, `redwood-app`) SHALL read and
write all card, search, and graph data through the shared `mymind-api` service,
never against the database directly. TypeScript code SHALL use the Eden typed
client (`import { createClient } from '@mymind/api/client'`).

#### Scenario: App lists cards via the client
- **WHEN** an app needs the active card feed
- **THEN** it calls `createClient(baseUrl, jwt).v1.cards.get({ query })` and
  renders the returned cards, issuing no direct database query

#### Scenario: App resolves the base URL from configuration
- **WHEN** an app constructs its `mymind-api` client
- **THEN** the base URL comes from environment configuration (e.g.
  `MYMIND_API_URL`) rather than a hard-coded value

### Requirement: Authenticated request forwarding
Each app SHALL authenticate requests to `mymind-api` with the caller's native
SurrealDB JWT sent as `Authorization: Bearer <jwt>`. Where an app keeps a
per-framework server layer, that layer SHALL be a thin pass-through that forwards
the JWT rather than re-implementing data logic.

#### Scenario: JWT forwarded on a write
- **WHEN** an authenticated user creates a card in any app
- **THEN** the app POSTs to `/v1/cards` through the Eden client with the user's
  `Authorization: Bearer <jwt>`, and the card is created owned by that caller

#### Scenario: Missing token is rejected
- **WHEN** a request reaches an app without a valid SurrealDB JWT
- **THEN** the app does not call `mymind-api` with ambient credentials and the
  request is treated as unauthenticated

### Requirement: Local data and query logic removed
This repo SHALL NOT contain card/search/graph data logic or direct `@mymind/db`
data usage. The removed surfaces include `next-app/src/app/api/cards/route.ts`
data logic, `nuxt-app/server/utils/cardRepo.ts`, `nuxt-app/server/utils/surreal.ts`,
and the `redwood-app` query layer; the database credential surface is removed from
app configuration.

#### Scenario: No direct database access remains
- **WHEN** the repo is searched for direct `@mymind/db` data imports or local
  card/search/graph query implementations in the apps
- **THEN** none are found; all such access goes through the `mymind-api` client

#### Scenario: Search and graph go through the API
- **WHEN** an app performs a search or loads the graph view
- **THEN** it calls `GET /v1/search?q=` or `GET /v1/graph` through the client,
  with no local search or graph query code

### Requirement: README documents the dependency
The repo README SHALL document that its apps depend on the shared `mymind-api`
service, consumed via the Eden client, and SHALL link the contract.

#### Scenario: Reader finds the data-backend section
- **WHEN** a developer opens `README.md`
- **THEN** a "Data backend" section names `mymind-api`
  (github.com/stussysenik/mymind-api), states it is consumed via the Eden client,
  and links the contract
