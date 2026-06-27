// One-shot corpus importer: Supabase `cards` → SurrealDB `card`.
//
// This is the seam that makes the app a real "tentacle" of the shared Surreal
// database: the canonical corpus is lifted out of the legacy Supabase store and
// written into Surreal once, after which Surreal is the single source of truth.
//
// Framework-agnostic and lives in the shared @mymind/db package (not per-app) so
// no app duplicates migration logic. Run from the repo root (tsx is provided by
// the temporal-worker package):
//   set -a; source .env.local; set +a; \
//     packages/temporal-worker/node_modules/.bin/tsx \
//     packages/db/scripts/import-from-supabase.ts [--truncate] [--limit N]
//
// Idempotent precondition: target table should be empty (or pass --truncate to
// clear it first). Null deleted_at/archived_at are OMITTED so `IS NONE` filters
// in the app's list queries treat imported rows as active.

import { Surreal, RecordId } from 'surrealdb'

const PAGE = 1000

const args = process.argv.slice(2)
const limitArg = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity
const truncate = args.includes('--truncate')

function reqEnv(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`Missing required env: ${name}`)
  return v
}

interface SupaCard {
  id: string
  user_id: string
  type: string
  title: string | null
  content: string | null
  url: string | null
  image_url: string | null
  tags: string[] | null
  metadata: Record<string, unknown> | null
  embedding: number[] | null
  created_at: string
  updated_at: string
  deleted_at: string | null
  archived_at: string | null
}

async function fetchSupabasePage(base: string, key: string, offset: number, limit: number): Promise<SupaCard[]> {
  const url = `${base}/rest/v1/cards?select=*&order=created_at.asc&limit=${limit}&offset=${offset}`
  const res = await fetch(url, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`)
  return res.json() as Promise<SupaCard[]>
}

function toSurrealRow(c: SupaCard) {
  // Defined fields title/url/image_url are `none | string`, so a JS null (→ Surreal
  // NULL) is rejected. Omit them when null so they coerce to NONE. embedding is a
  // 768-dim HNSW field; we skip it on import and let the Temporal worker re-embed.
  const row: Record<string, unknown> = {
    id: new RecordId('card', c.id),
    user_id: c.user_id,
    type: c.type,
    tags: c.tags ?? [],
    metadata: c.metadata ?? {},
    created_at: new Date(c.created_at),
    updated_at: new Date(c.updated_at)
  }
  if (c.title != null) row.title = c.title
  if (c.content != null) row.content = c.content
  if (c.url != null) row.url = c.url
  if (c.image_url != null) row.image_url = c.image_url
  if (c.deleted_at) row.deleted_at = new Date(c.deleted_at)
  if (c.archived_at) row.archived_at = new Date(c.archived_at)
  return row
}

async function main() {
  const supaBase = reqEnv('SUPABASE_URL')
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || reqEnv('SUPABASE_ANON_KEY')

  const db = new Surreal()
  await db.connect(reqEnv('SURREAL_URL'), {
    namespace: process.env.SURREAL_NS ?? 'mymind',
    database: process.env.SURREAL_DB ?? 'mymind',
    authentication: process.env.SURREAL_TOKEN
      ? process.env.SURREAL_TOKEN
      : { username: reqEnv('SURREAL_USER'), password: reqEnv('SURREAL_PASS') }
  })
  console.log(`[surreal] connected → ${process.env.SURREAL_NS}/${process.env.SURREAL_DB}`)

  if (truncate) {
    await db.query('DELETE card')
    console.log('[surreal] truncated card table')
  }

  const [{ count: before } = { count: 0 }] = (await db.query<[{ count: number }[]]>(
    'SELECT count() FROM card GROUP ALL'
  ))[0]
  console.log(`[surreal] card count before: ${before ?? 0}`)

  let offset = 0
  let imported = 0
  while (imported < limitArg) {
    const want = Math.min(PAGE, limitArg - imported)
    const page = await fetchSupabasePage(supaBase, supaKey, offset, want)
    if (page.length === 0) break
    const rows = page.map(toSurrealRow)
    await db.query('INSERT INTO card $rows', { rows })
    imported += page.length
    offset += page.length
    console.log(`[import] +${page.length} (total ${imported})`)
    if (page.length < want) break
  }

  const [{ count: after } = { count: 0 }] = (await db.query<[{ count: number }[]]>(
    'SELECT count() FROM card GROUP ALL'
  ))[0]
  console.log(`[surreal] card count after: ${after ?? 0} (imported ${imported})`)

  await db.close()
}

main().catch((e) => {
  console.error('[import] FAILED:', e)
  process.exit(1)
})
