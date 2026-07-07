"use client";

import { useEffect, useState } from "react";
import type { Card } from "@/lib/api-client";

export function NeedsAttention({
  onBack,
  onCountChange,
}: {
  onBack: () => void;
  onCountChange: (count: number) => void;
}) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/cards?fidelity=quarantined");
      const data = (await res.json()) as { cards: Card[] };
      setCards(data.cards ?? []);
      onCountChange(data.cards?.length ?? 0);
    } catch {
      // leave existing
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRetry(id: string) {
    setCards((c) => c.filter((x) => x.id !== id));
    onCountChange(cards.length - 1);
    try {
      await fetch(`/api/cards/${id}/retry`, { method: "POST" });
    } catch {
      load();
    }
  }

  async function handleManualFix(id: string) {
    if (!editValue.trim()) return;
    setCards((c) => c.filter((x) => x.id !== id));
    onCountChange(Math.max(0, cards.length - 1));
    setEditingId(null);
    setEditValue("");
    try {
      await fetch(`/api/cards/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image_url: editValue.trim() }),
      });
    } catch {
      load();
    }
  }

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#a3a3a3" }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "16px 20px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            fontSize: 18,
            cursor: "pointer",
            color: "#525252",
            padding: 0,
          }}
        >
          ←
        </button>
        <h2
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: "#171717",
            margin: 0,
          }}
        >
          Needs attention
        </h2>
        <span
          style={{
            fontSize: 12,
            color: "#737373",
            background: "#f5f5f5",
            padding: "2px 8px",
            borderRadius: 9999,
          }}
        >
          {cards.length}
        </span>
      </div>

      {cards.length === 0 ? (
        <p style={{ color: "#a3a3a3", fontSize: 14, textAlign: "center", paddingTop: 40 }}>
          All cards are faithful
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {cards.map((card) => (
            <div
              key={card.id}
              style={{
                background: "#fff",
                borderRadius: 12,
                border: "1px solid rgba(0,0,0,0.06)",
                padding: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "start",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#171717",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {card.title ?? card.url ?? "Untitled"}
                  </p>
                  {card.url && (
                    <p
                      style={{
                        margin: "4px 0 0",
                        fontSize: 12,
                        color: "#a3a3a3",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {card.url}
                    </p>
                  )}
                </div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    color: "#ef4444",
                    padding: "2px 6px",
                    background: "#fef2f2",
                    borderRadius: 4,
                    flexShrink: 0,
                  }}
                >
                  Quarantined
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 12,
                }}
              >
                <button
                  onClick={() => handleRetry(card.id)}
                  style={{
                    padding: "6px 14px",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#fff",
                    background: "#171717",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  Retry
                </button>

                {editingId === card.id ? (
                  <div style={{ display: "flex", gap: 6, flex: 1 }}>
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      placeholder="Paste image URL…"
                      style={{
                        flex: 1,
                        padding: "6px 10px",
                        fontSize: 12,
                        borderRadius: 8,
                        border: "1px solid rgba(0,0,0,0.1)",
                        outline: "none",
                      }}
                    />
                    <button
                      onClick={() => handleManualFix(card.id)}
                      disabled={!editValue.trim()}
                      style={{
                        padding: "6px 12px",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#fff",
                        background: editValue.trim() ? "#171717" : "#d4d4d4",
                        border: "none",
                        borderRadius: 8,
                        cursor: editValue.trim() ? "pointer" : "default",
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => { setEditingId(null); setEditValue(""); }}
                      style={{
                        padding: "6px 12px",
                        fontSize: 12,
                        color: "#525252",
                        background: "none",
                        border: "1px solid rgba(0,0,0,0.1)",
                        borderRadius: 8,
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setEditingId(card.id); setEditValue(""); }}
                    style={{
                      padding: "6px 14px",
                      fontSize: 12,
                      fontWeight: 500,
                      color: "#525252",
                      background: "none",
                      border: "1px solid rgba(0,0,0,0.1)",
                      borderRadius: 8,
                      cursor: "pointer",
                    }}
                  >
                    Manual fix
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
