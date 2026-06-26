"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { StepState } from "./useStepFeedback";

const LABELS: Record<StepState, string> = {
  idle: "",
  queued: "Queued…",
  working: "Working…",
  settling: "Finishing…",
  done: "Done",
  error: "Failed",
};

function shellStyle(state: StepState): React.CSSProperties {
  switch (state) {
    case "done":
      return { background: "#10b981", color: "#fff", borderColor: "#34d399" };
    case "error":
      return { background: "#ef4444", color: "#fff", borderColor: "#f87171" };
    case "settling":
      return { background: "#171717", color: "#6ee7b7", borderColor: "#404040" };
    default:
      return { background: "#171717", color: "#fff", borderColor: "#404040" };
  }
}

export function StepBadge({
  state,
  progress,
  activeSubStep,
  subStepLabel,
  onDismiss,
}: {
  state: StepState;
  progress: number;
  activeSubStep?: string | null;
  subStepLabel?: string | null;
  onDismiss?: () => void;
}) {
  const badgeEl = useRef<HTMLDivElement | null>(null);
  const spinnerEl = useRef<HTMLSpanElement | null>(null);
  const spinTween = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    spinTween.current?.kill();
    if ((state === "queued" || state === "working") && spinnerEl.current) {
      spinTween.current = gsap.to(spinnerEl.current, {
        rotation: 360,
        duration: 0.9,
        ease: "none",
        repeat: -1,
      });
    }
    if (state === "done" && badgeEl.current) {
      gsap.fromTo(
        badgeEl.current,
        { scale: 0.9 },
        { scale: 1, duration: 0.25, ease: "back.out(2)" },
      );
    }
    if (state === "error" && badgeEl.current) {
      gsap.fromTo(
        badgeEl.current,
        { x: 0 },
        {
          x: 0,
          duration: 0.4,
          ease: "elastic.out(1,0.4)",
          keyframes: { x: [0, -6, 6, -4, 4, 0] },
        },
      );
    }
    return () => {
      spinTween.current?.kill();
    };
  }, [state]);

  if (state === "idle") return null;

  const label = subStepLabel ?? activeSubStep ?? LABELS[state];
  const busy = state === "working" || state === "settling";

  return (
    <div
      ref={badgeEl}
      style={{
        position: "fixed",
        bottom: 96,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 16px",
        borderRadius: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        border: "1px solid",
        fontSize: 14,
        fontWeight: 500,
        userSelect: "none",
        ...shellStyle(state),
      }}
    >
      <span
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 16,
          height: 16,
        }}
      >
        {state === "done" ? (
          <span>✓</span>
        ) : state === "error" ? (
          <span>✕</span>
        ) : (
          <span
            ref={spinnerEl}
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              border: "2px solid currentColor",
              borderTopColor: "transparent",
              display: "inline-block",
            }}
          />
        )}
      </span>

      <span>{label}</span>

      {busy && (
        <div
          style={{
            position: "relative",
            width: 96,
            height: 4,
            borderRadius: 9999,
            overflow: "hidden",
            background: "rgba(255,255,255,0.18)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              right: "auto",
              borderRadius: 9999,
              background: "currentColor",
              width: `${Math.round(progress * 100)}%`,
            }}
          />
        </div>
      )}

      {state === "error" && onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            marginLeft: 4,
            opacity: 0.7,
            background: "none",
            border: "none",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
