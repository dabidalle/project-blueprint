"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

const HEX_POOL = "0123456789ABCDEF";
// Letters shuffle on the same beat they lock on, so each step is a single repaint
const LOCK_START_MS = 140;
const STEP_MS = 58;

export interface MorphHexProps {
  value: string;
  replayKey?: number;
  animateOnMount?: boolean;
  onDecodingChange?: (decoding: boolean) => void;
  className?: string;
}

interface HexCharState {
  ch: string;
  locked: boolean;
}

function buildLockedChars(str: string): HexCharState[] {
  return str.split("").map((ch) => ({ ch, locked: true }));
}

function buildScrambleFrame(str: string, tick: number): HexCharState[] {
  return str.split("").map((ch, i) => {
    if (i === 0 && ch === "#") return { ch, locked: true };
    const idx = (tick * 5 + i * 7 + ch.charCodeAt(0)) % HEX_POOL.length;
    return { ch: HEX_POOL[idx], locked: false };
  });
}

function expandHex(raw: string): string {
  const clean = raw.trim().toUpperCase();
  const shortMatch = clean.match(/^#([0-9A-F]{3})$/);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return clean;
}

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function MorphHex({
  value,
  replayKey = 0,
  animateOnMount = true,
  onDecodingChange,
  className,
}: MorphHexProps) {
  const target = expandHex(value);
  // Deterministic initial scramble matches SSR & client 100% — zero plain-text flash on refresh
  // The value shown at mount; any later change or replay still decodes
  const [mountTarget] = React.useState(target);
  const [chars, setChars] = React.useState<HexCharState[]>(() =>
    animateOnMount && target.length > 1 ? buildScrambleFrame(target, 0) : buildLockedChars(target)
  );
  const onDecodingRef = React.useRef(onDecodingChange);

  React.useEffect(() => {
    onDecodingRef.current = onDecodingChange;
  }, [onDecodingChange]);

  useIsoLayoutEffect(() => {
    let rafId = 0;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const still = !animateOnMount && replayKey === 0 && target === mountTarget;

    if (still || reduced || target.length <= 1) {
      setChars(buildLockedChars(target));
      onDecodingRef.current?.(false);
      return;
    }

    // Seed blurred frame 0 before browser paint so theme/replay changes NEVER flash plain text
    setChars(buildScrambleFrame(target, 0));
    onDecodingRef.current?.(true);

    const start = performance.now();
    let lastTick = 0;
    let lastLockedCount = target[0] === "#" ? 1 : 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      const tick = Math.max(0, Math.floor((elapsed - LOCK_START_MS) / STEP_MS) + 3);

      let lockedCount = 0;
      const next: HexCharState[] = new Array(target.length);
      for (let i = 0; i < target.length; i++) {
        const isHash = i === 0 && target[i] === "#";
        const lockAt = LOCK_START_MS + i * STEP_MS;
        if (isHash || elapsed >= lockAt) {
          next[i] = { ch: target[i], locked: true };
          lockedCount += 1;
        } else {
          const idx = (tick * 5 + i * 7 + target.charCodeAt(i)) % HEX_POOL.length;
          next[i] = { ch: HEX_POOL[idx], locked: false };
        }
      }

      if (lockedCount === target.length) {
        setChars(buildLockedChars(target));
        onDecodingRef.current?.(false);
        return;
      }

      if (tick !== lastTick || lockedCount !== lastLockedCount) {
        lastTick = tick;
        lastLockedCount = lockedCount;
        setChars(next);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      onDecodingRef.current?.(false);
    };
  }, [target, replayKey, animateOnMount, mountTarget]);

  return (
    <span className={cn("hex-morph tabular-nums", className)} aria-label={target}>
      {chars.map((item, i) => (
        <span
          key={i}
          className={cn(
            "hex-char",
            i === 0 && item.ch === "#" && "hex-hash",
            !item.locked && "is-scrambling"
          )}
          aria-hidden="true"
        >
          {item.ch}
        </span>
      ))}
    </span>
  );
}
