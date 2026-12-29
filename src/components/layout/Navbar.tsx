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

      {/* Click-to-dismiss scrim over the pushed-down website page */}
      <div
        className={cn("page-curtain-scrim", menuOpen && "is-open")}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />
    </>
  );
}
