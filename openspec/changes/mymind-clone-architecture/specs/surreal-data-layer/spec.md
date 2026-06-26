# Surreal Data Layer

## ADDED Requirements

### Requirement: Multi-Frontend Shared Schema
The SurrealDB instance MUST act as the single source of truth for all clients, storing cards, spaces, and graph relationships natively.

#### Scenario: App initializes connection to SurrealDB Cloud
- **Given** the monorepo has multiple frontend applications
- **When** any of the applications boots and accesses the data layer
- **Then** it must connect to the shared SurrealDB Cloud instance defined in the shared `.env` configuration.
- **And** it must execute queries using `Effect.ts` to ensure type safety and error handling.

### Requirement: Vector Search Indexing
The database MUST natively support HNSW indexes on card embeddings to allow semantic discovery.

#### Scenario: User searches for a semantic concept
- **Given** cards have an `embedding` field populated with a 1536-dimensional vector
- **When** the vector search endpoint is called with a query vector
- **Then** SurrealDB must return the nearest neighbors using the HNSW index on the `embedding` column.
