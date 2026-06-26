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
  const [focused, setFocused] = useState(false);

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
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 50,
        width: "100%",
        maxWidth: 640,
        padding: "0 20px",
      }}
    >
      <form
        onSubmit={handleSave}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(12px)",
          border: focused ? "1px solid rgba(0,0,0,0.15)" : "1px solid rgba(0,0,0,0.06)",
          borderRadius: 24,
          boxShadow: focused 
            ? "0 16px 40px -12px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.06)" 
            : "0 8px 24px -8px rgba(0,0,0,0.08)",
          padding: "8px 10px 8px 16px",
          transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <span style={{ color: focused ? "#525252" : "#a3a3a3", flexShrink: 0, fontSize: 16, transition: "color 0.3s ease" }}>＋</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          type="text"
          placeholder="Paste a URL or type a note…"
          disabled={busy}
          style={{
            flex: 1,
            background: "transparent",
            fontSize: 15,
            outline: "none",
            border: "none",
            color: "#171717",
            padding: "4px 0",
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          style={{
            flexShrink: 0,
            fontSize: 13,
            fontWeight: 600,
            color: "#fff",
            background: "#171717",
            padding: "8px 16px",
            borderRadius: 16,
            border: "none",
            opacity: !input.trim() || busy ? 0.3 : 1,
            transform: !input.trim() || busy ? "scale(0.96)" : "scale(1)",
            cursor: !input.trim() || busy ? "default" : "pointer",
            transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
