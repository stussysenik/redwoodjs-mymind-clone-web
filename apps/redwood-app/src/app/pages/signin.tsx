export const SignInPage = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#fafafa",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          border: "1px solid rgba(0,0,0,0.06)",
          padding: 40,
          maxWidth: 380,
          width: "100%",
          boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        }}
      >
        <h1
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#171717",
            margin: "0 0 4px",
            letterSpacing: "-0.02em",
          }}
        >
          Sign in
        </h1>
        <p style={{ fontSize: 14, color: "#737373", margin: "0 0 24px" }}>
          Access your private mind
        </p>
        <form
          action="/api/auth/signin"
          method="POST"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <input
            type="email"
            name="email"
            placeholder="Email"
            required
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid rgba(0,0,0,0.1)",
              fontSize: 15,
              outline: "none",
              color: "#171717",
              background: "#fafafa",
            }}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            required
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid rgba(0,0,0,0.1)",
              fontSize: 15,
              outline: "none",
              color: "#171717",
              background: "#fafafa",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "10px",
              borderRadius: 10,
              border: "none",
              fontSize: 15,
              fontWeight: 600,
              color: "#fff",
              background: "#171717",
              cursor: "pointer",
            }}
          >
            Sign in
          </button>
        </form>
        <script
          dangerouslySetInnerHTML={{
            __html: `
document.querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await fetch("/api/auth/signin", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
  });
  if (res.ok) window.location.href = "/";
  else alert("Sign in failed");
});
            `,
          }}
        />
      </div>
    </div>
  );
};
