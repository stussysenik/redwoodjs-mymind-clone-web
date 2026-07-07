# Design — revive-redwood-product

## Context

Two repos, one contract. The backend (`mymind-api`, Hetzner/Coolify, SurrealDB
canonical with 3,252 cards) owns all intelligence: enrichment (Cerebras
`gemma-4-31b`), embeddings, dedupe, weave. This repo owns exactly one thing after
this change: the product surface on Cloudflare Workers. Every decision below
follows from the thesis *one magic click — the dev pre-solved the logic*.

## Cross-repo contract (with `enforce-content-fidelity` in mymind-api)

The client consumes these additions; it never computes fidelity itself:

- `card.fidelity: 'faithful' | 'pending' | 'quarantined'` — server-computed.
  Feed endpoints exclude `quarantined` by default.
- `card.metadata.media_source: 'platform' | 'oembed' | 'og' | 'manual' | 'typographic'`
  — provenance, surfaced subtly in card detail (a model-behavior talking point:
  the linter's verdict is inspectable).
- `POST /v1/cards/:id/retry` → 202, card returns with `fidelity: 'pending'`.
- `PATCH /v1/cards/:id` with `image_url` → server marks `fidelity: 'faithful'`,
  `media_source: 'manual'` (manual fix wins).
- `GET /v1/public/feed|search|cards/:id` — unauthenticated, read-only, scoped
  server-side to the showcase owner's non-quarantined, non-archived cards.

If the backend change is not yet deployed, the client treats missing `fidelity`
as `'faithful'` (graceful during rollout), but tasks sequence backend-first so
this path is transient.

## Decisions

### D1 — Auth: owner JWT in an HttpOnly cookie, guest needs nothing
The RedwoodSDK worker proxies `/v1/auth/signin` and sets the SurrealDB JWT as an
HttpOnly, Secure, SameSite=Lax cookie; server-side fetches attach it as `Bearer`.
No token ever reaches client JS (XSS-safe, and the Worker is the natural seam).
Guests hit only `/v1/public/*` — no JWT, no cookie, no demo account. This honors
the strict-auth rule: exactly one real account (the owner) exists in the flow.
*Alternative rejected:* token in localStorage + client-side Eden calls — simpler
wiring, but leaks the token to any injected script and bakes CORS coupling.

### D2 — Quarantine is a filter, not a place
"Needs attention" is a filtered view (`fidelity=quarantined`), not a `space`
record. No state duplication, nothing to keep in sync; the server's fidelity
field is the single source of truth (DOP: the data already expresses it). The UI
*presents* it as a space in nav with a live count badge.

### D3 — Optimistic save with honest settlement
Magic Save inserts a skeleton card into the feed immediately (client-generated
temp id), fires `POST /v1/cards`, then reconciles: the existing `LoadingSteps`
Lit+GSAP component plays extraction → enrichment → embedding steps while polling
the card until `enrichment_status: 'done'`. If the card settles as
`quarantined`, it animates *out* of the feed and the Needs-attention badge
increments — failure is choreographed, never an error banner (standing feedback
rule: no error banners).

### D4 — Typographic cards are first-class, not fallbacks
Notes and clean articles render as designed text cards (type-set title/excerpt,
tuned per aspect slot in the masonry). This is the strict-mode answer for content
whose original form IS text. Images always render at original aspect ratio
(are.na-fidelity rule); no crops, no letterboxing.

### D5 — Weave UX: selection mode, one verb
Long-press/click-and-hold enters select mode; picking 2–12 cards surfaces one
floating "Weave" button. `POST /v1/weave` is synchronous — on success the new
woven card drops into the top of the feed with its `woven` tag; on 502 the
selection shakes and releases (again, no banner). No options, no dialog: one
click, pre-solved.

### D6 — Monorepo slimming, not deletion
`turbo dev` default scope becomes `redwood-mymind-clone-web` (the app) +
`@mymind/ui` only. next/nuxt apps stay in the repo (each stack later graduates to
its own repo per the constellation plan) but require an explicit
`--filter` to run. No port collisions, one canonical dev loop.

## Risks

- **Instagram/X media acquisition is genuinely hard** (login walls). That risk
  lives in the backend change; this client's contract is only *render what the
  server verified*. Worst case some social cards sit in Needs-attention — which
  is the designed behavior, not a failure mode.
- **Public gallery exposes the real corpus.** Mitigated server-side: public
  routes are read-only, exclude quarantined/archived, and can later scope to a
  curated space with a one-line filter change.
- **RedwoodSDK is young.** The app already builds on it (RSC + Workers); we stay
  on the paved path (`rw-scripts`, `wrangler deploy`) and keep the client thin so
  a framework swap would cost days, not weeks.
