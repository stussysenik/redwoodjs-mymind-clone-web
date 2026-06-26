"use client";

import { useEffect, useRef, useState } from "react";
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
  const graphRef = useRef<ReturnType<typeof createForceGraph> | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const mouseRef = useRef({ x: -1, y: -1 });

  useEffect(() => {
    graphRef.current = createForceGraph(width, height);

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

      // Draw Edges
      ctx.lineWidth = 1;
      for (const e of data.edges) {
        const s = e.source as GraphNode;
        const t = e.target as GraphNode;
        if (s.x == null || t.x == null) continue;
        const isHovered = hovered === s.id || hovered === t.id;
        ctx.strokeStyle = isHovered 
          ? `rgba(255,255,255,0.6)`
          : `rgba(255,255,255,${Math.min(0.2, 0.05 * e.weight)})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y!);
        ctx.lineTo(t.x, t.y!);
        ctx.stroke();
      }

      // Draw Nodes
      let hoveredNodeData = null;
      for (const n of data.nodes) {
        if (n.x == null) continue;
        const isHovered = hovered === n.id;
        if (isHovered) hoveredNodeData = n;
        
        const color = typeColor(n.type);
        const size = isHovered ? n.size + 4 : n.size;

        // Glow
        ctx.shadowColor = color;
        ctx.shadowBlur = isHovered ? 25 : 12;
        ctx.beginPath();
        ctx.arc(n.x, n.y!, size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Core
        ctx.beginPath();
        ctx.arc(n.x, n.y!, size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      }
      
      // Draw Label for hovered
      if (hoveredNodeData && hoveredNodeData.x != null && hoveredNodeData.y != null) {
        ctx.font = "600 12px Inter, system-ui, sans-serif";
        const text = hoveredNodeData.label;
        const mt = ctx.measureText(text);
        const pad = 6;
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.beginPath();
        ctx.roundRect(hoveredNodeData.x + 12, hoveredNodeData.y - 20, mt.width + pad*2, 20, 4);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.fillText(text, hoveredNodeData.x + 12 + pad, hoveredNodeData.y - 6);
      }
    }

    graphRef.current.start(data, draw);
    return () => graphRef.current?.stop();
  }, [data, width, height, hovered]);

  function onPointerMove(ev: React.PointerEvent<HTMLCanvasElement>) {
    const cv = canvasEl.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    mouseRef.current = { x, y };

    let found: string | null = null;
    for (const n of data.nodes) {
      if (n.x == null) continue;
      const dx = n.x - x;
      const dy = n.y! - y;
      if (dx * dx + dy * dy <= (n.size + 8) ** 2) {
        found = n.id;
        break;
      }
    }
    if (found !== hovered) {
      setHovered(found);
      // Restarting sim briefly or just relying on React to trigger the effect
      // Since `hovered` is in the dep array, the effect re-runs and calls draw.
    }
  }

  function onClick() {
    if (hovered && onSelect) {
      const node = data.nodes.find(n => n.id === hovered);
      if (node) onSelect(node);
    }
  }

  return (
    <canvas
      ref={canvasEl}
      onPointerMove={onPointerMove}
      onClick={onClick}
      style={{
        width,
        height,
        display: "block",
        cursor: hovered ? "pointer" : "crosshair",
        borderRadius: 12,
        background: "radial-gradient(circle at center, #171717 0%, #0a0a0a 100%)",
      }}
    />
  );
}
