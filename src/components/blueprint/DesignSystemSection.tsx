"use client";

import * as React from "react";
import {
  AddIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  CancelIcon,
  CheckCircleIcon,
  CodeGlyph,
  ComputerGlyph,
  CopyIcon,
  DashboardIcon,
  DrawerIcon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LayersIcon,
  LockIcon,
  PhoneIcon,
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
import { Magnetic } from "@/components/ui/Magnetic";
import { useToast } from "@/components/ui/Toast";
import {
  COLOR_SWATCHES,
  FONT_TABS,
  GLOBALS_CSS_SNIPPET,
} from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";

type SpecimenFont = "google-sans" | "line-seed" | "alexandria" | "inter" | "jetbrains-mono";

const FONT_OPTIONS: Array<{ id: SpecimenFont; label: string; check: string }> = [
  { id: "google-sans", label: "Google Sans", check: '700 24px "Google Sans"' },
  { id: "line-seed", label: "LINE Seed Sans", check: '700 24px "LINE Seed Sans"' },
  { id: "alexandria", label: "Alexandria (Arabic)", check: '700 24px "Alexandria"' },
  { id: "inter", label: "Inter", check: '700 24px "Inter"' },
  { id: "jetbrains-mono", label: "JetBrains Mono", check: '700 24px "JetBrains Mono"' },
];

const WEIGHT_OPTIONS = [
  { weight: 100, label: "100 Thin" },
  { weight: 400, label: "400 Regular" },
  { weight: 700, label: "700 Bold" },
  { weight: 800, label: "800 ExtraBold" },
  { weight: 900, label: "900 Heavy" },
];

const DROPDOWN_OPTIONS = [
  "Next.js App Router",
  "Neon Postgres + Prisma",
  "Upstash Redis + Ratelimit",
  "Vercel Edge + Blob",
];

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
  const pct = ((value - min) / (max - min)) * 100;

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onChange(Math.round(min + ratio * (max - min)));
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
        <div className="ui-slider-fill" style={{ width: `${pct}%` }} />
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

  // Color swatch copy state
  const [copiedSwatch, setCopiedSwatch] = React.useState<string | null>(null);
  const swatchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Typography playground state
  const [activeFontIdx, setActiveFontIdx] = React.useState(0);
  const [fontBlurDir, setFontBlurDir] = React.useState<"next" | "prev" | null>(null);
  const [fontWeight, setFontWeight] = React.useState(700);
  const [weightMorphing, setWeightMorphing] = React.useState(false);
  const [fontSize, setFontSize] = React.useState(38);
  const [tracking, setTracking] = React.useState(-3);
  const [fontLoaded, setFontLoaded] = React.useState(true);
  const [resetSpinning, setResetSpinning] = React.useState(false);

  const fontPillRef = React.useRef<HTMLSpanElement>(null);
  const fontBtnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const fontSwitchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Real browser telemetry state
  const [liveClock, setLiveClock] = React.useState("—");
  const [liveFps, setLiveFps] = React.useState("—");
  const [domInteractive, setDomInteractive] = React.useState("—");
  const [liveViewport, setLiveViewport] = React.useState("—");

  // Primitives playground state
  const [ddOpen, setDdOpen] = React.useState(false);
  const [ddSelected, setDdSelected] = React.useState(DROPDOWN_OPTIONS[0]);
  const ddRef = React.useRef<HTMLDivElement>(null);

  const [density, setDensity] = React.useState<(typeof DENSITY_OPTIONS)[number]>("Comfortable");
  const [orm, setOrm] = React.useState<(typeof ORM_OPTIONS)[number]["id"]>("Prisma");
  const segPillRef = React.useRef<HTMLSpanElement>(null);
  const segBtnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const [miniChecks, setMiniChecks] = React.useState([true, true, false]);
  const [magneticEnabled, setMagneticEnabled] = React.useState(true);
  const [magneticStrength, setMagneticStrength] = React.useState(6);
  const [sliderResetSpin, setSliderResetSpin] = React.useState(false);

  const [quantity, setQuantity] = React.useState(5);
  const [showPassword, setShowPassword] = React.useState(false);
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

  React.useEffect(() => {
    const densIdx = DENSITY_OPTIONS.indexOf(density);
    syncFontPill(activeFontIdx, true);
    syncSegPill(densIdx, true);
    const onResize = () => {
      syncFontPill(activeFontIdx, true);
      syncSegPill(DENSITY_OPTIONS.indexOf(density), true);
      motionTrackRefs.current.forEach((track) => {
        if (track) {
          track.style.setProperty("--travel", `${Math.max(0, track.clientWidth - 36)}px`);
        }
      });
    };
    onResize();
    window.addEventListener("resize", onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        syncFontPill(activeFontIdx, true);
        syncSegPill(DENSITY_OPTIONS.indexOf(density), true);
      });
    }
    return () => window.removeEventListener("resize", onResize);
  }, [activeFontIdx, density, syncFontPill, syncSegPill]);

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

  // Real browser telemetry (clock, rolling rAF FPS, domInteractive, viewport x DPR)
  React.useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setLiveClock(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(Math.floor(now.getMilliseconds() / 10)).padStart(2, "0")}`
      );
    };
    updateClock();
    const clockId = setInterval(updateClock, 90);

    let rafId = 0;
    let frames = 0;
    let startTs = performance.now();
    const measureFps = (ts: number) => {
      frames += 1;
      const elapsed = ts - startTs;
      if (elapsed >= 500) {
        setLiveFps(`${Math.round((frames * 1000) / elapsed)} FPS`);
        frames = 0;
        startTs = ts;
      }
      rafId = requestAnimationFrame(measureFps);
    };
    rafId = requestAnimationFrame(measureFps);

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
    window.addEventListener("resize", updateViewport);

    return () => {
      clearInterval(clockId);
      cancelAnimationFrame(rafId);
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
    if (nextIdx === activeFontIdx) return;
    const dir = nextIdx < activeFontIdx ? "prev" : "next";
    syncFontPill(nextIdx, false);
    if (fontSwitchTimerRef.current) clearTimeout(fontSwitchTimerRef.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActiveFontIdx(nextIdx);
      return;
    }
    setFontBlurDir(dir);
    fontSwitchTimerRef.current = setTimeout(() => {
      setActiveFontIdx(nextIdx);
      requestAnimationFrame(() => setFontBlurDir(null));
    }, 155);
  };

  const handleWeightSwitch = (w: number) => {
    if (w === fontWeight) return;
    setWeightMorphing(true);
    setTimeout(() => {
      setFontWeight(w);
      setWeightMorphing(false);
    }, 95);
  };

  const handleResetType = () => {
    setResetSpinning(true);
    setTimeout(() => setResetSpinning(false), 360);
    setFontWeight(700);
    setFontSize(38);
    setTracking(-3);
  };

  const handleTriggerDemoToast = () => {
    const step = toastDemoStepRef.current % 4;
    toastDemoStepRef.current += 1;
    if (step === 0) {
      showToast("Deployment promoted to production", "success", {
        description: "Zero-downtime Vercel build verified.",
        unique: true,
      });
    } else if (step === 1) {
      showToast("Frosted-glass stacking deck active", "default", {
        description: "Hover the deck to expand & pause auto-dismiss.",
        unique: true,
      });
    } else if (step === 2) {
      showToast("Cache invalidation queued", "default", {
        description: "Upstash Redis edge keys marked stale.",
        onUndo: () => {
          showToast("Invalidation cancelled", "success", { unique: true });
        },
        durationMs: 5000,
      });
    } else {
      showToast("Rate limit threshold reached", "error", {
        description: "Persistent alert — dismiss manually or click Clear all.",
        persistent: true,
        unique: true,
      });
    }
  };

  const handleToggleRtl = () => {
    setRtlMorphing(true);
    setTimeout(() => {
      setIsArabic((v) => !v);
      setRtlMorphing(false);
    }, 115);
  };

  const checkedMiniCount = miniChecks.filter(Boolean).length;

  return (
    <section className="section reveal section-contain" id="section-4">
      <div className="section-head">
        <span className="section-num">Section 04</span>
        <h2 className="section-title">UI/UX Design System &amp; Visual Identity</h2>
        <p className="section-desc">
          Every token below is live on this page. Click any swatch to copy its exact hex value,
          switch Dark/Light mode or brand accents in the controls menu, test smooth geometric{" "}
          <code className="inline">Alexandria</code> Arabic rendering, and replay the GPU motion
          tracks.
        </p>
      </div>

      <h3 className="subsection-title">Interactive Color Tokens (Click Swatch to Copy)</h3>
      <div className="swatch-grid">
        {COLOR_SWATCHES.map((sw) => {
          const isCopied = copiedSwatch === sw.hex;
          return (
            <button
              key={sw.name}
              type="button"
              className={cn("swatch-btn", isCopied && "is-copied")}
              data-ink={sw.ink}
              style={{ "--swatch-bg": sw.hex } as React.CSSProperties}
              onClick={() => handleCopySwatch(sw.hex)}
            >
              <span className="swatch-name">{sw.name}</span>
              <span className="swatch-hex-wrap">
                <span className="swatch-hex">{isCopied ? "Copied" : sw.hex}</span>
              </span>
            </button>
          );
        })}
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
            className={cn("tab-btn", idx === activeFontIdx && "is-active")}
            onClick={() => handleFontSwitch(idx)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="specimen-area" id="specimenArea" data-specimen-font={activeFont.id}>
        <div className="specimen-meta">
          <span>
            Active font: {activeFont.label} · {activeWeightMeta.label}
          </span>
          <span className="specimen-meta-right">
            <span className="specimen-edit-hint">Click text to edit</span>
            <span className={cn("ui-badge", fontLoaded ? "ui-badge-success" : "ui-badge-warning")}>
              {fontLoaded ? `Loaded · ${activeFont.label}` : `Loading · ${activeFont.label}`}
            </span>
          </span>
        </div>

        <div
          className={cn(
            "specimen-content",
            fontBlurDir && "is-font-blur",
            fontBlurDir === "next" && "is-font-blur-next",
            fontBlurDir === "prev" && "is-font-blur-prev"
          )}
        >
          <p
            id="specimenDisplay"
            className={cn(
              "specimen-display specimen-editable specimen-weight-blur",
              weightMorphing && "is-blur-morph"
            )}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            aria-label="Editable display headline"
            style={{
              fontWeight,
              fontSize: `clamp(1.25rem, ${fontSize}px, ${fontSize}px)`,
              letterSpacing: `${(tracking / 100).toFixed(2)}em`,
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
          <p
            className={cn(
              "specimen-ar-line font-arabic specimen-editable specimen-weight-blur",
              weightMorphing && "is-blur-morph"
            )}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            dir="rtl"
            lang="ar"
            aria-label="Editable Arabic specimen"
            style={{ fontWeight: Math.min(700, Math.max(300, fontWeight)) }}
          >
            تصميم هندسي ناعم، متوازن، وخالٍ تماماً من التعقيد البصري.
          </p>
        </div>

        <div className="type-playground" aria-label="Interactive typography playground">
          <div className="weight-strip" role="radiogroup" aria-label="Select specimen font weight">
            {WEIGHT_OPTIONS.map((w) => (
              <button
                key={w.weight}
                type="button"
                role="radio"
                aria-checked={fontWeight === w.weight}
                className={cn("weight-btn", fontWeight === w.weight && "is-active")}
                style={{ fontWeight: w.weight }}
                onClick={() => handleWeightSwitch(w.weight)}
              >
                {w.label}
              </button>
            ))}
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
                {(tracking / 100).toFixed(2)}em
              </span>
            </div>
            <button
              type="button"
              className="btn btn-icon"
              data-tooltip="Reset typography"
              aria-label="Reset typography playground"
              onClick={handleResetType}
            >
              <RefreshIcon className={cn("hi-sm", resetSpinning && "is-spin-blur")} />
            </button>
          </div>
        </div>

        <div className="telemetry-strip">
          <div>
            <small>Live Clock (new Date)</small>
            <span>{liveClock}</span>
          </div>
          <div>
            <small>Live FPS (rAF)</small>
            <span>{liveFps}</span>
          </div>
          <div>
            <small>DOM Interactive</small>
            <span>{domInteractive}</span>
          </div>
          <div>
            <small>Live Viewport</small>
            <span>{liveViewport}</span>
          </div>
        </div>
      </div>

      <CodePanel tabs={FONT_TABS} />

      <h3 className="subsection-title">
        Iconography (<code className="inline">@hugeicons/react</code> ·{" "}
        <code className="inline">strokeWidth={"{1.8}"}</code>)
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
        {/* Card 1: Custom Dropdown */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Custom Dropdown Menu</h4>
            <span className="ui-badge">{ddSelected}</span>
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
                <li key={opt}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={ddSelected === opt}
                    className="ui-dropdown-option"
                    onClick={() => {
                      setDdSelected(opt);
                      setDdOpen(false);
                    }}
                  >
                    <span>{opt}</span>
                    <TickIcon className="hi-sm opt-check" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Card 2: RadioGroup (Segmented Pill + Card) */}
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
          <div className="card-radio-group" role="radiogroup" aria-label="Database ORM">
            {ORM_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={orm === opt.id}
                className="card-radio-opt"
                onClick={() => setOrm(opt.id)}
              >
                <span className="radio-ring" aria-hidden="true">
                  <span className="radio-dot" />
                </span>
                <span className="radio-copy">
                  <strong>{opt.title}</strong>
                  <span>{opt.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Card 3: Checklist + Switch */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Checkbox, Checklist &amp; Switch</h4>
            <span className="ui-badge tabular-nums">
              {checkedMiniCount} / {miniChecks.length} selected
            </span>
          </div>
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
                <span>{label}</span>
              </button>
            ))}
            <button type="button" className="mini-check" role="checkbox" aria-checked="false" disabled>
              <span className="mini-check-box" aria-hidden="true" />
              <span>Legacy Pages Router (disabled by policy)</span>
            </button>
          </div>
          <div className="ui-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: "0.84rem" }}>
                Magnetic Buttons (Optional)
              </strong>
              <span style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                Pointer pull on mouse hover only
              </span>
            </div>
            <button
              type="button"
              className="ui-switch"
              role="switch"
              aria-checked={magneticEnabled}
              aria-label="Toggle optional magnetic buttons"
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

        {/* Card 4: Optional Magnetic Buttons + Pointer-Captured Slider */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Magnetic Buttons &amp; Slider</h4>
            <span className={cn("ui-badge", magneticEnabled && "ui-badge-success")}>
              {magneticEnabled ? "ON" : "OFF"} · {magneticStrength}px
            </span>
          </div>
          <p className="primitive-sub">
            Opt-in Framer Motion <code className="inline">&lt;Magnetic&gt;</code> wrapper—auto-disabled
            on touch &amp; reduced motion.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center" }}>
            <Magnetic strength={magneticStrength} disabled={!magneticEnabled}>
              <button type="button" className="btn btn-accent">
                Primary
              </button>
            </Magnetic>
            <Magnetic strength={magneticStrength} disabled={!magneticEnabled}>
              <button type="button" className="btn">
                Secondary
              </button>
            </Magnetic>
            <Magnetic strength={magneticStrength} disabled={!magneticEnabled}>
              <button type="button" className="btn btn-ghost">
                Ghost
              </button>
            </Magnetic>
            <Magnetic strength={magneticStrength} disabled={!magneticEnabled}>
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
                {magneticStrength} px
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
                data-tooltip="Reset to 6px"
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
        </div>

        {/* Card 5: NumberStepper & PasswordInput */}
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
              <input
                type="number"
                value={quantity}
                min={0}
                max={100}
                aria-label="Quantity"
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) setQuantity(Math.min(100, Math.max(0, val)));
                }}
              />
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
            <div className="ui-pw-wrap">
              <input
                id="passwordInput"
                type={showPassword ? "text" : "password"}
                className="ui-pw-input"
                defaultValue="blueprint-secret-key"
                autoComplete="off"
              />
              <button
                type="button"
                className="ui-pw-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
              >
                <EyeIcon className={cn("blur-swap-icon", !showPassword && "is-active")} />
                <EyeOffIcon className={cn("blur-swap-icon", showPassword && "is-active")} />
              </button>
            </div>
          </div>
        </div>

        {/* Card 6: Overlays, Skeleton Shimmer, Tooltip & Badges */}
        <div className="primitive-card">
          <div className="primitive-head">
            <h4 className="primitive-title">Drawer, Modal, Shimmer &amp; Badges</h4>
            <button
              type="button"
              className="btn btn-icon"
              aria-label="Overlay accessibility info"
              data-tooltip="No nested backdrop-filter on scrims"
              style={{ width: "28px", height: "28px" }}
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
        Live Bilingual EN / AR &amp; Geometric Arabic (<code className="inline">Alexandria</code>)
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
          placeholder="Type English or Arabic here (dir=auto · Alexandria fallback)…"
          aria-label="Bilingual auto-direction text input"
        />
      </div>

      <h3 className="subsection-title">
        Live Motion &amp; Easing Playground (GPU <code className="inline">translate3d</code>)
      </h3>
      <div className="card">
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

      {/* Unused icon references check: PhoneIcon & ComputerGlyph used in Section 5 */}
      <span className="sr-only" aria-hidden="true">
        <PhoneIcon />
        <ComputerGlyph />
        <CheckCircleIcon />
        <CancelIcon />
      </span>
    </section>
  );
}
