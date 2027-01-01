"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowUpIcon,
  CancelIcon,
  LayersIcon,
  LockIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  TickIcon,
} from "@/components/ui/Icons";
import {
  ACCENT_KEYS,
  ACCENT_META,
  type AccentKey,
  useDevice,
  useTheme,
} from "@/components/providers";
import { NAV_SECTIONS } from "@/lib/blueprint-data";
import { triggerSacredArchitectEvent } from "@/components/blueprint/EasterEggs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface NavbarProps {
  activeSection: string;
  onNavigate: (id: string, opts?: { fromCurtain?: boolean }) => void;
  onOpenModal: () => void;
  menuOpen: boolean;
  setMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  chosenSection: string | null;
  isCurtainNavigating: boolean;
}

function AccentPicker({
  accent,
  onSelect,
  canHover,
  sacredUnlocked,
  onLockedClick,
}: {
  accent: AccentKey;
  onSelect: (next: AccentKey, event?: React.MouseEvent<HTMLElement>) => void;
  canHover: boolean;
  sacredUnlocked: boolean;
  onLockedClick: (el: HTMLButtonElement) => void;
}) {
  return (
    <div className="accent-picker" role="group" aria-label="Brand accent color">
      {ACCENT_KEYS.map((key) => {
        const meta = ACCENT_META[key];
        const isLocked = key === "gold" && !sacredUnlocked;
        const isActive = accent === key && !isLocked;
        return (
          <button
            key={key}
            type="button"
            className={cn("accent-chip", isActive && "is-active", isLocked && "is-locked")}
            data-set-accent={key}
            data-tooltip={
              canHover
                ? isLocked
                  ? "Locked · Align the 4 relics (𓂀 𓋹 𓆣 𓆃)"
                  : meta.label
                : undefined
            }
            data-tooltip-swatch={canHover ? meta.swatch : undefined}
            aria-label={isLocked ? "Champagne Gold (Locked — align the 4 relics)" : `${meta.label} accent`}
            aria-pressed={isActive}
            aria-disabled={isLocked || undefined}
            onClick={(e) => {
              if (isLocked) {
                onLockedClick(e.currentTarget);
                return;
              }
              onSelect(key, e);
            }}
          >
            {isLocked ? (
              <span className="accent-chip-lock" aria-hidden="true">
                <LockIcon className="hi-xs" />
              </span>
            ) : (
              <span className="accent-chip-check" aria-hidden="true">
                <TickIcon className="hi-xs" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Navbar({
  activeSection,
  onNavigate,
  onOpenModal,
  menuOpen,
  setMenuOpen,
  chosenSection,
  isCurtainNavigating,
}: NavbarProps) {
  const { theme, accent, sacredUnlocked, toggleTheme, setAccent } = useTheme();
  const { isDesktop, canHover } = useDevice();
  const { showToast } = useToast();

  const handleLockedGold = React.useCallback(
    (el: HTMLButtonElement) => {
      el.classList.remove("is-locked-shake");
      void el.offsetWidth;
      el.classList.add("is-locked-shake");
      showToast("Champagne Gold is locked — align the 4 footer relics (𓂀 𓋹 𓆣 𓆃)", "default", {
        key: "locked-gold",
      });
    },
    [showToast]
  );
  const [scrolled, setScrolled] = React.useState(false);
  const [launchingTop, setLaunchingTop] = React.useState(false);
  const logoTapRef = React.useRef<{ count: number; lastTs: number }>({ count: 0, lastTs: 0 });

  const progressRef = React.useRef<HTMLDivElement>(null);
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const scrimRef = React.useRef<HTMLDivElement>(null);

  // Unified critically-damped iOS-style spring engine (stiffness 420, damping 42, mass 1)
  const springRef = React.useRef<{
    y: number;
    v: number;
    target: number;
    pushH: number;
    rafId: number;
    lastTs: number;
    dragging: boolean;
    pointerId: number;
    startY: number;
    startSpringY: number;
    lastPointerY: number;
    lastPointerTs: number;
    releaseVel: number;
    moved: boolean;
    curtainEl: HTMLElement | null;
    footerEl: HTMLElement | null;
    sheetEl: HTMLElement | null;
    scrimEl: HTMLDivElement | null;
  }>({
    y: 0,
    v: 0,
    target: 0,
    pushH: 420,
    rafId: 0,
    lastTs: 0,
    dragging: false,
    pointerId: -1,
    startY: 0,
    startSpringY: 0,
    lastPointerY: 0,
    lastPointerTs: 0,
    releaseVel: 0,
    moved: false,
    curtainEl: null,
    footerEl: null,
    sheetEl: null,
    scrimEl: null,
  });

  const getPushHeight = React.useCallback(() => {
    const el = innerRef.current;
    const vh = window.innerHeight || 800;
    const peek = window.innerWidth < 768 ? 48 : 96;
    const natural = el
      ? Math.ceil(el.scrollHeight || el.getBoundingClientRect().height || 420)
      : 420;
    return Math.min(natural, Math.max(300, vh - peek));
  }, []);

  const renderSpringFrame = React.useCallback((y: number, pushH: number, isArmed?: boolean) => {
    const s = springRef.current;
    const curtainEl = s.curtainEl ?? document.querySelector<HTMLElement>(".page-curtain");
    const footerEl = s.footerEl ?? document.querySelector<HTMLElement>(".footer-reveal");
    const sheetEl = s.sheetEl ?? sheetRef.current;
    const scrimEl = s.scrimEl ?? scrimRef.current;
    s.curtainEl = curtainEl;
    s.footerEl = footerEl;
    s.sheetEl = sheetEl;
    s.scrimEl = scrimEl;

    const progress = pushH > 0 ? Math.min(1, Math.max(0, y / pushH)) : 0;
    const isVisible = y > 0.5 || s.dragging;
    const yTransform = isVisible ? `translate3d(0, ${y.toFixed(2)}px, 0)` : "";

    overlayRef.current?.classList.toggle("is-spring-visible", isVisible);

    if (curtainEl) {
      curtainEl.classList.toggle("is-menu-active", isVisible);
      curtainEl.style.setProperty("transform", yTransform);
    }
    if (footerEl) {
      footerEl.classList.toggle("is-menu-active", isVisible);
      footerEl.style.setProperty("transform", yTransform);
    }
    if (sheetEl) {
      const lift = (1 - progress) * -16;
      sheetEl.style.setProperty("transform", `translate3d(0, ${lift.toFixed(2)}px, 0)`);
      sheetEl.style.setProperty("opacity", progress.toFixed(3));
    }
    if (scrimEl) {
      scrimEl.style.setProperty("transform", yTransform);
      scrimEl.style.setProperty("opacity", progress.toFixed(3));
      if (isArmed !== undefined) {
        scrimEl.classList.toggle("is-armed", isArmed);
      }
    }
  }, []);

  const runSpringTo = React.useCallback(
    (target: number, initialVelocity = 0) => {
      const s = springRef.current;
      if (s.rafId) {
        cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }

      const pushH = getPushHeight();
      s.pushH = pushH;
      document.documentElement.style.setProperty("--menu-push-h", `${pushH}px`);
      s.target = target;
      s.v = initialVelocity;

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        s.y = target;
        s.v = 0;
        renderSpringFrame(target, pushH, false);
        if (target === 0) {
          document.documentElement.style.removeProperty("--menu-clip-top");
        }
        return;
      }

      const STIFFNESS = 420;
      const DAMPING = 42;
      s.lastTs = performance.now();

      const step = (now: number) => {
        if (s.dragging) {
          s.rafId = 0;
          return;
        }
        const dt = Math.min(0.032, Math.max(0.001, (now - s.lastTs) / 1000));
        s.lastTs = now;

        // Semi-implicit Euler spring integration
        const force = -STIFFNESS * (s.y - s.target) - DAMPING * s.v;
        s.v += force * dt;
        s.y += s.v * dt;

        // Clamp clean arrival at 0 so page never overshoots above viewport top
        if (s.target === 0 && s.y < 0) {
          s.y = 0;
          s.v = 0;
        }

        const settled = Math.abs(s.y - s.target) < 0.35 && Math.abs(s.v) < 8;
        if (settled) {
          s.y = s.target;
          s.v = 0;
          s.rafId = 0;
          renderSpringFrame(s.y, s.pushH, false);
          if (s.target === 0) {
            document.documentElement.style.removeProperty("--menu-clip-top");
          }
          return;
        }

        renderSpringFrame(s.y, s.pushH);
        s.rafId = requestAnimationFrame(step);
      };

      s.rafId = requestAnimationFrame(step);
    },
    [getPushHeight, renderSpringFrame]
  );

  // Drive unified spring whenever menuOpen toggles (button, Esc, or section jump)
  React.useEffect(() => {
    const s = springRef.current;
    const pushH = getPushHeight();
    s.pushH = pushH;
    document.documentElement.style.setProperty("--menu-push-h", `${pushH}px`);

    if (menuOpen) {
      const sy = Math.round(window.scrollY || window.pageYOffset || 0);
      document.documentElement.style.setProperty("--menu-clip-top", `${sy}px`);
      if (!s.dragging && s.target !== pushH) {
        runSpringTo(pushH, s.v);
      }
    } else if (!s.dragging && (s.y > 0.5 || s.target !== 0)) {
      runSpringTo(0, s.v);
    }
  }, [menuOpen, getPushHeight, runSpringTo]);

  // Keep --menu-push-h synced on resize
  React.useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const syncHeight = () => {
      const pushH = getPushHeight();
      springRef.current.pushH = pushH;
      document.documentElement.style.setProperty("--menu-push-h", `${pushH}px`);
      if (menuOpen && !springRef.current.dragging && !springRef.current.rafId) {
        springRef.current.y = pushH;
        springRef.current.target = pushH;
        renderSpringFrame(pushH, pushH, false);
      }
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    window.addEventListener("resize", syncHeight, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncHeight);
    };
  }, [menuOpen, getPushHeight, renderSpringFrame]);

  // Cleanup spring rAF on unmount
  React.useEffect(() => {
    const s = springRef.current;
    return () => {
      if (s.rafId) cancelAnimationFrame(s.rafId);
    };
  }, []);

  const handleScrimPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!menuOpen) return;
    // Desktop mouse: clean click-outside-to-close only (no drag gesture)
    if (e.pointerType === "mouse") {
      if (e.button === 0) setMenuOpen(false);
      return;
    }
    const s = springRef.current;
    // Interrupt spring mid-flight!
    if (s.rafId) {
      cancelAnimationFrame(s.rafId);
      s.rafId = 0;
    }
    const pushH = getPushHeight();
    s.pushH = pushH;
    s.dragging = true;
    s.pointerId = e.pointerId;
    s.startY = e.clientY;
    s.startSpringY = s.y > 0 ? s.y : pushH;
    s.lastPointerY = e.clientY;
    s.lastPointerTs = performance.now();
    s.releaseVel = 0;
    s.moved = false;
    s.curtainEl = document.querySelector<HTMLElement>(".page-curtain");
    s.footerEl = document.querySelector<HTMLElement>(".footer-reveal");
    s.sheetEl = sheetRef.current;
    s.scrimEl = e.currentTarget;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture errors
    }
    e.currentTarget.classList.add("is-dragging");
  };

  const handleScrimPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = springRef.current;
    if (!s.dragging || s.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dtSec = Math.max(0.001, (now - s.lastPointerTs) / 1000);
    const instVel = (e.clientY - s.lastPointerY) / dtSec; // px/s
    s.releaseVel = s.releaseVel * 0.55 + instVel * 0.45;
    s.lastPointerY = e.clientY;
    s.lastPointerTs = now;

    const rawDy = e.clientY - s.startY;
    if (Math.abs(rawDy) > 5) s.moved = true;

    const rawY = s.startSpringY + rawDy;
    // Free 1:1 tracking between 0 and pushH; soft asymptotic rubber-band beyond pushH
    let nextY: number;
    if (rawY <= 0) {
      nextY = 0;
    } else if (rawY <= s.pushH) {
      nextY = rawY;
    } else {
      const over = rawY - s.pushH;
      nextY = s.pushH + (34 * over) / (over + 120);
    }

    s.y = nextY;
    const closerToTop = nextY < s.pushH * 0.5;
    const flickingUp = s.releaseVel < -400;
    renderSpringFrame(nextY, s.pushH, closerToTop || flickingUp);
  };

  const finishScrimDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = springRef.current;
    if (!s.dragging || s.pointerId !== e.pointerId) return;
    s.dragging = false;
    s.pointerId = -1;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if already released
    }
    e.currentTarget.classList.remove("is-dragging", "is-armed");

    // Hybrid closer-edge + fast flick (> 400px/s) decision
    let shouldClose = false;
    if (!cancelled) {
      if (!s.moved) {
        shouldClose = true; // Clean tap closes
      } else if (Math.abs(s.releaseVel) > 400) {
        shouldClose = s.releaseVel < 0; // Fast flick decides edge
      } else {
        shouldClose = s.y < s.pushH * 0.5; // Closer edge (50% midpoint)
      }
    }

    const clampedVel = Math.max(-2800, Math.min(2800, s.releaseVel));
    if (shouldClose) {
      runSpringTo(0, clampedVel);
      setMenuOpen(false);
    } else {
      runSpringTo(s.pushH, clampedVel);
    }
  };

  // Scroll depth + crisp fixed viewport top 2px progress hairline
  React.useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const sy = window.scrollY || window.pageYOffset || 0;
      setScrolled(sy > 20);
      if (progressRef.current) {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, sy / maxScroll)) : 0;
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    // Page height changes on route change without any scroll event
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Scroll lock when full-screen menu is open
  React.useEffect(() => {
    document.documentElement.classList.toggle("scroll-locked", menuOpen);
    return () => {
      document.documentElement.classList.remove("scroll-locked");
    };
  }, [menuOpen]);

  // Escape key closes full-screen menu
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, setMenuOpen]);

  const isDark = theme === "dark";

  const triggerTopLaunch = (fromCurtain: boolean) => {
    setLaunchingTop(true);
    setTimeout(() => setLaunchingTop(false), 480);
    onNavigate("top", { fromCurtain });
  };

  return (
    <>
      {/* Razor-sharp full-width reading progress hairline at top viewport edge */}
      <div className="viewport-progress" aria-hidden="true">
        <div ref={progressRef} className="viewport-progress-fill" />
      </div>

      <header
        className={cn(
          "site-header",
          scrolled && "is-scrolled",
          menuOpen && "is-menu-open"
        )}
      >
        <nav className="site-header-inner" aria-label="Blueprint navigation">
          <div className="site-header-left">
            <Link
              href="/"
              className="nav-brand"
              draggable={false}
              onClick={(e) => {
                e.preventDefault();
                const now = performance.now();
                const tap = logoTapRef.current;
                tap.count = now - tap.lastTs < 1400 ? tap.count + 1 : 1;
                tap.lastTs = now;
                if (tap.count >= 5) {
                  tap.count = 0;
                  triggerSacredArchitectEvent();
                  return;
                }
                onNavigate("home", { fromCurtain: menuOpen });
              }}
            >
              <span className="brand-wordmark">
                Blueprint<span className="brand-ext">.md</span>
              </span>
            </Link>
          </div>

          <div className="site-header-right">
            <button
              type="button"
              className={cn("header-menu-btn", menuOpen && "is-open")}
              aria-label={menuOpen ? "Close menu" : "Open full-screen menu"}
              aria-expanded={menuOpen}
              aria-controls="sectionMenuOverlay"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="header-menu-label-stage" aria-hidden="true">
                <span className={cn("header-menu-text", !menuOpen && "is-active")}>Menu</span>
                {isDesktop && canHover ? (
                  <span className={cn("header-menu-esc", menuOpen && "is-active")}>Esc</span>
                ) : (
                  <span className={cn("header-menu-text", menuOpen && "is-active")}>Close</span>
                )}
              </span>
              <span className="header-menu-circle" aria-hidden="true">
                <MenuIcon className={cn("hi-md menu-icon menu-icon-bars", !menuOpen && "is-active")} />
                <CancelIcon className={cn("hi-sm menu-icon menu-icon-close", menuOpen && "is-active")} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Top Page-Push Reveal Menu (Sits Behind .page-curtain, Unveiled as Page Drops) */}
      <div
        ref={overlayRef}
        id="sectionMenuOverlay"
        className={cn(
          "section-menu-overlay",
          menuOpen && "is-open",
          isCurtainNavigating && "is-navigating"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation and appearance menu"
        aria-hidden={!menuOpen}
      >
        <div ref={sheetRef} className="section-menu-sheet">
          <div ref={innerRef} className="section-menu-inner">
            <nav className="section-menu-list" aria-label="Sections">
              {NAV_SECTIONS.map((sec, idx) => {
                const isActive = activeSection === sec.id;
                const isChosen = chosenSection === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={sec.href}
                    draggable={false}
                    aria-label={`${sec.num} ${sec.title}`}
                    style={{ "--i": idx } as React.CSSProperties}
                    className={cn(
                      "section-menu-link",
                      isActive && "is-active",
                      isChosen && "is-chosen"
                    )}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(sec.id, { fromCurtain: true });
                    }}
                  >
                    <span className="section-menu-num" aria-hidden="true">{sec.num}</span>
                    <span className="section-menu-title" aria-hidden="true">
                      {Array.from(sec.title).map((char, ci) => (
                        <span
                          key={ci}
                          className="menu-roll-slot"
                          style={{ "--ci": ci } as React.CSSProperties}
                        >
                          <span className="menu-roll-enter">
                            <span className="menu-roll-char is-front">
                              {char === " " ? "\u00A0" : char}
                            </span>
                            <span className="menu-roll-char is-back">
                              {char === " " ? "\u00A0" : char}
                            </span>
                          </span>
                        </span>
                      ))}
                    </span>
                  </a>
                );
              })}
            </nav>

            <div className="section-menu-bar" aria-label="Appearance and actions">
              <div className="section-menu-accent-inline">
                <AccentPicker
                  accent={accent}
                  onSelect={setAccent}
                  canHover={canHover}
                  sacredUnlocked={sacredUnlocked}
                  onLockedClick={handleLockedGold}
                />
                <span className="section-menu-accent-name-stage">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.span
                      key={accent}
                      className="section-menu-accent-name"
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {ACCENT_META[accent].label}
                    </m.span>
                  </AnimatePresence>
                </span>
              </div>

              <div className="section-menu-actions">
                <button
                  type="button"
                  className="section-menu-util-btn"
                  aria-label="Toggle dark and light theme"
                  onClick={toggleTheme}
                >
                  <span className="section-menu-theme-stage" aria-hidden="true">
                    <SunIcon className={cn("hi-sm theme-icon", isDark && "is-active")} />
                    <MoonIcon className={cn("hi-sm theme-icon", !isDark && "is-active")} />
                  </span>
                  <span>{isDark ? "Dark" : "Light"}</span>
                </button>
                <span className="section-menu-sep" aria-hidden="true" />
                <button
                  type="button"
                  className="section-menu-util-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenModal();
                  }}
                >
                  <LayersIcon className="hi-sm" />
                  <span>Modal</span>
                </button>
                <button
                  type="button"
                  className={cn("section-menu-util-btn btn-top", launchingTop && "is-launching")}
                  onClick={() => triggerTopLaunch(true)}
                >
                  <ArrowUpIcon className="hi-sm" />
                  <span>Top</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive drag-up handle & tap-to-dismiss layer over the pushed-down website page */}
      <div
        ref={scrimRef}
        className={cn("page-curtain-scrim", menuOpen && "is-open")}
        role="button"
        tabIndex={menuOpen ? 0 : -1}
        aria-label="Drag up or tap to close menu"
        onPointerDown={handleScrimPointerDown}
        onPointerMove={handleScrimPointerMove}
        onPointerUp={(e) => finishScrimDrag(e, false)}
        onPointerCancel={(e) => finishScrimDrag(e, true)}
        onLostPointerCapture={(e) => finishScrimDrag(e, false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setMenuOpen(false);
          }
        }}
      />
    </>
  );
}
