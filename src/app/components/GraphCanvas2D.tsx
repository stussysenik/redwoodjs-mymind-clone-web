"use client";

import { useEffect, useRef } from "react";
import type { GraphData, GraphNode } from "@/types";
import { createForceGraph, typeColor } from "./useForceGraph";

export function GraphCanvas2D({
  data,
  width,
  height,
  onSelect,
}: {
  data: GraphData;
  width: number;
  height: number;
  onSelect?: (node: GraphNode) => void;
}) {
  const canvasEl = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const graph = createForceGraph(width, height);

    function draw() {
      const cv = canvasEl.current;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      cv.width = width * dpr;
      cv.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      ctx.lineWidth = 0.6;
      for (const e of data.edges) {
        const s = e.source as GraphNode;
        const t = e.target as GraphNode;
        if (s.x == null || t.x == null) continue;
        ctx.strokeStyle = `rgba(148,163,184,${Math.min(0.5, 0.12 * e.weight)})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y!);
        ctx.lineTo(t.x, t.y!);
        ctx.stroke();
      }

      for (const n of data.nodes) {
        if (n.x == null) continue;
        ctx.beginPath();
        ctx.arc(n.x, n.y!, n.size, 0, Math.PI * 2);
        ctx.fillStyle = typeColor(n.type);
        ctx.fill();
      }
    }

    graph.start(data, draw);
    return () => graph.stop();
  }, [data, width, height]);

  function onClick(ev: React.MouseEvent<HTMLCanvasElement>) {
    const cv = canvasEl.current;
    if (!cv || !onSelect) return;
    const rect = cv.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    for (const n of data.nodes) {
      if (n.x == null) continue;
      const dx = n.x - x;
      const dy = n.y! - y;
      if (dx * dx + dy * dy <= (n.size + 4) ** 2) {
        onSelect(n);
        return;
      }
    }
  }

  return (
    <canvas
      ref={canvasEl}
      onClick={onClick}
      style={{
        width,
        height,
        display: "block",
        cursor: "grab",
        borderRadius: 12,
      }}
    />
  );
}
