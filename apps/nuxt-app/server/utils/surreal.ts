// Nitro-edge SurrealDB access.
//
// The connection layer — the `surrealdb` client, the Effect.ts `SurrealLive`
// layer, the `query` runner, and the typed error channel — lives ONCE in the
// shared `@mymind/db` package. This app is a thin "tentacle" of that shared
// core, not a second implementation: there is no duplicated client here.
//
// The only thing that is genuinely app-specific is interpreting the typed error
// channel at the Nitro edge (mapping it to an H3 `createError`), so that — and
// only that — stays local.

import { Effect } from 'effect'
import {
  SurrealLive,
  SurrealDb,
  query,
  SurrealError,
  NotFound,
  ValidationError
} from '@mymind/db'

// Re-export the shared primitives so existing handlers keep importing from
// `./surreal` unchanged.
export { SurrealLive, SurrealDb, query, SurrealError, NotFound, ValidationError }

// Interpret a Surreal-backed Effect at the Nitro edge: provide the shared live
// layer, map the typed error channel to an H3-friendly error, and run it.
export function runSurreal<A, E extends SurrealError | NotFound | ValidationError>(
  program: Effect.Effect<A, E, SurrealDb>
): Promise<A> {
  return Effect.runPromise(
    program.pipe(
      Effect.provide(SurrealLive),
      Effect.mapError((e) => {
        const status = e._tag === 'NotFound' ? 404 : e._tag === 'ValidationError' ? 400 : 502
        return createError({ statusCode: status, statusMessage: e._tag, data: e })
      })
    )
  )
}
