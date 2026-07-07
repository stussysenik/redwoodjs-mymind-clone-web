# public-gallery

## ADDED Requirements

### Requirement: Unauthenticated visitors get a read-only gallery of the real corpus
Visitors without a session SHALL see the showcase corpus (feed, search, card
detail) served from `GET /v1/public/*` routes. The gallery SHALL contain no fake,
seeded, or placeholder cards and SHALL require no sign-up, cookie, or token.

#### Scenario: Cold visit
- **WHEN** a visitor opens the root URL with no cookies
- **THEN** the full visual feed of faithful cards renders from `/v1/public/feed`
- **AND** first meaningful cards are visible without any auth prompt

#### Scenario: Search as guest
- **WHEN** a visitor searches
- **THEN** results come from `/v1/public/search` scoped to the showcase corpus

### Requirement: Owner sign-in unlocks write mode in place
A single `/signin` route SHALL authenticate the owner; after sign-in the same
surfaces gain the magic actions without navigation elsewhere.

#### Scenario: Guest to owner
- **WHEN** the owner signs in from the gallery
- **THEN** the feed remains (same route), now with save bar, selection mode, and Needs-attention badge
