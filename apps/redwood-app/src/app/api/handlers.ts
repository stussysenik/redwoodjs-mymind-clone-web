import type { RequestInfo } from "rwsdk/worker";
import { createClient, createClientFromEnv, getJwtFromRequest } from "@/lib/api-client";
import type { SaveCardRequest } from "@/lib/api-client";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function clientFromRequest(request: Request) {
  const jwt = getJwtFromRequest(request);
  return createClientFromEnv(jwt);
}

// GET /api/cards
export async function getCards({ request }: RequestInfo): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const client = clientFromRequest(request);
  const cards = params.has("q")
    ? await client.v1.search(params.get("q")!)
    : await client.v1.cards.list({
        limit: params.get("limit") ?? undefined,
        offset: params.get("offset") ?? undefined,
        type: params.get("type") ?? undefined,
        tag: params.get("tag") ?? undefined,
      });
  return json(cards);
}

// POST /api/save
export async function saveCard({ request }: RequestInfo): Promise<Response> {
  const body = (await request.json()) as SaveCardRequest;
  const client = clientFromRequest(request);
  const result = await client.v1.cards.create(body);
  return json(result, result.status === "enriching" ? 202 : 200);
}

// GET /api/search?q=
export async function searchCards({ request }: RequestInfo): Promise<Response> {
  const q = new URL(request.url).searchParams.get("q");
  if (!q) return json({ cards: [], total: 0 });
  const client = clientFromRequest(request);
  const result = await client.v1.search(q);
  return json(result);
}

// DELETE /api/cards/:id
export async function deleteCard({ params, request }: RequestInfo): Promise<Response> {
  const id = (params as { id?: string }).id;
  if (!id) return json({ error: "Missing id" }, 400);
  const client = clientFromRequest(request);
  const result = await client.v1.cards.delete(id);
  return json(result);
}

// GET /api/graph
export async function getGraph({ request }: RequestInfo): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const client = clientFromRequest(request);
  const result = await client.v1.graph({
    minWeight: params.get("minWeight") ?? undefined,
    limit: params.get("limit") ?? undefined,
  });
  return json(result);
}

// POST /api/cards/:id/retry
export async function retryCard({ params, request }: RequestInfo): Promise<Response> {
  const id = (params as { id?: string }).id;
  if (!id) return json({ error: "Missing id" }, 400);
  const client = clientFromRequest(request);
  const result = await client.v1.cards.retry(id);
  return json(result, 202);
}

// PATCH /api/cards/:id
export async function patchCard({ params, request }: RequestInfo): Promise<Response> {
  const id = (params as { id?: string }).id;
  if (!id) return json({ error: "Missing id" }, 400);
  const body = (await request.json()) as Record<string, unknown>;
  const client = clientFromRequest(request);
  const result = await client.v1.cards.patch(id, body);
  return json(result);
}

// POST /api/weave
export async function weaveCards({ request }: RequestInfo): Promise<Response> {
  const body = (await request.json()) as { card_ids: string[] };
  const client = clientFromRequest(request);
  const result = await client.v1.weave(body.card_ids);
  return json(result);
}

// GET /api/cards/:id
export async function getCard({ params, request }: RequestInfo): Promise<Response> {
  const id = (params as { id?: string }).id;
  if (!id) return json({ error: "Missing id" }, 400);
  const client = clientFromRequest(request);
  const result = await client.v1.cards.get(id);
  return json(result);
}

// POST /api/auth/signin
export async function signin({ request }: RequestInfo): Promise<Response> {
  const body = (await request.json()) as { email: string; password: string };
  const client = createClientFromEnv();
  const { token } = await client.v1.auth.signin(body);
  const response = json({ success: true });
  response.headers.set(
    "Set-Cookie",
    `mymind_jwt=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
  );
  return response;
}

// POST /api/auth/signout
export async function signout(): Promise<Response> {
  const response = json({ success: true });
  response.headers.set(
    "Set-Cookie",
    "mymind_jwt=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );
  return response;
}
