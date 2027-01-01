"use client";

import * as React from "react";
import { SACRED_RELICS, triggerSacredArchitectEvent } from "@/components/blueprint/EasterEggs";
import { SacredGlyph } from "@/components/ui/SacredGlyphs";
import { cn } from "@/lib/cn";

export interface FooterProps {
  onNavigate: (id: string) => void;
  hidden?: boolean;
}

export function Footer({ onNavigate, hidden }: FooterProps) {
  const footerRef = React.useRef<HTMLElement>(null);
  const year = new Date().getFullYear();
  const [relicStep, setRelicStep] = React.useState(0);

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

  return (
    <footer ref={footerRef} className="footer-reveal" hidden={hidden}>
      <div className="footer-reveal-inner">
        {/* True edge-to-edge monumental Google Sans wordmark */}
        <div className="footer-monument-wrap">
          <a
            href="#top"
            className="footer-monument"
            draggable={false}
            aria-label="Back to top — Blueprint.md"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("top");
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
