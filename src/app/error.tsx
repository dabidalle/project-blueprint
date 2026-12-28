"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
      <div className="card card-bento" style={{ maxWidth: "34rem", marginInline: "auto" }}>
        <h2 className="card-title">Something went wrong</h2>
        <p className="card-text" style={{ marginBottom: "1rem" }}>
          {error.message || "An unexpected error occurred while rendering this view."}
        </p>
        <button type="button" className="btn btn-accent btn-sm" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </main>
  );
}
