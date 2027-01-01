"use client";

import * as React from "react";
import { useDevice } from "@/components/providers";
import { MorphHex } from "@/components/ui/MorphHex";
import { cn } from "@/lib/cn";
import { useCopy } from "@/lib/use-copy";

const SWATCH = 14;
const EXPO = "cubic-bezier(0.22, 1, 0.36, 1)";

interface TokenCellProps {
  name: string;
  tone: "bg" | "fg";
  hex: string;
  returning: boolean;
}

/** A colour token. Tapping it copies the hex while the swatch floods the cell. */
export function TokenCell({ name, tone, hex, returning }: TokenCellProps) {
  // Its own copy state, so a tap re-renders this cell and not the whole hero
  const { copiedKey, copy } = useCopy();
  const { isTouch } = useDevice();
  const [replay, setReplay] = React.useState(0);
  const [decoding, setDecoding] = React.useState(false);
  const [flooding, setFlooding] = React.useState(false);
  const floodRef = React.useRef<HTMLSpanElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const copied = copiedKey === tone;

  React.useEffect(() => () => clearTimeout(timerRef.current), []);

  const flood = (cell: HTMLElement) => {
    const square = floodRef.current;
    if (!square || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Grows from the swatch on the left, so it has to reach the full width on one side
    const full = `scale(${(2 * cell.offsetWidth) / SWATCH})`;
    square.getAnimations().forEach((animation) => animation.cancel());
    square.animate(
      [
        { transform: "scale(1)", opacity: 0.95, easing: EXPO },
        { transform: full, opacity: 1, offset: 0.34 },
        { transform: full, opacity: 1, offset: 0.64, easing: EXPO },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: 780 }
    );
    setFlooding(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFlooding(false), 540);
  };

  return (
    <button
      type="button"
      className={cn(
        `hero-metric-cell hero-metric-token hero-metric-token-${tone}`,
        flooding && "is-flooding"
      )}
      aria-label={`${copied ? "Copied" : "Copy"} ${name} ${hex}`}
      onClick={(e) => {
        flood(e.currentTarget);
        setReplay((n) => n + 1);
        // The label already says "Copied", and building a toast mid-tap stutters on phones
        copy(tone, hex, isTouch ? undefined : `Copied ${hex}`);
      }}
    >
      <div className="hero-metric-value">
        <span ref={floodRef} className="hero-metric-flood" aria-hidden="true" />
        <span
          className={cn(
            `hero-metric-swatch hero-metric-swatch-${tone}`,
            decoding && "is-decoding"
          )}
          aria-hidden="true"
        />
        <MorphHex
          animateOnMount={!returning}
          value={hex}
          replayKey={replay}
          onDecodingChange={setDecoding}
        />
      </div>
      <div className={cn("hero-metric-label", copied && "is-copied")}>
        {copied ? "Copied" : name}
      </div>
    </button>
  );
}
