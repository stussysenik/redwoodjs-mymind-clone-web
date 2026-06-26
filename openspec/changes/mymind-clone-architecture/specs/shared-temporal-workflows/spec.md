# Shared Temporal Workflows

## ADDED Requirements

### Requirement: Unified Background Orchestration
Temporal MUST run as a standalone worker package that handles all AI and metadata operations, ensuring no frontend client executes this heavy logic directly.

#### Scenario: A new card is saved from any frontend
- **Given** the Temporal worker is running and listening to the shared task queue
- **When** Nuxt or Next.js triggers `ProcessNewCardWorkflow` using the Temporal client
- **Then** the worker must fetch the URL metadata, extract text, call NVIDIA NIM for enrichment, and call NVIDIA NIM for embeddings.
- **And** the worker must update the card document in SurrealDB directly.

### Requirement: Deterministic Failure Recovery
The Temporal workflows MUST implement retries for any flakiness in the NVIDIA NIM API or Surreal Cloud connection.

#### Scenario: NVIDIA NIM API rate limits or times out
- **Given** a `ProcessNewCardWorkflow` is executing the `generateEmbeddings` activity
- **When** the NVIDIA NIM API returns a 429 or 5xx error
- **Then** the activity must fail, causing Temporal to deterministically retry the activity with exponential backoff until it succeeds.
