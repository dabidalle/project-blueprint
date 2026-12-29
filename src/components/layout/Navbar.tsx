"use client";

import * as React from "react";
import {
  ArrowRightIcon,
  ArrowUpIcon,
  CancelIcon,
  LayersIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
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
  isOpen,
  canHover,
}: {
  accent: AccentKey;
  onSelect: (next: AccentKey, event?: React.MouseEvent<HTMLElement>) => void;
  isOpen: boolean;
  canHover: boolean;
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
    ring.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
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
            data-tooltip={canHover ? meta.label : undefined}
            data-tooltip-swatch={canHover ? meta.swatch : undefined}
            aria-label={`${meta.label} accent`}
            aria-pressed={isActive}
            onClick={(e) => onSelect(key, e)}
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
  const { isDesktop, canHover } = useDevice();
  const [scrolled, setScrolled] = React.useState(false);
  const [launchingTop, setLaunchingTop] = React.useState(false);

  const progressRef = React.useRef<HTMLDivElement>(null);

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

      <header className={cn("site-header", scrolled && "is-scrolled")}>
        <nav className="site-header-inner" aria-label="Blueprint navigation">
          <div className="site-header-left">
            <a
              href="#top"
              className="nav-brand"
              draggable={false}
              onClick={(e) => {
                e.preventDefault();
                if (menuOpen) setMenuOpen(false);
                onNavigate("top", { fromCurtain: false });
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
              <span className="header-menu-label">{menuOpen ? "Close" : "Menu"}</span>
              <span className="header-menu-icon-stage" aria-hidden="true">
                <MenuIcon className={cn("hi-md menu-icon", !menuOpen && "is-active")} />
                <CancelIcon className={cn("hi-md menu-icon", menuOpen && "is-active")} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Unified Mobile-Optimized Full-Screen Menu (All Breakpoints) */}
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
        <div className="section-menu-inner">
          {/* Dedicated Top Bar with Explicit Close Button */}
          <div className="section-menu-topbar">
            <a
              href="#top"
              className="nav-brand"
              draggable={false}
              onClick={(e) => {
                e.preventDefault();
                onNavigate("top", { fromCurtain: true });
              }}
            >
              <span className="brand-wordmark">
                Blueprint<span className="brand-ext">.md</span>
              </span>
            </a>

            <button
              type="button"
              className="section-menu-close-btn"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              {isDesktop && canHover && (
                <span className="section-menu-esc" aria-hidden="true">
                  Esc
                </span>
              )}
              <span className="section-menu-close-circle" aria-hidden="true">
                <CancelIcon className="hi-sm" />
              </span>
            </button>
          </div>

          {/* Responsive Body: Compact Single Column on Mobile, Editorial 2-Col on Desktop */}
          <div className="section-menu-body">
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

            <aside className="section-menu-panel" aria-label="Appearance and actions">
              <div className="section-menu-card">
                <div className="section-menu-card-row">
                  <span className="section-menu-appearance-label">Theme</span>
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

                <div className="section-menu-card-divider" />

                <div className="section-menu-accent-block">
                  <div className="section-menu-card-row">
                    <span className="section-menu-appearance-label">Accent</span>
                    <span className="section-menu-accent-name">{ACCENT_META[accent].label}</span>
                  </div>
                  <AccentPicker
                    accent={accent}
                    onSelect={setAccent}
                    isOpen={menuOpen}
                    canHover={canHover}
                  />
                </div>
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
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
