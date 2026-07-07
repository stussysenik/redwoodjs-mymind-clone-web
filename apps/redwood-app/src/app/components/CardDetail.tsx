"use client";

import { useEffect, useState } from "react";
import type { Card, MediaSource } from "@/lib/api-client";

const MEDIA_SOURCE_LABELS: Record<MediaSource, string> = {
  platform: "Platform native",
  oembed: "oEmbed",
  og: "Open Graph",
  manual: "Manual fix",
  typographic: "Typographic",
};

function loadCard(id: string): Promise<Card> {
  return fetch(`/api/cards/${id}`).then((r) => r.json() as Promise<Card>);
}

export function CardDetail({ id }: { id: string }) {
  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCard(id)
      .then(setCard)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#a3a3a3" }}>
        Loading…
      </div>
    );
  }

  if (!card) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#a3a3a3" }}>
        Card not found
      </div>
    );
  }

  const mediaSource = (card.metadata?.media_source as MediaSource) ?? null;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px 20px" }}>
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          border: "1px solid rgba(0,0,0,0.06)",
          overflow: "hidden",
        }}
      >
        {card.image_url && (
          <img
            src={card.image_url}
            alt={card.title ?? ""}
            style={{ width: "100%", display: "block" }}
          />
        )}

        <div style={{ padding: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "#8c8c8c",
                padding: "4px 10px",
                background: "#f5f5f5",
                borderRadius: 6,
              }}
            >
              {card.type}
            </span>
            {mediaSource && (
              <span
                style={{
                  fontSize: 11,
                  color: "#a3a3a3",
                }}
              >
                via {MEDIA_SOURCE_LABELS[mediaSource] ?? mediaSource}
              </span>
            )}
          </div>

          {card.title && (
            <h1
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#171717",
                margin: "0 0 12px",
                letterSpacing: "-0.02em",
                lineHeight: 1.3,
              }}
            >
              {card.title}
            </h1>
          )}

          {card.content && (
            <p
              style={{
                fontSize: 15,
                color: "#525252",
                lineHeight: 1.7,
                margin: "0 0 16px",
              }}
            >
              {card.content}
            </p>
          )}

          {card.tags?.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {card.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    padding: "4px 10px",
                    background: "#f5f5f5",
                    color: "#525252",
                    borderRadius: 6,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
