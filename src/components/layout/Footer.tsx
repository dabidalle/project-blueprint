"use client";

import * as React from "react";
import {
  ArrowUpIcon,
  DownloadIcon,
  MoonIcon,
  SunIcon,
} from "@/components/ui/Icons";
import { useTheme } from "@/components/providers";
import { SACRED_RELICS, triggerSacredArchitectEvent } from "@/components/blueprint/EasterEggs";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { NAV_SECTIONS } from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";

export interface FooterProps {
  activeSection: string;
  completedChecks: number;
  totalChecks: number;
  onNavigate: (id: string, opts?: { fromCurtain?: boolean }) => void;
  onOpenModal?: () => void;
}

export function Footer({
  activeSection,
  onNavigate,
}: FooterProps) {
  const { theme, toggleTheme } = useTheme();
  const [launching, setLaunching] = React.useState(false);
  const footerRef = React.useRef<HTMLElement>(null);
  const navRef = React.useRef<HTMLElement>(null);
  const navPillRef = React.useRef<HTMLSpanElement>(null);
  const navLinkRefs = React.useRef<Array<HTMLAnchorElement | null>>([]);
  const hasMountedPillRef = React.useRef(false);
  const activeSectionRef = React.useRef(activeSection);
  const year = new Date().getFullYear();
  const isDark = theme === "dark";
  const [relicStep, setRelicStep] = React.useState(0);

  React.useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  // Position sliding pill using layout-space offsets so ancestor scale(--footer-p) never drifts it
  const syncNavPill = React.useCallback((sectionId: string, instant: boolean) => {
    const pill = navPillRef.current;
    const idx = NAV_SECTIONS.findIndex((s) => s.id === sectionId);
    const target = idx >= 0 ? navLinkRefs.current[idx] : null;
    if (!pill || !target) return;
    const w = target.offsetWidth;
    const h = target.offsetHeight;
    if (w <= 0 || h <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${w}px`;
    pill.style.height = `${h}px`;
    pill.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  React.useLayoutEffect(() => {
    const instant = !hasMountedPillRef.current;
    hasMountedPillRef.current = true;
    syncNavPill(activeSection, instant);
  }, [activeSection, syncNavPill]);

  React.useEffect(() => {
    const reSync = () => syncNavPill(activeSectionRef.current, true);
    window.addEventListener("resize", reSync, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(reSync);
    }
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && navRef.current) {
      ro = new ResizeObserver(reSync);
      ro.observe(navRef.current);
    }
    return () => {
      window.removeEventListener("resize", reSync);
      ro?.disconnect();
    };
  }, [syncNavPill]);

  const handleRelicClick = (idx: number) => {
    if (idx === relicStep) {
      const next = relicStep + 1;
      if (next === SACRED_RELICS.length) {
        setRelicStep(0);
        triggerSacredArchitectEvent();
      } else {
        setRelicStep(next);
      }
    } else {
      setRelicStep(idx === 0 ? 1 : 0);
    }
  };

  // Smooth scroll-linked reveal progress (--footer-p: 0 -> 1) as the curtain lifts
  React.useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const curtainEl = document.querySelector<HTMLElement>(".page-curtain");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.style.setProperty("--footer-p", "1");
      return;
    }

    let fh = el.offsetHeight || 320;
    let docH = document.documentElement.scrollHeight;
    let prevP = -1;
    let rafId: number | null = null;

    const syncMetrics = () => {
      fh = el.offsetHeight || 320;
      docH = document.documentElement.scrollHeight;
    };

    const update = () => {
      rafId = null;
      const remaining = Math.max(0, docH - (window.scrollY + window.innerHeight));
      const raw = 1 - remaining / Math.max(1, fh);
      const p = Math.max(0, Math.min(1, raw));
      // Quantize to 4 decimals and skip DOM writes completely when unchanged (90% of page scroll)
      const q = Math.round(p * 10000) / 10000;
      if (q === prevP) return;
      prevP = q;

      el.style.setProperty("--footer-p", q.toFixed(4));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(update);
    };

    const handleResize = () => {
      syncMetrics();
      schedule();
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(el);
    if (curtainEl) ro.observe(curtainEl);

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleBackToTop = () => {
    setLaunching(true);
    setTimeout(() => setLaunching(false), 480);
    onNavigate("top", { fromCurtain: false });
  };

  return (
    <footer ref={footerRef} className="footer-reveal">
      <div className="footer-reveal-inner">
        {/* Top minimal bar: nav + compact controls */}
        <div className="footer-top container">
          <nav ref={navRef} className="footer-nav" aria-label="Footer sections">
            <span ref={navPillRef} className="sliding-pill" aria-hidden="true" />
            {NAV_SECTIONS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  ref={(el) => {
                    navLinkRefs.current[idx] = el;
                  }}
                  href={`#${item.id}`}
                  className={cn("footer-link", isActive && "is-active")}
                  aria-current={isActive ? "location" : undefined}
                  draggable={false}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id, { fromCurtain: false });
                  }}
                >
                  {item.shortLabel}
                </a>
              );
            })}
          </nav>

          <div className="footer-util-bar" role="group" aria-label="Footer controls">
            <button
              type="button"
              className="footer-util-btn"
              onClick={(e) => toggleTheme(e)}
            >
              {isDark ? <SunIcon className="hi-sm" /> : <MoonIcon className="hi-sm" />}
              <span>{isDark ? "Light" : "Dark"}</span>
            </button>
            <span className="footer-util-sep" aria-hidden="true" />
            <a
              href="/blueprint.md"
              download="blueprint.md"
              className="footer-util-btn"
            >
              <DownloadIcon className="hi-sm" />
              <span>.md</span>
            </a>
            <button
              type="button"
              className={cn("footer-util-btn btn-top", launching && "is-launching")}
              onClick={handleBackToTop}
            >
              <ArrowUpIcon className="hi-sm" />
              <span>Top</span>
            </button>
          </div>
        </div>

        {/* True edge-to-edge monumental Google Sans wordmark */}
        <div className="footer-monument-wrap">
          <a
            href="#top"
            className="footer-monument"
            draggable={false}
            aria-label="Back to top — Blueprint.md"
            onClick={(e) => {
              e.preventDefault();
              handleBackToTop();
            }}
          >
            <span className="footer-monument-main" aria-hidden="true">
              {"Blueprint".split("").map((ch, idx) => (
                <span
                  key={idx}
                  className="monument-slot"
                  style={{ "--char-i": idx } as React.CSSProperties}
                >
                  <span className="monument-char is-front">{ch}</span>
                  <span className="monument-char is-back">{ch}</span>
                </span>
              ))}
            </span>
            <span className="footer-monument-ext" aria-hidden="true">
              {".md".split("").map((ch, idx) => (
                <span
                  key={idx}
                  className="monument-slot"
                  style={{ "--char-i": idx + 9 } as React.CSSProperties}
                >
                  <span className="monument-char is-front">{ch}</span>
                  <span className="monument-char is-back">{ch}</span>
                </span>
              ))}
            </span>
          </a>
        </div>

        {/* Minimal bottom meta hairline */}
        <div className="container">
          <div className="footer-meta">
            <div className="footer-relics" aria-label="Hidden relics">
              {SACRED_RELICS.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  className={cn("footer-relic-btn", idx < relicStep && "is-lit")}
                  title={r.name}
                  aria-label={r.name}
                  onClick={() => handleRelicClick(idx)}
                >
                  <SacredGlyph id={r.id} className="footer-relic-svg" strokeWidth={2.2} />
                </button>
              ))}
            </div>

            <div className="footer-meta-links">
              <a
                href="https://hosnie.scarabix.org"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-hosnie"
                aria-label="HOSNIE — hosnie.scarabix.org"
              >
                <span className="footer-hosnie-word" aria-hidden="true">
                  {"HOSNIE".split("").map((char, i) => (
                    <span
                      key={i}
                      className="footer-hosnie-slot"
                      style={{ "--ci": i } as React.CSSProperties}
                    >
                      <span className="footer-hosnie-char is-front">{char}</span>
                      <span className="footer-hosnie-char is-back">{char}</span>
                    </span>
                  ))}
                </span>
                <span className="footer-hosnie-cartouche-slot" aria-hidden="true">
                  <SacredGlyph
                    id="cartouche-horizontal"
                    className="footer-hosnie-cartouche is-front"
                  />
                  <SacredGlyph
                    id="cartouche-horizontal"
                    className="footer-hosnie-cartouche is-back"
                  />
                </span>
              </a>
              <span className="footer-meta-sep footer-meta-sep-desktop" aria-hidden="true">·</span>
              <div className="footer-meta-sub">
                <a
                  href="/blueprint.md"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-source-link"
                >
                  /blueprint.md
                </a>
                <span className="footer-meta-sep" aria-hidden="true">·</span>
                <span>© {year}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
