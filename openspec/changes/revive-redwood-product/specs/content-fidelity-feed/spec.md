# content-fidelity-feed

## ADDED Requirements

### Requirement: The feed renders only faithful cards
The feed SHALL render only cards whose server-computed `fidelity` is `'faithful'`
or `'pending'`; cards with `fidelity: 'quarantined'` SHALL be excluded from every
feed, search, and graph surface. A card with an image SHALL render that image at
its original aspect ratio, uncropped.

#### Scenario: Quarantined card excluded
- **WHEN** the feed loads and the corpus contains a card with `fidelity: 'quarantined'`
- **THEN** that card does not appear in the feed, search results, or graph
- **AND** the Needs-attention nav badge count includes it

#### Scenario: Aspect ratio preserved
- **WHEN** a faithful card with a 4:5 portrait image renders in the masonry
- **THEN** the image displays at 4:5, uncropped and unletterboxed

### Requirement: Notes and clean articles render as typographic cards
Cards of type `note` SHALL be rendered as designed typographic cards — set
title/excerpt, no image element, no placeholder graphic. The same rendering
SHALL apply to cards whose faithful form is extracted text (the server's
`metadata.media_source: 'typographic'` verdict).

#### Scenario: Note in feed
- **WHEN** a note card renders
- **THEN** it shows a type-set text card with no `<img>` and no broken-image or generic placeholder

### Requirement: Needs-attention view with two exits
The app SHALL provide a Needs-attention view listing the owner's quarantined
cards, reachable from nav with a live count badge. Each card there SHALL offer
exactly two actions: 1-click Retry extraction, and manual fix (edit the card's
image/content directly).

#### Scenario: Retry from quarantine
- **WHEN** the owner clicks Retry on a quarantined card
- **THEN** the client calls `POST /v1/cards/:id/retry`, the card shows `pending` state in place
- **AND** on the server marking it faithful it leaves the view and the badge decrements

#### Scenario: Manual fix
- **WHEN** the owner edits a quarantined card's image URL and saves
- **THEN** the client sends `PATCH /v1/cards/:id` and the card exits quarantine as faithful with `media_source: 'manual'`

#### Scenario: Guest cannot see quarantine
- **WHEN** an unauthenticated visitor browses the gallery
- **THEN** no Needs-attention view, badge, or quarantined card is reachable
