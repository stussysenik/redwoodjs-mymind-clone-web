import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase env missing: set SUPABASE_URL and a key");
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function scrapeCardActivity(url: string): Promise<string> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "MyMindClone/1.0" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return text.replace(/<[^>]*>?/gm, " ").slice(0, 3000); // rudimentary text extraction
  } catch (e) {
    return "Failed to scrape URL";
  }
}

export async function classifyCardActivity(input: {
  url?: string | null;
  title?: string | null;
  text?: string | null;
  type: string;
}): Promise<{ title: string; tags: string[]; summary: string }> {
  const apiKey = process.env.ZHIPU_API_KEY;
  const fallback = {
    title: input.title || input.url || "Untitled",
    tags: ["auto-saved"],
    summary: input.text?.slice(0, 100) || "Auto enriched.",
  };

  if (!apiKey) return fallback;

  const prompt = `You are a knowledge card enricher. Given content, extract a clean title, 3-5 relevant tags, and a 1-sentence summary.
Respond ONLY as JSON: {"title": "...", "tags": ["...", "..."], "summary": "..."}

Content type: ${input.type}
URL: ${input.url ?? "none"}
Title hint: ${input.title ?? "none"}
Text: ${input.text?.slice(0, 800) ?? "none"}`;

  try {
    // using the base URL from env if available
    const base = process.env.ZHIPU_API_BASE || "https://open.bigmodel.cn/api/paas/v4";
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "glm-4",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 300,
        temperature: 0.3,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as any;
      const content = data.choices[0]?.message?.content ?? "";
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        return {
          title: parsed.title ?? fallback.title,
          tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : fallback.tags,
          summary: parsed.summary ?? fallback.summary,
        };
      }
    }
  } catch {
    // ignore
  }

  return fallback;
}

export async function updateCardActivity(
  id: string,
  enriched: { title: string; tags: string[]; summary: string }
) {
  const db = getSupabase();
  await db
    .from("cards")
    .update({
      title: enriched.title,
      content: enriched.summary,
      tags: enriched.tags,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
}

export async function embedCardActivity(id: string, content: string) {
  // Artificial delay to simulate vector embedding indexing
  await new Promise((r) => setTimeout(r, 1500));
}
