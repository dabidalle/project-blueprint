"use client";

import * as React from "react";
import { ChapterWord } from "@/components/blueprint/ChapterWord";
import { HeroBlueprintCard } from "@/components/blueprint/HeroBlueprintCard";
import { useTheme } from "@/components/providers";
import { useChecklist } from "@/components/shell/AppShell";
import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon, SlidersIcon, TickIcon } from "@/components/ui/Icons";
import { MorphHex } from "@/components/ui/MorphHex";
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
  const [bgDecoding, setBgDecoding] = React.useState(false);
  const [fgDecoding, setFgDecoding] = React.useState(false);
  const [bgReplay, setBgReplay] = React.useState(0);
  const [fgReplay, setFgReplay] = React.useState(0);
  const [bgFlooding, setBgFlooding] = React.useState(false);
  const [fgFlooding, setFgFlooding] = React.useState(false);
  const bgFloodTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const fgFloodTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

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
        <button
          type="button"
          className={cn(
            "hero-metric-cell hero-metric-token hero-metric-token-bg",
            bgFlooding && "is-flooding"
          )}
          aria-label={`Copy Canvas Token ${bgHex}`}
          onClick={() => {
            setBgReplay((n) => n + 1);
            if (bgFloodTimerRef.current) clearTimeout(bgFloodTimerRef.current);
            setBgFlooding(true);
            bgFloodTimerRef.current = setTimeout(() => setBgFlooding(false), 620);
            copy("hero-bg", bgHex, `Copied ${bgHex}`);
          }}
        >
          {bgReplay > 0 && (
            <span
              key={bgReplay}
              className="hero-metric-flood hero-metric-flood-bg"
              aria-hidden="true"
            />
          )}
          <div className="hero-metric-value">
            <span
              className={cn(
                "hero-metric-swatch hero-metric-swatch-bg",
                bgDecoding && "is-decoding"
              )}
              aria-hidden="true"
            />
            <MorphHex
              animateOnMount={!returning}
              value={bgHex}
              replayKey={bgReplay}
              onDecodingChange={setBgDecoding}
            />
          </div>
          <div
            className={cn(
              "hero-metric-label",
              copiedKey === "hero-bg" && "is-copied"
            )}
          >
            {copiedKey === "hero-bg" ? "Copied" : "Canvas Token"}
          </div>
        </button>
        <button
          type="button"
          className={cn(
            "hero-metric-cell hero-metric-token hero-metric-token-fg",
            fgFlooding && "is-flooding"
          )}
          aria-label={`Copy Ink Token ${fgHex}`}
          onClick={() => {
            setFgReplay((n) => n + 1);
            if (fgFloodTimerRef.current) clearTimeout(fgFloodTimerRef.current);
            setFgFlooding(true);
            fgFloodTimerRef.current = setTimeout(() => setFgFlooding(false), 620);
            copy("hero-fg", fgHex, `Copied ${fgHex}`);
          }}
        >
          {fgReplay > 0 && (
            <span
              key={fgReplay}
              className="hero-metric-flood hero-metric-flood-fg"
              aria-hidden="true"
            />
          )}
          <div className="hero-metric-value">
            <span
              className={cn(
                "hero-metric-swatch hero-metric-swatch-fg",
                fgDecoding && "is-decoding"
              )}
              aria-hidden="true"
            />
            <MorphHex
              animateOnMount={!returning}
              value={fgHex}
              replayKey={fgReplay}
              onDecodingChange={setFgDecoding}
            />
          </div>
          <div
            className={cn(
              "hero-metric-label",
              copiedKey === "hero-fg" && "is-copied"
            )}
          >
            {copiedKey === "hero-fg" ? "Copied" : "Ink Token"}
          </div>
        </button>
      </div>
    </header>
  );
}
