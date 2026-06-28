# Tasks

## 1. Client seam
- [ ] 1.1 Add `@mymind/api` dependency; create one shared Eden client factory
      (`createClient(baseUrl, jwt)`) read from env (`MYMIND_API_URL`)
- [ ] 1.2 Define the JWT pass-through: each app forwards the caller's
      `Authorization: Bearer <jwt>` to `mymind-api`

## 2. next-app
- [ ] 2.1 Replace `src/app/api/cards/route.ts` data logic with the Eden client
- [ ] 2.2 Route any search/graph access through the client
- [ ] 2.3 Remove direct `@mymind/db` data imports

## 3. nuxt-app
- [ ] 3.1 Remove `server/utils/cardRepo.ts` + `server/utils/surreal.ts`
- [ ] 3.2 Repoint `server/api/cards/*`, `search.get.ts`, `graph.get.ts`,
      `save.post.ts` at the Eden client
- [ ] 3.3 Remove direct `@mymind/db` data imports

## 4. redwood-app
- [ ] 4.1 Replace the local card/search/graph query layer with the Eden client
- [ ] 4.2 Remove direct `@mymind/db` data imports

## 5. Cleanup + docs
- [ ] 5.1 Drop now-unused `@mymind/db` data exports and DB credentials from app env
- [ ] 5.2 README: document the `mymind-api` dependency and link the contract

## 6. Verify
- [ ] 6.1 Typecheck clean across all three apps with the Eden client types
- [ ] 6.2 Smoke each app against a running `mymind-api`: list → create → search → graph
