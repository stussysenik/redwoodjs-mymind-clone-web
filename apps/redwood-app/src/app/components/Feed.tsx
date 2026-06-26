"use client";

import { useEffect, useState } from "react";
import type { Card, SaveCardRequest } from "@/types";
import { useStepFeedback } from "./useStepFeedback";
import { MasonryGrid } from "./MasonryGrid";
import { MindCard } from "./MindCard";
import { SaveBar } from "./SaveBar";
import { StepBadge } from "./StepBadge";

const SAVE_SUBSTEPS = [
  { key: "scraping", label: "Reading…" },
  { key: "classifying", label: "Tagging…" },
  { key: "embedding", label: "Indexing…" },
];

export function Feed() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const step = useStepFeedback();

  async function fetchCards() {
    try {
      const res = await fetch("/api/cards");
      const data = (await res.json()) as { cards: Card[] };
      setCards(data.cards ?? []);
    } catch {
      // leave existing cards
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchCards();
  }, []);

  async function handleSave(req: SaveCardRequest) {
    const tempId = `temp-${Date.now()}`;
    const optimistic: Card = {
      id: tempId,
      user_id: "demo-user",
      type: req.type ?? "article",
      title: req.title ?? req.url ?? "Saving…",
      content: req.text ?? null,
      url: req.url ?? null,
      image_url: req.image_url ?? null,
      tags: [],
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      archived_at: null,
    };

    const res = await step.run(
      async () => {
        const r = await fetch("/api/save", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(req),
        });
        if (!r.ok) throw new Error("Save failed");
        return (await r.json()) as { id: string };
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
      // Re-fetch shortly to pick up background GLM enrichment (title/tags).
      setTimeout(() => void fetchCards(), 4000);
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

  const activeLabel =
    step.activeSubStep && step.state === "working"
      ? SAVE_SUBSTEPS.find((s) => s.key === step.activeSubStep)?.label
      : null;

  return (
    <>
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "16px 20px 140px",
        }}
      >
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 120 }}>
            <p style={{ color: "#a3a3a3", fontSize: 14, fontWeight: 500 }}>Loading your mind…</p>
          </div>
        ) : cards.length === 0 ? (
          <div style={{ 
            display: "flex", 
            flexDirection: "column", 
            alignItems: "center", 
            justifyContent: "center", 
            paddingTop: 160,
            textAlign: "center" 
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🧠</div>
            <h3 style={{ fontSize: 20, fontWeight: 600, color: "#171717", marginBottom: 8, letterSpacing: "-0.02em" }}>Your mind is empty</h3>
            <p style={{ color: "#737373", fontSize: 15, maxWidth: 320, lineHeight: 1.5 }}>
              Paste a URL or type a note below to start building your personal knowledge base.
            </p>
          </div>
        ) : (
          <MasonryGrid>
            {cards.map((card) => (
              <MindCard key={card.id} card={card} onDelete={handleDelete} />
            ))}
          </MasonryGrid>
        )}
      </div>

      <SaveBar onSave={handleSave} busy={step.state !== "idle" && step.state !== "error"} />
      <StepBadge
        state={step.state}
        progress={step.progress}
        activeSubStep={step.activeSubStep}
        subStepLabel={activeLabel}
        onDismiss={step.reset}
      />
    </>
  );
}
