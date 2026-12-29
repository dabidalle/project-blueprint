"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowUpIcon,
  CancelIcon,
  LayersIcon,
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
}: {
  accent: AccentKey;
  onSelect: (next: AccentKey, event?: React.MouseEvent<HTMLElement>) => void;
  canHover: boolean;
}) {
  return (
    <div className="accent-picker" role="group" aria-label="Brand accent color">
      {ACCENT_KEYS.map((key) => {
        const meta = ACCENT_META[key];
        const isActive = accent === key;
        return (
          <button
            key={key}
            type="button"
            className={cn("accent-chip", isActive && "is-active")}
            data-set-accent={key}
            data-tooltip={canHover ? meta.label : undefined}
            data-tooltip-swatch={canHover ? meta.swatch : undefined}
            aria-label={`${meta.label} accent`}
            aria-pressed={isActive}
            onClick={(e) => onSelect(key, e)}
          >
            <span className="accent-chip-check" aria-hidden="true">
              <TickIcon className="hi-xs" />
            </span>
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
  const { theme, accent, toggleTheme, setAccent } = useTheme();
  const { isDesktop, canHover } = useDevice();
  const [scrolled, setScrolled] = React.useState(false);
  const [launchingTop, setLaunchingTop] = React.useState(false);

  const progressRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const dragCleanupTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = React.useRef<{
    pointerId: number;
    startY: number;
    lastY: number;
    lastTime: number;
    velocity: number;
    pushH: number;
    lastDy: number;
    moved: boolean;
    rafId: number;
    curtainEl: HTMLElement | null;
    sheetEl: HTMLElement | null;
    scrimEl: HTMLDivElement | null;
  } | null>(null);

  const handleScrimPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!menuOpen || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (dragCleanupTimerRef.current) {
      clearTimeout(dragCleanupTimerRef.current);
      dragCleanupTimerRef.current = null;
    }
    const rawPush = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--menu-push-h")
    );
    const pushH = Number.isFinite(rawPush) && rawPush > 0 ? rawPush : 420;
    const curtainEl = document.querySelector<HTMLElement>(".page-curtain");
    const sheetEl = innerRef.current?.parentElement ?? null;
    const scrimEl = e.currentTarget;

    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocity: 0,
      pushH,
      lastDy: 0,
      moved: false,
      rafId: 0,
      curtainEl,
      sheetEl,
      scrimEl,
    };

    try {
      scrimEl.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture errors
    }
    curtainEl?.classList.add("is-menu-dragging");
    sheetEl?.classList.add("is-menu-dragging");
    scrimEl.classList.add("is-dragging");
  };

  const handleScrimPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    const instVel = (e.clientY - drag.lastY) / dt;
    drag.velocity = drag.velocity * 0.6 + instVel * 0.4;
    drag.lastY = e.clientY;
    drag.lastTime = now;

    const rawDy = e.clientY - drag.startY;
    if (Math.abs(rawDy) > 5) drag.moved = true;

    // 1:1 upward pull, soft asymptotic rubber-band downward
    const dy =
      rawDy < 0
        ? Math.max(-drag.pushH, rawDy)
        : (32 * rawDy) / (rawDy + 120);
    drag.lastDy = dy;

    if (!drag.rafId) {
      drag.rafId = requestAnimationFrame(() => {
        const d = dragRef.current;
        if (!d) return;
        d.rafId = 0;
        const nextY = Math.max(0, d.pushH + d.lastDy);
        const progress = Math.min(1, Math.max(0, nextY / d.pushH));
        const threshold = Math.min(64, d.pushH * 0.18);
        const armed = d.lastDy <= -threshold;

        if (d.curtainEl) {
          d.curtainEl.style.transform = `translate3d(0, ${nextY.toFixed(1)}px, 0)`;
        }
        if (d.scrimEl) {
          d.scrimEl.style.transform = `translate3d(0, ${d.lastDy.toFixed(1)}px, 0)`;
          d.scrimEl.classList.toggle("is-armed", armed);
        }
        if (d.sheetEl) {
          const lift = (1 - progress) * -16;
          d.sheetEl.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0)`;
          d.sheetEl.style.opacity = `${(0.25 + progress * 0.75).toFixed(3)}`;
        }
      });
    }
  };

  const finishScrimDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (drag.rafId) cancelAnimationFrame(drag.rafId);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if already released
    }

    const { curtainEl, sheetEl, scrimEl, lastDy, pushH, moved, velocity } = drag;
    const threshold = Math.min(64, pushH * 0.18);
    const shouldClose = !cancelled && (!moved || lastDy <= -threshold || velocity < -0.28);

    // Re-enable smooth CSS transitions & flush style so browser interpolates from exact release Y
    curtainEl?.classList.remove("is-menu-dragging");
    sheetEl?.classList.remove("is-menu-dragging");
    scrimEl?.classList.remove("is-dragging", "is-armed");
    if (curtainEl) void curtainEl.offsetHeight;

    if (shouldClose) {
      if (curtainEl) curtainEl.style.transform = "translate3d(0, 0, 0)";
      if (scrimEl) {
        scrimEl.style.transform = `translate3d(0, ${(-pushH).toFixed(1)}px, 0)`;
        scrimEl.style.opacity = "0";
      }
      if (sheetEl) {
        sheetEl.style.transform = "";
        sheetEl.style.opacity = "";
      }
      setMenuOpen(false);
      dragCleanupTimerRef.current = setTimeout(() => {
        dragCleanupTimerRef.current = null;
        if (curtainEl) curtainEl.style.transform = "";
        if (scrimEl) {
          scrimEl.style.transform = "";
          scrimEl.style.opacity = "";
        }
      }, 540);
    } else {
      if (curtainEl) curtainEl.style.transform = "";
      if (scrimEl) scrimEl.style.transform = "";
      if (sheetEl) {
        sheetEl.style.transform = "";
        sheetEl.style.opacity = "";
      }
    }
  };

  // Measure real revealed menu height so .page-curtain drops by the exact amount
  React.useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const syncHeight = () => {
      const vh = window.innerHeight || 800;
      const peek = window.innerWidth < 768 ? 48 : 96;
      const natural = Math.ceil(el.scrollHeight || el.getBoundingClientRect().height || 420);
      const pushH = Math.min(natural, Math.max(300, vh - peek));
      document.documentElement.style.setProperty("--menu-push-h", `${pushH}px`);
    };
    syncHeight();
    const raf = requestAnimationFrame(syncHeight);
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    window.addEventListener("resize", syncHeight, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", syncHeight);
    };
  }, [menuOpen]);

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
    return () => {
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
            <a
              href="#top"
              className="nav-brand"
              draggable={false}
              onClick={(e) => {
                e.preventDefault();
                onNavigate("top", { fromCurtain: menuOpen });
              }}
            >
              <span className="brand-wordmark">
                Blueprint<span className="brand-ext">.md</span>
              </span>
            </a>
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
        <div className="section-menu-sheet">
          <div ref={innerRef} className="section-menu-inner">
            <nav className="section-menu-list" aria-label="Jump to section">
              {NAV_SECTIONS.map((sec, idx) => {
                const isActive = activeSection === sec.id;
                const isChosen = chosenSection === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    draggable={false}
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
                    <span className="section-menu-num">{sec.num}</span>
                    <span className="section-menu-title">{sec.title}</span>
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
