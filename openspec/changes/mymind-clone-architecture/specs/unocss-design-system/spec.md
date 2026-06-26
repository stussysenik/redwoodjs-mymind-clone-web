# UnoCSS Design System

## ADDED Requirements

### Requirement: UnoCSS Is the Single Styling Engine
UnoCSS MUST be the only CSS authoring engine across every frontend. Tailwind CSS and `class-variance-authority` MUST be removed so that no app ships two competing utility runtimes.

#### Scenario: An app is built for production
- **Given** any frontend in `apps/*` is compiled for production
- **When** the bundler resolves styling dependencies
- **Then** only the UnoCSS runtime and the shared preset MUST be present
- **And** no `tailwindcss`, `@tailwindcss/postcss`, or `class-variance-authority` dependency MUST remain in that app's `package.json`.

### Requirement: Shared Preset Owns the Design Tokens
A single shared preset package MUST define the Xerox-PARC / early-computing design tokens (colors, spacing, radii, typography, shadows) so all frontends render an identical visual language. Apps MUST NOT redefine these tokens locally.

#### Scenario: A token value changes
- **Given** the brand spacing scale is edited in the shared preset
- **When** every app re-runs its UnoCSS build
- **Then** all three frontends MUST reflect the new spacing without any per-app edit.

### Requirement: Component Variants Use Presets and Shortcuts, Not CVA
Component variants (size, tone, state) MUST be expressed as UnoCSS shortcuts or rules in the shared preset rather than `cva()` calls in component code. This keeps variant logic portable to Vue, React, and RedwoodSDK consumers.

#### Scenario: A new button tone is added
- **Given** a designer needs a `danger` button tone
- **When** the tone is added as a UnoCSS shortcut (e.g. `btn-danger`) in the shared preset
- **Then** every frontend MUST be able to apply `btn-danger` with no framework-specific variant code
- **And** no `class-variance-authority` import MUST be introduced to support it.

### Requirement: Redwood-Inspired Shared Component Package
UI components MUST be co-located in a single shared package in this monorepo, following RedwoodSDK file-colocation conventions, and consumed by the Redwood, Nuxt, and Next apps rather than duplicated per app.

#### Scenario: A frontend needs a card component
- **Given** the Nuxt and Next apps both render the masonry card
- **When** each app imports the card UI
- **Then** both MUST import from the shared component package
- **And** the package MUST bundle its UnoCSS preset alongside the component so the styling travels with it ("cargo together").
