# deployment

## ADDED Requirements

### Requirement: The app deploys to Cloudflare Workers at the product domain
`apps/redwood-app` SHALL deploy via `wrangler deploy` and serve at
`build-your-own-algorithm.stussysenik.com`. The Worker's configuration SHALL
consist of `MYMIND_API_URL` only — no database, Supabase, Temporal, or LLM
credentials.

#### Scenario: Production deploy
- **WHEN** `pnpm release` runs in `apps/redwood-app`
- **THEN** the build deploys to Cloudflare and `https://build-your-own-algorithm.stussysenik.com` serves the public gallery over HTTPS

#### Scenario: Secretless worker
- **WHEN** the deployed Worker's bindings are inspected
- **THEN** `MYMIND_API_URL` is the only app-specific value present

### Requirement: Default dev loop runs the product app alone
`turbo dev` at the repo root SHALL start only the redwood app (plus its package
dependencies). next-app and nuxt-app SHALL run only via explicit `--filter`.

#### Scenario: Clean dev start
- **WHEN** `pnpm dev` runs at the repo root with no other dev servers up
- **THEN** only the redwood app binds a port (3300) and startup succeeds with zero EADDRINUSE failures

#### Scenario: Other stacks opt-in
- **WHEN** `pnpm dev --filter next-app` runs
- **THEN** next-app starts as before; it is absent from the default pipeline
