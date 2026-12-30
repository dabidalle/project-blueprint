"use client";

import * as React from "react";
import {
  ArrowRightIcon,
  CancelIcon,
  CopyIcon,
  PhoneIcon,
  RefreshIcon,
  SlidersIcon,
  TickIcon,
} from "@/components/ui/Icons";
import { CodePanel } from "@/components/ui/CodePanel";
import { FileTreePanel } from "@/components/ui/FileTreePanel";
import { MorphHex } from "@/components/ui/MorphHex";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { DesignSystemSection } from "@/components/blueprint/DesignSystemSection";
import { EasterEggs } from "@/components/blueprint/EasterEggs";
import { HeroBlueprintCard } from "@/components/blueprint/HeroBlueprintCard";
import { useDevice, useTheme } from "@/components/providers";
import { useToast } from "@/components/ui/Toast";
import {
  BACKEND_MATRIX_ROWS,
  EXCLUSIONS,
  FOLDER_TREE,
  FRONTEND_STACK_ROWS,
  NAMING_ROWS,
  NAV_SECTIONS,
  PREFLIGHT_ITEMS,
  RESPONSIVE_TABS,
  SECTION1_TABS,
  SECTION6_TABS,
  SECTION8_SEO_TABS,
} from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";

export interface BlueprintAppProps {
  rawBlueprintMd: string;
}

const CHECKLIST_STORAGE_KEY = "bp-preflight-checks";

function instantScrollTo(y: number) {
  try {
    window.scrollTo({ top: y, left: 0, behavior: "instant" });
  } catch {
    window.scrollTo(0, y);
  }
}

export function BlueprintApp({ rawBlueprintMd }: BlueprintAppProps) {
  const { bgHex, fgHex } = useTheme();
  const { isTouch } = useDevice();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = React.useState("section-1");
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [chosenSection, setChosenSection] = React.useState<string | null>(null);
  const [isCurtainNavigating, setIsCurtainNavigating] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [bgDecoding, setBgDecoding] = React.useState(false);
  const [fgDecoding, setFgDecoding] = React.useState(false);
  const [bgReplay, setBgReplay] = React.useState(0);
  const [fgReplay, setFgReplay] = React.useState(0);
  const [bgFlooding, setBgFlooding] = React.useState(false);
  const [fgFlooding, setFgFlooding] = React.useState(false);
  const bgFloodTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const fgFloodTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [overflowMsg, setOverflowMsg] = React.useState<{
    text: string;
    ok: boolean | null;
  }>({
    text: "Click to measure scrollWidth vs. innerWidth right now.",
    ok: null,
  });

  const [checks, setChecks] = React.useState<Record<number, boolean>>({});
  const spyLockedUntilRef = React.useRef(0);
  const activeScrollRafRef = React.useRef<number | null>(null);
  const curtainTimersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const focusTimersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const arrivingTargetRef = React.useRef<HTMLElement | null>(null);
  const menuOpenRef = React.useRef(false);
  const mainRef = React.useRef<HTMLElement>(null);
  const lastFocusRef = React.useRef<HTMLElement | null>(null);
  const modalCloseRef = React.useRef<HTMLButtonElement>(null);
  const drawerCloseRef = React.useRef<HTMLButtonElement>(null);

  const openModal = React.useCallback(() => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setModalOpen(true);
  }, []);

  const closeModal = React.useCallback(() => {
    setModalOpen(false);
    requestAnimationFrame(() => lastFocusRef.current?.focus?.());
  }, []);

  const openDrawer = React.useCallback(() => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setDrawerOpen(true);
  }, []);

  const closeDrawer = React.useCallback(() => {
    setDrawerOpen(false);
    requestAnimationFrame(() => lastFocusRef.current?.focus?.());
  }, []);

  // Hydrate persisted Pre-Flight Checklist
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Record<number, boolean>;
          if (parsed && typeof parsed === "object") setChecks(parsed);
        }
      } catch {
        // Ignore invalid JSON
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Scroll-reveal observer + section scroll-spy
  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveals = document.querySelectorAll(".reveal");
    if (reduced || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.04, rootMargin: "0px 0px -30px 0px" }
      );
      reveals.forEach((el) => revObs.observe(el));

      const sections = document.querySelectorAll('section[id^="section-"]');
      const spyObs = new IntersectionObserver(
        (entries) => {
          if (Date.now() < spyLockedUntilRef.current) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              if (id) setActiveSection(id);
            }
          });
        },
        { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
      );
      sections.forEach((sec) => spyObs.observe(sec));

      return () => {
        revObs.disconnect();
        spyObs.disconnect();
      };
    }
  }, []);

  // Scroll lock, focus management & Escape close for Modal / Drawer
  React.useEffect(() => {
    const locked = modalOpen || drawerOpen;
    if (locked) {
      document.documentElement.classList.add("scroll-locked");
    } else if (!menuOpen) {
      document.documentElement.classList.remove("scroll-locked");
    }
    const focusRaf = modalOpen
      ? requestAnimationFrame(() => modalCloseRef.current?.focus())
      : drawerOpen
        ? requestAnimationFrame(() => drawerCloseRef.current?.focus())
        : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modalOpen) closeModal();
        if (drawerOpen) closeDrawer();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      if (focusRaf !== null) cancelAnimationFrame(focusRaf);
      document.removeEventListener("keydown", onKey);
    };
  }, [modalOpen, drawerOpen, menuOpen, closeModal, closeDrawer]);

  const cancelKineticScroll = React.useCallback(() => {
    if (activeScrollRafRef.current !== null) {
      cancelAnimationFrame(activeScrollRafRef.current);
      activeScrollRafRef.current = null;
    }
    document.documentElement.classList.remove("is-kinetic-scroll");
    if (mainRef.current) {
      mainRef.current.classList.remove("is-top-ascending", "is-top-landing");
    }
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "PageUp" ||
        e.key === "PageDown" ||
        e.key === " "
      ) {
        cancelKineticScroll();
      }
    };
    window.addEventListener("wheel", cancelKineticScroll, { passive: true });
    window.addEventListener("touchstart", cancelKineticScroll, { passive: true });
    window.addEventListener("keydown", onKey, { passive: true });
    return () => {
      cancelKineticScroll();
      window.removeEventListener("wheel", cancelKineticScroll);
      window.removeEventListener("touchstart", cancelKineticScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [cancelKineticScroll]);

  const clearCurtainTimers = React.useCallback(() => {
    while (curtainTimersRef.current.length) {
      const t = curtainTimersRef.current.pop();
      if (t) clearTimeout(t);
    }
    if (arrivingTargetRef.current) {
      arrivingTargetRef.current.classList.remove("section-arriving", "section-settling");
      arrivingTargetRef.current = null;
    }
    document.documentElement.classList.remove("is-kinetic-scroll");
  }, []);

  const clearFocusTimers = React.useCallback(() => {
    while (focusTimersRef.current.length) {
      const t = focusTimersRef.current.pop();
      if (t) clearTimeout(t);
    }
  }, []);

  // Keep menuOpenRef synced outside render for pure cancellation checks
  React.useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  const handleSetMenuOpen = React.useCallback<React.Dispatch<React.SetStateAction<boolean>>>(
    (action) => {
      const prev = menuOpenRef.current;
      const next = typeof action === "function" ? action(prev) : action;
      if (!next && prev) {
        clearCurtainTimers();
        clearFocusTimers();
        setIsCurtainNavigating(false);
        setChosenSection(null);
      }
      setMenuOpen(next);
    },
    [clearCurtainTimers, clearFocusTimers]
  );

  // Clean up any pending curtain or focus timers on unmount
  React.useEffect(() => {
    return () => {
      clearCurtainTimers();
      clearFocusTimers();
    };
  }, [clearCurtainTimers, clearFocusTimers]);

  const triggerSectionFocus = React.useCallback(
    (targetEl: HTMLElement | null, fullSectionBlur: boolean) => {
      clearFocusTimers();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || !targetEl) return;
      const head =
        targetEl.id === "top"
          ? (targetEl.querySelector(".hero") as HTMLElement | null)
          : (targetEl.querySelector(".section-head") as HTMLElement | null);

      if (fullSectionBlur) {
        const blurTarget = targetEl.id === "top" ? (head ?? targetEl) : targetEl;
        arrivingTargetRef.current = blurTarget;
        blurTarget.classList.remove("section-settling");
        blurTarget.classList.add("section-arriving");
        void blurTarget.offsetWidth;
        requestAnimationFrame(() => {
          if (arrivingTargetRef.current !== blurTarget) return;
          blurTarget.classList.remove("section-arriving");
          blurTarget.classList.add("section-settling");
          focusTimersRef.current.push(
            setTimeout(() => {
              blurTarget.classList.remove("section-settling");
              if (arrivingTargetRef.current === blurTarget) {
                arrivingTargetRef.current = null;
              }
            }, 580)
          );
        });
      }

      if (head && head.classList.contains("hero") && !fullSectionBlur) {
        head.classList.remove("is-arrived");
        void head.offsetWidth;
        head.classList.add("is-arrived");
        focusTimersRef.current.push(
          setTimeout(() => head.classList.remove("is-arrived"), 520)
        );
      }

      if (head && head.classList.contains("section-head")) {
        head.classList.remove("is-focused");
        void head.offsetWidth;
        head.classList.add("is-focused");
        focusTimersRef.current.push(
          setTimeout(() => head.classList.remove("is-focused"), 760)
        );
      }
    },
    [clearFocusTimers]
  );

  const navigateToSection = React.useCallback(
    (id: string, opts?: { fromCurtain?: boolean }) => {
      const isTop = !id || id === "top";
      const navId = isTop ? "section-1" : id;
      const targetEl = isTop ? mainRef.current : document.getElementById(id);
      if (!targetEl) return;

      const getTargetY = () => {
        if (isTop) return 0;
        const curtain = document.querySelector<HTMLElement>(".page-curtain");
        let curtainOffsetY = 0;
        if (curtain) {
          const tf = getComputedStyle(curtain).transform;
          if (tf && tf !== "none") {
            try {
              curtainOffsetY = new DOMMatrixReadOnly(tf).m42;
            } catch {
              curtainOffsetY = 0;
            }
          }
        }
        return Math.max(
          0,
          Math.round(targetEl.getBoundingClientRect().top - curtainOffsetY + window.scrollY - 88)
        );
      };

      const revealChildren = () => {
        if (targetEl.classList.contains("reveal")) targetEl.classList.add("is-visible");
        targetEl.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-visible"));
      };

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      spyLockedUntilRef.current = Date.now() + (opts?.fromCurtain ? 1100 : 880);
      setActiveSection(navId);

      try {
        history.replaceState(null, "", isTop ? "#top" : `#${id}`);
      } catch {
        // Ignore history restriction
      }

      if (opts?.fromCurtain) {
        cancelKineticScroll();
        clearCurtainTimers();
        if (reduced) {
          setMenuOpen(false);
          revealChildren();
          instantScrollTo(getTargetY());
          return;
        }

        if (isTop) {
          const currentY = window.scrollY || window.pageYOffset || 0;
          const landingStart = currentY > 40 ? Math.min(currentY, 340) : 0;

          setIsCurtainNavigating(true);
          setChosenSection(null);

          curtainTimersRef.current.push(
            setTimeout(() => {
              document.documentElement.classList.remove("scroll-locked");
              document.documentElement.classList.add("is-kinetic-scroll");
              revealChildren();
              instantScrollTo(landingStart);
            }, 130)
          );

          curtainTimersRef.current.push(
            setTimeout(() => {
              setMenuOpen(false);
              if (landingStart <= 0) {
                document.documentElement.classList.remove("is-kinetic-scroll");
                triggerSectionFocus(targetEl, false);
                return;
              }
              const glideStart = performance.now();
              const glideDuration = 540;
              const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
              triggerSectionFocus(targetEl, false);

              const glideStep = (now: number) => {
                const t = Math.min(1, (now - glideStart) / glideDuration);
                instantScrollTo(Math.round(landingStart * (1 - easeOutQuint(t))));
                if (t < 1) {
                  activeScrollRafRef.current = requestAnimationFrame(glideStep);
                } else {
                  activeScrollRafRef.current = null;
                  instantScrollTo(0);
                  document.documentElement.classList.remove("is-kinetic-scroll");
                }
              };
              activeScrollRafRef.current = requestAnimationFrame(glideStep);
            }, 160)
          );

          curtainTimersRef.current.push(
            setTimeout(() => {
              setIsCurtainNavigating(false);
              setChosenSection(null);
            }, 640)
          );
          return;
        }

        setIsCurtainNavigating(true);
        setChosenSection(id);

        curtainTimersRef.current.push(
          setTimeout(() => {
            document.documentElement.classList.remove("scroll-locked");
            document.documentElement.classList.add("is-kinetic-scroll");
            revealChildren();
            instantScrollTo(getTargetY());
            document.documentElement.style.setProperty(
              "--menu-clip-top",
              `${Math.round(window.scrollY || window.pageYOffset || 0)}px`
            );
            const blurTarget = isTop
              ? ((targetEl.querySelector(".hero") as HTMLElement | null) ?? targetEl)
              : targetEl;
            arrivingTargetRef.current = blurTarget;
            blurTarget.classList.remove("section-settling");
            blurTarget.classList.add("section-arriving");
            requestAnimationFrame(() => {
              const corrected = getTargetY();
              if (Math.abs((window.scrollY || 0) - corrected) > 4) {
                instantScrollTo(corrected);
              }
              document.documentElement.classList.remove("is-kinetic-scroll");
            });
          }, 175)
        );

        curtainTimersRef.current.push(
          setTimeout(() => {
            setMenuOpen(false);
            triggerSectionFocus(targetEl, true);
          }, 200)
        );

        curtainTimersRef.current.push(
          setTimeout(() => {
            setIsCurtainNavigating(false);
            setChosenSection(null);
          }, 680)
        );
        return;
      }

      cancelKineticScroll();
      revealChildren();
      if (reduced) {
        document.documentElement.classList.add("is-kinetic-scroll");
        instantScrollTo(getTargetY());
        document.documentElement.classList.remove("is-kinetic-scroll");
        return;
      }

      const startY = window.scrollY || window.pageYOffset || 0;
      let endY = getTargetY();
      let delta = endY - startY;
      if (Math.abs(delta) < 12) {
        if (isTop) instantScrollTo(0);
        triggerSectionFocus(targetEl, false);
        return;
      }

      document.documentElement.classList.add("is-kinetic-scroll");

      const easeInOutQuint = (t: number) =>
        t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
      const easeInOutQuart = (t: number) =>
        t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

      // Continuous smooth Back-to-Top glide (zero fade-jump)
      const duration = isTop
        ? Math.min(1150, Math.max(580, 420 + Math.abs(delta) * 0.09))
        : Math.min(540, Math.max(300, 240 + Math.abs(delta) * 0.12));
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = isTop ? easeInOutQuint(t) : easeInOutQuart(t);
        if (!isTop && t > 0.65) {
          endY = getTargetY();
          delta = endY - startY;
        }
        instantScrollTo(Math.round(startY + delta * eased));
        if (t < 1) {
          activeScrollRafRef.current = requestAnimationFrame(step);
        } else {
          activeScrollRafRef.current = null;
          document.documentElement.classList.remove("is-kinetic-scroll");
          revealChildren();
          const finalY = isTop ? 0 : getTargetY();
          if (isTop || Math.abs((window.scrollY || 0) - finalY) > 4) {
            instantScrollTo(finalY);
          }
          triggerSectionFocus(targetEl, false);
        }
      };

      activeScrollRafRef.current = requestAnimationFrame(step);
    },
    [cancelKineticScroll, clearCurtainTimers, triggerSectionFocus]
  );

  const handleCopyText = async (key: string, text: string, toastMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore fallback
    }
    setCopiedKey(key);
    showToast(toastMsg, "success", { key: "clipboard-copy" });
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
  };

  const toggleCheck = (id: number) => {
    const next = { ...checks, [id]: !checks[id] };
    setChecks(next);
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    const done = Object.values(next).filter(Boolean).length;
    if (done === PREFLIGHT_ITEMS.length && next[id]) {
      showToast(`All ${PREFLIGHT_ITEMS.length} pre-flight checks complete!`, "success", {
        key: "checklist-complete",
      });
    }
  };

  const resetChecklist = () => {
    setChecks({});
    try {
      localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast("Checklist reset", "default", { key: "checklist-reset" });
  };

  const runOverflowCheck = () => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    const ok = sw <= iw;
    setOverflowMsg({
      text: `${ok ? "PASS" : "OVERFLOW"} — scrollWidth: ${sw}px / innerWidth: ${iw}px`,
      ok,
    });
    showToast(
      ok ? "Zero horizontal overflow" : `Overflow detected: ${sw - iw}px`,
      ok ? "success" : "error",
      { key: "overflow-check" }
    );
  };

  const completedChecks = PREFLIGHT_ITEMS.filter((item) => checks[item.id]).length;
  const progressPct = Math.round((completedChecks / PREFLIGHT_ITEMS.length) * 100);

  return (
    <>
      <EasterEggs />
      <Navbar
        activeSection={activeSection}
        onNavigate={navigateToSection}
        onOpenModal={openModal}
        menuOpen={menuOpen}
        setMenuOpen={handleSetMenuOpen}
        chosenSection={chosenSection}
        isCurtainNavigating={isCurtainNavigating}
      />

      <div className="page-curtain">
        <main ref={mainRef} className="container" id="top">
        {/* Hero */}
        <header className="hero">
          <div className="hero-grid">
            <div className="hero-primary">
              <h1 className="hero-title">
                <span className="hero-line-mask">
                  <span className="hero-line-reveal">
                    One blueprint<span className="hero-title-dot">.</span>
                  </span>
                </span>
                <span className="hero-line-mask">
                  <span className="hero-line-reveal hero-line-d2 hero-title-muted">
                    Every new repository.
                  </span>
                </span>
              </h1>
              <p className="hero-subtitle hero-stagger hero-d1">
                Live engineering standard and UI system powered by{" "}
                <button
                  type="button"
                  className={cn("hero-inline-copy", copiedKey === "raw-md" && "is-copied")}
                  onClick={() =>
                    handleCopyText("raw-md", rawBlueprintMd, "Copied full blueprint.md")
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
              <div className="hero-actions hero-stagger hero-d2">
                <a
                  href="#section-7"
                  className="btn btn-accent hero-cta"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection("section-7");
                  }}
                >
                  <span>Pre-Flight Checklist</span>
                  <ArrowRightIcon className="hi-sm" />
                </a>
                <a
                  href="#section-4"
                  className="btn hero-cta"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection("section-4");
                  }}
                >
                  <SlidersIcon className="hi-sm" />
                  <span>Inspect UI System</span>
                </a>
              </div>
            </div>

            <HeroBlueprintCard
              rawBlueprintMd={rawBlueprintMd}
              copiedKey={copiedKey}
              onCopy={handleCopyText}
            />
          </div>

          <div className="hero-metrics hero-stagger hero-d3">
            <div className="hero-metric-cell">
              <div className="hero-metric-value">
                <MorphNumber value={NAV_SECTIONS.length} />
              </div>
              <div className="hero-metric-label">Spec Sections</div>
            </div>
            <div className="hero-metric-cell">
              <div className="hero-metric-value tabular-nums">
                <MorphNumber value={completedChecks} numericValue={completedChecks} /> /{" "}
                <MorphNumber value={PREFLIGHT_ITEMS.length} />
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
                handleCopyText("hero-bg", bgHex, `Copied ${bgHex}`);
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
                handleCopyText("hero-fg", fgHex, `Copied ${fgHex}`);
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

        {/* Section 01 — Identity & Engineering Mindset */}
        <section className="section reveal" id="section-1">
          <span className="glyph-watermark" aria-hidden="true">
            <SacredGlyph id="ankh" strokeWidth={1.25} />
          </span>
          <div className="section-head">
            <span className="section-num">Section 01</span>
            <h2 className="section-title">Identity &amp; Engineering Mindset</h2>
            <p className="section-desc">
              Drop <code className="inline code-wrap">blueprint.md</code> into any new
              repository so coding agents follow these exact conventions verbatim—zero
              re-explanation required.
            </p>
          </div>

          <div className="bento-grid bento-grid-3">
            <article className="card card-bento">
              <h3 className="card-title">Strict TypeScript everywhere</h3>
              <p className="card-text">
                Zero implicit <code className="inline">any</code>, zero unchecked nulls, zero
                swallowed errors. Use Zod for runtime validation at every external boundary.
              </p>
            </article>
            <article className="card card-bento">
              <h3 className="card-title">Zero hardcoded or fake values</h3>
              <p className="card-text">
                Never ship mocked telemetry, <code className="inline">Math.random()</code>{" "}
                metrics, or static years/counts. Every displayed value must come from real data or
                real APIs.
              </p>
            </article>
            <article className="card card-bento">
              <h3 className="card-title">Server-first, lean client</h3>
              <p className="card-text">
                Default to React Server Components in Next.js App Router. Push{" "}
                <code className="inline">&quot;use client&quot;</code> strictly to interactive leaf
                components.
              </p>
            </article>
            <article className="card card-bento">
              <h3 className="card-title">Clean modular separation</h3>
              <p className="card-text">
                Keep routes thin, isolate domain logic in <code className="inline">src/lib/</code>,
                and guard server modules with{" "}
                <code className="inline">import &quot;server-only&quot;;</code>.
              </p>
            </article>
            <article className="card card-bento">
              <h3 className="card-title">Zero unnecessary bloat</h3>
              <p className="card-text">
                Skip heavy UI suites and redundant wrappers when lean Tailwind v4 + native Web APIs
                + small bespoke primitives suffice.
              </p>
            </article>
            <article className="card card-bento">
              <h3 className="card-title">GPU-composited 60/120fps motion</h3>
              <p className="card-text">
                Animate only <code className="inline">transform</code>,{" "}
                <code className="inline">opacity</code>, and View Transition{" "}
                <code className="inline">clip-path</code>. Respect{" "}
                <code className="inline">prefers-reduced-motion</code> everywhere.
              </p>
            </article>
            <article className="card card-bento span-2">
              <h3 className="card-title">High-contrast minimalist visual craft</h3>
              <p className="card-text">
                Borderless tonal surface hierarchy, pure <code className="inline">#000000</code>{" "}
                dark-mode-first surfaces with <code className="inline">#FFFFFF</code> light-mode
                parity, sharp typography, and crisp solid matte surfaces.
              </p>
            </article>
            <article className="card card-bento">
              <h3 className="card-title">Git &amp; Release Hygiene</h3>
              <p className="card-text">
                Conventional Commits (<code className="inline">feat</code>,{" "}
                <code className="inline">fix</code>, <code className="inline">perf</code>,{" "}
                <code className="inline">chore</code>, <code className="inline">docs</code>). Never
                commit <code className="inline">.env*</code>.
              </p>
            </article>
          </div>

          <div className="callout">
            <div className="callout-copy">
              <strong className="callout-title">Package Manager &amp; Latest-Version Policy</strong>
              <p className="callout-body">
                Strictly <code className="inline">pnpm</code> (never{" "}
                <code className="inline">npm</code> or <code className="inline">yarn</code>).
                Always install the <strong>latest stable versions</strong> when creating or
                updating projects—never copy stale pinned versions.
              </p>
            </div>
            <button
              type="button"
              className={cn("btn btn-sm", copiedKey === "pnpm-cmd" && "btn-copied")}
              onClick={() =>
                handleCopyText(
                  "pnpm-cmd",
                  "pnpm add <package>@latest",
                  "Copied pnpm add <package>@latest"
                )
              }
            >
              {copiedKey === "pnpm-cmd" ? (
                <TickIcon className="hi-sm" />
              ) : (
                <CopyIcon className="hi-sm" />
              )}
              <span>{copiedKey === "pnpm-cmd" ? "Copied" : "Copy install cmd"}</span>
            </button>
          </div>

          <h3 className="subsection-title">Standard Scripts &amp; TypeScript Baselines</h3>
          <CodePanel tabs={SECTION1_TABS} />
        </section>

        {/* Section 02 — Core Tech Stack */}
        <section className="section reveal section-contain" id="section-2">
          <span className="glyph-watermark" aria-hidden="true">
            <SacredGlyph id="obelisk" />
          </span>
          <div className="section-head">
            <span className="section-num">Section 02</span>
            <h2 className="section-title">Core Tech Stack &amp; When to Use What</h2>
            <p className="section-desc">
              Always install the latest stable version of every package using{" "}
              <code className="inline">pnpm add &lt;pkg&gt;@latest</code>. Zero stale hardcoded
              versions.
            </p>
          </div>

          <h3 className="subsection-title">Frontend Stack (Default for Every Web App)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Standard Choice</th>
                  <th>Install Policy</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {FRONTEND_STACK_ROWS.map((row) => (
                  <tr key={row.layer}>
                    <td data-label="Layer">{row.layer}</td>
                    <td data-label="Standard Choice">
                      <code className="inline">{row.choice}</code>
                    </td>
                    <td data-label="Install Policy">{row.policy}</td>
                    <td data-label="Notes">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="subsection-title">Backend &amp; Data Layer Decision Matrix</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Project Type</th>
                  <th>Stack</th>
                  <th>Key Packages (@latest)</th>
                </tr>
              </thead>
              <tbody>
                {BACKEND_MATRIX_ROWS.map((row) => (
                  <tr key={row.type}>
                    <td data-label="Project Type">{row.type}</td>
                    <td data-label="Stack">{row.stack}</td>
                    <td data-label="Key Packages">
                      <code className="inline">{row.packages}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="subsection-title">
            Explicit Exclusions (Do NOT Use Unless Explicitly Requested)
          </h3>
          <div className="bento-grid bento-grid-2">
            {EXCLUSIONS.map((item) => (
              <div key={item.title} className="exclusion-card">
                <span className="exclusion-icon" aria-hidden="true">
                  <CancelIcon className="hi-xs" />
                </span>
                <div className="exclusion-body">
                  <strong>{item.title}</strong>
                  <span>{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 03 — Standard Folder Architecture */}
        <section className="section reveal section-contain" id="section-3">
          <span className="glyph-watermark glyph-watermark-wide" aria-hidden="true">
            <SacredGlyph id="pyramids" />
          </span>
          <div className="section-head">
            <span className="section-num">Section 03</span>
            <h2 className="section-title">Standard Folder Architecture</h2>
            <p className="section-desc">
              Clean <code className="inline">src/</code> App Router layout with strict server/client
              separation and predictable naming rules.
            </p>
          </div>

          <FileTreePanel
            title="Next.js App Router Template (src/)"
            rawTree={FOLDER_TREE}
            copyLabel="Copy Tree"
          />

          <h3 className="subsection-title">Naming Conventions</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Artifact</th>
                  <th>Convention</th>
                  <th>Example</th>
                </tr>
              </thead>
              <tbody>
                {NAMING_ROWS.map((row) => (
                  <tr key={row.artifact}>
                    <td data-label="Artifact">{row.artifact}</td>
                    <td data-label="Convention">{row.convention}</td>
                    <td data-label="Example">
                      <code className="inline">{row.example}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 04 — UI/UX Design System & Interactive Playground */}
        <DesignSystemSection
          onOpenModal={openModal}
          onOpenDrawer={openDrawer}
        />

        {/* Section 05 — Responsive Design & Viewport Standards */}
        <section className="section reveal section-contain" id="section-5">
          <span className="glyph-watermark" aria-hidden="true">
            <SacredGlyph id="maat" strokeWidth={1.25} />
          </span>
          <div className="section-head">
            <span className="section-num">Section 05</span>
            <h2 className="section-title">Responsive Design &amp; Viewport Standards</h2>
            <p className="section-desc">
              Mobile-first rules ensuring every page works seamlessly from{" "}
              <code className="inline">360px</code> phones through{" "}
              <code className="inline">1536px+</code> monitors—with fluid{" "}
              <code className="inline">clamp()</code> type, safe-area insets, dynamic{" "}
              <code className="inline">dvh</code>, and logical RTL mirroring.
            </p>
          </div>

          <h3 className="subsection-title">1. Breakpoints (Mobile-First Tailwind v4)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Min-Width</th>
                  <th>Target Devices</th>
                  <th>Layout Behavior</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td data-label="Token">(base)</td>
                  <td data-label="Min-Width">
                    <code className="inline">360px–639px</code>
                  </td>
                  <td data-label="Target Devices">Mobile portrait</td>
                  <td data-label="Layout Behavior">
                    1 column, <code className="inline">px-4</code>, compact nav, stacked card
                    tables, bottom sheets
                  </td>
                </tr>
                <tr>
                  <td data-label="Token">
                    <code className="inline">sm</code>
                  </td>
                  <td data-label="Min-Width">
                    <code className="inline">&gt;= 640px</code>
                  </td>
                  <td data-label="Target Devices">Large / landscape phones</td>
                  <td data-label="Layout Behavior">
                    2-column compact grids, relaxed gaps, wider inline controls
                  </td>
                </tr>
                <tr>
                  <td data-label="Token">
                    <code className="inline">md</code>
                  </td>
                  <td data-label="Min-Width">
                    <code className="inline">&gt;= 768px</code>
                  </td>
                  <td data-label="Target Devices">Tablet portrait</td>
                  <td data-label="Layout Behavior">
                    <code className="inline">md:px-6</code>, 2-column splits, full horizontal tables
                    return
                  </td>
                </tr>
                <tr>
                  <td data-label="Token">
                    <code className="inline">lg</code>
                  </td>
                  <td data-label="Min-Width">
                    <code className="inline">&gt;= 1024px</code>
                  </td>
                  <td data-label="Target Devices">Small laptops</td>
                  <td data-label="Layout Behavior">
                    <code className="inline">lg:px-8</code>, 3-col / 12-col desktop grids, full nav
                    links visible
                  </td>
                </tr>
                <tr>
                  <td data-label="Token">
                    <code className="inline">xl</code>
                  </td>
                  <td data-label="Min-Width">
                    <code className="inline">&gt;= 1280px</code>
                  </td>
                  <td data-label="Target Devices">Standard desktop</td>
                  <td data-label="Layout Behavior">
                    <code className="inline">max-w-7xl</code> container reaches full width with
                    balanced margins
                  </td>
                </tr>
                <tr>
                  <td data-label="Token">
                    <code className="inline">2xl</code>
                  </td>
                  <td data-label="Min-Width">
                    <code className="inline">&gt;= 1536px</code>
                  </td>
                  <td data-label="Target Devices">Wide monitors</td>
                  <td data-label="Layout Behavior">
                    Centered canvas; never stretch prose beyond{" "}
                    <code className="inline">max-w-[65ch]</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="subsection-title">2. Fluid Typography &amp; Hardening Rules</h3>
          <div className="bento-grid bento-grid-3">
            <article className="card">
              <h3 className="card-title">Touch Targets &gt;= 44×44px</h3>
              <p className="card-text">
                Every button, icon toggle, close button, and mobile nav link meets{" "}
                <code className="inline">min-h-11 min-w-11</code> with{" "}
                <code className="inline">touch-action: manipulation</code> and zero tap flash.
              </p>
            </article>
            <article className="card">
              <h3 className="card-title">16px Inputs &amp; dvh Shells</h3>
              <p className="card-text">
                Force <code className="inline">font-size: 16px</code> on mobile inputs to stop iOS
                Safari auto-zoom. Use <code className="inline">min-h-dvh</code> /{" "}
                <code className="inline">h-dvh</code> instead of{" "}
                <code className="inline">100vh</code>.
              </p>
            </article>
            <article className="card">
              <h3 className="card-title">Safe Areas &amp; Overflow Clip</h3>
              <p className="card-text">
                Use <code className="inline">overflow-x-clip</code> (keeps sticky intact),{" "}
                <code className="inline">env(safe-area-inset-*)</code> for notched screens, and
                logical <code className="inline">ps-</code>/<code className="inline">pe-</code>/
                <code className="inline">ms-</code>/<code className="inline">me-</code> for RTL.
              </p>
            </article>
          </div>

          <CodePanel tabs={RESPONSIVE_TABS} />

          <h3 className="subsection-title">3. Responsive QA Checklist &amp; Live Overflow Test</h3>
          <div className="callout">
            <div>
              <strong>Target Viewports:</strong> <code className="inline">375×812</code> ·{" "}
              <code className="inline">768×1024</code> · <code className="inline">1280×720</code> ·{" "}
              <code className="inline">1440×900</code>
              <div
                style={{
                  marginTop: "0.25rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.78rem",
                  color:
                    overflowMsg.ok === null
                      ? "var(--muted)"
                      : overflowMsg.ok
                        ? "var(--success)"
                        : "var(--danger)",
                }}
              >
                {overflowMsg.ok === null
                  ? isTouch
                    ? "Tap to measure scrollWidth vs. innerWidth right now."
                    : "Click to measure scrollWidth vs. innerWidth right now."
                  : overflowMsg.text}
              </div>
            </div>
            <button type="button" className="btn btn-accent btn-sm" onClick={runOverflowCheck}>
              <PhoneIcon className="hi-sm" />
              <span>Run Overflow Check</span>
            </button>
          </div>
        </section>

        {/* Section 06 — Code & API Conventions */}
        <section className="section reveal section-contain" id="section-6">
          <span className="glyph-watermark" aria-hidden="true">
            <SacredGlyph id="lotus" />
          </span>
          <div className="section-head">
            <span className="section-num">Section 06</span>
            <h2 className="section-title">Code &amp; API Conventions</h2>
            <p className="section-desc">
              Server/Client boundaries, real-data-only policy, Prisma + Neon singletons, Redis
              caching &amp; HMAC rate limiting, Zod validation, security headers, and deployment
              standards.
            </p>
          </div>

          <div className="bento-grid bento-grid-3">
            <article className="card">
              <h3 className="card-title">RSC + Suspense Shells</h3>
              <p className="card-text">
                Server Components fetch data, read sessions, and wrap async shells in{" "}
                <code className="inline">&lt;Suspense&gt;</code>. Never serialize secrets into
                client props.
              </p>
            </article>
            <article className="card">
              <h3 className="card-title">Integer Minor-Unit Money</h3>
              <p className="card-text">
                Store and compute prices in integer minor units (e.g.,{" "}
                <code className="inline">pricePiastres Int</code>). Never use floats and never trust
                client-submitted order totals.
              </p>
            </article>
            <article className="card">
              <h3 className="card-title">Real Values Only</h3>
              <p className="card-text">
                Never ship hardcoded counters, years, or fake telemetry. Derive every value from
                real database queries, API responses, or live Web/Performance APIs.
              </p>
            </article>
          </div>

          <CodePanel tabs={SECTION6_TABS} />
        </section>

        {/* Section 07 — Interactive Pre-Flight Checklist */}
        <section className="section reveal section-contain" id="section-7">
          <span className="glyph-watermark glyph-watermark-wide" aria-hidden="true">
            <SacredGlyph id="winged-sun" />
          </span>
          <div className="section-head">
            <span className="section-num">Section 07</span>
            <h2 className="section-title">Pre-Flight Checklist for Every New Project</h2>
            <p className="section-desc">
              Interactive checklist persisted in <code className="inline">localStorage</code>.
              Execute these steps in order whenever scaffolding a new repository from{" "}
              <code className="inline code-wrap">blueprint.md</code>.
            </p>
          </div>

          <div className="checklist-bar-wrap">
            <div className="checklist-bar-top">
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
                <strong className="tabular-nums">
                  <MorphNumber value={completedChecks} numericValue={completedChecks} /> /{" "}
                  <MorphNumber value={PREFLIGHT_ITEMS.length} /> completed
                </strong>
                <span className="ui-badge tabular-nums">
                  <MorphNumber value={`${progressPct}%`} numericValue={progressPct} />
                </span>
              </div>
              <button type="button" className="btn btn-sm" onClick={resetChecklist}>
                <RefreshIcon className="hi-sm" />
                <span>Reset Checklist</span>
              </button>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={PREFLIGHT_ITEMS.length}
              aria-valuenow={completedChecks}
            >
              <div
                className="progress-fill"
                style={{ transform: `scaleX(${completedChecks / PREFLIGHT_ITEMS.length})` }}
              />
            </div>
          </div>

          <div className="checklist-grid">
            {PREFLIGHT_ITEMS.map((item) => {
              const checked = Boolean(checks[item.id]);
              return (
                <label
                  key={item.id}
                  className={cn("check-item", checked && "is-checked")}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(item.id)}
                  />
                  <span className="check-box" aria-hidden="true">
                    {checked && <TickIcon className="hi-xs" />}
                  </span>
                  <span>
                    <span className="check-title">
                      <span className="strike-draw">{item.title}</span>
                    </span>
                    <span className="check-desc">{item.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Section 08 — SEO, Metadata & Discoverability */}
        <section className="section reveal section-contain" id="section-8">
          <span className="glyph-watermark" aria-hidden="true">
            <SacredGlyph id="tut" />
          </span>
          <div className="section-head">
            <span className="section-num">Section 08</span>
            <h2 className="section-title">SEO, Metadata &amp; Discoverability</h2>
            <p className="section-desc">
              First-class Next.js App Router metadata, canonical URLs, dynamic OpenGraph cards,
              typed crawl endpoints, and XSS-safe JSON-LD structured data.
            </p>
          </div>

          <div className="seo-grid">
            <article className="seo-card">
              <div className="seo-card-head">
                <span className="seo-card-idx">01 · Metadata</span>
                <span className="seo-card-tag">layout.tsx</span>
              </div>
              <h3 className="seo-card-title">Typed Metadata &amp; Canonical URLs</h3>
              <p className="seo-card-body">
                Export <code className="inline">metadataBase</code> from{" "}
                <code className="inline">NEXT_PUBLIC_SITE_URL</code>, a title{" "}
                <code className="inline">template</code>, explicit{" "}
                <code className="inline">alternates.canonical</code>, and a separate{" "}
                <code className="inline">Viewport</code> export with dark/light{" "}
                <code className="inline">themeColor</code>.
              </p>
            </article>

            <article className="seo-card">
              <div className="seo-card-head">
                <span className="seo-card-idx">02 · Social Cards</span>
                <span className="seo-card-tag">1200×630</span>
              </div>
              <h3 className="seo-card-title">Dynamic OpenGraph &amp; Twitter Cards</h3>
              <p className="seo-card-body">
                Generate sharp social previews via{" "}
                <code className="inline">opengraph-image.tsx</code> and{" "}
                <code className="inline">twitter-image.tsx</code> (
                <code className="inline">summary_large_image</code>) so every shared link renders
                real brand typography.
              </p>
              <div className="seo-route-row">
                <a href="/opengraph-image" target="_blank" rel="noreferrer" className="seo-route-chip">
                  /opengraph-image
                </a>
                <a href="/twitter-image" target="_blank" rel="noreferrer" className="seo-route-chip">
                  /twitter-image
                </a>
              </div>
            </article>

            <article className="seo-card">
              <div className="seo-card-head">
                <span className="seo-card-idx">03 · Crawl &amp; PWA</span>
                <span className="seo-card-tag">Live Routes</span>
              </div>
              <h3 className="seo-card-title">Crawlability &amp; App Shell</h3>
              <p className="seo-card-body">
                Ship typed crawl routes and icons on every repo, plus{" "}
                <code className="inline">X-Robots-Tag: noindex</code> on preview deployments so
                staging never leaks into search indexes.
              </p>
              <div className="seo-route-row">
                <a href="/robots.txt" target="_blank" rel="noreferrer" className="seo-route-chip">
                  /robots.txt
                </a>
                <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="seo-route-chip">
                  /sitemap.xml
                </a>
                <a
                  href="/manifest.webmanifest"
                  target="_blank"
                  rel="noreferrer"
                  className="seo-route-chip"
                >
                  /manifest.webmanifest
                </a>
              </div>
            </article>

            <article className="seo-card">
              <div className="seo-card-head">
                <span className="seo-card-idx">04 · Structured Data</span>
                <span className="seo-card-tag">JSON-LD</span>
              </div>
              <h3 className="seo-card-title">Semantic HTML &amp; XSS-Safe Schema</h3>
              <p className="seo-card-body">
                Enforce one <code className="inline">&lt;h1&gt;</code> per route, logical heading
                hierarchy, descriptive <code className="inline">alt</code> text, and{" "}
                <code className="inline">application/ld+json</code> escaping{" "}
                <code className="inline">&lt;</code> as <code className="inline">\u003c</code>.
              </p>
            </article>
          </div>

          <div style={{ marginTop: "1.25rem" }}>
            <CodePanel title="SEO & Metadata Baseline" tabs={SECTION8_SEO_TABS} />
          </div>
        </section>
      </main>
      </div>

      <Footer
        completedChecks={completedChecks}
        totalChecks={PREFLIGHT_ITEMS.length}
        onNavigate={navigateToSection}
        onOpenModal={openModal}
      />

      {/* Accessible Scroll-Lock Test Modal (Bottom sheet on mobile, origin-scale dialog on desktop) */}
      <div
        className={cn("modal-backdrop", modalOpen && "is-open")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        aria-hidden={!modalOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}
      >
        <div className="modal-dialog">
          <div className="modal-handle" aria-hidden="true" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              marginBottom: "0.85rem",
            }}
          >
            <h3 id="modalTitle" className="card-title" style={{ margin: 0 }}>
              Accessible Scroll-Lock Modal
            </h3>
            <button
              ref={modalCloseRef}
              type="button"
              className="btn btn-icon"
              aria-label="Close modal"
              onClick={closeModal}
            >
              <CancelIcon className="hi-sm" />
            </button>
          </div>
          <p className="card-text" style={{ marginBottom: "1.25rem" }}>
            Bottom-sheet motion on mobile (<code className="inline">&lt; 640px</code>), origin-scale
            dialog on desktop, solid surface elevation, clean <code className="inline">--scrim</code>{" "}
            tint, and focus restoration on close.
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button type="button" className="btn btn-sm" onClick={closeModal}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                closeModal();
                showToast("Modal confirmed cleanly", "success", { key: "modal-confirm" });
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>

      {/* Accessible Slide-Over Drawer / Mobile Bottom Sheet */}
      <div
        className={cn("drawer-backdrop", drawerOpen && "is-open")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawerTitle"
        aria-hidden={!drawerOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
      >
        <div className="drawer-panel">
          <div className="drawer-handle" aria-hidden="true" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              marginBottom: "0.9rem",
            }}
          >
            <h3 id="drawerTitle" className="card-title" style={{ margin: 0 }}>
              Responsive Drawer / Bottom Sheet
            </h3>
            <button
              ref={drawerCloseRef}
              type="button"
              className="btn btn-icon"
              aria-label="Close drawer"
              onClick={closeDrawer}
            >
              <CancelIcon className="hi-sm" />
            </button>
          </div>
          <p className="card-text" style={{ marginBottom: "1.25rem" }}>
            Renders as a rounded-top bottom sheet on mobile (with{" "}
            <code className="inline">env(safe-area-inset-bottom)</code>) and a crisp right-side
            slide-over panel on desktop (<code className="inline">&gt;= 768px</code>).
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                closeDrawer();
                showToast("Drawer closed", "default", { key: "drawer-close" });
              }}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
