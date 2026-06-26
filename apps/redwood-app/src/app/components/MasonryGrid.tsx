"use client";

import { useEffect, useState } from "react";

/**
 * CSS column-based masonry. Children must set `break-inside: avoid` — applied
 * here via inline wrapper so cards never split across columns.
 */
export function MasonryGrid({
  children,
  gap = 12,
}: {
  children: React.ReactNode;
  gap?: number;
}) {
  const [cols, setCols] = useState(4);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setCols(2);
      else if (w < 1024) setCols(3);
      else if (w < 1440) setCols(4);
      else setCols(5);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div style={{ columnCount: cols, columnGap: gap }}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            <div
              key={i}
              style={{ breakInside: "avoid", marginBottom: gap }}
            >
              {child}
            </div>
          ))
        : children}
    </div>
  );
}
