"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  AddIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  CancelIcon,
  CheckCircleIcon,
  CodeGlyph,
  CopyIcon,
  DashboardIcon,
  DrawerIcon,
  InfoIcon,
  LayersIcon,
  LockIcon,
  PlayGlyph,
  RefreshIcon,
  RemoveIcon,
  SearchIcon,
  ShieldIcon,
  SlidersIcon,
  Sparkles,
  TickIcon,
  TranslateGlyph,
} from "@/components/ui/Icons";
import { CodePanel } from "@/components/ui/CodePanel";
import { Collapsible } from "@/components/ui/Collapsible";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { Magnetic } from "@/components/ui/Magnetic";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { useDevice, useMagnetic } from "@/components/providers";
import { useToast } from "@/components/ui/Toast";
import {
  COLOR_SWATCHES,
  type ColorSwatchCategory,
  FONT_TABS,
  GLOBALS_CSS_SNIPPET,
} from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";

type SwatchFilter = "all" | ColorSwatchCategory;

const SWATCH_FILTER_OPTIONS: Array<{ id: SwatchFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "surface", label: "Surfaces" },
  { id: "ink", label: "Ink" },
  { id: "semantic", label: "Semantic" },
  { id: "brand", label: "Brand" },
];

type SpecimenFont = "google-sans" | "line-seed" | "alexandria" | "inter" | "jetbrains-mono";

const FONT_OPTIONS: Array<{
  id: SpecimenFont;
  label: string;
  check: string;
  weights: readonly number[];
  hasArabic: boolean;
}> = [
  {
    id: "google-sans",
    label: "Google Sans",
    check: '700 24px "Google Sans"',
    weights: [400, 700],
    hasArabic: false,
  },
  {
    id: "line-seed",
    label: "LINE Seed Sans",
    check: '700 24px "LINE Seed Sans"',
    weights: [100, 400, 700, 800, 900],
    hasArabic: false,
  },
  {
    id: "alexandria",
    label: "Alexandria (Arabic)",
    check: '700 24px "Alexandria"',
    weights: [100, 400, 700, 800, 900],
    hasArabic: true,
  },
  {
    id: "inter",
    label: "Inter",
    check: '700 24px "Inter"',
    weights: [100, 400, 700, 800, 900],
    hasArabic: false,
  },
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    check: '700 24px "JetBrains Mono"',
    weights: [100, 400, 700, 800],
    hasArabic: false,
  },
];

function nearestSupportedWeight(target: number, supported: readonly number[]): number {
  if (supported.includes(target)) return target;
  let best = supported[0];
  let bestDiff = Math.abs(target - best);
  for (const w of supported) {
    const diff = Math.abs(target - w);
    if (diff < bestDiff) {
      best = w;
      bestDiff = diff;
    }
  }
  return best;
}

const WEIGHT_OPTIONS = [
  { weight: 100, label: "100 Thin" },
  { weight: 400, label: "400 Regular" },
  { weight: 700, label: "700 Bold" },
  { weight: 800, label: "800 ExtraBold" },
  { weight: 900, label: "900 Heavy" },
];

const DROPDOWN_OPTIONS = [
  {
    label: "Next.js App Router",
    tag: "RSC · Turbopack",
    detail: "Server-first routing, streaming layouts & zero client bloat",
  },
  {
    label: "Neon Postgres + Prisma",
    tag: "Serverless SQL",
    detail: "Branchable Postgres with typed migrations & pooled adapter",
  },
  {
    label: "Upstash Redis + Ratelimit",
    tag: "HTTP · Edge",
    detail: "Sub-millisecond sliding-window rate limits & ephemeral cache",
  },
  {
    label: "Vercel Edge + Blob",
    tag: "Global CDN",
    detail: "Immutable asset delivery with signed streaming uploads",
  },
] as const;

const DENSITY_OPTIONS = ["Compact", "Comfortable", "Spacious"] as const;
const ORM_OPTIONS = [
  { id: "Prisma", title: "Prisma + Neon", desc: "Type-safe migrations & adapter" },
  { id: "Drizzle", title: "Drizzle ORM", desc: "Lightweight SQL-first edge" },
] as const;

const ICON_GALLERY = [
  { name: "ArrowRight", Icon: ArrowRightIcon },
  { name: "Sparkles", Icon: Sparkles },
  { name: "Search", Icon: SearchIcon },
  { name: "Lock", Icon: LockIcon },
  { name: "Shield", Icon: ShieldIcon },
  { name: "Dashboard", Icon: DashboardIcon },
  { name: "Code", Icon: CodeGlyph },
  { name: "Tick", Icon: TickIcon },
  { name: "Copy", Icon: CopyIcon },
  { name: "Translate", Icon: TranslateGlyph },
  { name: "Layers", Icon: LayersIcon },
  { name: "Sliders", Icon: SlidersIcon },
];

export interface DesignSystemSectionProps {
  onOpenModal: () => void;
  onOpenDrawer: () => void;
}

function PointerSlider({
  min,
  max,
  value,
  onChange,
  ariaLabel,
}: {
  min: number;
  max: number;
  value: number;
  onChange: (next: number) => void;
  ariaLabel: string;
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const ratio = max > min ? (value - min) / (max - min) : 0;
  const pct = ratio * 100;

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const nextRatio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onChange(Math.round(min + nextRatio * (max - min)));
  };

  return (
    <div
      ref={trackRef}
      className="ui-slider"
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      data-no-transition
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1 || e.pointerType === "touch") {
          updateFromClientX(e.clientX);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, value + 1));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, value - 1));
        }
      }}
    >
      <div className="ui-slider-rail">
        <div
          className="ui-slider-fill"
          style={{ transform: `scaleX(${ratio.toFixed(4)})` }}
        />
      </div>
      <span className="ui-slider-thumb" style={{ left: `${pct}%` }} />
    </div>
  );
}

export function DesignSystemSection({
  onOpenModal,
  onOpenDrawer,
}: DesignSystemSectionProps) {
  const { showToast } = useToast();
  const { device, isTouch, canHover } = useDevice();

  // Color swatch filter, expand & copy state
  const [swatchFilter, setSwatchFilter] = React.useState<SwatchFilter>("all");
  const [swatchesExpanded, setSwatchesExpanded] = React.useState(false);
  const [copiedSwatch, setCopiedSwatch] = React.useState<string | null>(null);
  // Smooth height glide ONLY during filter switches; stays "auto" so CSS Grid expand/collapse runs natively at 60fps
  const [stageHeight, setStageHeight] = React.useState<number | "auto">("auto");
  const filterHeightTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const swatchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const swatchMeasureRef = React.useRef<HTMLDivElement>(null);
  const swatchToolbarRef = React.useRef<HTMLDivElement>(null);
  const swatchPillRef = React.useRef<HTMLSpanElement>(null);
  const swatchFilterBtnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  // Typography playground state (decouple instant tab pill from delayed specimen blur)
  const [selectedFontIdx, setSelectedFontIdx] = React.useState(0);
  const [activeFontIdx, setActiveFontIdx] = React.useState(0);
  const [fontBlurDir, setFontBlurDir] = React.useState<"next" | "prev" | null>(null);
  const [selectedWeight, setSelectedWeight] = React.useState(700);
  const [fontWeight, setFontWeight] = React.useState(700);
  const [weightMorphing, setWeightMorphing] = React.useState(false);
  const [fontSize, setFontSize] = React.useState(38);
  const [tracking, setTracking] = React.useState(-3);
  const [specimenColor, setSpecimenColor] = React.useState<string | null>(null);
  const [displayHasArabic, setDisplayHasArabic] = React.useState(false);
  const [fontLoaded, setFontLoaded] = React.useState(true);
  const [resetSpinning, setResetSpinning] = React.useState(false);

  const fontPillRef = React.useRef<HTMLSpanElement>(null);
  const fontBtnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const weightStripRef = React.useRef<HTMLDivElement>(null);
  const weightPillRef = React.useRef<HTMLSpanElement>(null);
  const weightBtnRefs = React.useRef<Record<number, HTMLButtonElement | null>>({});
  const fontSwitchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const weightSwitchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Real browser telemetry state (single visibility-aware rAF loop)
  const specimenRef = React.useRef<HTMLDivElement>(null);
  const [liveClock, setLiveClock] = React.useState("—");
  const [liveFps, setLiveFps] = React.useState("—");
  const [domInteractive, setDomInteractive] = React.useState("—");
  const [liveViewport, setLiveViewport] = React.useState("—");

  // Optimistic UI demo state (React 19 useOptimistic + useTransition + clean rollback)
  const [savedServerState, setSavedServerState] = React.useState<{
    saved: boolean;
    count: number;
  }>({ saved: false, count: 12 });
  const [simulateFailure, setSimulateFailure] = React.useState(false);
  const [optimisticError, setOptimisticError] = React.useState<string | null>(null);
  const [isPendingSave, startSaveTransition] = React.useTransition();
  const [optimisticSave, applyOptimisticSave] = React.useOptimistic(
    savedServerState,
    (current, nextSaved: boolean) => ({
      saved: nextSaved,
      count: current.count + (nextSaved ? 1 : -1),
    })
  );

  // Primitives playground state
  const [ddOpen, setDdOpen] = React.useState(false);
  const [ddSelected, setDdSelected] = React.useState<(typeof DROPDOWN_OPTIONS)[number]["label"]>(
    DROPDOWN_OPTIONS[0].label
  );
  const ddRef = React.useRef<HTMLDivElement>(null);
  const activeDropdownMeta =
    DROPDOWN_OPTIONS.find((o) => o.label === ddSelected) ?? DROPDOWN_OPTIONS[0];

  const [density, setDensity] = React.useState<(typeof DENSITY_OPTIONS)[number]>("Comfortable");
  const [orm, setOrm] = React.useState<(typeof ORM_OPTIONS)[number]["id"]>("Prisma");
  const segPillRef = React.useRef<HTMLSpanElement>(null);
  const segBtnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const cardRadioGroupRef = React.useRef<HTMLDivElement>(null);
  const cardRadioPillRef = React.useRef<HTMLSpanElement>(null);
  const cardRadioBtnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const [miniChecks, setMiniChecks] = React.useState([true, true, false]);
  const {
    enabled: magneticEnabled,
    setEnabled: setMagneticEnabled,
    strength: magneticStrength,
    setStrength: setMagneticStrength,
  } = useMagnetic();
  const [sliderResetSpin, setSliderResetSpin] = React.useState(false);

  const [quantity, setQuantity] = React.useState(5);
  const [editingQty, setEditingQty] = React.useState(false);
  const toastDemoStepRef = React.useRef(0);

  // Bilingual RTL sandbox state
  const [isArabic, setIsArabic] = React.useState(false);
  const [rtlMorphing, setRtlMorphing] = React.useState(false);

  // Motion playground state
  const [motionForward, setMotionForward] = React.useState(false);
  const motionTrackRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  const activeFont = FONT_OPTIONS[activeFontIdx];
  const activeWeightMeta =
    WEIGHT_OPTIONS.find((w) => w.weight === fontWeight) ?? WEIGHT_OPTIONS[2];

  // Position sliding pills for font switcher & segmented radio
  const syncFontPill = React.useCallback((idx: number, instant: boolean) => {
    const pill = fontPillRef.current;
    const btn = fontBtnRefs.current[idx];
    if (!pill || !btn || btn.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.height = `${btn.offsetHeight}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  const syncSegPill = React.useCallback((idx: number, instant: boolean) => {
    const pill = segPillRef.current;
    const btn = segBtnRefs.current[idx];
    if (!pill || !btn || btn.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.height = `${btn.offsetHeight}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  const syncCardRadioPill = React.useCallback((idx: number, instant: boolean) => {
    const pill = cardRadioPillRef.current;
    const btn = cardRadioBtnRefs.current[idx];
    if (!pill || !btn || btn.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.height = `${btn.offsetHeight}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  const syncWeightPill = React.useCallback((weight: number, instant: boolean) => {
    const pill = weightPillRef.current;
    const btn = weightBtnRefs.current[weight];
    if (!pill || !btn || btn.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.height = `${btn.offsetHeight}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  const syncSwatchPill = React.useCallback((idx: number, instant: boolean) => {
    const pill = swatchPillRef.current;
    const btn = swatchFilterBtnRefs.current[idx];
    if (!pill || !btn || btn.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.height = `${btn.offsetHeight}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  // Keep latest pill targets in a ref so mount/resize/font-load effects never kill active slides
  const pillStateRef = React.useRef({
    selectedFontIdx,
    selectedWeight,
    swatchFilter,
    density,
    orm,
  });
  React.useEffect(() => {
    pillStateRef.current = { selectedFontIdx, selectedWeight, swatchFilter, density, orm };
  });

  React.useEffect(() => {
    const syncAllInstant = () => {
      const s = pillStateRef.current;
      syncFontPill(s.selectedFontIdx, true);
      syncWeightPill(s.selectedWeight, true);
      syncSwatchPill(
        SWATCH_FILTER_OPTIONS.findIndex((o) => o.id === s.swatchFilter),
        true
      );
      syncSegPill(DENSITY_OPTIONS.indexOf(s.density), true);
      syncCardRadioPill(
        ORM_OPTIONS.findIndex((o) => o.id === s.orm),
        true
      );
    };

    const onResize = () => {
      const sb = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      document.documentElement.style.setProperty("--scrollbar-w", `${sb}px`);
      syncAllInstant();
      motionTrackRefs.current.forEach((track) => {
        if (track) {
          track.style.setProperty("--travel", `${Math.max(0, track.clientWidth - 36)}px`);
        }
      });
    };

    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(syncAllInstant);
    }

    // Observe the weight strip, card radio group, and buttons so layout/font changes always re-lock pills
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        syncWeightPill(pillStateRef.current.selectedWeight, true);
        syncCardRadioPill(
          ORM_OPTIONS.findIndex((o) => o.id === pillStateRef.current.orm),
          true
        );
      });
      if (weightStripRef.current) {
        ro.observe(weightStripRef.current);
        Object.values(weightBtnRefs.current).forEach((el) => {
          if (el) ro?.observe(el);
        });
      }
      if (cardRadioGroupRef.current) {
        ro.observe(cardRadioGroupRef.current);
      }
    }

    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [syncFontPill, syncWeightPill, syncSwatchPill, syncSegPill, syncCardRadioPill]);

  // Re-lock active weight pill synchronously whenever specimen font commits
  React.useLayoutEffect(() => {
    syncWeightPill(pillStateRef.current.selectedWeight, true);
  }, [activeFontIdx, syncWeightPill]);

  // Cleanup switch timers on unmount
  React.useEffect(() => {
    return () => {
      if (fontSwitchTimerRef.current) clearTimeout(fontSwitchTimerRef.current);
      if (weightSwitchTimerRef.current) clearTimeout(weightSwitchTimerRef.current);
    };
  }, []);

  // Verify real loaded font face
  React.useEffect(() => {
    const checkFace = () => {
      try {
        if (document.fonts?.check) {
          // next/font uses hashed family names on CSS vars; checking computed family guarantees accuracy
          const el = document.getElementById("specimenDisplay");
          const family = el ? getComputedStyle(el).fontFamily : activeFont.label;
          setFontLoaded(
            document.fonts.status === "loaded" ||
              document.fonts.check(`${fontWeight} 24px ${family}`)
          );
        }
      } catch {
        setFontLoaded(true);
      }
    };
    checkFace();
    document.fonts?.ready?.then(checkFace);
  }, [activeFont, fontWeight]);

  // Real browser telemetry — unified single visibility-aware rAF loop (zero background CPU drain)
  React.useEffect(() => {
    let rafId: number | null = null;
    let isInViewport = true;
    let frames = 0;
    let fpsStartTs = performance.now();
    let lastClockTs = 0;

    const formatClock = () => {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(Math.floor(now.getMilliseconds() / 10)).padStart(2, "0")}`;
    };

    const tick = (ts: number) => {
      if (document.hidden || !isInViewport) {
        rafId = null;
        return;
      }
      if (ts - lastClockTs >= 100) {
        setLiveClock(formatClock());
        lastClockTs = ts;
      }
      frames += 1;
      const elapsed = ts - fpsStartTs;
      if (elapsed >= 500) {
        setLiveFps(`${Math.round((frames * 1000) / elapsed)} FPS`);
        frames = 0;
        fpsStartTs = ts;
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || document.hidden || !isInViewport) return;
      frames = 0;
      fpsStartTs = performance.now();
      lastClockTs = 0;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window && specimenRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          isInViewport = entries[0]?.isIntersecting ?? false;
          if (isInViewport) startLoop();
          else stopLoop();
        },
        { rootMargin: "120px 0px" }
      );
      io.observe(specimenRef.current);
    } else {
      startLoop();
    }

    const navRaf = requestAnimationFrame(() => {
      const navEntries = performance.getEntriesByType(
        "navigation"
      ) as PerformanceNavigationTiming[];
      if (navEntries[0] && navEntries[0].domInteractive > 0) {
        setDomInteractive(`${Math.round(navEntries[0].domInteractive)} ms`);
      }
    });

    const updateViewport = () => {
      const dpr = Math.round((window.devicePixelRatio || 1) * 10) / 10;
      setLiveViewport(`${window.innerWidth}×${window.innerHeight} @${dpr}x`);
    };
    const vpRaf = requestAnimationFrame(updateViewport);
    window.addEventListener("resize", updateViewport, { passive: true });

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(navRaf);
      cancelAnimationFrame(vpRaf);
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  // Dropdown outside click & Escape
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ddOpen && ddRef.current && !ddRef.current.contains(e.target as Node | null)) {
        setDdOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ddOpen) setDdOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ddOpen]);

  const renderSwatchHex = (hex: string) => {
    const chars = Array.from(hex);
    const mid = (chars.length - 1) / 2;
    return (
      <span className="swatch-hex-track" aria-hidden="true">
        <span className="swatch-hex-wrap">
          <span className="swatch-hex">
            {chars.map((ch, idx) => (
              <span
                key={`${idx}-${ch}`}
                className="swatch-hex-char"
                style={{ "--ci": idx - mid } as React.CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
        </span>
      </span>
    );
  };
  const handleCopySwatch = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Ignore fallback
    }
    if (swatchTimerRef.current) clearTimeout(swatchTimerRef.current);
    setCopiedSwatch(hex);
    showToast(`Copied ${hex}`, "success", { key: "clipboard-copy" });
    swatchTimerRef.current = setTimeout(() => setCopiedSwatch(null), 1400);
  };

  const handleFontSwitch = (nextIdx: number) => {
    if (nextIdx === selectedFontIdx) return;
    const nextFont = FONT_OPTIONS[nextIdx];
    const nextWeight = nearestSupportedWeight(
      pillStateRef.current.selectedWeight,
      nextFont.weights
    );
    const weightChanged = nextWeight !== pillStateRef.current.selectedWeight;

    setSelectedFontIdx(nextIdx);
    syncFontPill(nextIdx, false);
    if (weightChanged) {
      setSelectedWeight(nextWeight);
      syncWeightPill(nextWeight, false);
    }

    if (fontSwitchTimerRef.current) clearTimeout(fontSwitchTimerRef.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActiveFontIdx(nextIdx);
      if (weightChanged) setFontWeight(nextWeight);
      requestAnimationFrame(() => syncWeightPill(nextWeight, true));
      return;
    }
    setFontBlurDir("next");
    fontSwitchTimerRef.current = setTimeout(() => {
      setActiveFontIdx(nextIdx);
      if (weightChanged) setFontWeight(nextWeight);
      requestAnimationFrame(() => {
        setFontBlurDir(null);
        syncWeightPill(nextWeight, !weightChanged);
      });
    }, 125);
  };

  const handleWeightSwitch = (w: number) => {
    const supported = FONT_OPTIONS[selectedFontIdx].weights;
    if (!supported.includes(w) || w === selectedWeight) return;
    setSelectedWeight(w);
    syncWeightPill(w, false);
    if (weightSwitchTimerRef.current) clearTimeout(weightSwitchTimerRef.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setFontWeight(w);
      return;
    }
    setWeightMorphing(true);
    weightSwitchTimerRef.current = setTimeout(() => {
      setFontWeight(w);
      requestAnimationFrame(() => setWeightMorphing(false));
    }, 85);
  };

  const handleResetType = () => {
    setResetSpinning(true);
    setTimeout(() => setResetSpinning(false), 360);
    setSelectedWeight(700);
    syncWeightPill(700, false);
    setFontWeight(700);
    setFontSize(38);
    setTracking(-3);
    setSpecimenColor(null);
  };

  const handleTriggerDemoToast = () => {
    const step = toastDemoStepRef.current % 4;
    toastDemoStepRef.current += 1;
    if (step === 0) {
      showToast("Deployment promoted to production", "success", {
        description: "Zero-downtime Vercel build verified.",
      });
    } else if (step === 1) {
      showToast("Stacking toast deck active", "default", {
        description: isTouch
          ? "Tap a stacked card to expand · swipe to dismiss."
          : "Hover the deck to expand & pause auto-dismiss.",
      });
    } else if (step === 2) {
      showToast("Cache invalidation queued", "default", {
        description: "Upstash Redis edge keys marked stale.",
        onUndo: () => {
          showToast("Invalidation cancelled", "success");
        },
        durationMs: 5000,
      });
    } else {
      showToast("Rate limit threshold reached", "error", {
        description: isTouch
          ? "Persistent alert — swipe or tap Clear all."
          : "Persistent alert — dismiss manually or click Clear all.",
        persistent: true,
      });
    }
  };

  const handleToggleRtl = () => {
    setRtlMorphing(true);
    setTimeout(() => {
      setIsArabic((v) => !v);
      setRtlMorphing(false);
    }, 105);
  };

  const handleOptimisticToggle = () => {
    if (isPendingSave) return;
    const nextSaved = !savedServerState.saved;
    const shouldFail = simulateFailure;
    setOptimisticError(null);

    startSaveTransition(async () => {
      applyOptimisticSave(nextSaved);
      await new Promise((resolve) => setTimeout(resolve, 650));

      if (shouldFail) {
        setOptimisticError("Server rejected mutation — UI automatically rolled back.");
        showToast("Sync failed — rolled back cleanly", "error", {
          key: "optimistic-rollback",
          description: "React useOptimistic restored confirmed server state.",
          persistent: false,
          durationMs: 3600,
        });
        return;
      }

      setSavedServerState((prev) => ({
        saved: nextSaved,
        count: prev.count + (nextSaved ? 1 : -1),
      }));
      showToast(nextSaved ? "Saved to blueprint library" : "Removed from saved", "success", {
        key: "optimistic-commit",
      });
    });
  };

  const checkedMiniCount = miniChecks.filter(Boolean).length;

  const filteredSwatches = React.useMemo(
    () =>
      COLOR_SWATCHES.filter(
        (sw) => swatchFilter === "all" || sw.category === swatchFilter
      ),
    [swatchFilter]
  );

  const canExpandSwatches = swatchFilter === "all" && filteredSwatches.length > 10;

  const { primarySwatches, extraSwatches } = React.useMemo(() => {
    if (!canExpandSwatches) {
      return { primarySwatches: filteredSwatches, extraSwatches: [] as typeof filteredSwatches };
    }
    const previewNames = new Set([
      "Dark Canvas",
      "Dark Surface 2",
      "Light Canvas",
      "Dark Foreground",
      "Light Foreground",
      "Brand Crimson",
      "Champagne Gold",
      "Royal Emerald",
      "Sapphire Cobalt",
      "Imperial Plum",
    ]);
    return {
      primarySwatches: filteredSwatches.filter((sw) => previewNames.has(sw.name)),
      extraSwatches: filteredSwatches.filter((sw) => !previewNames.has(sw.name)),
    };
  }, [canExpandSwatches, filteredSwatches]);

  const handleSelectSwatchFilter = (next: SwatchFilter, idx: number) => {
    if (next === swatchFilter) return;
    if (filterHeightTimerRef.current) clearTimeout(filterHeightTimerRef.current);
    const currentH = swatchMeasureRef.current?.getBoundingClientRect().height;
    if (currentH && currentH > 0) {
      setStageHeight(Math.round(currentH));
    }
    setSwatchFilter(next);
    setSwatchesExpanded(false);
    syncSwatchPill(idx, false);
  };

  const handleFilterPaneMount = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    requestAnimationFrame(() => {
      const nextH = node.getBoundingClientRect().height;
      if (nextH > 0) {
        setStageHeight((prev) => (prev === "auto" ? "auto" : Math.round(nextH)));
        if (filterHeightTimerRef.current) clearTimeout(filterHeightTimerRef.current);
        filterHeightTimerRef.current = setTimeout(() => {
          setStageHeight("auto");
        }, 460);
      }
    });
  }, []);

  const handleToggleSwatchesExpand = () => {
    const next = !swatchesExpanded;
    setSwatchesExpanded(next);
    if (!next && swatchToolbarRef.current) {
      const rect = swatchToolbarRef.current.getBoundingClientRect();
      if (rect.top < 72) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + rect.top - 84),
          behavior: "smooth",
        });
      }
    }
  };

  const renderSwatchTile = (sw: (typeof COLOR_SWATCHES)[number], idx: number, stagger = true) => {
    const isCopied = copiedSwatch === sw.hex;
    return (
      <m.button
        key={sw.name}
        type="button"
        initial={stagger ? { opacity: 0, filter: "blur(6px)", y: 8 } : false}
        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        transition={{
          duration: 0.34,
          delay: stagger ? Math.min(idx * 0.022, 0.24) : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={cn("swatch-btn", isCopied && "is-copied")}
        data-ink={sw.ink}
        style={{ "--swatch-bg": sw.hex } as React.CSSProperties}
        onClick={() => handleCopySwatch(sw.hex)}
      >
        <span className="swatch-inner">
          <span className="swatch-top">
            <span className="swatch-name">{sw.name}</span>
            <span className="swatch-var">{sw.token}</span>
          </span>
          {renderSwatchHex(sw.hex)}
          <span className="swatch-copied-overlay" aria-hidden={!isCopied}>
            <TickIcon className="hi-sm" />
            <span>Copied</span>
          </span>
        </span>
      </m.button>
    );
  };

  return (
    <section className="section reveal" id="section-4">
      <span className="glyph-watermark" aria-hidden="true">
        <SacredGlyph id="horus" strokeWidth={1.25} />
      </span>
      <div className="section-head">
        <span className="section-num">Section 04</span>
        <h2 className="section-title">UI/UX Design System &amp; Visual Identity</h2>
        <p className="section-desc">
          Every token below is live on this page. {isTouch ? "Tap" : "Click"} any swatch to copy its exact hex value,
          switch Dark/Light mode or brand accents in the controls menu, test smooth geometric{" "}
          <code className="inline">Alexandria</code> Arabic rendering, and replay the GPU motion
          tracks.
        </p>
      </div>

      <div ref={swatchToolbarRef} className="swatch-toolbar">
        <div className="swatch-heading-wrap">
          <h3 className="subsection-title" style={{ margin: 0 }}>
            Interactive Color Tokens
          </h3>
          <span className="ui-badge tabular-nums">
            <MorphNumber value={filteredSwatches.length} numericValue={filteredSwatches.length} />
          </span>
        </div>
        <div className="tab-group" role="tablist" aria-label="Filter color tokens">
          <span ref={swatchPillRef} className="sliding-pill" aria-hidden="true" />
          {SWATCH_FILTER_OPTIONS.map((opt, idx) => (
            <button
              key={opt.id}
              ref={(el) => {
                swatchFilterBtnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={swatchFilter === opt.id}
              className={cn("tab-btn", swatchFilter === opt.id && "is-active")}
              onClick={() => handleSelectSwatchFilter(opt.id, idx)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="swatch-stage">
        <m.div
          className="swatch-height-shell"
          animate={{ height: stageHeight }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
        >
          <div ref={swatchMeasureRef} className="swatch-measure">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={swatchFilter}
                ref={handleFilterPaneMount}
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  filter: "blur(8px)",
                  y: -6,
                  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="swatch-grid" data-count={primarySwatches.length}>
                  {primarySwatches.map((sw, idx) => renderSwatchTile(sw, idx, true))}
                </div>

                {canExpandSwatches && (
                  <div
                    className={cn("swatch-extra-shell", swatchesExpanded && "is-expanded")}
                    aria-hidden={!swatchesExpanded}
                  >
                    <div className="swatch-extra-inner">
                      <div className="swatch-grid" data-count={extraSwatches.length}>
                        {extraSwatches.map((sw, idx) => (
                          <button
                            key={sw.name}
                            type="button"
                            tabIndex={swatchesExpanded ? 0 : -1}
                            className={cn(
                              "swatch-btn swatch-extra-tile",
                              copiedSwatch === sw.hex && "is-copied"
                            )}
                            data-ink={sw.ink}
                            style={
                              {
                                "--swatch-bg": sw.hex,
                                "--extra-i": idx,
                              } as React.CSSProperties
                            }
                            onClick={() => handleCopySwatch(sw.hex)}
                          >
                            <span className="swatch-inner">
                              <span className="swatch-top">
                                <span className="swatch-name">{sw.name}</span>
                                <span className="swatch-var">{sw.token}</span>
                              </span>
                              {renderSwatchHex(sw.hex)}
                              <span
                                className="swatch-copied-overlay"
                                aria-hidden={copiedSwatch !== sw.hex}
                              >
                                <TickIcon className="hi-sm" />
                                <span>Copied</span>
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </m.div>
            </AnimatePresence>
          </div>
        </m.div>

        {canExpandSwatches && (
          <button
            type="button"
            className={cn("swatch-expand-bar", swatchesExpanded && "is-expanded")}
            aria-expanded={swatchesExpanded}
            onClick={handleToggleSwatchesExpand}
          >
            <span>
              {swatchesExpanded
                ? "Collapse palette"
                : `Show all ${filteredSwatches.length} tokens`}
            </span>
            <ArrowDownIcon className="hi-xs swatch-expand-icon" />
          </button>
        )}
      </div>

      <Collapsible
        label={
          <>
            Full <code className="inline">globals.css</code> Tailwind v4 Token Block
          </>
        }
      >
        <CodePanel title="src/app/globals.css" code={GLOBALS_CSS_SNIPPET} copyLabel="Copy CSS" />
      </Collapsible>

      <h3 className="subsection-title">Live Typography &amp; Real Browser Telemetry</h3>
      <div
        className="tab-group tab-group-wrap"
        id="fontSwitcher"
        role="group"
        aria-label="Switch live specimen font"
      >
        <span ref={fontPillRef} className="sliding-pill" aria-hidden="true" />
        {FONT_OPTIONS.map((f, idx) => (
          <button
            key={f.id}
            ref={(el) => {
              fontBtnRefs.current[idx] = el;
            }}
            type="button"
            className={cn("tab-btn", idx === selectedFontIdx && "is-active")}
            onClick={() => handleFontSwitch(idx)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div ref={specimenRef} className="specimen-area" id="specimenArea" data-specimen-font={activeFont.id}>
        <div className="specimen-meta">
          <span>
            Active font: {activeFont.label} · {activeWeightMeta.label}
          </span>
          <span className="specimen-meta-right">
            <span className="specimen-edit-hint">
              {isTouch ? "Tap text to edit" : "Click text to edit"}
            </span>
            <span className={cn("ui-badge", fontLoaded ? "ui-badge-success" : "ui-badge-warning")}>
              {fontLoaded ? `Loaded · ${activeFont.label}` : `Loading · ${activeFont.label}`}
            </span>
          </span>
        </div>

        <div className="type-playground" aria-label="Interactive typography playground">
          <div className="type-playground-head">
            <div
              ref={weightStripRef}
              className="weight-strip"
              role="radiogroup"
              aria-label="Select specimen font weight"
            >
              <span ref={weightPillRef} className="sliding-pill" aria-hidden="true" />
              {WEIGHT_OPTIONS.map((w) => {
                const nameOnly = w.label.replace(/^\d+\s+/, "");
                const selectedFontObj = FONT_OPTIONS[selectedFontIdx];
                const isSupported = selectedFontObj.weights.includes(w.weight);
                return (
                  <button
                    key={w.weight}
                    ref={(el) => {
                      weightBtnRefs.current[w.weight] = el;
                    }}
                    type="button"
                    role="radio"
                    disabled={!isSupported}
                    aria-disabled={!isSupported}
                    aria-label={
                      isSupported
                        ? w.label
                        : `${w.label} (not available in ${selectedFontObj.label})`
                    }
                    aria-checked={selectedWeight === w.weight}
                    data-tooltip={
                      canHover && !isSupported
                        ? `Not available in ${selectedFontObj.label}`
                        : undefined
                    }
                    className={cn(
                      "weight-btn",
                      selectedWeight === w.weight && "is-active",
                      !isSupported && "is-unavailable"
                    )}
                    style={{ fontWeight: w.weight }}
                    onClick={() => handleWeightSwitch(w.weight)}
                  >
                    <span className="weight-num">{w.weight}</span>
                    <span className="weight-name">{nameOnly}</span>
                  </button>
                );
              })}
            </div>

            <ColorPicker
              value={specimenColor}
              onChange={setSpecimenColor}
              ariaLabel="Pick specimen text color"
            />
          </div>
          <div className="type-controls">
            <div className="type-control-item">
              <span className="type-control-label">Size</span>
              <PointerSlider
                min={20}
                max={64}
                value={fontSize}
                onChange={setFontSize}
                ariaLabel="Specimen font size"
              />
              <span className="type-control-val tabular-nums">{fontSize}px</span>
            </div>
            <div className="type-control-item">
              <span className="type-control-label">Tracking</span>
              <PointerSlider
                min={-6}
                max={10}
                value={tracking}
                onChange={setTracking}
                ariaLabel="Specimen letter spacing"
              />
              <span className="type-control-val tabular-nums">
                {`${tracking > 0 ? "+" : ""}${(tracking / 100).toFixed(2)}em`}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-icon"
              data-tooltip={isTouch ? undefined : "Reset typography"}
              data-tooltip-placement="bottom"
              aria-label="Reset typography playground"
              onClick={handleResetType}
            >
              <RefreshIcon className={cn("hi-sm", resetSpinning && "is-spin-blur")} />
            </button>
          </div>
        </div>

        <div className={cn("specimen-content", fontBlurDir && "is-font-blur")}>
          <p
            id="specimenDisplay"
            className={cn(
              "specimen-display specimen-editable specimen-weight-blur",
              weightMorphing && "is-weight-morph"
            )}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            dir="auto"
            aria-label="Editable display headline"
            onInput={(e) => {
              const text = e.currentTarget.textContent ?? "";
              setDisplayHasArabic(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text));
            }}
            style={{
              fontWeight,
              color: specimenColor ?? undefined,
              fontSize: `clamp(1.25rem, ${fontSize}px, ${fontSize}px)`,
              letterSpacing: displayHasArabic ? "0" : `${(tracking / 100).toFixed(2)}em`,
              fontFeatureSettings: displayHasArabic ? "normal" : undefined,
              fontVariantLigatures: displayHasArabic
                ? "contextual common-ligatures"
                : undefined,
            }}
          >
            Engineered for precision, speed, and zero visual noise.
          </p>
          <p className="card-text">
            Display headings use tight tracking (<code className="inline">-0.02em</code> to{" "}
            <code className="inline">-0.05em</code>, Latin only) with antialiased smoothing. Brand
            &amp; agency sites load local <code className="inline">LINE Seed Sans</code>; all
            Arabic glyphs everywhere inherit soft geometric{" "}
            <code className="inline">Alexandria</code>.
          </p>
          {activeFont.hasArabic ? (
            <p
              className={cn(
                "specimen-ar-line specimen-editable specimen-weight-blur",
                weightMorphing && "is-weight-morph"
              )}
              contentEditable
              suppressContentEditableWarning
              spellCheck={false}
              dir="rtl"
              lang="ar"
              aria-label="Editable Arabic specimen"
              style={{ fontWeight, color: specimenColor ?? undefined }}
            >
              تصميم هندسي ناعم، متوازن، وخالٍ تماماً من التعقيد البصري.
            </p>
          ) : (
            <div className="specimen-ar-unsupported" role="note">
              <span>
                <strong className="specimen-ar-unsupported-font">{activeFont.label}</strong> does
                not include Arabic glyphs — Arabic falls back to{" "}
                <code className="inline">Alexandria</code>.
              </span>
              <button
                type="button"
                className="specimen-ar-switch-btn"
                onClick={() => handleFontSwitch(FONT_OPTIONS.findIndex((f) => f.id === "alexandria"))}
              >
                Preview Alexandria
              </button>
            </div>
          )}
        </div>

        <div className="telemetry-strip">
          <div>
            <small>Live Clock</small>
            <span className="telemetry-val">{liveClock}</span>
          </div>
          <div>
            <small>Live FPS</small>
            <span className="telemetry-val">{liveFps}</span>
          </div>
          <div>
            <small>DOM Interactive</small>
            <span className="telemetry-val">{domInteractive}</span>
          </div>
          <div>
            <small>Live Viewport</small>
            <span className="telemetry-val">
              {liveViewport === "—"
                ? "—"
                : `${liveViewport.split(" ")[0]} · ${device === "phone" ? "Phone" : device === "tablet" ? "Tablet" : "Desktop"}`}
            </span>
          </div>
        </div>
      </div>

      <CodePanel tabs={FONT_TABS} />

      <h3 className="subsection-title">
        <span>Iconography</span>
        <span className="subsection-meta">
          <code className="inline">@hugeicons/react</code>
          <span aria-hidden="true">·</span>
          <code className="inline">strokeWidth={"{1.8}"}</code>
        </span>
      </h3>
      <div className="icon-grid">
        {ICON_GALLERY.map(({ name, Icon }) => (
          <div key={name} className="icon-tile">
            <Icon className="hi-lg" />
            <span>{name}</span>
          </div>
        ))}
      </div>

      <h3 className="subsection-title">Custom UI Component Primitives (Live Interactive)</h3>
      <div className="primitives-grid">
        {/* Row 1 Left: RadioGroup (Segmented Pill + Gliding Card Selector) */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">RadioGroup (Segmented &amp; Card)</h4>
            <span className="ui-badge">
              {density} · {orm}
            </span>
          </div>
          <div className="segmented-radio" role="radiogroup" aria-label="Layout density">
            <span ref={segPillRef} className="sliding-pill" aria-hidden="true" />
            {DENSITY_OPTIONS.map((opt, idx) => (
              <button
                key={opt}
                ref={(el) => {
                  segBtnRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                aria-checked={density === opt}
                className="segmented-opt"
                onClick={() => {
                  setDensity(opt);
                  syncSegPill(idx, false);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
          <div
            ref={cardRadioGroupRef}
            className="card-radio-group"
            role="radiogroup"
            aria-label="Database ORM"
          >
            <span ref={cardRadioPillRef} className="card-radio-pill" aria-hidden="true" />
            {ORM_OPTIONS.map((opt, idx) => {
              const isSelected = orm === opt.id;
              return (
                <button
                  key={opt.id}
                  ref={(el) => {
                    cardRadioBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  className="card-radio-opt"
                  onClick={() => {
                    setOrm(opt.id);
                    syncCardRadioPill(idx, false);
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "ArrowRight" ||
                      e.key === "ArrowDown" ||
                      e.key === "ArrowLeft" ||
                      e.key === "ArrowUp"
                    ) {
                      e.preventDefault();
                      const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
                      const nextIdx = (idx + delta + ORM_OPTIONS.length) % ORM_OPTIONS.length;
                      setOrm(ORM_OPTIONS[nextIdx].id);
                      syncCardRadioPill(nextIdx, false);
                      cardRadioBtnRefs.current[nextIdx]?.focus();
                    }
                  }}
                >
                  <span className="card-radio-top">
                    <strong className="card-radio-title">{opt.title}</strong>
                    <span className="card-radio-check" aria-hidden="true" />
                  </span>
                  <span className="card-radio-desc">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 1 Right: Overlays, Skeleton Shimmer, Tooltip & Badges */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Drawer, Modal, Shimmer &amp; Badges</h4>
            <button
              type="button"
              className="btn btn-icon"
              aria-label="Overlay accessibility info"
              data-tooltip={isTouch ? undefined : "Solid matte surfaces with clean scrim tint"}
              style={{ width: "28px", height: "28px" }}
              onClick={() => {
                if (isTouch) {
                  showToast("Solid matte surfaces with clean scrim tint", "default", {
                    key: "overlay-info",
                  });
                }
              }}
            >
              <InfoIcon className="hi-sm" />
            </button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={onOpenDrawer}>
              <DrawerIcon className="hi-sm" />
              <span>Open Drawer</span>
            </button>
            <button type="button" className="btn btn-sm" onClick={onOpenModal}>
              <LayersIcon className="hi-sm" />
              <span>Open Modal</span>
            </button>
            <button type="button" className="btn btn-sm" onClick={handleTriggerDemoToast}>
              <Sparkles className="hi-sm" />
              <span>Trigger Toast</span>
            </button>
          </div>
          <div className="skeleton-stack" aria-label="GPU skeleton shimmer preview">
            <div
              className="skeleton-shimmer"
              style={{ width: "36px", height: "36px", borderRadius: "10px", flexShrink: 0 }}
            />
            <div style={{ flex: 1, display: "grid", gap: "0.4rem" }}>
              <div className="skeleton-shimmer" style={{ height: "10px", width: "62%" }} />
              <div className="skeleton-shimmer" style={{ height: "8px", width: "40%" }} />
            </div>
          </div>
          <div className="badge-row">
            <span className="ui-badge">Default</span>
            <span className="ui-badge ui-badge-accent">Accent</span>
            <span className="ui-badge ui-badge-success">Success</span>
            <span className="ui-badge ui-badge-warning">Warning</span>
            <span className="ui-badge ui-badge-danger">Danger</span>
          </div>
        </div>

        {/* Row 2 Left: Checkbox & Checklist */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Checkbox &amp; Checklist</h4>
            <span className="ui-badge tabular-nums">
              <MorphNumber value={checkedMiniCount} numericValue={checkedMiniCount} /> /{" "}
              <MorphNumber value={miniChecks.length} /> selected
            </span>
          </div>
          <p className="primitive-sub">
            Accessible <code className="inline">role=&quot;checkbox&quot;</code> rows with tactile
            Hugeicons checkmarks and disabled policy state.
          </p>
          <div className="mini-checklist">
            {[
              "Enable Upstash Redis rate limiting",
              "Add bilingual EN / AR RTL protection",
              "Include Lenis smooth scroll clock",
            ].map((label, idx) => (
              <button
                key={label}
                type="button"
                role="checkbox"
                aria-checked={miniChecks[idx]}
                className="mini-check"
                onClick={() =>
                  setMiniChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                }
              >
                <span className="mini-check-box" aria-hidden="true">
                  {miniChecks[idx] && <TickIcon className="hi-xs" />}
                </span>
                <span className="mini-check-label">
                  <span className="strike-draw">{label}</span>
                </span>
              </button>
            ))}
            <button type="button" className="mini-check" role="checkbox" aria-checked="false" disabled>
              <span className="mini-check-box" aria-hidden="true" />
              <span>Legacy Pages Router (disabled by policy)</span>
            </button>
          </div>
        </div>

        {/* Row 2 Right: Optional Magnetic Buttons + Pointer-Captured Slider + Switch */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Magnetic Buttons, Slider &amp; Switch</h4>
            <span className={cn("ui-badge", !isTouch && magneticEnabled && "ui-badge-success")}>
              {isTouch ? (
                "Touch · N/A"
              ) : (
                <>
                  {magneticEnabled ? "ON" : "OFF"} ·{" "}
                  <MorphNumber value={`${magneticStrength}px`} numericValue={magneticStrength} />
                </>
              )}
            </span>
          </div>
          <p className="primitive-sub">
            Opt-in Framer Motion <code className="inline">&lt;Magnetic&gt;</code> wrapper—auto-disabled
            on touch &amp; reduced motion.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center" }}>
            <Magnetic strength={magneticStrength} disabled={isTouch || !magneticEnabled}>
              <button type="button" className="btn btn-accent">
                Primary
              </button>
            </Magnetic>
            <Magnetic strength={magneticStrength} disabled={isTouch || !magneticEnabled}>
              <button type="button" className="btn">
                Secondary
              </button>
            </Magnetic>
            <Magnetic strength={magneticStrength} disabled={isTouch || !magneticEnabled}>
              <button type="button" className="btn btn-ghost">
                Ghost
              </button>
            </Magnetic>
            <Magnetic strength={magneticStrength} disabled={isTouch || !magneticEnabled}>
              <button type="button" className="btn btn-danger">
                Danger
              </button>
            </Magnetic>
          </div>
          <div className="ui-slider-wrap">
            <div className="ui-slider-top">
              <span>Magnetic pull strength</span>
              <span
                className="tabular-nums"
                style={{ fontFamily: "var(--font-mono)", color: "var(--foreground)" }}
              >
                <MorphNumber value={magneticStrength} numericValue={magneticStrength} /> px
              </span>
            </div>
            <div className="ui-slider-row">
              <PointerSlider
                min={0}
                max={14}
                value={magneticStrength}
                onChange={setMagneticStrength}
                ariaLabel="Magnetic pull strength"
              />
              <button
                type="button"
                className="btn btn-icon"
                data-tooltip={isTouch ? undefined : "Reset to 6px"}
                aria-label="Reset magnetic strength"
                onClick={() => {
                  setMagneticStrength(6);
                  setSliderResetSpin(true);
                  setTimeout(() => setSliderResetSpin(false), 360);
                  showToast("Magnetic strength reset to 6px", "default", { key: "magnetic" });
                }}
              >
                <RefreshIcon className={cn("hi-sm", sliderResetSpin && "is-spin-blur")} />
              </button>
            </div>
          </div>
          <div className="ui-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: "0.84rem" }}>
                Magnetic Pull (Site-wide)
              </strong>
              <span style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                {isTouch
                  ? "Auto-disabled on touch devices (desktop mouse only)"
                  : "Every button on the site follows your cursor"}
              </span>
            </div>
            <button
              type="button"
              className="ui-switch"
              role="switch"
              aria-checked={!isTouch && magneticEnabled}
              aria-label="Toggle optional magnetic buttons"
              disabled={isTouch}
              onClick={() => {
                const next = !magneticEnabled;
                setMagneticEnabled(next);
                showToast(`Magnetic buttons ${next ? "enabled" : "disabled"}`, "default", {
                  key: "magnetic",
                });
              }}
            >
              <span className="ui-switch-thumb" />
            </button>
          </div>
        </div>

        {/* Row 3 Left: Custom Dropdown */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Custom Dropdown Menu</h4>
            <span className="ui-badge">{activeDropdownMeta.tag}</span>
          </div>
          <p className="primitive-sub">
            Accessible <code className="inline">role=&quot;listbox&quot;</code> with blurry
            checkmark reveals and rotating Hugeicons chevron.
          </p>
          <div ref={ddRef} className="ui-dropdown">
            <button
              type="button"
              className="ui-dropdown-trigger"
              aria-haspopup="listbox"
              aria-expanded={ddOpen}
              onClick={() => setDdOpen((v) => !v)}
            >
              <span>{ddSelected}</span>
              <ArrowDownIcon className="hi-sm ui-dropdown-chevron" />
            </button>
            <ul className={cn("ui-dropdown-menu", ddOpen && "is-open")} role="listbox">
              {DROPDOWN_OPTIONS.map((opt) => (
                <li key={opt.label}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={ddSelected === opt.label}
                    className="ui-dropdown-option"
                    onClick={() => {
                      setDdSelected(opt.label);
                      setDdOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    <TickIcon className="hi-sm opt-check" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="dropdown-meta-bar" aria-live="polite">
            <span className="dropdown-meta-dot" aria-hidden="true" />
            <span>{activeDropdownMeta.detail}</span>
          </div>
        </div>

        {/* Row 3 Right: NumberStepper & PasswordInput */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Number Stepper &amp; Password Input</h4>
            <span className="ui-badge">No Native Chrome</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.65rem",
            }}
          >
            <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              Quantity (spinners stripped)
            </span>
            <div className="stepper">
              <button
                type="button"
                aria-label="Decrease value"
                onClick={() => setQuantity((q) => Math.max(0, q - 1))}
              >
                <RemoveIcon className="hi-sm" />
              </button>
              <div className="stepper-field" onClick={() => setEditingQty(true)}>
                {editingQty ? (
                  <input
                    type="number"
                    value={quantity}
                    min={0}
                    max={100}
                    autoFocus
                    aria-label="Quantity"
                    onBlur={() => setEditingQty(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") {
                        setEditingQty(false);
                      }
                    }}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!Number.isNaN(val)) setQuantity(Math.min(100, Math.max(0, val)));
                    }}
                  />
                ) : (
                  <span
                    className="stepper-display tabular-nums"
                    role="textbox"
                    tabIndex={0}
                    aria-label="Quantity"
                    onFocus={() => setEditingQty(true)}
                  >
                    <MorphNumber value={quantity} numericValue={quantity} />
                  </span>
                )}
              </div>
              <button
                type="button"
                aria-label="Increase value"
                onClick={() => setQuantity((q) => Math.min(100, q + 1))}
              >
                <AddIcon className="hi-sm" />
              </button>
            </div>
          </div>
          <div>
            <label
              htmlFor="passwordInput"
              style={{
                display: "block",
                fontSize: "0.76rem",
                color: "var(--muted)",
                marginBottom: "0.35rem",
              }}
            >
              Custom PasswordInput (Edge eye hidden, Hugeicons blur morph)
            </label>
            <PasswordInput id="passwordInput" defaultValue="blueprint-secret-key" />
          </div>
        </div>

        {/* Card 7: Optimistic UI (React 19 useOptimistic + Automatic Rollback) */}
        <div className="primitive-card primitive-card-wide">
          <div className="primitive-head">
            <h4 className="primitive-title">Optimistic UI Mutation &amp; Rollback</h4>
            <span className={cn("ui-badge", isPendingSave ? "ui-badge-warning" : "ui-badge-success")}>
              <span
                className={cn("optimistic-sync-dot", isPendingSave && "is-syncing")}
                aria-hidden="true"
              />
              {isPendingSave ? "Syncing in background…" : "Confirmed"}
            </span>
          </div>
          <p className="primitive-sub">
            Powered by React <code className="inline">useOptimistic</code> +{" "}
            <code className="inline">useTransition</code>: instant 0ms state update with duplicate-tap
            guard and automatic rollback if the background request fails.
          </p>
          <div className="optimistic-layout">
            <div className="optimistic-actions">
              <button
                type="button"
                className={cn("btn", optimisticSave.saved && "btn-accent")}
                disabled={isPendingSave}
                aria-pressed={optimisticSave.saved}
                onClick={handleOptimisticToggle}
              >
                <CheckCircleIcon className="hi-sm" />
                <span>{optimisticSave.saved ? "Saved" : "Save Blueprint"}</span>
                <span className="ui-badge tabular-nums">
                  <MorphNumber value={optimisticSave.count} numericValue={optimisticSave.count} />
                </span>
              </button>
              <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                Confirmed server count:{" "}
                <strong className="tabular-nums" style={{ color: "var(--foreground)" }}>
                  <MorphNumber value={savedServerState.count} numericValue={savedServerState.count} />
                </strong>
              </span>
            </div>

            <div className="ui-switch-row">
              <div>
                <strong style={{ display: "block", fontSize: "0.82rem" }}>
                  Simulate Network Failure
                </strong>
                <span style={{ fontSize: "0.73rem", color: "var(--text-secondary)" }}>
                  Test clean automatic rollback after 650ms
                </span>
              </div>
              <button
                type="button"
                className="ui-switch"
                role="switch"
                aria-checked={simulateFailure}
                aria-label="Simulate network failure for optimistic rollback"
                onClick={() => {
                  setSimulateFailure((v) => !v);
                  setOptimisticError(null);
                }}
              >
                <span className="ui-switch-thumb" />
              </button>
            </div>
          </div>
          {optimisticError && (
            <div className="optimistic-error-bar" role="alert">
              <CancelIcon className="hi-sm" />
              <span>{optimisticError}</span>
            </div>
          )}
        </div>
      </div>

      <h3 className="subsection-title">Border Radii Scale</h3>
      <div className="radii-grid">
        <div className="radius-sample" style={{ borderRadius: "6px" }}>
          <strong>6px</strong>
          <span>sm · inputs/tags</span>
        </div>
        <div className="radius-sample" style={{ borderRadius: "10px" }}>
          <strong>10px</strong>
          <span>md · controls</span>
        </div>
        <div className="radius-sample" style={{ borderRadius: "16px" }}>
          <strong>16px</strong>
          <span>lg · cards</span>
        </div>
        <div className="radius-sample" style={{ borderRadius: "28px" }}>
          <strong>28px</strong>
          <span>bento · tiles</span>
        </div>
        <div className="radius-sample radius-sample-last" style={{ borderRadius: "9999px" }}>
          <strong>9999px</strong>
          <span>full · pills</span>
        </div>
      </div>

      <h3 className="subsection-title">
        Live Bilingual EN / AR &amp; Geometric Arabic{" "}
        <span className="inline-nowrap">
          (<code className="inline">Alexandria</code>)
        </span>
      </h3>
      <div className="rtl-box">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <span className="card-text">
            Uses smooth, soft, geometric <code className="inline">Alexandria</code> everywhere with{" "}
            <code className="inline">letter-spacing: 0 !important</code>.
          </span>
          <button type="button" className="btn btn-accent btn-sm" onClick={handleToggleRtl}>
            <TranslateGlyph className={cn("hi-sm", rtlMorphing && "is-blur-morph")} />
            <span className={cn(rtlMorphing && "is-blur-morph")}>
              {isArabic ? "Switch to English (LTR)" : "Switch to Arabic (RTL)"}
            </span>
          </button>
        </div>
        <div
          className={cn("rtl-card", rtlMorphing && "is-blur-morph")}
          dir={isArabic ? "rtl" : "ltr"}
          lang={isArabic ? "ar" : "en"}
        >
          <h4 className="card-title">
            {isArabic
              ? "حِرفية تصميم نقية بخط هندسي ناعم وانسيابي."
              : "Pure, distraction-free interface craft."}
          </h4>
          <p className="card-text">
            {isArabic
              ? "يضمن خط Alexandria مع تعيين letter-spacing إلى 0 بقاء الحروف العربية متصلة وناعمة في جميع العناصر وحقول الإدخال مع عزل خصائص Latin OpenType تماماً."
              : "Logical properties (ms-*, me-*, ps-*, pe-*) mirror effortlessly between English LTR and Arabic RTL while keeping Latin OpenType features strictly isolated."}
          </p>
        </div>
        <input
          type="text"
          dir="auto"
          className="rtl-input"
          placeholder="Type English or Arabic (dir=auto)…"
          aria-label="Bilingual auto-direction text input"
        />
      </div>

      <h3 className="subsection-title">
        Live Motion &amp; Easing Playground{" "}
        <span className="inline-nowrap">
          (GPU <code className="inline">translate3d</code>)
        </span>
      </h3>
      <div className="card card-static">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          <span className="card-text">
            Compare exact cubic-bezier curves side by side using strictly GPU-composited{" "}
            <code className="inline">transform</code>.
          </span>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={() => setMotionForward((v) => !v)}
          >
            <PlayGlyph className="hi-sm" />
            <span>{motionForward ? "Replay Reverse" : "Play Easing Curves"}</span>
          </button>
        </div>
        <div style={{ display: "grid", gap: "0.85rem" }}>
          {[
            { label: "Expo Out — cubic-bezier(0.22, 1, 0.36, 1)", curve: "cubic-bezier(0.22, 1, 0.36, 1)", ms: 720 },
            { label: "Snappy — cubic-bezier(0.16, 1, 0.3, 1)", curve: "cubic-bezier(0.16, 1, 0.3, 1)", ms: 560 },
            { label: "Ultra Smooth — cubic-bezier(0.23, 1, 0.32, 1)", curve: "cubic-bezier(0.23, 1, 0.32, 1)", ms: 840 },
          ].map((track, idx) => (
            <div key={track.label}>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  color: "var(--muted)",
                  marginBottom: "0.35rem",
                }}
              >
                {track.label}
              </div>
              <div
                ref={(el) => {
                  motionTrackRefs.current[idx] = el;
                }}
                className="motion-track"
                style={{
                  position: "relative",
                  height: "36px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  padding: "4px",
                  overflow: "hidden",
                }}
              >
                <span
                  className="motion-track-dot"
                  style={{
                    display: "block",
                    width: "26px",
                    height: "26px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--accent)",
                    transform: motionForward
                      ? "translate3d(var(--travel, 240px), 0, 0)"
                      : "translate3d(0, 0, 0)",
                    transition: `transform ${track.ms}ms ${track.curve}`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
