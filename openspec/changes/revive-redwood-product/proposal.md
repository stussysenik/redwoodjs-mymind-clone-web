# Revive Redwood Product

## Why

The monorepo drifted into three half-alive frontends while the real product idea —
**one magic click, because the dev pre-solved the logic** — never shipped on any of
them. Meanwhile the backend quietly got good: `mymind-api` on Hetzner serves the
full 3,252-card corpus (3,187 enriched, Cerebras `gemma-4-31b` schema-assured
enrichment, weave/search/graph routes live). The gap is entirely on this side:
`apps/redwood-app` still talks to Supabase + Temporal + GLM directly, the
`consume-mymind-api` change (thin-client migration) has 0/14 tasks done, and the
feed renders whatever `og:image` said — metadata fluff instead of the original
post's content, the product's defining defect.

This change makes `redwood-app` the one canonical product: a thin, fast Cloudflare
Workers client of `mymind-api`, with a strict content-fidelity feed, three 1-click
magic actions, and a public read-only gallery good enough to anchor
stussysenik.com/works for design-engineer / model-behavior-engineer applications.

**Product thesis (governs every UI decision):** every capability is one click.
Save is one click. Repair is one click. Synthesis (weave) is one click. The
intelligence lives server-side, pre-solved; the client's job is to make that feel
like magic — optimistic, immediate, honest.

## What Changes

- **Thin client (absorbs `consume-mymind-api`):** all data flows through the Eden
  typed client against `mymind-api /v1`. **REMOVED:** `src/temporal/` (worker,
  server, workflows, activities), `src/lib/supabase-server.ts`, `src/lib/glm.ts`,
  and all direct `@mymind/db` / Supabase usage. The superseded
  `openspec/changes/consume-mymind-api/` directory is deleted; its intent lands
  here.
- **Content-fidelity feed (strict, all types):** the feed renders only faithful
  cards. External-source cards show the original post's media (server-verified via
  the companion backend change); notes and cleanly-extracted articles render as
  designed typographic cards — their text IS the content. Cards the server
  quarantined (`fidelity: 'quarantined'`) never appear in the feed; they live in a
  "Needs attention" view with a nav count badge and two exits: 1-click retry or
  manual fix.
- **Magic actions v1:** Magic Save (paste/share URL → instant optimistic card →
  enrichment steps stream in via the existing `LoadingSteps` component), Retry
  extraction (on quarantined cards), Weave (select 2–12 cards → one new synthesized
  note card, `POST /v1/weave` already live).
- **Public gallery:** unauthenticated visitors get a read-only view of the real
  corpus (feed + search + card detail) through the backend's public routes — no
  demo accounts, no fake data. Owner sign-in (`/v1/auth/signin`) unlocks the write
  actions.
- **Deployment:** `wrangler deploy` to Cloudflare Workers at
  `build-your-own-algorithm.stussysenik.com`; the app's only secretless config is
  `MYMIND_API_URL`. Default `turbo dev` runs redwood-app alone (next/nuxt become
  opt-in filters), ending the port-collision pile-ups.

## Impact

- Affected specs (all ADDED here): `data-access`, `content-fidelity-feed`,
  `magic-actions`, `public-gallery`, `deployment`
- Affected code: `apps/redwood-app/**` (data layer replaced, feed/actions/auth
  built out), root `turbo.json` / `package.json` (dev pipeline scope)
- **Depends on** the companion backend change
  `enforce-content-fidelity` in `~/Desktop/mymind-api/openspec` (fidelity field +
  linter + retry endpoint + public read routes) being deployed first. Weave,
  search, graph, auth, and CRUD routes are already live and need nothing.
- Removes every database/AI credential from this repo; the deployed Worker holds
  no secrets at all.
