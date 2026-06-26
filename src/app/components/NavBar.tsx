export function NavBar({ active }: { active: "home" | "graph" }) {
  const linkStyle = (isActive: boolean): React.CSSProperties => ({
    fontSize: 14,
    fontWeight: 500,
    color: isActive ? "#171717" : "#a3a3a3",
    textDecoration: "none",
    padding: "6px 12px",
    borderRadius: 9999,
    background: isActive ? "#f5f5f5" : "transparent",
  });

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 24px",
        background: "rgba(250,250,250,0.85)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid #f0f0f0",
      }}
    >
      <a
        href="/"
        style={{
          fontSize: 18,
          fontWeight: 700,
          color: "#171717",
          textDecoration: "none",
          letterSpacing: "-0.02em",
        }}
      >
        my<span style={{ color: "#a3a3a3" }}>mind</span>
      </a>
      <nav style={{ display: "flex", gap: 4 }}>
        <a href="/" style={linkStyle(active === "home")}>
          Feed
        </a>
        <a href="/graph" style={linkStyle(active === "graph")}>
          Graph
        </a>
      </nav>
    </header>
  );
}
