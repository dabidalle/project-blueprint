"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDownIcon, CopyIcon, RefreshIcon, TickIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface ColorPickerProps {
  value: string | null;
  onChange: (next: string | null) => void;
  ariaLabel?: string;
}

interface HsvColor {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
}

const LUXURY_PRESETS: Array<{ label: string; hex: string | null }> = [
  { label: "Auto (Theme Ink)", hex: null },
  { label: "Brand Crimson", hex: "#DC2626" },
  { label: "Champagne Gold", hex: "#E6B84C" },
  { label: "Royal Emerald", hex: "#10B981" },
  { label: "Sapphire Cobalt", hex: "#2563EB" },
  { label: "Imperial Plum", hex: "#9333EA" },
  { label: "Burnt Copper", hex: "#D97745" },
  { label: "Natural Titanium", hex: "#94A3B8" },
];

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hsvToHex(h: number, s: number, v: number): string {
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const mVal = vn - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hh >= 0 && hh < 1) [r, g, b] = [c, x, 0];
  else if (hh < 2) [r, g, b] = [x, c, 0];
  else if (hh < 3) [r, g, b] = [0, c, x];
  else if (hh < 4) [r, g, b] = [0, x, c];
  else if (hh < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (ch: number) =>
    Math.round((ch + mVal) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hexToHsv(raw: string): HsvColor | null {
  let clean = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;

  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

export function ColorPicker({
  value,
  onChange,
  ariaLabel = "Pick specimen text color",
}: ColorPickerProps) {
  const { showToast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [hsv, setHsv] = React.useState<HsvColor>(() =>
    value ? (hexToHsv(value) ?? { h: 271, s: 78, v: 92 }) : { h: 271, s: 78, v: 92 }
  );
  const [hexDraft, setHexDraft] = React.useState<string>(value ?? "#9333EA");
  const [copied, setCopied] = React.useState(false);
  const [draggingSv, setDraggingSv] = React.useState(false);
  const [draggingHue, setDraggingHue] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const svRef = React.useRef<HTMLDivElement>(null);
  const hueRef = React.useRef<HTMLDivElement>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close on outside click & Escape
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node | null)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const commitHsv = (next: HsvColor) => {
    setHsv(next);
    const hex = hsvToHex(next.h, next.s, next.v);
    setHexDraft(hex);
    onChange(hex);
  };

  const updateSvFromClient = (clientX: number, clientY: number) => {
    const el = svRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const v = clamp((1 - (clientY - rect.top) / rect.height) * 100, 0, 100);
    commitHsv({ h: hsv.h, s, v });
  };

  const updateHueFromClient = (clientX: number) => {
    const el = hueRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const h = clamp(((clientX - rect.left) / rect.width) * 360, 0, 360);
    commitHsv({ h, s: hsv.s, v: hsv.v });
  };

  const activeHex = value ?? hsvToHex(hsv.h, hsv.s, hsv.v);

  const handleCopyHex = async () => {
    const textToCopy = activeHex;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      // Ignore clipboard fallback
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopied(true);
    showToast(`Copied ${textToCopy}`, "success", { key: "clipboard-copy" });
    copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  const isDragging = draggingSv || draggingHue;

  return (
    <div ref={rootRef} className={cn("cp-root", isDragging && "is-dragging")}>
      <button
        ref={triggerRef}
        type="button"
        className={cn("cp-trigger", open && "is-open")}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="cp-trigger-chip" aria-hidden="true">
          <span
            className={cn("cp-trigger-core", !value && "is-auto")}
            style={value ? { backgroundColor: value } : undefined}
          />
        </span>
        <span className="cp-trigger-label tabular-nums">{value ?? "Ink"}</span>
        <ArrowDownIcon className={cn("hi-xs cp-trigger-chevron", open && "is-open")} />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            role="dialog"
            aria-label="Color picker"
            initial={{ opacity: 0, y: -6, scale: 0.95, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, scale: 0.96, filter: "blur(4px)" }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
            className="cp-popover"
          >
            {/* 2D Saturation / Value Field */}
            <div
              ref={svRef}
              className="cp-sv-field"
              style={{ "--cp-hue": hsv.h } as React.CSSProperties}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDraggingSv(true);
                updateSvFromClient(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 0 && !draggingSv) return;
                if (draggingSv) updateSvFromClient(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDraggingSv(false)}
              onPointerCancel={() => setDraggingSv(false)}
            >
              <span
                className={cn("cp-thumb", draggingSv && "is-dragging")}
                style={{
                  left: `${hsv.s}%`,
                  top: `${100 - hsv.v}%`,
                  backgroundColor: activeHex,
                }}
              />
            </div>

            {/* 360° Hue Spectrum Rail */}
            <div
              ref={hueRef}
              className="cp-hue-rail"
              role="slider"
              tabIndex={0}
              aria-label="Hue"
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsv.h)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDraggingHue(true);
                updateHueFromClient(e.clientX);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 0 && !draggingHue) return;
                if (draggingHue) updateHueFromClient(e.clientX);
              }}
              onPointerUp={() => setDraggingHue(false)}
              onPointerCancel={() => setDraggingHue(false)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                  e.preventDefault();
                  commitHsv({ ...hsv, h: (hsv.h + 6) % 360 });
                } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                  e.preventDefault();
                  commitHsv({ ...hsv, h: (hsv.h + 354) % 360 });
                }
              }}
            >
              <span
                className={cn("cp-thumb cp-hue-thumb", draggingHue && "is-dragging")}
                style={{
                  left: `${(hsv.h / 360) * 100}%`,
                  backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
                }}
              />
            </div>

            {/* Editable Hex + Copy + Reset Row */}
            <div className="cp-hex-row">
              <div className="cp-hex-input-wrap">
                <span
                  className={cn("cp-hex-dot", !value && "is-auto")}
                  style={value ? { backgroundColor: value } : undefined}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  className="cp-hex-input tabular-nums"
                  value={hexDraft}
                  maxLength={7}
                  spellCheck={false}
                  aria-label="Hex color value"
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setHexDraft(next);
                    const parsed = hexToHsv(next);
                    if (parsed) {
                      setHsv(parsed);
                      const full = hsvToHex(parsed.h, parsed.s, parsed.v);
                      onChange(full);
                    }
                  }}
                  onBlur={() => {
                    const parsed = hexToHsv(hexDraft);
                    if (parsed) {
                      const full = hsvToHex(parsed.h, parsed.s, parsed.v);
                      setHexDraft(full);
                      onChange(full);
                    } else {
                      setHexDraft(activeHex);
                    }
                  }}
                />
              </div>

              <button
                type="button"
                className={cn("btn btn-icon cp-mini-btn", copied && "btn-copied")}
                aria-label="Copy hex color"
                onClick={handleCopyHex}
              >
                {copied ? <TickIcon className="hi-xs" /> : <CopyIcon className="hi-xs" />}
              </button>

              {value && (
                <button
                  type="button"
                  className="btn btn-icon cp-mini-btn"
                  aria-label="Reset to theme ink"
                  onClick={() => onChange(null)}
                >
                  <RefreshIcon className="hi-xs" />
                </button>
              )}
            </div>

            {/* Curated Luxury Presets */}
            <div className="cp-presets" role="group" aria-label="Luxury color presets">
              {LUXURY_PRESETS.map((preset) => {
                const isSelected =
                  preset.hex === null
                    ? value === null
                    : value?.toUpperCase() === preset.hex.toUpperCase();
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={cn("cp-preset-dot", isSelected && "is-active")}
                    aria-label={preset.label}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (preset.hex === null) {
                        onChange(null);
                      } else {
                        const parsed = hexToHsv(preset.hex);
                        if (parsed) setHsv(parsed);
                        setHexDraft(preset.hex);
                        onChange(preset.hex);
                      }
                    }}
                  >
                    <span
                      className={cn("cp-preset-core", preset.hex === null && "is-auto")}
                      style={preset.hex ? { backgroundColor: preset.hex } : undefined}
                    />
                  </button>
                );
              })}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
