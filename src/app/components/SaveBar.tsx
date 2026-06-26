"use client";

import { useState } from "react";
import type { SaveCardRequest } from "@/types";

export function SaveBar({
  onSave,
  busy,
}: {
  onSave: (req: SaveCardRequest) => Promise<void>;
  busy: boolean;
}) {
  const [input, setInput] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const val = input.trim();
    if (!val) return;
    const isUrl = val.startsWith("http://") || val.startsWith("https://");
    setInput("");
    await onSave(isUrl ? { url: val } : { text: val, type: "note" });
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 50,
        width: "100%",
        maxWidth: 576,
        padding: "0 16px",
      }}
    >
      <form
        onSubmit={handleSave}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "#fff",
          border: "1px solid #e5e5e5",
          borderRadius: 16,
          boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
          padding: "12px 16px",
        }}
      >
        <span style={{ color: "#a3a3a3", flexShrink: 0 }}>＋</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          type="text"
          placeholder="Paste a URL or type a note…"
          disabled={busy}
          style={{
            flex: 1,
            background: "transparent",
            fontSize: 14,
            outline: "none",
            border: "none",
            color: "#171717",
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          style={{
            flexShrink: 0,
            fontSize: 12,
            fontWeight: 500,
            color: "#fff",
            background: "#171717",
            padding: "6px 12px",
            borderRadius: 12,
            border: "none",
            opacity: !input.trim() || busy ? 0.4 : 1,
            cursor: "pointer",
          }}
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
