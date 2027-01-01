import { CopyInstallButton } from "@/components/sections/CopyInstallButton";
import { CodePanel } from "@/components/ui/CodePanel";
import { SectionHead } from "@/components/blueprint/SectionHead";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { SECTION1_TABS } from "@/lib/blueprint-data";

export function MindsetSection() {
  return (
    <section className="section" id="section-1">
      <span className="glyph-watermark" aria-hidden="true">
        <SacredGlyph id="ankh" strokeWidth={1.25} />
      </span>
      <SectionHead
        num="Section 01"
        title="Identity & Engineering Mindset"
        desc={
          <>
            Drop <code className="inline code-wrap">blueprint.md</code> into any new
            repository so coding agents follow these exact conventions verbatim—zero
            re-explanation required.
          </>
        }
      />

      <div className="bento-grid bento-grid-3">
        <article className="card card-bento">
          <h3 className="card-title">Strict TypeScript everywhere</h3>
          <p className="card-text">
            Zero implicit <code className="inline">any</code>, zero unchecked nulls, zero
            swallowed errors. Use Zod for runtime validation at every external boundary.
          </p>
        </article>
        <article className="card card-bento">
          <h3 className="card-title">Zero hardcoded or fake values</h3>
          <p className="card-text">
            Never ship mocked telemetry, <code className="inline">Math.random()</code>{" "}
            metrics, or static years/counts. Every displayed value must come from real data or
            real APIs.
          </p>
        </article>
        <article className="card card-bento">
          <h3 className="card-title">Server-first, lean client</h3>
          <p className="card-text">
            Default to React Server Components in Next.js App Router. Push{" "}
            <code className="inline">&quot;use client&quot;</code> strictly to interactive leaf
            components.
          </p>
        </article>
        <article className="card card-bento">
          <h3 className="card-title">Clean modular separation</h3>
          <p className="card-text">
            Keep routes thin, isolate domain logic in <code className="inline">src/lib/</code>,
            and guard server modules with{" "}
            <code className="inline">import &quot;server-only&quot;;</code>.
          </p>
        </article>
        <article className="card card-bento">
          <h3 className="card-title">Zero unnecessary bloat</h3>
          <p className="card-text">
            Skip heavy UI suites and redundant wrappers when lean Tailwind v4 + native Web APIs
            + small bespoke primitives suffice.
          </p>
        </article>
        <article className="card card-bento">
          <h3 className="card-title">GPU-composited 60/120fps motion</h3>
          <p className="card-text">
            Animate only <code className="inline">transform</code>,{" "}
            <code className="inline">opacity</code>, and View Transition{" "}
            <code className="inline">clip-path</code>. Respect{" "}
            <code className="inline">prefers-reduced-motion</code> everywhere.
          </p>
        </article>
        <article className="card card-bento span-2">
          <h3 className="card-title">High-contrast minimalist visual craft</h3>
          <p className="card-text">
            Borderless tonal surface hierarchy, pure <code className="inline">#000000</code>{" "}
            dark-mode-first surfaces with <code className="inline">#FFFFFF</code> light-mode
            parity, sharp typography, and crisp solid matte surfaces.
          </p>
        </article>
        <article className="card card-bento">
          <h3 className="card-title">Git &amp; Release Hygiene</h3>
          <p className="card-text">
            Conventional Commits (<code className="inline">feat</code>,{" "}
            <code className="inline">fix</code>, <code className="inline">perf</code>,{" "}
            <code className="inline">chore</code>, <code className="inline">docs</code>). Never
            commit <code className="inline">.env*</code>.
          </p>
        </article>
      </div>

      <div className="callout">
        <div className="callout-copy">
          <strong className="callout-title">Package Manager &amp; Latest-Version Policy</strong>
          <p className="callout-body">
            Strictly <code className="inline">pnpm</code> (never{" "}
            <code className="inline">npm</code> or <code className="inline">yarn</code>).
            Always install the <strong>latest stable versions</strong> when creating or
            updating projects—never copy stale pinned versions.
          </p>
        </div>
        <CopyInstallButton />
      </div>

      <h3 className="subsection-title">Standard Scripts &amp; TypeScript Baselines</h3>
      <CodePanel tabs={SECTION1_TABS} />
    </section>
  );
}
