import { getEnv } from "./env";

export interface GLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function callGLM(messages: GLMMessage[], maxTokens = 500): Promise<string> {
  const apiKey = getEnv("ZHIPU_API_KEY");
  const base = getEnv("ZHIPU_API_BASE") || "https://api.z.ai/api/coding/paas/v4";
  if (!apiKey) throw new Error("ZHIPU_API_KEY not configured");

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "glm-4.6",
      messages,
      max_tokens: maxTokens,
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GLM API error ${res.status}: ${text}`);
  }

  const data = (await res.json()) as {
    choices: Array<{ message: { content: string } }>;
  };
  return data.choices[0]?.message?.content ?? "";
}

/**
 * Enrich a freshly-saved card: derive a clean title, 3-5 tags, 1-line summary.
 * Failure is non-fatal — callers fall back to the raw input.
 */
export async function enrichCard(content: {
  url?: string | null;
  title?: string | null;
  text?: string | null;
  type: string;
}): Promise<{ title: string; tags: string[]; summary: string }> {
  const prompt = `You are a knowledge card enricher. Given content, extract a clean title, 3-5 relevant tags, and a 1-sentence summary.
Respond ONLY as JSON: {"title": "...", "tags": ["...", "..."], "summary": "..."}

Content type: ${content.type}
URL: ${content.url ?? "none"}
Title hint: ${content.title ?? "none"}
Text: ${content.text?.slice(0, 800) ?? "none"}`;

  try {
    const raw = await callGLM([{ role: "user", content: prompt }], 300);
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      return {
        title: parsed.title ?? content.title ?? content.url ?? "Untitled",
        tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [],
        summary: parsed.summary ?? "",
      };
    }
  } catch {
    // fall through to defaults
  }

  return {
    title: content.title ?? content.url ?? "Untitled",
    tags: [],
    summary: "",
  };
}
