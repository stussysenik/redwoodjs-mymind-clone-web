"use client";

import { useEffect, useRef, useState } from "react";
import type { GraphData, GraphNode } from "@/types";
import { GraphCanvas2D } from "./GraphCanvas2D";
import { TYPE_COLORS } from "./useForceGraph";
import { NavBar } from "./NavBar";

function isOwner(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.includes("mymind_jwt=");
}

export function GraphView() {
  const [data, setData] = useState<GraphData | null>(null);
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const owner = isOwner();

  useEffect(() => {
    fetch("/api/graph")
      .then((r) => r.json() as Promise<GraphData>)
      .then((d) => setData(d))
      .catch(() => setData({ nodes: [], edges: [], stats: { total: 0, byType: {}, topTags: [] } }));
  }, []);

  useEffect(() => {
    const measure = () => {
      const el = wrapRef.current;
      if (!el) return;
      setSize({ w: el.clientWidth, h: Math.max(480, window.innerHeight - 220) });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [data]);

  if (!data) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafafa" }}>
        <NavBar active="graph" isOwner={owner} />
        <p style={{ color: "#a3a3a3", fontSize: 14, padding: 20 }}>Building your knowledge graph…</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa" }}>
      <NavBar active="graph" isOwner={owner} />
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "16px 20px" }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 12 }}>
        <Stat label="Cards" value={data.stats.total} />
        <Stat label="Connections" value={data.edges.length} />
        <Stat label="Tag types" value={data.stats.topTags.length} />
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        {Object.entries(data.stats.byType).map(([type, count]) => (
          <span
            key={type}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "#525252",
              padding: "3px 10px",
              background: "#fff",
              border: "1px solid #ececec",
              borderRadius: 9999,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: TYPE_COLORS[type] ?? "#9ca3af",
                display: "inline-block",
              }}
            />
            {type} · {count}
          </span>
        ))}
      </div>

      <div
        ref={wrapRef}
        style={{
          position: "relative",
          background: "#0a0a0a",
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid #ececec",
        }}
      >
        <GraphCanvas2D
          data={data}
          width={size.w}
          height={size.h}
          onSelect={setSelected}
        />
        {selected && (
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              maxWidth: 260,
              padding: "10px 14px",
              background: "rgba(255,255,255,0.95)",
              borderRadius: 10,
              boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
              fontSize: 13,
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{selected.label}</div>
            <div style={{ color: "#737373", fontSize: 11 }}>
              {selected.type} · {selected.tags.length} tags
            </div>
            {selected.tags.length > 0 && (
              <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 4 }}>
                {selected.tags.slice(0, 6).map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 10,
                      padding: "2px 6px",
                      background: "#f5f5f5",
                      borderRadius: 9999,
                      color: "#525252",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#171717" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#a3a3a3", textTransform: "uppercase", letterSpacing: "0.04em" }}>
        {label}
      </div>
    </div>
  );
}
