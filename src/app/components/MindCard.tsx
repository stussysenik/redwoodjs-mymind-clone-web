"use client";

import { useState } from "react";
import type { Card } from "@/types";

const TYPE_ICONS: Record<string, string> = {
  article: "📄",
  image: "🖼️",
  note: "📝",
  product: "🛍️",
  book: "📖",
  video: "▶️",
  social: "@",
  movie: "🎬",
  audio: "🎵",
};

export function MindCard({
  card,
  onDelete,
}: {
  card: Card;
  onDelete: (id: string) => void;
}) {
  const [hover, setHover] = useState(false);
  const icon = TYPE_ICONS[card.type] ?? "•";

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "relative",
        background: "#fff",
        borderRadius: 12,
        overflow: "hidden",
        cursor: "pointer",
        border: "1px solid #f1f1f1",
        boxShadow: hover
          ? "0 8px 24px rgba(0,0,0,0.10)"
          : "0 1px 2px rgba(0,0,0,0.03)",
        transition: "box-shadow 0.15s ease",
      }}
    >
      {card.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={card.image_url}
          alt={card.title ?? ""}
          loading="lazy"
          style={{ width: "100%", objectFit: "cover", display: "block" }}
        />
      )}

      <div style={{ padding: 12 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: 10,
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: "#a3a3a3",
            marginBottom: 6,
          }}
        >
          <span>{icon}</span>
          {card.type}
        </span>

        {card.title && (
          <p
            style={{
              margin: 0,
              fontSize: 14,
              fontWeight: 500,
              color: "#171717",
              lineHeight: 1.35,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {card.title}
          </p>
        )}

        {card.content && !card.image_url && (
          <p
            style={{
              marginTop: 4,
              marginBottom: 0,
              fontSize: 12,
              color: "#737373",
              lineHeight: 1.4,
              display: "-webkit-box",
              WebkitLineClamp: 4,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {card.content}
          </p>
        )}

        {card.tags?.length > 0 && (
          <div
            style={{
              marginTop: 8,
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
            }}
          >
            {card.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 10,
                  padding: "2px 6px",
                  background: "#f5f5f5",
                  color: "#737373",
                  borderRadius: 9999,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {hover && (
        <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 4 }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            title="Delete"
            style={{
              padding: 6,
              background: "#fff",
              borderRadius: 8,
              boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              border: "none",
              color: "#737373",
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            🗑️
          </button>
        </div>
      )}
    </div>
  );
}
