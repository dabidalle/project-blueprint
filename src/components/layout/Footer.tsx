"use client";

import * as React from "react";
import {
  ArrowUpIcon,
  DownloadIcon,
  MoonIcon,
  SunIcon,
} from "@/components/ui/Icons";
import { ACCENT_META, useTheme } from "@/components/providers";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { cn } from "@/lib/cn";

export interface FooterProps {
  completedChecks: number;
  totalChecks: number;
  onNavigate: (id: string, opts?: { fromCurtain?: boolean }) => void;
  onOpenModal?: () => void;
}

const FOOTER_LINKS = [
  { id: "section-1", label: "Mindset" },
  { id: "section-2", label: "Stack" },
  { id: "section-3", label: "Architecture" },
  { id: "section-4", label: "Design" },
  { id: "section-5", label: "Responsive" },
  { id: "section-6", label: "Code & API" },
  { id: "section-7", label: "Pre-Flight" },
];

export function Footer({
  completedChecks,
  totalChecks,
  onNavigate,
}: FooterProps) {
  const { theme, accent, toggleTheme } = useTheme();
  const [launching, setLaunching] = React.useState(false);
  const footerRef = React.useRef<HTMLElement>(null);
  const year = new Date().getFullYear();
  const isDark = theme === "dark";
  const accentInfo = ACCENT_META[accent];

  // Smooth scroll-linked reveal progress (--footer-p: 0 -> 1) as the curtain lifts
  React.useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.style.setProperty("--footer-p", "1");
      return;
    }

    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const fh = el.offsetHeight || 320;
      const docH = document.documentElement.scrollHeight;
      const remaining = Math.max(0, docH - (window.scrollY + window.innerHeight));
      const raw = 1 - remaining / Math.max(1, fh);
      const p = Math.max(0, Math.min(1, raw));
      el.style.setProperty("--footer-p", p.toFixed(4));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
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
          <nav className="footer-nav" aria-label="Footer sections">
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="footer-link"
                draggable={false}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id, { fromCurtain: false });
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="footer-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={(e) => toggleTheme(e)}
            >
              {isDark ? <SunIcon className="hi-sm" /> : <MoonIcon className="hi-sm" />}
              <span>{isDark ? "Light" : "Dark"}</span>
            </button>
            <a
              href="/PROJECT_BLUEPRINT.md"
              download="PROJECT_BLUEPRINT.md"
              className="btn btn-sm"
            >
              <DownloadIcon className="hi-sm" />
              <span>.md</span>
            </a>
            <button
              type="button"
              className={cn("btn btn-sm btn-top", launching && "is-launching")}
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
            Blueprint<span className="footer-monument-ext">.md</span>
          </a>
        </div>

        {/* Minimal bottom meta hairline */}
        <div className="container">
          <div className="footer-meta">
            <div className="footer-status-inline">
              <span className="status-pill-dot" aria-hidden="true" />
              <span>{isDark ? "Dark" : "Light"}</span>
              <span className="footer-meta-sep" aria-hidden="true">·</span>
              <span>{accentInfo.label}</span>
              <span className="footer-meta-sep" aria-hidden="true">·</span>
              <span className="tabular-nums">
                <MorphNumber value={completedChecks} numericValue={completedChecks} /> /{" "}
                <MorphNumber value={totalChecks} /> Ready
              </span>
            </div>

            <div className="footer-meta-right">
              <a
                href="/PROJECT_BLUEPRINT.md"
                target="_blank"
                rel="noreferrer"
                className="footer-source-link"
              >
                /PROJECT_BLUEPRINT.md
              </a>
              <span className="footer-meta-sep" aria-hidden="true">·</span>
              <span>© {year}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
