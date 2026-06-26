// SurrealDB Live Query composable — feeds CARD_ENRICHED / CARD_FAILED
// events into the card lifecycle machine so the UI reaches `enriched` only
// on a confirmed server update, never by polling or client-side optimism.

import { ref, onUnmounted } from 'vue'
import { Surreal } from 'surrealdb'
import type { ActorRefFrom } from 'xstate'
import type { cardLifecycleMachine } from '@mymind/ui'

type CardActor = ActorRefFrom<typeof cardLifecycleMachine>

export function useCardLiveQuery(actor: CardActor) {
  const client = ref<Surreal | null>(null)
  const queryUuid = ref<string | null>(null)

  async function subscribe(cardId: string) {
    const url = useRuntimeConfig().public.surrealUrl as string
    if (!url || !cardId) return

    const db = new Surreal()
    try {
      await db.connect(url, {
        namespace: 'mymind',
        database: 'mymind',
      })
      client.value = db

      const uuid = await db.live('card', (action, result) => {
        if (action !== 'UPDATE') return
        const row = result as { id: string; tags?: string[]; title?: string }
        const rowId = typeof row.id === 'string' ? row.id : (row.id as any)?.id
        if (!rowId?.includes(cardId)) return

        // A card row written by the Temporal worker has non-empty tags — treat
        // that as "enriched". An error flag would set a status field; for now
        // check presence of enrichment data.
        if (row.tags && row.tags.length > 0) {
          actor.send({ type: 'CARD_ENRICHED', cardId })
        }
      })

      queryUuid.value = uuid as unknown as string
    } catch (err) {
      console.warn('[live-query] could not connect:', err)
      actor.send({ type: 'CARD_FAILED', error: 'Live query connection failed' })
    }
  }

  async function unsubscribe() {
    if (client.value && queryUuid.value) {
      await client.value.kill(queryUuid.value).catch(() => {})
      await client.value.close().catch(() => {})
    }
    client.value = null
    queryUuid.value = null
  }

  onUnmounted(() => { unsubscribe() })

  return { subscribe, unsubscribe }
}
