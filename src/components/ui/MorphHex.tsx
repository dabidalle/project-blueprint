"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

const HEX_POOL = "0123456789ABCDEF";
const TICK_MS = 36;

export interface MorphHexProps {
  value: string;
  replayKey?: number;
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

function expandHex(raw: string): string {
  const clean = raw.trim().toUpperCase();
  const shortMatch = clean.match(/^#([0-9A-F]{3})$/);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return clean;
}

export function MorphHex({
  value,
  replayKey = 0,
  onDecodingChange,
  className,
}: MorphHexProps) {
  const target = expandHex(value);
  const [chars, setChars] = React.useState<HexCharState[]>(() => buildLockedChars(target));
  const onDecodingRef = React.useRef(onDecodingChange);

  React.useEffect(() => {
    onDecodingRef.current = onDecodingChange;
  }, [onDecodingChange]);

  React.useEffect(() => {
    let rafId = 0;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || target.length <= 1) {
      rafId = requestAnimationFrame(() => {
        setChars(buildLockedChars(target));
        onDecodingRef.current?.(false);
      });
      return () => {
        cancelAnimationFrame(rafId);
      };
    }

    const start = performance.now();
    let lastTick = -1;
    let started = false;
    let lastLockedCount = 0;

    const frame = (now: number) => {
      if (!started) {
        started = true;
        onDecodingRef.current?.(true);
      }

      const elapsed = now - start;
      const tick = Math.floor(elapsed / TICK_MS);

      let lockedCount = 0;
      const next: HexCharState[] = new Array(target.length);
      for (let i = 0; i < target.length; i++) {
        const isHash = i === 0 && target[i] === "#";
        const lockAt = 140 + i * 58;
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
  }, [target, replayKey]);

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
