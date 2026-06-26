export function NavBar({ active }: { active: "home" | "graph" }) {
  const linkStyle = (isActive: boolean): React.CSSProperties => ({
    fontSize: 13,
    fontWeight: isActive ? 600 : 500,
    color: isActive ? "#171717" : "#737373",
    textDecoration: "none",
    padding: "6px 14px",
    borderRadius: 9999,
    background: isActive ? "#f5f5f5" : "transparent",
    transition: "all 0.2s ease",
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
        padding: "16px 32px",
        background: "rgba(250,250,250,0.75)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(0,0,0,0.04)",
      }}
    >
      <a
        href="/"
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: "#171717",
          textDecoration: "none",
          letterSpacing: "-0.04em",
        }}
      >
        my<span style={{ color: "#a3a3a3", fontWeight: 500 }}>mind</span>
      </a>
      <nav style={{ display: "flex", gap: 8 }}>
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
