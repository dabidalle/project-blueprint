export default function Loading() {
  return (
    <main className="container" aria-busy="true" aria-label="Loading blueprint">
      <header className="hero">
        <div className="hero-grid">
          <div className="hero-primary">
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <div
                className="skeleton-shimmer"
                style={{ height: "clamp(2.5rem, 5.5vw, 4.4rem)", width: "76%", borderRadius: "14px" }}
              />
              <div
                className="skeleton-shimmer"
                style={{ height: "clamp(2.5rem, 5.5vw, 4.4rem)", width: "92%", borderRadius: "14px" }}
              />
            </div>
            <div style={{ display: "grid", gap: "0.45rem", maxWidth: "46ch" }}>
              <div className="skeleton-shimmer" style={{ height: "16px", width: "95%" }} />
              <div className="skeleton-shimmer" style={{ height: "16px", width: "72%" }} />
            </div>
            <div style={{ display: "flex", gap: "0.65rem", paddingTop: "0.35rem" }}>
              <div
                className="skeleton-shimmer"
                style={{ height: "44px", width: "164px", borderRadius: "9999px" }}
              />
              <div
                className="skeleton-shimmer"
                style={{ height: "44px", width: "152px", borderRadius: "9999px" }}
              />
            </div>
          </div>

          <aside className="hero-manifest" aria-hidden="true">
            <div className="hero-manifest-head">
              <div className="skeleton-shimmer" style={{ height: "14px", width: "148px" }} />
              <div
                className="skeleton-shimmer"
                style={{ height: "30px", width: "86px", borderRadius: "9999px" }}
              />
            </div>
            <div className="hero-spec-list">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="hero-spec-row">
                  <div className="skeleton-shimmer" style={{ height: "12px", width: "68px" }} />
                  <div className="skeleton-shimmer" style={{ height: "14px", width: "136px" }} />
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="hero-metrics" aria-hidden="true">
          {[0, 1, 2, 3].map((cell) => (
            <div key={cell} className="hero-metric-cell">
              <div className="skeleton-shimmer" style={{ height: "24px", width: "110px" }} />
              <div className="skeleton-shimmer" style={{ height: "12px", width: "132px" }} />
            </div>
          ))}
        </div>
      </header>
    </main>
  );
}
