"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body style={{ background: "#000", color: "#fafafa", fontFamily: "system-ui, sans-serif", padding: "3rem 1.5rem" }}>
        <div style={{ maxWidth: "32rem", marginInline: "auto" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>Application Error</h2>
          <p style={{ color: "#a1a1aa", marginBottom: "1rem" }}>
            A root layout error occurred. Click below to reload cleanly.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: "0.55rem 1.1rem",
              borderRadius: "9999px",
              border: "none",
              background: "#ffffff",
              color: "#000000",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
