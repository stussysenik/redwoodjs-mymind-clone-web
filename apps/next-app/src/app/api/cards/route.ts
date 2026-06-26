import { NextRequest, NextResponse } from 'next/server'
import { Connection, Client } from '@temporalio/client'
import { runSurreal, query } from '@mymind/db'
import type { Card } from '@mymind/db'

const URL_TYPE_MAP: Record<string, string> = {
  'youtube.com': 'video', 'youtu.be': 'video',
  'twitter.com': 'social', 'x.com': 'social', 'instagram.com': 'social', 'reddit.com': 'social',
  'goodreads.com': 'book', 'amazon.com': 'product', 'spotify.com': 'audio',
}

function detectType(url?: string | null): string {
  if (!url) return 'note'
  try {
    const host = new URL(url).hostname.replace('www.', '')
    for (const [domain, type] of Object.entries(URL_TYPE_MAP)) {
      if (host.includes(domain)) return type
    }
  } catch {}
  return 'article'
}

export async function POST(req: NextRequest) {
  const body = await req.json() as { url?: string; title?: string; text?: string; type?: string }
  const type = body.type ?? detectType(body.url)
  const id = Date.now().toString(36)

  // Insert bare card — optimistic, returns immediately
  const [card] = await runSurreal(
    query<[Card[]]>(`
      CREATE type::thing("card", $id) CONTENT {
        user_id: "anon",
        type: $type,
        url: $url,
        title: $title,
        content: null,
        image_url: null,
        tags: [],
        metadata: {},
        created_at: time::now(),
        updated_at: time::now()
      }
    `, { id, type, url: body.url ?? null, title: body.title ?? null })
  )

  // Kick off Temporal enrichment
  try {
    const address = process.env.TEMPORAL_ADDRESS ?? 'localhost:7233'
    const connection = await Connection.connect({ address })
    const client = new Client({ connection })
    await client.workflow.start('ProcessNewCardWorkflow', {
      taskQueue: process.env.TEMPORAL_TASK_QUEUE ?? 'mymind-queue',
      workflowId: `enrich-card-${id}-${Date.now()}`,
      args: [{ id, url: body.url, title: body.title, text: body.text, type }],
    })
  } catch (err) {
    console.error('[next-app] Failed to dispatch Temporal workflow:', err)
  }

  return NextResponse.json({ id: card[0]?.id ?? id, status: 'enriching' })
}
