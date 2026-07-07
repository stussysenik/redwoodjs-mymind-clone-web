# Tasks

> Sequencing: Phase 0–2 can start immediately. Phases 3–5 consume the companion
> backend change `enforce-content-fidelity` (mymind-api repo) — implement and
> deploy that first (its own tasks.md), then continue here. Phase 6 last.

## 0. Supersede + slim the dev loop
- [x] 0.1 Delete `openspec/changes/consume-mymind-api/` (absorbed by this change)
- [x] 0.2 Scope default `turbo dev` to the redwood app + its deps; next/nuxt become explicit `--filter` targets; verify `pnpm dev` starts clean with zero EADDRINUSE

## 1. Thin client seam
- [x] 1.1 Add the Eden client factory (`createClient(MYMIND_API_URL, jwt?)`) as the single data module in `apps/redwood-app`
- [x] 1.2 Worker auth seam: `/signin` route → `POST /v1/auth/signin` → HttpOnly Secure cookie; attach Bearer on server-side fetches; 401 → clear cookie, degrade to guest
- [x] 1.3 Replace `src/app/api/handlers.ts` data logic with Eden calls (cards list/get/create/patch, search, graph, weave)

## 2. Remove the legacy pipeline
- [x] 2.1 Delete `src/temporal/` and the `dev:temporal-*` scripts; drop `@temporalio/*` deps
- [x] 2.2 Delete `src/lib/supabase-server.ts` + `src/lib/glm.ts`; drop `@supabase/supabase-js` and GLM env usage
- [x] 2.3 Typecheck + build green with the legacy imports gone (`pnpm check` in the app)

## 3. Content-fidelity feed  *(needs backend deployed)*
- [x] 3.1 Feed queries exclude `fidelity: 'quarantined'` (server default) and render original-aspect-ratio images in the masonry, uncropped
- [x] 3.2 Typographic card component for notes / `media_source: 'typographic'` articles (no img element, set type)
- [x] 3.3 Needs-attention view: nav badge with live count, quarantined card list, Retry + manual-fix (PATCH) actions per card
- [x] 3.4 Card detail surfaces `media_source` provenance subtly

## 4. Magic actions
- [x] 4.1 Magic Save: optimistic skeleton card ≤100ms, `POST /v1/cards`, poll to settlement, `LoadingSteps` streams the step feedback; quarantined settlement animates out + badge increments (no error banners anywhere)
- [x] 4.2 Retry: one click → `POST /v1/cards/:id/retry` → in-place pending state
- [x] 4.3 Weave: selection mode (2–12 cards), single Weave button → `POST /v1/weave`; success drops the woven card at feed top; 502 shakes + releases

## 5. Public gallery
- [x] 5.1 Guest routing: no session → feed/search/detail from `/v1/public/*`; write verbs absent from the DOM
- [x] 5.2 Owner sign-in swaps the same routes into write mode in place

## 6. Deploy + verify (binary truth)
- [x] 6.1 Wrangler config for `build-your-own-algorithm.stussysenik.com`; `MYMIND_API_URL` as the only binding; `pnpm release` deploys green
- [ ] 6.2 Smoke against production API: guest feed renders real corpus; owner signin → save → settle → retry → weave all succeed end-to-end
- [x] 6.3 `oxlint` + strict `tsc --noEmit` to zero in `apps/redwood-app`
- [ ] 6.4 Browser verification (devtools MCP): console clean on feed, save flow, and gallery as guest; images verified at original aspect ratios
