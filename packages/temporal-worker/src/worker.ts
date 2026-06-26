import { Worker, NativeConnection } from '@temporalio/worker'
import * as activities from './activities.js'

const TASK_QUEUE = process.env.TEMPORAL_TASK_QUEUE ?? 'mymind-queue'
const TEMPORAL_ADDRESS = process.env.TEMPORAL_ADDRESS ?? 'localhost:7233'

async function run(): Promise<void> {
  const connection = await NativeConnection.connect({ address: TEMPORAL_ADDRESS })

  const worker = await Worker.create({
    connection,
    namespace: 'default',
    taskQueue: TASK_QUEUE,
    workflowsPath: new URL('./workflows.js', import.meta.url).pathname,
    activities,
  })

  console.log(`[temporal-worker] listening on ${TEMPORAL_ADDRESS} queue=${TASK_QUEUE}`)
  await worker.run()
}

run().catch(err => {
  console.error('[temporal-worker] fatal:', err)
  process.exit(1)
})
