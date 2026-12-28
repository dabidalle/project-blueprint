export default function Loading() {
  return (
    <main className="container" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
      <div style={{ display: "grid", gap: "1rem", maxWidth: "42rem" }}>
        <div className="skeleton-shimmer" style={{ height: "42px", width: "70%", borderRadius: "12px" }} />
        <div className="skeleton-shimmer" style={{ height: "20px", width: "92%", borderRadius: "8px" }} />
        <div className="skeleton-shimmer" style={{ height: "20px", width: "64%", borderRadius: "8px" }} />
      </div>
    </main>
  );
}
