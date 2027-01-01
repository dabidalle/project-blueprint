"use client";

import * as React from "react";
import { ChapterWord } from "@/components/blueprint/ChapterWord";
import { HeroBlueprintCard } from "@/components/blueprint/HeroBlueprintCard";
import { TokenCell } from "@/components/blueprint/TokenCell";
import { useTheme } from "@/components/providers";
import { useChecklist } from "@/components/shell/AppShell";
import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon, SlidersIcon, TickIcon } from "@/components/ui/Icons";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { NAV_SECTIONS, PREFLIGHT_ITEMS } from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";
import { fetchBlueprint, useCopy } from "@/lib/use-copy";

interface HomeHeroProps {
  mdLines: number;
  returning: boolean;
  drafting: boolean;
}

/** A headline line. While the page draws itself it is ruled, outlined, then inked by a pen. */
function DraftLine({
  text,
  drafting,
  className,
  children,
}: {
  text: string;
  drafting: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("draft-row", className)}>
      {drafting && <span className="draft-guide" aria-hidden="true" />}
      <span className="draft-line">
        {drafting && <span className="draft-outline" data-text={text} aria-hidden="true" />}
        <span className="draft-ink">{children}</span>
        {drafting && <span className="draft-pen" aria-hidden="true" />}
      </span>
    </span>
  );
}

export function HomeHero({ mdLines, returning, drafting }: HomeHeroProps) {
  const { bgHex, fgHex } = useTheme();
  const { completedChecks } = useChecklist();
  const { copiedKey, copy } = useCopy();

  return (
    <header className="hero">
      <div className="hero-grid">
        <div className="hero-primary">
          <h1 className="hero-title">
            <DraftLine text="One blueprint." drafting={drafting}>
              One blueprint<span className="hero-title-dot">.</span>
            </DraftLine>
            <DraftLine
              text="Every new repository."
              drafting={drafting}
              className="is-second hero-title-muted"
            >
              Every new repository.
            </DraftLine>
          </h1>
          <p className="hero-subtitle">
            Live engineering standard and UI system powered by{" "}
            <button
              type="button"
              className={cn("hero-inline-copy", copiedKey === "raw-md" && "is-copied")}
              onClick={() =>
                copy("raw-md", fetchBlueprint, "Copied full blueprint.md")
              }
              title="Copy full blueprint.md"
            >
              <span className="hero-inline-copy-default">blueprint.md</span>
              <span className="hero-inline-copy-copied" aria-hidden={copiedKey !== "raw-md"}>
                <TickIcon className="hi-xs" />
                Copied
              </span>
            </button>{" "}
            — Next.js App Router, Tailwind v4, real browser telemetry, zero boilerplate.
          </p>
          <div className="hero-actions">
            <SectionLink
              href="/preflight"
              className="btn btn-accent hero-cta"
              aria-label="Pre-Flight Checklist"
            >
              <span>
                <ChapterWord href="/preflight" /> Checklist
              </span>
              <ArrowRightIcon className="hi-sm" />
            </SectionLink>
            <SectionLink
              href="/design"
              className="btn hero-cta"
              aria-label="Inspect Design System"
            >
              <SlidersIcon className="hi-sm" />
              <span>
                Inspect <ChapterWord href="/design" /> System
              </span>
            </SectionLink>
          </div>
        </div>

        <HeroBlueprintCard
          mdLines={mdLines}
          drafting={drafting}
          copiedKey={copiedKey}
          onCopy={copy}
        />
      </div>

      <div className="hero-metrics">
        <div className="hero-metric-cell">
          <div className="hero-metric-value">
            <MorphNumber animateOnMount={!returning} value={NAV_SECTIONS.length} />
          </div>
          <div className="hero-metric-label">Spec Sections</div>
        </div>
        <div className="hero-metric-cell">
          <div className="hero-metric-value tabular-nums">
            <MorphNumber animateOnMount={!returning} value={completedChecks} numericValue={completedChecks} /> /{" "}
            <MorphNumber animateOnMount={!returning} value={PREFLIGHT_ITEMS.length} />
          </div>
          <div className="hero-metric-label">Pre-Flight Ready</div>
        </div>
        <TokenCell name="Canvas Token" tone="bg" hex={bgHex} returning={returning} />
        <TokenCell name="Ink Token" tone="fg" hex={fgHex} returning={returning} />
      </div>
    </header>
  );
}
