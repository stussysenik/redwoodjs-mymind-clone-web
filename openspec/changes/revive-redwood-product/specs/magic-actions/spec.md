# magic-actions

## ADDED Requirements

### Requirement: Magic Save is one click with optimistic settlement
Saving SHALL be a single action: the owner pastes or shares a URL (or types a
note) and confirms once. The card SHALL appear in the feed immediately as an
optimistic skeleton, stream enrichment progress via the step-function loading
component, and settle in place when the server reports `enrichment_status: 'done'`.
No intermediate dialogs, options, or error banners SHALL appear.

#### Scenario: URL save happy path
- **WHEN** the owner submits a URL in the save bar
- **THEN** a skeleton card appears at the top of the feed within 100ms
- **AND** extraction/enrichment/embedding steps animate while the client polls the card
- **AND** the settled card shows the original post's media (or typographic form) with title and tags

#### Scenario: Save settles quarantined
- **WHEN** a saved URL's media cannot be faithfully acquired
- **THEN** the optimistic card animates out of the feed, the Needs-attention badge increments
- **AND** no error banner is shown

### Requirement: Retry extraction is one click
Any quarantined card SHALL offer a single Retry action that re-runs the server's
full acquisition + enrichment pipeline for that card.

#### Scenario: Retry verb
- **WHEN** Retry is clicked
- **THEN** exactly one call (`POST /v1/cards/:id/retry`) is made and the card enters `pending` in place

### Requirement: Weave synthesizes selected cards in one click
The owner SHALL be able to enter selection mode, pick 2–12 cards, and click one
Weave button. The client SHALL call `POST /v1/weave` and drop the returned woven
note card into the top of the feed.

#### Scenario: Weave happy path
- **WHEN** 3 cards are selected and Weave is clicked
- **THEN** one new note card tagged `woven` appears at the top of the feed and selection mode exits

#### Scenario: Weave failure is choreographed
- **WHEN** `POST /v1/weave` returns 502
- **THEN** the selection shakes and releases with no error banner and no card created

#### Scenario: Guests have no write verbs
- **WHEN** an unauthenticated visitor views the gallery
- **THEN** save bar, Retry, selection mode, and Weave are absent from the UI
