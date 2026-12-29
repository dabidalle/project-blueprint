"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

const DIGIT_POOL = "0123456789";
const TICK_MS = 34;

export interface MorphNumberProps {
  value: number | string;
  numericValue?: number;
  animateOnMount?: boolean;
  className?: string;
}

interface NumCharState {
  ch: string;
  isDigit: boolean;
  locked: boolean;
}

function buildLockedChars(str: string): NumCharState[] {
  return str.split("").map((ch) => ({
    ch,
    isDigit: ch >= "0" && ch <= "9",
    locked: true,
  }));
}

export function MorphNumber({
  value,
  animateOnMount = true,
  className,
}: MorphNumberProps) {
  const target = String(value);
  const [chars, setChars] = React.useState<NumCharState[]>(() => buildLockedChars(target));
  const prevTargetRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const isUpdate = prevTargetRef.current !== null;
    const changed = prevTargetRef.current !== target;
    prevTargetRef.current = target;

    if (!isUpdate && !animateOnMount) return;
    if (isUpdate && !changed) return;

    let rafId = 0;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasDigits = /\d/.test(target);

    if (reduced || !hasDigits) {
      rafId = requestAnimationFrame(() => {
        setChars(buildLockedChars(target));
      });
      return () => cancelAnimationFrame(rafId);
    }

    const baseLock = isUpdate ? 85 : 110;
    const stepLock = isUpdate ? 42 : 54;
    const start = performance.now();
    let lastTick = -1;
    let lastLockedCount = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      const tick = Math.floor(elapsed / TICK_MS);

      let lockedCount = 0;
      let digitRank = 0;
      const next: NumCharState[] = new Array(target.length);

      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        const isDigit = ch >= "0" && ch <= "9";
        if (!isDigit) {
          next[i] = { ch, isDigit: false, locked: true };
          lockedCount += 1;
          continue;
        }
        const lockAt = baseLock + digitRank * stepLock;
        if (elapsed >= lockAt) {
          next[i] = { ch, isDigit: true, locked: true };
          lockedCount += 1;
        } else {
          const idx = (tick * 5 + digitRank * 7 + target.charCodeAt(i)) % DIGIT_POOL.length;
          next[i] = { ch: DIGIT_POOL[idx], isDigit: true, locked: false };
        }
        digitRank += 1;
      }

      if (lockedCount === target.length) {
        setChars(buildLockedChars(target));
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
    return () => cancelAnimationFrame(rafId);
  }, [target, animateOnMount]);

  return (
    <span className={cn("num-morph tabular-nums", className)} aria-label={target}>
      {chars.map((item, i) => (
        <span
          key={i}
          className={cn(
            "num-char",
            item.isDigit && "is-digit",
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
