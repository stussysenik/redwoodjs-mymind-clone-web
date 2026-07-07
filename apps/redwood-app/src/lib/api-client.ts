import { getEnv } from "./env";

export type FidelityStatus = "faithful" | "pending" | "quarantined";
export type MediaSource = "platform" | "oembed" | "og" | "manual" | "typographic";
export type CardType =
  | "article" | "image" | "note" | "product" | "book"
  | "video" | "social" | "movie" | "audio";
export type EnrichmentStatus = "pending" | "scraping" | "classifying" | "embedding" | "done" | "failed";

export interface CardMetadata {
  source?: string;
  media_source?: MediaSource;
  [key: string]: unknown;
}

export interface Card {
  id: string;
  type: CardType;
  title: string | null;
  content: string | null;
  url: string | null;
  image_url: string | null;
  tags: string[];
  metadata: CardMetadata;
  fidelity: FidelityStatus;
  enrichment_status: EnrichmentStatus;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  archived_at: string | null;
}

export interface SaveCardRequest {
  url?: string;
  text?: string;
  image_url?: string;
  title?: string;
  type?: CardType;
  source?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  tags: string[];
  size: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

export interface GraphEdge {
  source: string | GraphNode;
  target: string | GraphNode;
  weight: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  stats: {
    total: number;
    byType: Record<string, number>;
    topTags: Array<{ tag: string; count: number }>;
  };
}

class ApiError extends Error {
  constructor(public status: number, body: string) {
    super(`API ${status}: ${body}`);
  }
}

function parseCookie(cookieHeader: string, name: string): string | null {
  const match = cookieHeader.match(new RegExp(`(?:^|;)\\s*${name}\\s*=\\s*([^;]+)`));
  return match ? match[1] : null;
}

export function getJwtFromRequest(request: Request): string | null {
  return parseCookie(request.headers.get("cookie") ?? "", "mymind_jwt");
}

export function createClient(baseUrl: string, jwt?: string | null) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (jwt) headers["authorization"] = `Bearer ${jwt}`;

  async function request<T>(
    path: string,
    opts?: { method?: string; body?: unknown; params?: Record<string, string | undefined> }
  ): Promise<T> {
    const url = new URL(path, baseUrl);
    if (opts?.params) {
      for (const [k, v] of Object.entries(opts.params)) {
        if (v !== undefined) url.searchParams.set(k, v);
      }
    }
    const res = await fetch(url.toString(), {
      method: opts?.method ?? "GET",
      headers,
      body: opts?.body ? JSON.stringify(opts.body) : undefined,
    });
    if (!res.ok) throw new ApiError(res.status, await res.text());
    return res.json() as Promise<T>;
  }

  return {
    request,
    v1: {
      cards: {
        list: (params?: { limit?: string; offset?: string; type?: string; tag?: string }) =>
          request<{ cards: Card[]; total: number }>("/v1/cards", { params }),
        get: (id: string) => request<Card>(`/v1/cards/${id}`),
        create: (data: SaveCardRequest) =>
          request<{ id: string; status: string }>("/v1/cards", { method: "POST", body: data }),
        patch: (id: string, data: Partial<Record<string, unknown>>) =>
          request<Card>(`/v1/cards/${id}`, { method: "PATCH", body: data }),
        delete: (id: string) =>
          request<{ id: string; status: string }>(`/v1/cards/${id}`, { method: "DELETE" }),
        retry: (id: string) =>
          request<{ id: string; status: string }>(`/v1/cards/${id}/retry`, { method: "POST" }),
      },
      search: (q: string, params?: { type?: string }) =>
        request<{ cards: Card[]; total: number }>("/v1/search", { params: { q, ...params } }),
      graph: (params?: { minWeight?: string; limit?: string }) =>
        request<GraphData>("/v1/graph", { params }),
      weave: (cardIds: string[]) =>
        request<Card>("/v1/weave", { method: "POST", body: { card_ids: cardIds } }),
      auth: {
        signin: (credentials: { email: string; password: string }) =>
          request<{ token: string }>("/v1/auth/signin", { method: "POST", body: credentials }),
      },
      public: {
        feed: (params?: { limit?: string; offset?: string }) =>
          request<{ cards: Card[]; total: number }>("/v1/public/feed", { params }),
        search: (q: string) =>
          request<{ cards: Card[]; total: number }>("/v1/public/search", { params: { q } }),
        card: (id: string) => request<Card>(`/v1/public/cards/${id}`),
      },
    },
  };
}

export function createClientFromEnv(jwt?: string | null) {
  const base = getEnv("MYMIND_API_URL");
  if (!base) throw new Error("MYMIND_API_URL not configured");
  return createClient(base, jwt);
}
