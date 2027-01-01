"use client";

import { SectionHead } from "@/components/blueprint/SectionHead";
import { useChecklist } from "@/components/shell/AppShell";
import { RefreshIcon, TickIcon } from "@/components/ui/Icons";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { PREFLIGHT_ITEMS } from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";

export function PreflightSection() {
  const { checks, completedChecks, toggleCheck, resetChecklist } = useChecklist();
  const progressPct = Math.round((completedChecks / PREFLIGHT_ITEMS.length) * 100);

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

      <div className="checklist-bar-wrap">
        <div className="checklist-bar-top">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
            <strong className="tabular-nums">
              <MorphNumber value={completedChecks} numericValue={completedChecks} /> /{" "}
              <MorphNumber value={PREFLIGHT_ITEMS.length} /> completed
            </strong>
            <span className="ui-badge tabular-nums">
              <MorphNumber value={`${progressPct}%`} numericValue={progressPct} />
            </span>
          </div>
          <button type="button" className="btn btn-sm" onClick={resetChecklist}>
            <RefreshIcon className="hi-sm" />
            <span>Reset Checklist</span>
          </button>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={PREFLIGHT_ITEMS.length}
          aria-valuenow={completedChecks}
        >
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${completedChecks / PREFLIGHT_ITEMS.length})` }}
          />
        </div>
      </div>

      <div className="checklist-grid">
        {PREFLIGHT_ITEMS.map((item) => {
          const checked = Boolean(checks[item.id]);
          return (
            <label
              key={item.id}
              className={cn("check-item", checked && "is-checked")}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleCheck(item.id)}
              />
              <span className="check-box" aria-hidden="true">
                {checked && <TickIcon className="hi-xs" />}
              </span>
              <span>
                <span className="check-title">
                  <span className="strike-draw">{item.title}</span>
                </span>
                <span className="check-desc">{item.desc}</span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
