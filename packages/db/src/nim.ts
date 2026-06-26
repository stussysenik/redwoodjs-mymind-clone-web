// NVIDIA NIM enrichment client — framework-agnostic (process.env only).
// Extracted from nuxt-app/server/utils/nim.ts; no Nuxt runtime-config dep.

import type { EnrichInput, EnrichResult } from './types.js'

export async function callNIM(messages: Array<{ role: string; content: string }>, maxTokens = 500): Promise<string> {
  const base = process.env.NVIDIA_NIM_BASE ?? 'https://integrate.api.nvidia.com/v1'
  const apiKey = process.env.NVIDIA_NIM_API_KEY
  const model = process.env.NVIDIA_NIM_MODEL ?? 'moonshotai/kimi-k2.6'

  if (!apiKey) throw new Error('NVIDIA_NIM_API_KEY not configured')

  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0.4 })
  })

  if (!res.ok) throw new Error(`NIM API error ${res.status}: ${await res.text()}`)

  const data = await res.json() as { choices: Array<{ message: { content: string } }> }
  return data.choices[0]?.message?.content ?? ''
}

const STOPWORDS = new Set(
  'the a an and or but of to in on for with at by from as is are was be this that it its your you i we our http https www com html htm php'.split(' ')
)

export function heuristicEnrich(content: EnrichInput): EnrichResult {
  const text = (content.text ?? '').trim()
  let title = content.title?.trim() || ''
  if (!title && content.url) {
    try {
      const u = new URL(content.url)
      const slug = u.pathname.split('/').filter(Boolean).pop() ?? u.hostname
      title = decodeURIComponent(slug).replace(/[-_]+/g, ' ').replace(/\.\w+$/, '').trim()
      title = title ? title.replace(/\b\w/g, c => c.toUpperCase()) : u.hostname.replace('www.', '')
    } catch { title = content.url }
  }
  if (!title && text) title = text.split(/[.!?\n]/)[0]!.slice(0, 80).trim()
  if (!title) title = 'Untitled'

  const freq = new Map<string, number>()
  for (const w of `${title} ${text}`.toLowerCase().match(/[a-z][a-z'-]{2,}/g) ?? []) {
    if (STOPWORDS.has(w)) continue
    freq.set(w, (freq.get(w) ?? 0) + 1)
  }
  const tags = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w]) => w)
  if (content.type && content.type !== 'article' && content.type !== 'note' && !tags.includes(content.type as string)) {
    tags.unshift(content.type as string)
  }
  const summary = text ? text.slice(0, 160) + (text.length > 160 ? '…' : '') : ''
  return { title, tags: tags.slice(0, 5), summary }
}

export async function enrichCard(content: EnrichInput): Promise<EnrichResult> {
  if (!process.env.NVIDIA_NIM_API_KEY) return heuristicEnrich(content)

  const prompt = `You are a knowledge card enricher. Given content, extract a clean title, 3-5 relevant tags, and a 1-sentence summary.
Respond ONLY as JSON: {"title": "...", "tags": ["...", "..."], "summary": "..."}

Content type: ${content.type}
URL: ${content.url ?? 'none'}
Title hint: ${content.title ?? 'none'}
Text: ${content.text?.slice(0, 800) ?? 'none'}`

  try {
    const raw = await callNIM([{ role: 'user', content: prompt }], 300)
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) {
      const parsed = JSON.parse(match[0]) as Partial<EnrichResult>
      if (parsed.title) return { title: parsed.title, tags: parsed.tags ?? [], summary: parsed.summary ?? '' }
    }
  } catch {}
  return heuristicEnrich(content)
}
