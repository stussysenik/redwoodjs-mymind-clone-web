// Shared SurrealDB client — framework-agnostic Effect.ts layer.
//
// All apps and the Temporal worker import from here. Connection is fully
// env-driven: SURREAL_URL + (SURREAL_TOKEN or SURREAL_USER/PASS).
// Works identically against Surreal Cloud (wss://…surreal.cloud) and a
// self-hosted box (ws://host:8000/rpc).

import { Surreal } from 'surrealdb'
import { Context, Data, Effect, Layer, Schedule } from 'effect'

export class SurrealError extends Data.TaggedError('SurrealError')<{ cause: unknown }> {}
export class NotFound extends Data.TaggedError('NotFound')<{ what: string }> {}
export class ValidationError extends Data.TaggedError('ValidationError')<{ message: string }> {}

export class SurrealDb extends Context.Tag('SurrealDb')<SurrealDb, Surreal>() {}

const retryTransient = Schedule.intersect(
  Schedule.exponential('100 millis', 2),
  Schedule.recurs(4)
)

function resolveAuth() {
  const token = process.env.SURREAL_TOKEN
  if (token) return token
  const username = process.env.SURREAL_USER
  const password = process.env.SURREAL_PASS
  if (username && password) return { username, password }
  return undefined
}

const acquire = Effect.gen(function* () {
  const url = process.env.SURREAL_URL
  if (!url) return yield* new SurrealError({ cause: 'SURREAL_URL not configured' })
  const client = new Surreal()
  yield* Effect.tryPromise({
    try: () => client.connect(url, {
      namespace: process.env.SURREAL_NS ?? 'mymind',
      database: process.env.SURREAL_DB ?? 'mymind',
      authentication: resolveAuth()
    }),
    catch: cause => new SurrealError({ cause })
  }).pipe(Effect.retry(retryTransient))
  return client
})

const release = (client: Surreal) =>
  Effect.promise(() => client.close()).pipe(Effect.ignore)

export const SurrealLive = Layer.scoped(
  SurrealDb,
  Effect.acquireRelease(acquire, release)
)

export function query<R extends unknown[] = unknown[]>(
  sql: string,
  bindings?: Record<string, unknown>
) {
  return Effect.gen(function* () {
    const db = yield* SurrealDb
    return yield* Effect.tryPromise({
      try: () => db.query<R>(sql, bindings),
      catch: cause => new SurrealError({ cause })
    }).pipe(Effect.retry(retryTransient))
  })
}

export type SurrealEffect<A> = Effect.Effect<A, SurrealError | NotFound | ValidationError, SurrealDb>

export function runSurreal<A>(program: SurrealEffect<A>): Promise<A> {
  return Effect.runPromise(
    program.pipe(
      Effect.provide(SurrealLive),
      Effect.mapError((e) => {
        const msg = `[SurrealDB] ${e._tag}: ${JSON.stringify((e as any).cause ?? (e as any).what ?? (e as any).message)}`
        throw new Error(msg)
      })
    )
  )
}
