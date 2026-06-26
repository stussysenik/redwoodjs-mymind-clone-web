import { proxyActivities } from '@temporalio/workflow'
import type * as activities from './activities.js'

const { scrapeCardActivity, enrichCardActivity, embedCardActivity, updateCardActivity } =
  proxyActivities<typeof activities>({
    startToCloseTimeout: '2 minutes',
    retry: {
      maximumAttempts: 5,
      initialInterval: '2s',
      backoffCoefficient: 2,
      maximumInterval: '30s',
    }
  })

export interface ProcessNewCardInput {
  id: string
  url?: string | null
  title?: string | null
  text?: string | null
  type: string
}

export async function ProcessNewCardWorkflow(input: ProcessNewCardInput): Promise<void> {
  let text = input.text

  if (input.url && !text) {
    text = await scrapeCardActivity(input.url)
  }

  const enriched = await enrichCardActivity({
    url: input.url,
    title: input.title,
    text,
    type: input.type as any
  })

  await updateCardActivity(input.id, {
    title: enriched.title,
    content: enriched.summary || null,
    tags: enriched.tags
  })

  const embedContent = `${enriched.title} ${enriched.summary} ${enriched.tags.join(' ')}`
  await embedCardActivity(input.id, embedContent)
}
