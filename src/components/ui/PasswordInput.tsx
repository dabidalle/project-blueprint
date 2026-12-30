"use client";

import * as React from "react";
import { EyeIcon, EyeOffIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

const CIPHER_POOL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789#$%&*";
const TICK_MS = 28;

interface GlyphState {
  ch: string;
  phase: "masked" | "decoding" | "plain";
}

export interface PasswordInputProps {
  id?: string;
  defaultValue?: string;
  placeholder?: string;
  autoComplete?: string;
  className?: string;
}

export function PasswordInput({
  id = "passwordInput",
  defaultValue = "blueprint-secret-key",
  placeholder,
  autoComplete = "off",
  className,
}: PasswordInputProps) {
  const [value, setValue] = React.useState(defaultValue);
  const [visible, setVisible] = React.useState(false);
  const [glyphs, setGlyphs] = React.useState<GlyphState[] | null>(null);
  const rafRef = React.useRef<number>(0);

  const stopWave = React.useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    setGlyphs(null);
  }, []);

  React.useEffect(() => stopWave, [stopWave]);

  const toggleVisibility = () => {
    const nextVisible = !visible;
    setVisible(nextVisible);

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || value.length === 0) {
      stopWave();
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const chars = Array.from(value);
    const count = chars.length;
    const stepMs = Math.min(20, Math.max(8, 220 / Math.max(1, count)));
    const decodeWindowMs = 82;

    const computeFrame = (elapsed: number): { next: GlyphState[]; done: number } => {
      const tick = Math.floor(elapsed / TICK_MS);
      let done = 0;
      const next: GlyphState[] = new Array(count);

      for (let i = 0; i < count; i++) {
        // Reveal sweeps left -> right; hide sweeps right -> left
        const order = nextVisible ? i : count - 1 - i;
        const charStart = order * stepMs;
        const charEnd = charStart + decodeWindowMs;

        if (elapsed < charStart) {
          next[i] = nextVisible
            ? { ch: "•", phase: "masked" }
            : { ch: chars[i], phase: "plain" };
        } else if (elapsed < charEnd) {
          const idx = (tick * 7 + i * 11 + chars[i].charCodeAt(0)) % CIPHER_POOL.length;
          next[i] = { ch: CIPHER_POOL[idx], phase: "decoding" };
        } else {
          done += 1;
          next[i] = nextVisible
            ? { ch: chars[i], phase: "plain" }
            : { ch: "•", phase: "masked" };
        }
      }
      return { next, done };
    };

    // Seed frame 0 synchronously in the same React batch as setVisible so plain text NEVER flashes
    setGlyphs(computeFrame(0).next);

    const start = performance.now();
    let lastTick = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      const tick = Math.floor(elapsed / TICK_MS);
      const { next, done } = computeFrame(elapsed);

      if (done === count) {
        rafRef.current = 0;
        setGlyphs(null);
        return;
      }

      if (tick !== lastTick) {
        lastTick = tick;
        setGlyphs(next);
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
  };

  const isAnimating = glyphs !== null;

  return (
    <div className={cn("ui-pw-wrap", isAnimating && "is-animating", className)}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        className="ui-pw-input"
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => {
          stopWave();
          setValue(e.target.value);
        }}
        onKeyDown={() => {
          if (isAnimating) stopWave();
        }}
      />

      {isAnimating && (
        <div className="ui-pw-stage" aria-hidden="true">
          {glyphs.map((g, i) => (
            <span
              key={i}
              className={cn(
                "ui-pw-glyph",
                g.phase === "decoding" && "is-decoding",
                g.phase === "masked" && "is-masked"
              )}
            >
              {g.ch}
            </span>
          ))}
        </div>
      )}

      <button
        type="button"
        className="ui-pw-toggle"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={toggleVisibility}
      >
        <EyeIcon className={cn("blur-swap-icon", !visible && "is-active")} />
        <EyeOffIcon className={cn("blur-swap-icon", visible && "is-active")} />
      </button>
    </div>
  );
}
