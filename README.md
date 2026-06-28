# MyMind Clone

## Data backend
This repo's apps (`next-app`, `nuxt-app`, `redwood-app`) do not talk to the
database directly. All card, search, and graph data is owned by the shared
**`mymind-api`** service ([github.com/stussysenik/mymind-api](https://github.com/stussysenik/mymind-api)) —
the single data source for every mymind stack repo.

TypeScript apps consume it through the **Eden** typed client:

```ts
import { createClient } from '@mymind/api/client'

const api = createClient(process.env.MYMIND_API_URL!, jwt)
const { data } = await api.v1.cards.get({ query: { view: 'active' } })
```

Requests are authenticated with a native SurrealDB JWT sent as
`Authorization: Bearer <jwt>`. The full contract is the Eden client plus the
OpenAPI document at `mymind-api`'s `/openapi/json`.

## Requirements
- Node.js & `npm`
- [Temporal CLI](https://learn.temporal.io/getting_started/typescript/dev_environment/)

## Environment Variables
Create a `.env` file at the root:
```env
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
ZHIPU_API_KEY=...
```

## Local Development

Run the following processes concurrently in separate terminal tabs:

**Tab 1: Temporal Server**
```shell
temporal server start-dev
```

**Tab 2: Temporal Worker**
```shell
npm run dev:temporal-worker
```

**Tab 3: Temporal HTTP Trigger**
```shell
npm run dev:temporal-server
```

**Tab 4: Web Application**
```shell
npm run dev
```

Open `http://localhost:5173/` in your browser.

## Deployment
```shell
npm run release
```
*Note: Deploy `src/temporal/worker.ts` and `server.ts` to a Node environment (Render/Railway/AWS).*
