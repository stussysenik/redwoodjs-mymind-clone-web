// Adapter: maps cardLifecycleMachine state → LoadingSteps props.
//
// The machine's enriching sub-states drive `currentStep` deterministically.
// GSAP animations in LoadingSteps advance only when this adapter emits a new
// step, never on a timer alone — satisfying the spec invariant.

import type { StateValue } from 'xstate'
import { ENRICHING_STEPS_LABELS } from '../machines/cardMachine.js'

export interface LoadingStepsProps {
  steps: string[]
  currentStep: number
  visible: boolean
}

function enrichingSubstateIndex(state: StateValue): number {
  if (typeof state === 'object' && 'enriching' in state) {
    const sub = (state as Record<string, unknown>)['enriching']
    if (sub === 'scraping') return 0
    if (sub === 'embedding') return 1
    if (sub === 'tagging') return 2
  }
  return 0
}

export function deriveLoadingStepsProps(stateValue: StateValue): LoadingStepsProps {
  const topState = typeof stateValue === 'string'
    ? stateValue
    : Object.keys(stateValue)[0]

  const visible = topState === 'saving' || topState === 'enriching'
  const currentStep = topState === 'enriching' ? enrichingSubstateIndex(stateValue) : 0

  return {
    steps: ENRICHING_STEPS_LABELS,
    currentStep,
    visible,
  }
}
