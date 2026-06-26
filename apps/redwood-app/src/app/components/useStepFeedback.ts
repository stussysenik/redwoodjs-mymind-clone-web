"use client";

import { useCallback, useRef, useState } from "react";
import { gsap } from "gsap";

/**
 * Shared UX step-feedback contract. Every mutating action runs through:
 * idle → queued → working → settling → done (or → error). GSAP eases the
 * progress value so the feel matches the Nuxt / other variants exactly.
 */
export type StepState =
  | "idle"
  | "queued"
  | "working"
  | "settling"
  | "done"
  | "error";

export interface StepSubStep {
  key: string;
  label: string;
}

export interface RunOptions {
  /** Ordered sub-steps surfaced during `working`. */
  subSteps?: StepSubStep[];
  /** Apply optimistic UI synchronously before the async work. */
  optimistic?: () => void;
  /** Roll back optimistic UI on error. */
  rollback?: () => void;
}

const DONE_HOLD_MS = 1200;

export interface StepFeedback {
  state: StepState;
  progress: number;
  subSteps: StepSubStep[];
  activeSubStep: string | null;
  errorMessage: string | null;
  run: <T>(asyncFn: () => Promise<T>, opts?: RunOptions) => Promise<T | null>;
  reset: () => void;
}

export function useStepFeedback(): StepFeedback {
  const [state, setState] = useState<StepState>("idle");
  const [progress, setProgress] = useState(0);
  const [subSteps, setSubSteps] = useState<StepSubStep[]>([]);
  const [activeSubStep, setActiveSubStep] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressObj = useRef({ value: 0 });

  const reset = useCallback(() => {
    setState("idle");
    setProgress(0);
    setSubSteps([]);
    setActiveSubStep(null);
    setErrorMessage(null);
  }, []);

  const run = useCallback(
    async <T,>(asyncFn: () => Promise<T>, opts: RunOptions = {}): Promise<T | null> => {
      if (doneTimer.current) {
        clearTimeout(doneTimer.current);
        doneTimer.current = null;
      }
      setErrorMessage(null);
      setSubSteps(opts.subSteps ?? []);
      setActiveSubStep(opts.subSteps?.[0]?.key ?? null);

      // queued (optimistic, perceptually instant)
      setState("queued");
      setProgress(0);
      progressObj.current.value = 0;
      opts.optimistic?.();
      // let React flush the optimistic update
      await new Promise((r) => requestAnimationFrame(() => r(null)));

      // working
      setState("working");
      try {
        const result = await asyncFn();

        // settling — GSAP timeline ensures deterministic temporal execution
        setState("settling");
        const tl = gsap.timeline({
          onComplete: () => {
            setState("done");
            setProgress(1);
            doneTimer.current = setTimeout(reset, DONE_HOLD_MS);
          }
        });

        tl.to(progressObj.current, {
          value: 1,
          duration: 0.35,
          ease: "power3.out",
          onUpdate: () => setProgress(progressObj.current.value),
        });

        await tl; // Temporal execution object manages the wait
        return result;
      } catch (e: unknown) {
        opts.rollback?.();
        setState("error");
        setErrorMessage(e instanceof Error ? e.message : "Something went wrong");
        return null;
      }
    },
    [reset],
  );

  return { state, progress, subSteps, activeSubStep, errorMessage, run, reset };
}
