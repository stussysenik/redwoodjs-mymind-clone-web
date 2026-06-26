"use client";

import { useState, useRef, useLayoutEffect } from "react";
import type { Card } from "@/types";
import { gsap } from "gsap";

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
  const cardRef = useRef<HTMLDivElement | null>(null);
  const icon = TYPE_ICONS[card.type] ?? "•";

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 16, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "relative",
        background: "#fff",
        borderRadius: 14,
        overflow: "hidden",
        cursor: "pointer",
        border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: hover
          ? "0 20px 40px -12px rgba(0,0,0,0.1), 0 4px 12px -4px rgba(0,0,0,0.05)"
          : "0 2px 6px rgba(0,0,0,0.02)",
        transform: hover ? "translateY(-4px)" : "translateY(0)",
        transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {card.image_url && (
        <img
          src={card.image_url}
          alt={card.title ?? ""}
          loading="lazy"
          style={{ width: "100%", objectFit: "cover", display: "block" }}
        />
      )}

      <div style={{ padding: 16 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 11,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "#8c8c8c",
            marginBottom: 8,
          }}
        >
          <span>{icon}</span>
          {card.type}
        </span>

        {card.title && (
          <p
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              color: "#171717",
              lineHeight: 1.4,
              letterSpacing: "-0.01em",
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
              marginTop: 6,
              marginBottom: 0,
              fontSize: 13,
              color: "#525252",
              lineHeight: 1.5,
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
              marginTop: 12,
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            {card.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  padding: "4px 8px",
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

      <div
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          display: "flex",
          gap: 4,
          opacity: hover ? 1 : 0,
          transform: hover ? "scale(1)" : "scale(0.9)",
          transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(card.id);
          }}
          title="Delete"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 28,
            height: 28,
            background: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(4px)",
            borderRadius: "50%",
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            border: "1px solid rgba(0,0,0,0.05)",
            color: "#525252",
            cursor: "pointer",
            fontSize: 12,
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
