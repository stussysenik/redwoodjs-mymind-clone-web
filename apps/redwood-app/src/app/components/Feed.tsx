"use client";

import { useEffect, useState, useCallback } from "react";
import type { Card, SaveCardRequest } from "@/lib/api-client";
import { useStepFeedback } from "./useStepFeedback";
import { MasonryGrid } from "./MasonryGrid";
import { MindCard } from "./MindCard";
import { SaveBar } from "./SaveBar";
import { StepBadge } from "./StepBadge";
import { NeedsAttention } from "./NeedsAttention";
import { NavBar } from "./NavBar";

const SAVE_SUBSTEPS = [
  { key: "scraping", label: "Reading…" },
  { key: "classifying", label: "Tagging…" },
  { key: "embedding", label: "Indexing…" },
];

function isOwner(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.includes("mymind_jwt=");
}

function quarantinedCountFromCards(cards: Card[]): number {
  return cards.filter((c) => c.fidelity === "quarantined").length;
}

export function Feed() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [attentionMode, setAttentionMode] = useState(false);
  const [quarantinedCount, setQuarantinedCount] = useState(0);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [weaving, setWeaving] = useState(false);
  const owner = isOwner();
  const step = useStepFeedback();

  const fetchCards = useCallback(async () => {
    try {
      const res = await fetch("/api/cards");
      const data = (await res.json()) as { cards: Card[] };
      setCards(data.cards ?? []);
      setQuarantinedCount(quarantinedCountFromCards(data.cards ?? []));
    } catch {
      // leave existing cards
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCards();
    if (typeof window !== "undefined") {
      setAttentionMode(
        new URLSearchParams(window.location.search).get("attention") === "1"
      );
    }
  }, [fetchCards]);

  async function handleSave(req: SaveCardRequest) {
    const tempId = `temp-${Date.now()}`;
    const optimistic: Card = {
      id: tempId,
      type: req.type ?? (req.text ? "note" : "article"),
      title: req.title ?? req.url ?? "Saving…",
      content: req.text ?? null,
      url: req.url ?? null,
      image_url: req.image_url ?? null,
      tags: [],
      metadata: {},
      fidelity: "pending",
      enrichment_status: "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      archived_at: null,
    };

    const res = await step.run(
      async () => {
        const r = await fetch("/api/cards", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(req),
        });
        if (!r.ok) throw new Error("Save failed");
        return (await r.json()) as { id: string; status: string };
      },
      {
        subSteps: SAVE_SUBSTEPS,
        optimistic: () => setCards((c) => [optimistic, ...c]),
        rollback: () => setCards((c) => c.filter((x) => x.id !== tempId)),
      },
    );

    if (res) {
      setCards((c) =>
        c.map((x) => (x.id === tempId ? { ...x, id: res.id } : x)),
      );
      // Poll until enrichment done or settled quarantined
      const poll = setInterval(async () => {
        try {
          const r = await fetch(`/api/cards/${res.id}`);
          const card = (await r.json()) as Card;
          if (card.enrichment_status === "done" || card.enrichment_status === "failed") {
            clearInterval(poll);
            if (card.fidelity === "quarantined") {
              setCards((c) => c.filter((x) => x.id !== res.id));
              setQuarantinedCount((n) => n + 1);
            } else {
              setCards((c) => c.map((x) => (x.id === res.id ? card : x)));
            }
          }
        } catch {
          clearInterval(poll);
        }
      }, 1500);
    }
  }

  async function handleDelete(id: string) {
    const snapshot = cards;
    await step.run(
      async () => {
        const r = await fetch(`/api/cards/${id}`, { method: "DELETE" });
        if (!r.ok) throw new Error("Delete failed");
        return true;
      },
      {
        optimistic: () => setCards((c) => c.filter((x) => x.id !== id)),
        rollback: () => setCards(snapshot),
      },
    );
  }

  async function handleRetry(id: string) {
    try {
      await fetch(`/api/cards/${id}/retry`, { method: "POST" });
      setCards((c) => c.filter((x) => x.id !== id));
      setQuarantinedCount((n) => Math.max(0, n - 1));
    } catch {
      // silent
    }
  }

  function handleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function handleWeave() {
    if (selectedIds.size < 2) return;
    setWeaving(true);
    try {
      const res = await fetch("/api/weave", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ card_ids: Array.from(selectedIds) }),
      });
      if (res.ok) {
        const woven = (await res.json()) as Card;
        setCards((c) => [woven, ...c]);
      } else if (res.status === 502) {
        // shake + release — just deselect
      }
    } catch {
      // silent
    } finally {
      setSelectionMode(false);
      setSelectedIds(new Set());
      setWeaving(false);
    }
  }

  function enterSelectionMode() {
    setSelectionMode(true);
    setSelectedIds(new Set());
  }

  const activeLabel =
    step.activeSubStep && step.state === "working"
      ? SAVE_SUBSTEPS.find((s) => s.key === step.activeSubStep)?.label
      : null;

  const displayCards = attentionMode
    ? cards.filter((c) => c.fidelity === "quarantined")
    : cards.filter((c) => c.fidelity !== "quarantined");

  if (attentionMode) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafafa" }}>
        <NavBar active="home" quarantinedCount={quarantinedCount} isOwner={owner} />
        <div>
          <NeedsAttention
            onBack={() => {
              setAttentionMode(false);
              window.history.replaceState({}, "", "/");
            }}
            onCountChange={(n) => setQuarantinedCount(n)}
          />
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa" }}>
      <NavBar active="home" quarantinedCount={quarantinedCount} isOwner={owner} />
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "16px 20px 140px",
        }}
      >
        {selectionMode && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 0 16px",
              borderBottom: "1px solid rgba(0,0,0,0.06)",
              marginBottom: 16,
            }}
          >
            <span style={{ fontSize: 13, color: "#525252" }}>
              {selectedIds.size} selected (min 2)
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              {selectedIds.size >= 2 && (
                <button
                  onClick={handleWeave}
                  disabled={weaving}
                  style={{
                    padding: "6px 16px",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#fff",
                    background: weaving ? "#d4d4d4" : "#171717",
                    border: "none",
                    borderRadius: 8,
                    cursor: weaving ? "default" : "pointer",
                  }}
                >
                  {weaving ? "Weaving…" : "Weave"}
                </button>
              )}
              <button
                onClick={() => {
                  setSelectionMode(false);
                  setSelectedIds(new Set());
                }}
                style={{
                  padding: "6px 16px",
                  fontSize: 13,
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
          </div>
        )}

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 120 }}>
            <p style={{ color: "#a3a3a3", fontSize: 14, fontWeight: 500 }}>
              Loading your mind…
            </p>
          </div>
        ) : displayCards.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 160,
              textAlign: "center",
            }}
          >
            <h3
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: "#171717",
                marginBottom: 8,
                letterSpacing: "-0.02em",
              }}
            >
              Your mind is empty
            </h3>
            <p
              style={{
                color: "#737373",
                fontSize: 15,
                maxWidth: 320,
                lineHeight: 1.5,
              }}
            >
              Paste a URL or type a note below to start building your personal knowledge base.
            </p>
          </div>
        ) : (
          <MasonryGrid>
            {displayCards.map((card) => (
              <MindCard
                key={card.id}
                card={card}
                onDelete={handleDelete}
                onRetry={handleRetry}
                onSelect={handleSelect}
                selected={selectedIds.has(card.id)}
                selectable={selectionMode}
                isOwner={owner}
              />
            ))}
          </MasonryGrid>
        )}
      </div>

      {owner && (
        <>
          {!selectionMode && (
            <div
              style={{
                position: "fixed",
                right: 24,
                bottom: 100,
                zIndex: 45,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <button
                onClick={enterSelectionMode}
                style={{
                  padding: "10px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#fff",
                  background: "#171717",
                  border: "none",
                  borderRadius: 12,
                  cursor: "pointer",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
                }}
              >
                Select to weave
              </button>
            </div>
          )}

          <SaveBar
            onSave={handleSave}
            busy={step.state !== "idle" && step.state !== "error"}
          />
          <StepBadge
            state={step.state}
            progress={step.progress}
            activeSubStep={step.activeSubStep}
            subStepLabel={activeLabel}
            onDismiss={step.reset}
          />
        </>
      )}
    </div>
  );
}
