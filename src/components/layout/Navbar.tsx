"use client";

import * as React from "react";
import {
  ArrowRightIcon,
  ArrowUpIcon,
  CancelIcon,
  LayersIcon,
  MenuIcon,
  MoonIcon,
  SlidersIcon,
  SunIcon,
} from "@/components/ui/Icons";
import { ACCENT_KEYS, ACCENT_META, type AccentKey, useTheme } from "@/components/providers";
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
  isOpen,
}: {
  accent: AccentKey;
  onSelect: (next: AccentKey) => void;
  isOpen: boolean;
}) {
  const ringRef = React.useRef<HTMLSpanElement>(null);
  const btnRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  const moveRing = React.useCallback((key: AccentKey, instant: boolean) => {
    const ring = ringRef.current;
    const btn = btnRefs.current[key];
    if (!ring || !btn || btn.offsetWidth <= 0 || btn.offsetHeight <= 0) return;
    if (instant) ring.classList.add("is-instant");
    ring.style.width = `${btn.offsetWidth}px`;
    ring.style.height = `${btn.offsetHeight}px`;
    ring.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
    ring.style.opacity = "1";
    if (instant) {
      void ring.offsetWidth;
      ring.classList.remove("is-instant");
    }
  }, []);

  React.useEffect(() => {
    moveRing(accent, false);
  }, [accent, moveRing]);

  React.useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => moveRing(accent, true));
    const onResize = () => moveRing(accent, true);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [accent, isOpen, moveRing]);

  return (
    <div className="accent-picker" role="group" aria-label="Brand accent color">
      <span ref={ringRef} className="accent-active-ring" aria-hidden="true" />
      {ACCENT_KEYS.map((key) => {
        const meta = ACCENT_META[key];
        const isActive = accent === key;
        return (
          <button
            key={key}
            ref={(el) => {
              btnRefs.current[key] = el;
            }}
            type="button"
            className={cn("accent-dot", isActive && "is-active")}
            data-set-accent={key}
            data-tooltip={meta.label}
            data-tooltip-swatch={meta.swatch}
            aria-label={`${meta.label} accent`}
            aria-pressed={isActive}
            onClick={() => onSelect(key)}
          />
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
  const [scrolled, setScrolled] = React.useState(false);
  const [popoverOpen, setPopoverOpen] = React.useState(false);
  const [launchingTop, setLaunchingTop] = React.useState(false);

  const progressRef = React.useRef<HTMLDivElement>(null);
  const navLinksWrapRef = React.useRef<HTMLDivElement>(null);
  const hoverPillRef = React.useRef<HTMLSpanElement>(null);
  const activePillRef = React.useRef<HTMLSpanElement>(null);
  const navBtnRefs = React.useRef<Record<string, HTMLAnchorElement | null>>({});
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const controlsBtnRef = React.useRef<HTMLButtonElement>(null);

  const moveNavPill = React.useCallback(
    (pillEl: HTMLSpanElement | null, target: HTMLAnchorElement | null, instant: boolean) => {
      if (!pillEl || !target || target.offsetWidth <= 0) return;
      if (instant) pillEl.classList.add("is-instant");
      pillEl.style.width = `${target.offsetWidth}px`;
      pillEl.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
      pillEl.style.opacity = "1";
      if (instant) {
        void pillEl.offsetWidth;
        pillEl.classList.remove("is-instant");
      }
    },
    []
  );

  // Sync active nav pill
  React.useEffect(() => {
    moveNavPill(activePillRef.current, navBtnRefs.current[activeSection] ?? null, false);
  }, [activeSection, moveNavPill]);

  React.useEffect(() => {
    const syncInstant = () =>
      moveNavPill(activePillRef.current, navBtnRefs.current[activeSection] ?? null, true);
    syncInstant();
    window.addEventListener("resize", syncInstant);
    if (document.fonts?.ready) {
      document.fonts.ready.then(syncInstant);
    }
    return () => window.removeEventListener("resize", syncInstant);
  }, [activeSection, moveNavPill]);

  // Scroll depth + GPU 2px progress hairline
  React.useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const sy = window.scrollY || window.pageYOffset || 0;
      setScrolled(sy > 24);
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
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll lock when full-screen curtain menu is open
  React.useEffect(() => {
    document.documentElement.classList.toggle("scroll-locked", menuOpen);
    return () => {
      document.documentElement.classList.remove("scroll-locked");
    };
  }, [menuOpen]);

  // Outside click / Escape / resize close

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!popoverOpen) return;
      const target = e.target as Node | null;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        controlsBtnRef.current &&
        !controlsBtnRef.current.contains(target)
      ) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (popoverOpen) setPopoverOpen(false);
        if (menuOpen) setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth < 1024 && popoverOpen) setPopoverOpen(false);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [popoverOpen, menuOpen, setMenuOpen]);

  const anyDesktopOpen = popoverOpen || menuOpen;
  const isDark = theme === "dark";

  const triggerTopLaunch = (fromCurtain: boolean) => {
    setLaunchingTop(true);
    setTimeout(() => setLaunchingTop(false), 480);
    setPopoverOpen(false);
    onNavigate("top", { fromCurtain });
  };

  return (
    <>
      <div className="nav-wrap">
        <div className="nav-bar-shell">
          <nav
            className={cn("nav-glass", scrolled && "is-scrolled")}
            aria-label="Blueprint navigation"
          >
            <div className="nav-progress-shell" aria-hidden="true">
              <div ref={progressRef} className="nav-progress-fill" />
            </div>

            <a
              href="#top"
              className="nav-brand"
              draggable={false}
              onClick={(e) => {
                e.preventDefault();
                setPopoverOpen(false);
                if (menuOpen) setMenuOpen(false);
                onNavigate("top", { fromCurtain: false });
              }}
            >
              <span className="brand-wordmark">
                Blueprint<span className="brand-ext">.md</span>
              </span>
            </a>

            <div
              ref={navLinksWrapRef}
              className="nav-links"
              onMouseLeave={() => {
                if (hoverPillRef.current) hoverPillRef.current.style.opacity = "0";
              }}
              onBlur={(e) => {
                if (!navLinksWrapRef.current?.contains(e.relatedTarget as Node | null)) {
                  if (hoverPillRef.current) hoverPillRef.current.style.opacity = "0";
                }
              }}
            >
              <span ref={hoverPillRef} className="nav-hover-pill" aria-hidden="true" />
              <span ref={activePillRef} className="nav-active-pill" aria-hidden="true" />
              {NAV_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <a
                    key={sec.id}
                    ref={(el) => {
                      navBtnRefs.current[sec.id] = el;
                    }}
                    href={`#${sec.id}`}
                    draggable={false}
                    className={cn("nav-link", isActive && "is-active")}
                    onMouseEnter={(e) => {
                      moveNavPill(
                        hoverPillRef.current,
                        e.currentTarget,
                        hoverPillRef.current?.style.opacity !== "1"
                      );
                    }}
                    onFocus={(e) => {
                      moveNavPill(
                        hoverPillRef.current,
                        e.currentTarget,
                        hoverPillRef.current?.style.opacity !== "1"
                      );
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      if (hoverPillRef.current) hoverPillRef.current.style.opacity = "0";
                      onNavigate(sec.id, { fromCurtain: false });
                    }}
                  >
                    {sec.shortLabel}
                  </a>
                );
              })}
            </div>

            <div className="nav-controls">
              <button
                ref={controlsBtnRef}
                type="button"
                className="btn btn-icon nav-controls-btn"
                aria-label={anyDesktopOpen ? "Close controls" : "Open appearance and quick controls"}
                aria-expanded={anyDesktopOpen}
                aria-controls="desktopControlsPopover"
                data-tooltip="Controls"
                onClick={() => {
                  if (menuOpen) {
                    setMenuOpen(false);
                    return;
                  }
                  setPopoverOpen((v) => !v);
                }}
              >
                <SlidersIcon className={cn("menu-icon", !anyDesktopOpen && "is-active")} />
                <CancelIcon className={cn("menu-icon", anyDesktopOpen && "is-active")} />
              </button>

              <button
                type="button"
                className="btn btn-icon nav-menu-btn"
                aria-label={menuOpen ? "Close section menu" : "Open section menu"}
                aria-expanded={menuOpen}
                aria-controls="sectionMenuOverlay"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <MenuIcon className={cn("menu-icon", !menuOpen && "is-active")} />
                <CancelIcon className={cn("menu-icon", menuOpen && "is-active")} />
              </button>
            </div>
          </nav>

          {/* Desktop Floating Frosted-Glass Controls Popover (sibling of .nav-glass — zero nested blur) */}
          <div
            ref={popoverRef}
            id="desktopControlsPopover"
            className={cn("controls-popover", popoverOpen && "is-open")}
            role="dialog"
            aria-label="Appearance and quick controls"
            aria-hidden={!popoverOpen}
          >
            <div className="controls-pop-section">
              <div className="controls-pop-row">
                <span className="controls-pop-label">Theme</span>
                <button
                  type="button"
                  className="btn btn-sm section-menu-theme-btn"
                  aria-label="Toggle dark and light theme"
                  onClick={toggleTheme}
                >
                  <span className="section-menu-theme-stage" aria-hidden="true">
                    <SunIcon className={cn("hi-sm theme-icon", isDark && "is-active")} />
                    <MoonIcon className={cn("hi-sm theme-icon", !isDark && "is-active")} />
                  </span>
                  <span>{isDark ? "Dark" : "Light"}</span>
                </button>
              </div>
            </div>

            <div className="controls-pop-section">
              <div className="controls-pop-row">
                <span className="controls-pop-label">Accent</span>
                <span className="controls-pop-val">{ACCENT_META[accent].label}</span>
              </div>
              <AccentPicker accent={accent} onSelect={setAccent} isOpen={popoverOpen} />
            </div>

            <div className="controls-pop-actions">
              <button
                type="button"
                className="btn btn-sm"
                aria-haspopup="dialog"
                onClick={() => {
                  setPopoverOpen(false);
                  onOpenModal();
                }}
              >
                <LayersIcon className="hi-sm" />
                <span>Modal Test</span>
              </button>
              <button
                type="button"
                className={cn("btn btn-sm btn-top", launchingTop && "is-launching")}
                onClick={() => triggerTopLaunch(false)}
              >
                <ArrowUpIcon className="hi-sm" />
                <span>Back to Top</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-sm controls-pop-index-btn"
              onClick={() => {
                setPopoverOpen(false);
                setMenuOpen(true);
              }}
            >
              <span>Full-Screen Index</span>
              <ArrowRightIcon className="hi-sm" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Curtain Section Menu (Mobile default + optional Desktop Full Index) */}
      <div
        id="sectionMenuOverlay"
        className={cn(
          "section-menu-overlay",
          menuOpen && "is-open",
          isCurtainNavigating && "is-navigating"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Section navigation"
        aria-hidden={!menuOpen}
      >
        <div className="section-menu-inner">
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
                  <span className="section-menu-left">
                    <span className="section-menu-num">{sec.num}</span>
                    <span className="section-menu-copy">
                      <span className="section-menu-title">{sec.title}</span>
                      <span className="section-menu-sub">{sec.subtitle}</span>
                    </span>
                  </span>
                  <span className="section-menu-right" aria-hidden="true">
                    <span className="section-menu-active-dot" />
                    <ArrowRightIcon className="section-menu-arrow" />
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="section-menu-footer">
            <div className="section-menu-appearance">
              <div className="section-menu-appearance-group">
                <span className="section-menu-appearance-label">Accent</span>
                <AccentPicker accent={accent} onSelect={setAccent} isOpen={menuOpen} />
              </div>

              <button
                type="button"
                className="btn btn-sm section-menu-theme-btn"
                aria-label="Toggle dark and light theme"
                onClick={toggleTheme}
              >
                <span className="section-menu-theme-stage" aria-hidden="true">
                  <SunIcon className={cn("hi-sm theme-icon", isDark && "is-active")} />
                  <MoonIcon className={cn("hi-sm theme-icon", !isDark && "is-active")} />
                </span>
                <span>{isDark ? "Dark" : "Light"}</span>
              </button>
            </div>

            <div className="section-menu-actions">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenModal();
                }}
              >
                <LayersIcon className="hi-sm" />
                <span>Modal Test</span>
              </button>
              <button
                type="button"
                className={cn("btn btn-sm btn-top", launchingTop && "is-launching")}
                onClick={() => triggerTopLaunch(true)}
              >
                <ArrowUpIcon className="hi-sm" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
