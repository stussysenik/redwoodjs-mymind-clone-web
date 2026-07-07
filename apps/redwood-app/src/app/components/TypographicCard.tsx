"use client";

import { useRef, useLayoutEffect } from "react";
import { gsap } from "gsap";

export function TypographicCard({
  title,
  content,
  tags,
  type,
}: {
  title: string | null;
  content: string | null;
  tags: string[];
  type: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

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
      style={{
        background: "#fff",
        borderRadius: 14,
        border: "1px solid rgba(0,0,0,0.06)",
        padding: 20,
        boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "#8c8c8c",
          marginBottom: 10,
          display: "block",
        }}
      >
        {type}
      </span>

      {title && (
        <p
          style={{
            margin: 0,
            fontSize: 17,
            fontWeight: 600,
            color: "#171717",
            lineHeight: 1.4,
            letterSpacing: "-0.02em",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {title}
        </p>
      )}

      {content && (
        <p
          style={{
            marginTop: title ? 8 : 0,
            marginBottom: 0,
            fontSize: 14,
            color: "#525252",
            lineHeight: 1.6,
            display: "-webkit-box",
            WebkitLineClamp: 6,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {content}
        </p>
      )}

      {tags.length > 0 && (
        <div
          style={{
            marginTop: 14,
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
          }}
        >
          {tags.slice(0, 4).map((tag) => (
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
  );
}
