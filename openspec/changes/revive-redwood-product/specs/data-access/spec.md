# data-access

## ADDED Requirements

### Requirement: All data flows through the mymind-api Eden client
The app SHALL read and write all card, search, graph, and weave data exclusively
through the typed Eden client against `MYMIND_API_URL`'s `/v1` surface. The app
SHALL NOT hold database credentials, Supabase clients, Temporal workers, or
direct LLM API keys.

#### Scenario: Feed load
- **WHEN** the home feed loads for the signed-in owner
- **THEN** cards come from `GET /v1/cards` via the Eden client with the owner's JWT as `Authorization: Bearer`
- **AND** no code path in `apps/redwood-app` imports `@supabase/supabase-js`, `@temporalio/*`, or `@mymind/db`

#### Scenario: Legacy pipeline removed
- **WHEN** the change is complete
- **THEN** `src/temporal/`, `src/lib/supabase-server.ts`, and `src/lib/glm.ts` no longer exist
- **AND** `apps/redwood-app` typechecks and builds without them

### Requirement: Owner JWT lives in an HttpOnly cookie managed by the Worker
The Worker SHALL exchange owner credentials via `POST /v1/auth/signin`, store the
returned JWT in an HttpOnly Secure cookie, and attach it server-side to upstream
requests. The JWT SHALL NOT be readable by client-side JavaScript.

#### Scenario: Sign-in
- **WHEN** the owner submits valid credentials on `/signin`
- **THEN** the Worker sets the JWT cookie and redirects to the feed with write actions enabled

#### Scenario: Expired token
- **WHEN** an upstream call returns 401
- **THEN** the Worker clears the cookie and the UI degrades to the public read-only view without an error banner
