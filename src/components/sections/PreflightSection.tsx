"use client";

import { SectionHead } from "@/components/blueprint/SectionHead";
import { PreflightGauge } from "@/components/sections/PreflightGauge";
import { PreflightStep } from "@/components/sections/PreflightStep";
import { useChecklist } from "@/components/shell/AppShell";
import { RefreshIcon } from "@/components/ui/Icons";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { PREFLIGHT_ITEMS } from "@/lib/blueprint-data";

/** The list draws its own numbers, so drop the "1. " written into each title. */
const plainTitle = (title: string) => title.replace(/^\d+\.\s*/, "");

export function PreflightSection() {
  const { checks, completedChecks, toggleCheck, resetChecklist } = useChecklist();
  const next = PREFLIGHT_ITEMS.find((item) => !checks[item.id]);

  return (
    <section className="section" id="section-7">
      <span className="glyph-watermark glyph-watermark-wide" aria-hidden="true">
        <SacredGlyph id="winged-sun" />
      </span>
      <SectionHead
        num="Section 07"
        title="Pre-Flight Checklist for Every New Project"
        desc={
          <>
            Interactive checklist persisted in <code className="inline">localStorage</code>.
            Execute these steps in order whenever scaffolding a new repository from{" "}
            <code className="inline code-wrap">blueprint.md</code>.
          </>
        }
      />

      <div className="preflight">
        <aside className="preflight-panel">
          <PreflightGauge steps={PREFLIGHT_ITEMS.map((item) => Boolean(checks[item.id]))} />
          <div className="preflight-status" aria-live="polite">
            <span className="preflight-status-label">{next ? "Next up" : "All steps done"}</span>
            <strong>{next ? plainTitle(next.title) : "Cleared for take-off"}</strong>
          </div>
          <button
            type="button"
            className="preflight-reset"
            onClick={resetChecklist}
            disabled={completedChecks === 0}
          >
            <RefreshIcon className="hi-sm" />
            <span>Reset</span>
          </button>
        </aside>

        <ol className="preflight-steps">
          {PREFLIGHT_ITEMS.map((item) => (
            <PreflightStep
              key={item.id}
              num={String(item.id).padStart(2, "0")}
              title={plainTitle(item.title)}
              desc={item.desc}
              done={Boolean(checks[item.id])}
              onToggle={() => toggleCheck(item.id)}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
