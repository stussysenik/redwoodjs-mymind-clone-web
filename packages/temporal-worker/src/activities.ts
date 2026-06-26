import { enrichCard, runSurreal, query } from '@mymind/db'
import type { CardType, EnrichInput } from '@mymind/db'

export async function scrapeCardActivity(url: string): Promise<string> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'MyMindClone/1.0' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const text = await res.text()
    return text.replace(/<[^>]*>?/gm, ' ').slice(0, 3000)
  } catch {
    return ''
  }
}

export async function enrichCardActivity(input: EnrichInput): Promise<{ title: string; tags: string[]; summary: string }> {
  return enrichCard(input)
}

export async function embedCardActivity(id: string, content: string): Promise<void> {
  const apiKey = process.env.NVIDIA_NIM_API_KEY
  if (!apiKey) {
    await new Promise(r => setTimeout(r, 500))
    return
  }

  const base = process.env.NVIDIA_NIM_BASE ?? 'https://integrate.api.nvidia.com/v1'
  const model = process.env.NVIDIA_NIM_EMBED_MODEL ?? 'nvidia/nv-embedqa-e5-v5'

  try {
    const res = await fetch(`${base}/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model, input: [content.slice(0, 512)], encoding_format: 'float' })
    })
    if (!res.ok) throw new Error(`NIM embed error ${res.status}`)
    const data = await res.json() as { data: Array<{ embedding: number[] }> }
    const embedding = data.data[0]?.embedding
    if (embedding) {
      await runSurreal(query(`UPDATE type::thing("card", $id) SET embedding = $embedding, updated_at = time::now()`, { id, embedding }))
    }
  } catch (err) {
    console.warn('[embed] skipped:', (err as Error).message)
  }
}

export async function updateCardActivity(
  id: string,
  patch: { title?: string; content?: string | null; tags?: string[] }
): Promise<void> {
  const sets: string[] = ['updated_at = time::now()']
  const bindings: Record<string, unknown> = { id }
  if (patch.title !== undefined) { sets.push('title = $title'); bindings.title = patch.title }
  if (patch.tags !== undefined) { sets.push('tags = $tags'); bindings.tags = patch.tags }
  if (patch.content !== undefined) { sets.push('content = $content'); bindings.content = patch.content }
  await runSurreal(query(`UPDATE type::thing("card", $id) SET ${sets.join(', ')}`, bindings))
}
