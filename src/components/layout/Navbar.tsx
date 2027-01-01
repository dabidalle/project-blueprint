"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowUpIcon,
  CancelIcon,
  LayersIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
} from "@/components/ui/Icons";
import {
  ACCENT_META,
  useDevice,
  useTheme,
} from "@/components/providers";
import { NAV_SECTIONS } from "@/lib/blueprint-data";
import { triggerSacredArchitectEvent } from "@/components/blueprint/EasterEggs";
import { AccentPicker } from "@/components/ui/AccentPicker";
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

interface Spring {
  from: number;
  velocity: number;
  target: number;
}
interface Glide extends Spring {
  animations: Animation[];
}
type MenuFrame = { transform: string; opacity?: string };

const SPRING_RATE = 20.5;

/** Position and speed of a critically damped spring after `time` seconds. */
function springAt({ from, velocity, target }: Spring, time: number) {
  const offset = from - target;
  const pull = velocity + SPRING_RATE * offset;
  const decay = Math.exp(-SPRING_RATE * time);
  return {
    y: target + (offset + pull * time) * decay,
    v: (pull - SPRING_RATE * (offset + pull * time)) * decay,
  };
}

const shift = (y: number) => `translate3d(0, ${y.toFixed(2)}px, 0)`;

export function Navbar({
  activeSection,
  onNavigate,
  onOpenModal,
  menuOpen,
  setMenuOpen,
  chosenSection,
  isCurtainNavigating,
}: NavbarProps) {
  const { theme, accent, toggleTheme } = useTheme();
  const { isDesktop, canHover } = useDevice();

  const [scrolled, setScrolled] = React.useState(false);
  const [launchingTop, setLaunchingTop] = React.useState(false);
  const logoTapRef = React.useRef<{ count: number; lastTs: number }>({ count: 0, lastTs: 0 });

  const progressRef = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLElement>(null);
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const counterRef = React.useRef<HTMLDivElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const scrimRef = React.useRef<HTMLDivElement>(null);

  // The page drops by `y` and the menu is unveiled above it. The spring is solved up front and
  // handed to the browser as keyframes, so the motion stays smooth while the main thread is busy.
  const menuRef = React.useRef({
    y: 0,
    pushH: 420,
    coverH: 0,
    open: false,
    glide: null as Glide | null,
    page: [] as HTMLElement[],
    dragging: false,
    pointerId: -1,
    startY: 0,
    startMenuY: 0,
    lastPointerY: 0,
    lastPointerTs: 0,
    releaseVel: 0,
    moved: false,
  });

  const measureMenu = React.useCallback(() => {
    const s = menuRef.current;
    const vh = window.innerHeight || 800;
    const peek = window.innerWidth < 768 ? 48 : 96;
    const natural = innerRef.current?.offsetHeight || 420;
    s.coverH = overlayRef.current?.offsetHeight || vh;
    s.pushH = Math.min(natural, Math.max(300, vh - peek));
    if (sheetRef.current) sheetRef.current.style.maxHeight = `${s.pushH}px`;
  }, []);

  /** What moves, and how each part looks when the page has dropped by `y`. */
  const menuLayers = React.useCallback(() => {
    const s = menuRef.current;
    const layers: { el: HTMLElement; at: (y: number) => MenuFrame }[] = [];
    const add = (el: HTMLElement | null, at: (y: number) => MenuFrame) => {
      if (el) layers.push({ el, at });
    };
    const drop = (y: number) => ({ transform: shift(y) });
    // The cover slides down with the page while its content is held still, which clips the menu
    // at the page's edge without having to clip the page itself.
    add(overlayRef.current, (y) => ({ transform: shift(y - s.coverH) }));
    add(counterRef.current, (y) => {
      const progress = Math.min(1, Math.max(0, y / s.pushH));
      return {
        transform: shift(s.coverH - y - (1 - progress) * 16),
        opacity: progress.toFixed(3),
      };
    });
    add(scrimRef.current, drop);
    for (const el of s.page) add(el, drop);
    return layers;
  }, []);

  const paintMenu = React.useCallback(
    (y: number) => {
      menuRef.current.y = y;
      for (const { el, at } of menuLayers()) Object.assign(el.style, at(y));
    },
    [menuLayers]
  );

  const setMenuLive = React.useCallback((live: boolean) => {
    const s = menuRef.current;
    if (live && !s.page.length) {
      s.page = Array.from(
        document.querySelectorAll<HTMLElement>(".page-curtain, .footer-reveal:not([hidden])")
      );
    }
    for (const el of [headerRef.current, overlayRef.current, scrimRef.current, ...s.page]) {
      el?.toggleAttribute("data-menu-live", live);
    }
    if (!live) {
      for (const el of s.page) el.style.removeProperty("transform");
      s.page = [];
    }
  }, []);

  /** Freezes the menu where it is right now and returns its speed in px/s. */
  const holdMenu = React.useCallback(() => {
    const s = menuRef.current;
    const glide = s.glide;
    if (!glide) return 0;
    s.glide = null;
    const time = Number(glide.animations[0]?.currentTime ?? 0) / 1000;
    const { y, v } = springAt(glide, time);
    paintMenu(Math.max(0, y));
    for (const animation of glide.animations) animation.cancel();
    return v;
  }, [paintMenu]);

  const glideMenu = React.useCallback(
    (open: boolean, velocity?: number) => {
      const s = menuRef.current;
      const held = holdMenu();
      s.open = open;
      if (!s.coverH) measureMenu();
      setMenuLive(true);

      const target = open ? s.pushH : 0;
      const settle = () => {
        s.glide = null;
        paintMenu(target);
        if (!open) setMenuLive(false);
      };
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        Math.abs(s.y - target) < 0.5
      ) {
        settle();
        return;
      }

      const spring = { from: s.y, velocity: velocity ?? held, target };
      const path = [s.y];
      for (let i = 1; i < 90; i++) {
        const { y, v } = springAt(spring, i / 60);
        // Closing never overshoots above the top of the viewport
        if ((Math.abs(y - target) < 0.35 && Math.abs(v) < 8) || (!open && y <= 0)) break;
        path.push(y);
      }
      path.push(target);

      const animations = menuLayers().map(({ el, at }) =>
        el.animate(path.map(at), { duration: ((path.length - 1) / 60) * 1000, fill: "both" })
      );
      s.glide = { ...spring, animations };
      animations[0].onfinish = () => {
        settle();
        for (const animation of animations) animation.cancel();
      };
    },
    [holdMenu, measureMenu, menuLayers, paintMenu, setMenuLive]
  );

  // Glide whenever menuOpen toggles (button, Esc, or section jump)
  React.useLayoutEffect(() => {
    const s = menuRef.current;
    if (menuOpen === s.open) return;
    s.dragging = false;
    glideMenu(menuOpen);
  }, [menuOpen, glideMenu]);

  // Measure ahead of time, so a tap on the button never has to wait for layout
  React.useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const sync = () => {
      const s = menuRef.current;
      if (s.dragging || s.glide) return;
      measureMenu();
      if (s.open) paintMenu(s.pushH);
    };
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [measureMenu, paintMenu]);

  const handleScrimPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!menuOpen) return;
    // Desktop mouse: clean click-outside-to-close only (no drag gesture)
    if (e.pointerType === "mouse") {
      if (e.button === 0) setMenuOpen(false);
      return;
    }
    const s = menuRef.current;
    // Catch the menu mid-flight
    holdMenu();
    s.dragging = true;
    s.pointerId = e.pointerId;
    s.startY = e.clientY;
    s.startMenuY = s.y > 0 ? s.y : s.pushH;
    s.lastPointerY = e.clientY;
    s.lastPointerTs = performance.now();
    s.releaseVel = 0;
    s.moved = false;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture errors
    }
    e.currentTarget.classList.add("is-dragging");
  };

  const handleScrimPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = menuRef.current;
    if (!s.dragging || s.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dtSec = Math.max(0.001, (now - s.lastPointerTs) / 1000);
    const instVel = (e.clientY - s.lastPointerY) / dtSec; // px/s
    s.releaseVel = s.releaseVel * 0.55 + instVel * 0.45;
    s.lastPointerY = e.clientY;
    s.lastPointerTs = now;

    const rawDy = e.clientY - s.startY;
    if (Math.abs(rawDy) > 5) s.moved = true;

    const rawY = s.startMenuY + rawDy;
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

    const closerToTop = nextY < s.pushH * 0.5;
    const flickingUp = s.releaseVel < -400;
    paintMenu(nextY);
    e.currentTarget.classList.toggle("is-armed", closerToTop || flickingUp);
  };

  const finishScrimDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = menuRef.current;
    e.currentTarget.classList.remove("is-dragging", "is-armed");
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
      glideMenu(false, clampedVel);
      setMenuOpen(false);
    } else {
      glideMenu(true, clampedVel);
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
        ref={headerRef}
        className={cn(
          "site-header",
          scrolled && "is-scrolled",
          menuOpen && "is-menu-open"
        )}
      >
        {/* Progressive blur: each layer blurs more and stops sooner, so there is no edge */}
        <div className="header-blur" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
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
        <div ref={counterRef} className="section-menu-counter">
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
                        {canHover
                          ? Array.from(sec.title).map((char, ci) => (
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
                            ))
                          : sec.title}
                      </span>
                    </a>
                  );
                })}
              </nav>

              <div className="section-menu-bar" aria-label="Appearance and actions">
                <div className="section-menu-accent-inline">
                  <AccentPicker />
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
