# MyMind Clone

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
