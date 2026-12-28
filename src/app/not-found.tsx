import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
      <div className="card card-bento" style={{ maxWidth: "34rem", marginInline: "auto" }}>
        <span className="section-num">404</span>
        <h1 className="section-title" style={{ marginTop: "0.4rem", marginBottom: "0.6rem" }}>
          Page not found
        </h1>
        <p className="card-text" style={{ marginBottom: "1.25rem" }}>
          The requested route does not exist in this blueprint specification.
        </p>
        <Link href="/" className="btn btn-accent btn-sm">
          Back to Blueprint.md
        </Link>
      </div>
    </main>
  );
}
