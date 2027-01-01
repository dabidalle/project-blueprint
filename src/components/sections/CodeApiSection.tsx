import { CodePanel } from "@/components/ui/CodePanel";
import { SectionHead } from "@/components/blueprint/SectionHead";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { SECTION6_TABS } from "@/lib/blueprint-data";

export function CodeApiSection() {
  return (
    <section className="section" id="section-6">
      <span className="glyph-watermark" aria-hidden="true">
        <SacredGlyph id="lotus" />
      </span>
      <SectionHead
        num="Section 06"
        title="Code & API Conventions"
        desc={
          <>
            Server/Client boundaries, real-data-only policy, Prisma + Neon singletons, Redis
            caching &amp; HMAC rate limiting, Zod validation, security headers, and deployment
            standards.
          </>
        }
      />

      <div className="bento-grid bento-grid-3">
        <article className="card">
          <h3 className="card-title">RSC + Suspense Shells</h3>
          <p className="card-text">
            Server Components fetch data, read sessions, and wrap async shells in{" "}
            <code className="inline">&lt;Suspense&gt;</code>. Never serialize secrets into
            client props.
          </p>
        </article>
        <article className="card">
          <h3 className="card-title">Integer Minor-Unit Money</h3>
          <p className="card-text">
            Store and compute prices in integer minor units (e.g.,{" "}
            <code className="inline">pricePiastres Int</code>). Never use floats and never trust
            client-submitted order totals.
          </p>
        </article>
        <article className="card">
          <h3 className="card-title">Real Values Only</h3>
          <p className="card-text">
            Never ship hardcoded counters, years, or fake telemetry. Derive every value from
            real database queries, API responses, or live Web/Performance APIs.
          </p>
        </article>
      </div>

      <CodePanel tabs={SECTION6_TABS} />
    </section>
  );
}
