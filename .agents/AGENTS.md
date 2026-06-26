# Project Context and Constraints

## Infrastructure
- **Deployment Platform:** All services are currently deployed on **Hetzner**.
- **Environment Variables:** The common frontend app layers are configured using `.env` files. Ensure `.env` is used appropriately across the monorepo apps.

## Tech Stack
- **Monorepo:** Managed via **Turborepo** (`turbo`) and **pnpm** workspaces.
- **Linting/Building:** **Oxc** (`oxlint`) is used by default for faster linting.
- **Workflow / Backend Services:** We use **Temporal.io** for workflow orchestration.
- **Database / Backend as a Service:** We use **Convex Cloud** for fast development of composable backends.

## Applications
The monorepo contains dedicated frontend versions in the `apps/` directory:
- `redwood-app`: Core RedwoodJS web application.
- `next-app`: Next.js application.
- `nuxt-app`: Nuxt.js application.

All these apps should utilize the composable backend pattern with Convex and Temporal where appropriate.
