# XState UI Orchestration

## ADDED Requirements

### Requirement: Card Lifecycle Is Modeled as an XState Machine
The client-side lifecycle of a card (idle → saving → enriching → enriched, with a failed branch) MUST be modeled as a single XState machine that is the only source of UI truth. Components MUST NOT track lifecycle with ad-hoc boolean flags such as `isLoading`/`isError`.

#### Scenario: A user saves a new card
- **Given** the card UI is in the `idle` state
- **When** the user drops a link and the save is dispatched
- **Then** the machine MUST transition `idle → saving → enriching`
- **And** the rendered UI MUST be derived solely from the machine's current state value.

### Requirement: The Machine Drives the GSAP Loading Steps
The XState machine MUST drive the GSAP step-function loading component deterministically, mapping each enrichment phase to a discrete step index so the animation cannot drift out of sync with real progress.

#### Scenario: Enrichment advances through phases
- **Given** the machine is in the `enriching` state with sub-states for `scraping`, `embedding`, and `tagging`
- **When** the machine enters each sub-state in order
- **Then** the loading component's `currentStep` MUST advance to the matching index for that sub-state
- **And** the GSAP timeline MUST only animate forward when the machine actually transitions, never on a timer alone.

### Requirement: SurrealDB Live Events Transition the Machine
Realtime updates from SurrealDB Live Queries MUST be delivered to the machine as events. The machine MUST reach `enriched` only in response to a live event confirming the Temporal worker wrote the enriched row, not by client-side optimism or polling.

#### Scenario: The Temporal worker finishes enrichment
- **Given** the machine is in the `enriching` state
- **When** a SurrealDB Live Query emits the updated, enriched card row
- **Then** the machine MUST receive a `CARD_ENRICHED` event and transition to `enriched`
- **And** if the live event reports a failure, the machine MUST transition to `failed` and expose a retry transition back to `saving`.
