import type { RequestInfo } from "rwsdk/worker";
import { getSupabaseAdmin } from "@/lib/supabase-server";
import { enrichCard } from "@/lib/glm";
import type { Card, CardType, SaveCardRequest } from "@/types";

const USER_ID = "demo-user";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const URL_TYPE_MAP: Record<string, CardType> = {
  "youtube.com": "video",
  "youtu.be": "video",
  "tiktok.com": "video",
  "twitter.com": "social",
  "x.com": "social",
  "instagram.com": "social",
  "reddit.com": "social",
  "linkedin.com": "social",
  "goodreads.com": "book",
  "amazon.com": "product",
  "spotify.com": "audio",
  "pinterest.com": "image",
};

function detectType(url?: string | null, explicit?: CardType): CardType {
  if (explicit) return explicit;
  if (!url) return "note";
  try {
    const host = new URL(url).hostname.replace("www.", "");
    for (const [domain, type] of Object.entries(URL_TYPE_MAP)) {
      if (host.includes(domain)) return type;
    }
  } catch {
    // not a parseable URL
  }
  return "article";
}

// GET /api/cards
export async function getCards({ request }: RequestInfo): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const db = getSupabaseAdmin();

  let q = db
    .from("cards")
    .select("*")
    .eq("user_id", USER_ID)
    .order("created_at", { ascending: false });

  if (params.get("deleted")) {
    q = q.not("deleted_at", "is", null);
  } else if (params.get("archived")) {
    q = q.is("deleted_at", null).not("archived_at", "is", null);
  } else {
    q = q.is("deleted_at", null).is("archived_at", null);
  }

  const type = params.get("type");
  const tag = params.get("tag");
  if (type) q = q.eq("type", type);
  if (tag) q = q.contains("tags", [tag]);

  const limit = Number(params.get("limit") ?? 50);
  const offset = Number(params.get("offset") ?? 0);
  q = q.range(offset, offset + limit - 1);

  const { data, error } = await q;
  if (error) return json({ error: error.message }, 500);
  return json({ cards: (data ?? []) as Card[], total: data?.length ?? 0 });
}

// POST /api/save
export async function saveCard({ request }: RequestInfo): Promise<Response> {
  const body = (await request.json()) as SaveCardRequest;
  const db = getSupabaseAdmin();
  const type = detectType(body.url, body.type);

  const { data, error } = await db
    .from("cards")
    .insert({
      user_id: USER_ID,
      type,
      url: body.url ?? null,
      title: body.title ?? null,
      content: body.text ?? null,
      image_url: body.image_url ?? null,
      tags: [],
      metadata: { source: body.source ?? "web" },
    })
    .select("id")
    .single();

  if (error || !data) {
    return json({ error: error?.message ?? "Insert failed" }, 500);
  }

  const cardId = (data as { id: string }).id;

  // Background enrichment — don't await (best effort).
  enrichCard({ url: body.url, title: body.title, text: body.text, type })
    .then(async (enriched) => {
      await db
        .from("cards")
        .update({
          title: enriched.title,
          content: enriched.summary || body.text,
          tags: enriched.tags,
          updated_at: new Date().toISOString(),
        })
        .eq("id", cardId);
    })
    .catch(() => {});

  return json({ id: cardId, status: "enriching" });
}

// GET /api/search?q=
export async function searchCards({ request }: RequestInfo): Promise<Response> {
  const q = new URL(request.url).searchParams.get("q");
  if (!q) return json({ cards: [], total: 0 });

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("cards")
    .select("*")
    .eq("user_id", USER_ID)
    .is("deleted_at", null)
    .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return json({ error: error.message }, 500);
  return json({ cards: (data ?? []) as Card[], total: data?.length ?? 0 });
}

// DELETE /api/cards/:id — soft delete
export async function deleteCard({ params }: RequestInfo): Promise<Response> {
  const id = (params as { id?: string }).id;
  if (!id) return json({ error: "Missing id" }, 400);

  const db = getSupabaseAdmin();
  const { error } = await db
    .from("cards")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", USER_ID);

  if (error) return json({ error: error.message }, 500);
  return json({ id, status: "deleted" });
}

// GET /api/graph — shared graph data contract
export async function getGraph({ request }: RequestInfo): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const minWeight = Number(params.get("minWeight") ?? 1);
  const cap = Number(params.get("limit") ?? 200);
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("cards")
    .select("id, title, type, tags")
    .eq("user_id", USER_ID)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(cap);

  if (error) return json({ error: error.message }, 500);

  const cards = (data ?? []) as Pick<Card, "id" | "title" | "type" | "tags">[];

  const edges: Array<{ source: string; target: string; weight: number }> = [];
  const degree: Record<string, number> = {};
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const a = cards[i]!;
      const b = cards[j]!;
      const shared = (a.tags ?? []).filter((t) => (b.tags ?? []).includes(t));
      if (shared.length >= minWeight) {
        edges.push({ source: a.id, target: b.id, weight: shared.length });
        degree[a.id] = (degree[a.id] ?? 0) + 1;
        degree[b.id] = (degree[b.id] ?? 0) + 1;
      }
    }
  }

  const nodes = cards.map((c) => ({
    id: c.id,
    label: (c.title ?? "Untitled").slice(0, 40),
    type: c.type,
    tags: c.tags ?? [],
    size: 4 + Math.min(degree[c.id] ?? 0, 12),
  }));

  const byType: Record<string, number> = {};
  const tagCounts: Record<string, number> = {};
  for (const c of cards) {
    byType[c.type] = (byType[c.type] ?? 0) + 1;
    for (const t of c.tags ?? []) tagCounts[t] = (tagCounts[t] ?? 0) + 1;
  }
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([tag, count]) => ({ tag, count }));

  return json({
    nodes,
    edges,
    stats: { total: cards.length, byType, topTags },
  });
}
