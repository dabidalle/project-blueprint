"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  CopyIcon,
  DownloadIcon,
  LockIcon,
  MoonIcon,
  SunIcon,
  TickIcon,
} from "@/components/ui/Icons";
import {
  ACCENT_KEYS,
  ACCENT_META,
  useDevice,
  useTheme,
} from "@/components/providers";
import { useToast } from "@/components/ui/Toast";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { cn } from "@/lib/cn";

type HeroTabId = "spec" | "quickstart" | "controls";

const HERO_TABS: Array<{ id: HeroTabId; label: string }> = [
  { id: "spec", label: "Spec" },
  { id: "quickstart", label: "Quick-Start" },
  { id: "controls", label: "Controls" },
];

const QUICKSTART_CMD =
  "pnpm create next-app@latest my-app --ts --tailwind --app --src-dir";

export interface HeroBlueprintCardProps {
  rawBlueprintMd: string;
  copiedKey: string | null;
  onCopy: (key: string, text: string, toastMsg: string) => void;
}

export function HeroBlueprintCard({
  rawBlueprintMd,
  copiedKey,
  onCopy,
}: HeroBlueprintCardProps) {
  const { theme, accent, sacredUnlocked, toggleTheme, setAccent } = useTheme();
  const { canHover } = useDevice();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = React.useState<HeroTabId>("spec");
  const [dir, setDir] = React.useState<1 | -1>(1);

  const pillRef = React.useRef<HTMLSpanElement>(null);
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const shellRef = React.useRef<HTMLDivElement>(null);
  const heightTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSwitchingRef = React.useRef(false);

  const mdLines = React.useMemo(
    () => rawBlueprintMd.replace(/\n$/, "").split("\n").length,
    [rawBlueprintMd]
  );

  const syncPill = React.useCallback((id: HeroTabId, instant: boolean) => {
    const pill = pillRef.current;
    const btn = tabRefs.current[id];
    if (!pill || !btn || btn.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.height = `${btn.offsetHeight}px`;
    pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  React.useEffect(() => {
    syncPill(activeTab, true);
    const onResize = () => syncPill(activeTab, true);
    window.addEventListener("resize", onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => syncPill(activeTab, true));
    }
    return () => {
      window.removeEventListener("resize", onResize);
      if (heightTimerRef.current) clearTimeout(heightTimerRef.current);
    };
  }, [activeTab, syncPill]);

  const handleSelectTab = (next: HeroTabId) => {
    if (next === activeTab) return;
    const prevIdx = HERO_TABS.findIndex((t) => t.id === activeTab);
    const nextIdx = HERO_TABS.findIndex((t) => t.id === next);
    setDir(nextIdx > prevIdx ? 1 : -1);

    if (heightTimerRef.current) clearTimeout(heightTimerRef.current);
    const shell = shellRef.current;
    if (shell) {
      shell.style.height = `${Math.round(shell.getBoundingClientRect().height)}px`;
      void shell.offsetHeight;
      isSwitchingRef.current = true;
    }
    setActiveTab(next);
    syncPill(next, false);
  };

  const handlePaneMount = React.useCallback((node: HTMLDivElement | null) => {
    if (!node || !isSwitchingRef.current) return;
    const shell = shellRef.current;
    if (!shell) return;
    const nextH = Math.round(node.offsetHeight);
    if (nextH > 0) {
      shell.style.height = `${nextH}px`;
      if (heightTimerRef.current) clearTimeout(heightTimerRef.current);
      heightTimerRef.current = setTimeout(() => {
        shell.style.removeProperty("height");
        isSwitchingRef.current = false;
        heightTimerRef.current = null;
      }, 360);
    }
  }, []);

  const isDark = theme === "dark";

  return (
    <aside className="hero-manifest hero-stagger hero-d2" aria-label="Interactive blueprint panel">
      <div className="hero-manifest-head">
        <div className="tab-group hero-card-tabs" role="tablist" aria-label="Blueprint card views">
          <span ref={pillRef} className="sliding-pill" aria-hidden="true" />
          {HERO_TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={cn("tab-btn", activeTab === t.id && "is-active")}
              onClick={() => handleSelectTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="hero-card-actions">
          <button
            type="button"
            className={cn("btn btn-sm", copiedKey === "raw-md" && "btn-copied")}
            onClick={() =>
              onCopy("raw-md", rawBlueprintMd, "Copied full blueprint.md")
            }
          >
            {copiedKey === "raw-md" ? (
              <>
                <TickIcon className="hi-sm" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <CopyIcon className="hi-sm" />
                <span>Copy .md</span>
              </>
            )}
          </button>
          <a
            href="/blueprint.md"
            download="blueprint.md"
            className="btn btn-icon"
            aria-label="Download blueprint.md"
            data-tooltip={canHover ? "Download .md" : undefined}
          >
            <DownloadIcon className="hi-sm" />
          </a>
        </div>
      </div>

      <div ref={shellRef} className="hero-card-body-shell">
        <div className="hero-card-measure">
          <AnimatePresence mode="popLayout" initial={false}>
            {activeTab === "spec" && (
              <m.div
                key="spec"
                ref={handlePaneMount}
                initial={{ opacity: 0, x: dir * 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  x: dir * -10,
                  filter: "blur(5px)",
                  transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <dl className="hero-spec-list">
                  <div className="hero-spec-row">
                    <dt>File</dt>
                    <dd className="font-mono tabular-nums">
                      blueprint.md · <MorphNumber value={mdLines} animateOnMount={false} /> lines
                    </dd>
                  </div>
                  <div className="hero-spec-row">
                    <dt>Stack</dt>
                    <dd>Next.js App Router · TS</dd>
                  </div>
                  <div className="hero-spec-row">
                    <dt>Packages</dt>
                    <dd>pnpm · @latest</dd>
                  </div>
                  <div className="hero-spec-row">
                    <dt>Data</dt>
                    <dd>Neon · Prisma · Redis</dd>
                  </div>
                  <div className="hero-spec-row">
                    <dt>Typefaces</dt>
                    <dd>Google Sans · LINE Seed · JetBrains Mono</dd>
                  </div>
                </dl>
              </m.div>
            )}

            {activeTab === "quickstart" && (
              <m.div
                key="quickstart"
                ref={handlePaneMount}
                className="hero-card-pane"
                initial={{ opacity: 0, x: dir * 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  x: dir * -10,
                  filter: "blur(5px)",
                  transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="hero-qs-note">
                  Scaffold a fresh repo, drop{" "}
                  <code className="inline">blueprint.md</code> into the root, and let your
                  coding agent enforce every rule verbatim.
                </p>
                <div className="hero-qs-cmd">
                  <code className="select-text">{QUICKSTART_CMD}</code>
                </div>
                <div className="hero-qs-actions">
                  <button
                    type="button"
                    className={cn("btn btn-sm btn-accent", copiedKey === "qs-cmd" && "btn-copied")}
                    onClick={() =>
                      onCopy("qs-cmd", QUICKSTART_CMD, "Copied scaffold command")
                    }
                  >
                    {copiedKey === "qs-cmd" ? (
                      <>
                        <TickIcon className="hi-sm" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="hi-sm" />
                        <span>Copy Command</span>
                      </>
                    )}
                  </button>
                  <a
                    href="/blueprint.md"
                    download="blueprint.md"
                    className="btn btn-sm"
                  >
                    <DownloadIcon className="hi-sm" />
                    <span>Download .md</span>
                  </a>
                </div>
              </m.div>
            )}

            {activeTab === "controls" && (
              <m.div
                key="controls"
                ref={handlePaneMount}
                className="hero-card-pane"
                initial={{ opacity: 0, x: dir * 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  x: dir * -10,
                  filter: "blur(5px)",
                  transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
                }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="hero-ctrl-row">
                  <span className="section-menu-appearance-label">Theme</span>
                  <button
                    type="button"
                    className="btn btn-sm section-menu-theme-btn"
                    aria-label="Toggle dark and light theme"
                    onClick={(e) => toggleTheme(e)}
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
                  <div className="hero-ctrl-row">
                    <span className="section-menu-appearance-label">Accent</span>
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
                  <div className="accent-picker" role="group" aria-label="Brand accent color">
                    {ACCENT_KEYS.map((key) => {
                      const meta = ACCENT_META[key];
                      const isLocked = key === "gold" && !sacredUnlocked;
                      const isActive = accent === key && !isLocked;
                      return (
                        <button
                          key={key}
                          type="button"
                          className={cn(
                            "accent-chip",
                            isActive && "is-active",
                            isLocked && "is-locked"
                          )}
                          data-set-accent={key}
                          data-tooltip={
                            canHover
                              ? isLocked
                                ? "Locked · Align the 4 relics (𓂀 𓋹 𓆣 𓆃)"
                                : meta.label
                              : undefined
                          }
                          data-tooltip-swatch={canHover ? meta.swatch : undefined}
                          aria-label={
                            isLocked
                              ? "Champagne Gold (Locked — align the 4 relics)"
                              : `${meta.label} accent`
                          }
                          aria-pressed={isActive}
                          aria-disabled={isLocked || undefined}
                          onClick={(e) => {
                            if (isLocked) {
                              const btn = e.currentTarget;
                              btn.classList.remove("is-locked-shake");
                              void btn.offsetWidth;
                              btn.classList.add("is-locked-shake");
                              showToast(
                                "Champagne Gold is locked — align the 4 footer relics (𓂀 𓋹 𓆣 𓆃)",
                                "default",
                                { key: "locked-gold" }
                              );
                              return;
                            }
                            setAccent(key, e);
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
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}
