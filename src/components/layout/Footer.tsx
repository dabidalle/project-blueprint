"use client";

import * as React from "react";
import {
  ArrowUpIcon,
  CheckCircleIcon,
  DownloadIcon,
  LayersIcon,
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
  onOpenModal: () => void;
}

const FOOTER_LINKS = [
  { id: "section-1", label: "01 Mindset" },
  { id: "section-5", label: "05 Responsive" },
  { id: "section-2", label: "02 Stack" },
  { id: "section-6", label: "06 Code & API" },
  { id: "section-3", label: "03 Architecture" },
  { id: "section-7", label: "07 Pre-Flight" },
  { id: "section-4", label: "04 Design" },
  { id: "top", label: "Overview" },
];

export function Footer({
  completedChecks,
  totalChecks,
  onNavigate,
  onOpenModal,
}: FooterProps) {
  const { theme, accent, toggleTheme } = useTheme();
  const [launching, setLaunching] = React.useState(false);
  const year = new Date().getFullYear();
  const isDark = theme === "dark";
  const accentInfo = ACCENT_META[accent];

  const handleBackToTop = () => {
    setLaunching(true);
    setTimeout(() => setLaunching(false), 480);
    onNavigate("top", { fromCurtain: false });
  };

  return (
    <footer className="footer-shell">
      <div className="footer-card">
        <div className="footer-grid">
          <div>
            <a
              href="#top"
              className="nav-brand"
              draggable={false}
              onClick={(e) => {
                e.preventDefault();
                onNavigate("top", { fromCurtain: false });
              }}
            >
              <span className="brand-wordmark">
                Blueprint<span className="brand-ext">.md</span>
              </span>
            </a>
            <p className="footer-brand-desc">
              Master engineering standards, Next.js App Router architecture, and high-contrast
              minimalist UI/UX system—built to drop straight into any new repository.
            </p>
            <div className="footer-status-row">
              <span className="status-pill">
                <span className="status-pill-dot" aria-hidden="true" />
                <span>Theme: {isDark ? "Dark" : "Light"}</span>
              </span>
              <span className="status-pill">
                {accentInfo.isSecondary ? "Secondary: " : "Accent: "}
                {accentInfo.label}
              </span>
            </div>
          </div>

          <div>
            <h4 className="footer-col-title">Sections</h4>
            <div className="footer-nav-grid">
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
            </div>
          </div>

          <div>
            <h4 className="footer-col-title">Controls</h4>
            <div className="footer-actions">
              <button
                type="button"
                className={cn("btn btn-sm btn-top", launching && "is-launching")}
                onClick={handleBackToTop}
              >
                <ArrowUpIcon className="hi-sm" />
                <span>Back to Top</span>
              </button>
              <button type="button" className="btn btn-sm" onClick={toggleTheme}>
                {isDark ? <SunIcon className="hi-sm" /> : <MoonIcon className="hi-sm" />}
                <span>Switch Theme</span>
              </button>
              <button
                type="button"
                className="btn btn-sm"
                aria-haspopup="dialog"
                onClick={onOpenModal}
              >
                <LayersIcon className="hi-sm" />
                <span>Modal Test</span>
              </button>
              <a
                href="/PROJECT_BLUEPRINT.md"
                download="PROJECT_BLUEPRINT.md"
                className="btn btn-sm"
              >
                <DownloadIcon className="hi-sm" />
                <span>Download .md</span>
              </a>
              <span className="status-pill">
                <CheckCircleIcon className="hi-xs" />
                <span className="tabular-nums">
                  <MorphNumber value={completedChecks} numericValue={completedChecks} /> /{" "}
                  <MorphNumber value={totalChecks} /> Ready
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="footer-meta">
          <span>
            Source:{" "}
            <a
              href="/PROJECT_BLUEPRINT.md"
              target="_blank"
              rel="noreferrer"
              className="inline code-wrap"
              style={{ textDecoration: "none" }}
            >
              /PROJECT_BLUEPRINT.md
            </a>
          </span>
          <span>pnpm Exclusive · Latest Stable Dependencies · © {year}</span>
        </div>
      </div>
    </footer>
  );
}
