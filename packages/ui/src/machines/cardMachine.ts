// Card lifecycle machine — the single source of UI truth for the save/enrich flow.
//
// This is the frontend mirror of the Temporal ProcessNewCardWorkflow:
//   idle → saving → enriching (scraping → embedding → tagging) → enriched
//                                                               ↘ failed → [retry → saving]
//
// Components MUST NOT track lifecycle with ad-hoc boolean flags. Derive all
// UI state from the machine's current state value.
//
// SurrealDB Live Queries feed CARD_ENRICHED / CARD_FAILED events; the machine
// reaches `enriched` only on a confirmed live event, never by client-side
// optimism or a timer.

import { setup, assign, fromCallback } from 'xstate'

export type EnrichingSubstate = 'scraping' | 'embedding' | 'tagging'

// Maps enriching sub-states to step indices for GSAP LoadingSteps.
export const ENRICHING_STEP: Record<EnrichingSubstate, number> = {
  scraping: 0,
  embedding: 1,
  tagging: 2,
}

export const ENRICHING_STEPS_LABELS = ['Scraping content', 'Generating embeddings', 'Tagging & classifying']

export type CardLifecycleContext = {
  cardId: string | null
  error: string | null
  // step index 0-2 for the GSAP LoadingSteps component
  currentStep: number
}

export type CardLifecycleEvent =
  | { type: 'SAVE'; payload: { url?: string; title?: string; text?: string; cardType?: string } }
  | { type: 'CARD_SAVED'; cardId: string }
  | { type: 'ENRICHING_STARTED' }
  | { type: 'STEP_ADVANCED'; step: EnrichingSubstate }
  | { type: 'CARD_ENRICHED'; cardId: string }
  | { type: 'CARD_FAILED'; error: string }
  | { type: 'RETRY' }
  | { type: 'RESET' }

export const cardLifecycleMachine = setup({
  types: {
    context: {} as CardLifecycleContext,
    events: {} as CardLifecycleEvent,
  },
  actions: {
    setCardId: assign({
      cardId: ({ event }) => event.type === 'CARD_SAVED' ? event.cardId : null,
    }),
    setError: assign({
      error: ({ event }) => event.type === 'CARD_FAILED' ? event.error : null,
    }),
    clearError: assign({ error: null }),
    advanceStep: assign({
      currentStep: ({ event }) =>
        event.type === 'STEP_ADVANCED' ? ENRICHING_STEP[event.step] : 0,
    }),
    resetStep: assign({ currentStep: 0 }),
    resetAll: assign({ cardId: null, error: null, currentStep: 0 }),
  },
}).createMachine({
  id: 'cardLifecycle',
  initial: 'idle',
  context: { cardId: null, error: null, currentStep: 0 },

  states: {
    idle: {
      on: {
        SAVE: 'saving',
      },
    },

    saving: {
      entry: ['clearError', 'resetStep'],
      on: {
        CARD_SAVED: {
          target: 'enriching',
          actions: 'setCardId',
        },
        CARD_FAILED: {
          target: 'failed',
          actions: 'setError',
        },
      },
    },

    enriching: {
      // Sub-states mirror the Temporal workflow's activity sequence.
      initial: 'scraping',
      on: {
        CARD_ENRICHED: 'enriched',
        CARD_FAILED: {
          target: 'failed',
          actions: 'setError',
        },
        STEP_ADVANCED: {
          actions: 'advanceStep',
        },
      },
      states: {
        scraping: {
          on: {
            STEP_ADVANCED: [
              {
                guard: ({ event }) => event.step === 'embedding',
                target: 'embedding',
                actions: 'advanceStep',
              },
              { actions: 'advanceStep' },
            ],
          },
        },
        embedding: {
          on: {
            STEP_ADVANCED: [
              {
                guard: ({ event }) => event.step === 'tagging',
                target: 'tagging',
                actions: 'advanceStep',
              },
              { actions: 'advanceStep' },
            ],
          },
        },
        tagging: {},
      },
    },

    enriched: {
      on: {
        RESET: {
          target: 'idle',
          actions: 'resetAll',
        },
      },
    },

    failed: {
      on: {
        RETRY: {
          target: 'saving',
          actions: ['clearError', 'resetStep'],
        },
        RESET: {
          target: 'idle',
          actions: 'resetAll',
        },
      },
    },
  },
})
