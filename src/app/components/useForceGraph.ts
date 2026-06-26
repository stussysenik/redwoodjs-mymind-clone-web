"use client";

import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCenter,
  forceCollide,
  type Simulation,
} from "d3-force";
import type { GraphData, GraphNode, GraphEdge } from "@/types";

export const TYPE_COLORS: Record<string, string> = {
  article: "#60a5fa",
  image: "#f472b6",
  note: "#fbbf24",
  product: "#34d399",
  book: "#a78bfa",
  video: "#fb7185",
  social: "#22d3ee",
  movie: "#f59e0b",
  audio: "#c084fc",
};

export function typeColor(type: string): string {
  return TYPE_COLORS[type] ?? "#9ca3af";
}

/**
 * d3-force simulation over the shared graph data. Renderer-agnostic: emits
 * x/y positions via the onTick callback for the canvas2d renderer.
 */
export function createForceGraph(width: number, height: number) {
  let sim: Simulation<GraphNode, GraphEdge> | null = null;

  function start(data: GraphData, onTick: () => void) {
    stop();
    sim = forceSimulation(data.nodes)
      .force("charge", forceManyBody().strength(-120))
      .force(
        "link",
        forceLink<GraphNode, GraphEdge>(data.edges)
          .id((d) => d.id)
          .distance((d) => 60 / Math.sqrt(d.weight))
          .strength((d) => Math.min(0.6, 0.15 * d.weight)),
      )
      .force("center", forceCenter(width / 2, height / 2))
      .force("collide", forceCollide<GraphNode>().radius((d) => d.size + 3))
      .on("tick", onTick);
  }

  function reheat() {
    sim?.alpha(0.8).restart();
  }

  function stop() {
    sim?.stop();
    sim = null;
  }

  return { start, reheat, stop };
}
