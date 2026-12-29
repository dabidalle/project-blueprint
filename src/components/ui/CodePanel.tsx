"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDownIcon, CopyIcon, TickIcon } from "@/components/ui/Icons";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { useToast } from "@/components/ui/Toast";
import { detectCodeLang, tokenizeLine } from "@/lib/code-highlight";
import { cn } from "@/lib/cn";

const COLLAPSE_THRESHOLD = 22;
const COLLAPSE_PREVIEW = 18;
const HEIGHT_EASE = [0.22, 1, 0.36, 1] as const;

export interface CodeTab {
  id: string;
  label: string;
  code: string;
}

export interface CodePanelProps {
  tabs?: CodeTab[];
  title?: string;
  code?: string;
  copyLabel?: string;
  className?: string;
}

export function CodePanel({
  tabs,
  title,
  code,
  copyLabel = "Copy",
  className,
}: CodePanelProps) {
  const { showToast } = useToast();
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [dirPrev, setDirPrev] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [morphing, setMorphing] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const [heights, setHeights] = React.useState<{ collapsed: number; full: number } | null>(null);
  const [panelHeight, setPanelHeight] = React.useState<number | "auto">("auto");

  const tabGroupRef = React.useRef<HTMLDivElement>(null);
  const pillRef = React.useRef<HTMLSpanElement>(null);
  const btnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageMeasureRef = React.useRef<HTMLDivElement>(null);
  const preRef = React.useRef<HTMLPreElement>(null);
  const previewEndRef = React.useRef<HTMLSpanElement>(null);

  const positionPill = React.useCallback((idx: number, instant: boolean) => {
    const pill = pillRef.current;
    const target = btnRefs.current[idx];
    if (!pill || !target || target.offsetWidth <= 0) return;
    if (instant) pill.classList.add("is-instant");
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.height = `${target.offsetHeight}px`;
    pill.style.transform = `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`;
    pill.style.opacity = "1";
    if (instant) {
      void pill.offsetWidth;
      pill.classList.remove("is-instant");
    }
  }, []);

  React.useEffect(() => {
    if (!tabs || tabs.length <= 1) return;
    positionPill(activeIdx, true);
    const onResize = () => positionPill(activeIdx, true);
    window.addEventListener("resize", onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => positionPill(activeIdx, true));
    }
    return () => window.removeEventListener("resize", onResize);
  }, [tabs, activeIdx, positionPill]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (panelTimerRef.current) clearTimeout(panelTimerRef.current);
    };
  }, []);

  const activeTab = tabs ? tabs[activeIdx] : undefined;
  const currentCode = activeTab ? activeTab.code : (code ?? "");
  const activeLabel = activeTab ? activeTab.label : title;

  const lines = React.useMemo(
    () => currentCode.replace(/\n$/, "").split("\n"),
    [currentCode]
  );
  const lang = React.useMemo(
    () => detectCodeLang(activeLabel, currentCode),
    [activeLabel, currentCode]
  );
  const isCollapsible = lines.length > COLLAPSE_THRESHOLD;
  const tokenizedLines = React.useMemo(
    () => lines.map((line) => tokenizeLine(line, lang)),
    [lines, lang]
  );

  React.useEffect(() => {
    if (!isCollapsible) return;
    const preEl = preRef.current;
    if (!preEl) return;

    const measure = () => {
      const endEl = previewEndRef.current;
      if (!preEl || !endEl) return;
      const padBottom = parseFloat(getComputedStyle(preEl).paddingBottom) || 14.4;
      const collapsed = Math.ceil(endEl.offsetTop + endEl.offsetHeight + padBottom);
      const full = Math.ceil(preEl.scrollHeight);
      if (collapsed <= 0 || full <= 0) return;
      setHeights((prev) =>
        prev && prev.collapsed === collapsed && prev.full === full
          ? prev
          : { collapsed, full }
      );
    };

    const rafId = requestAnimationFrame(measure);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(preEl);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [activeIdx, currentCode, isCollapsible]);

  const handleSelectTab = (idx: number) => {
    if (idx === activeIdx) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && stageMeasureRef.current) {
      const currentH = Math.ceil(stageMeasureRef.current.getBoundingClientRect().height);
      if (currentH > 0) setPanelHeight(currentH);
    }
    if (panelTimerRef.current) clearTimeout(panelTimerRef.current);
    setDirPrev(idx < activeIdx);
    setActiveIdx(idx);
    setExpanded(false);
    setHeights(null);
    requestAnimationFrame(() => positionPill(idx, false));
  };

  const syncPanelHeight = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const nextH = Math.ceil(node.getBoundingClientRect().height);
        if (nextH > 0) {
          setPanelHeight((prev) => (prev === "auto" ? prev : nextH));
          if (panelTimerRef.current) clearTimeout(panelTimerRef.current);
          panelTimerRef.current = setTimeout(() => {
            setPanelHeight("auto");
          }, 420);
        }
      });
    });
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = currentCode;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // Ignore clipboard errors
      }
      document.body.removeChild(ta);
    }

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setMorphing(true);
    setTimeout(() => {
      setCopied(true);
      setMorphing(false);
    }, 90);
    showToast("Copied to clipboard", "success", { key: "clipboard-copy" });

    copyTimerRef.current = setTimeout(() => {
      setMorphing(true);
      setTimeout(() => {
        setCopied(false);
        setMorphing(false);
      }, 90);
    }, 1800);
  };

  const codeContent = (
    <pre ref={preRef} className="code-block">
      <code className="code-root">
        {tokenizedLines.map((tokens, i) => {
          const isPreviewEnd = isCollapsible && i === COLLAPSE_PREVIEW - 1;
          const isExtra = isCollapsible && i >= COLLAPSE_PREVIEW;
          return (
            <span
              key={i}
              ref={isPreviewEnd ? previewEndRef : undefined}
              className={cn("code-line", isExtra && "code-line-extra")}
              style={
                isExtra
                  ? ({ "--tail-i": Math.min(i - COLLAPSE_PREVIEW, 10) } as React.CSSProperties)
                  : undefined
              }
            >
              <span className="code-ln" aria-hidden="true">
                {i + 1}
              </span>
              <span className="code-line-text">
                {tokens.length > 0
                  ? tokens.map((tok, tIdx) =>
                      tok.type === "plain" ? (
                        tok.text
                      ) : (
                        <span key={tIdx} className={`tok-${tok.type}`}>
                          {tok.text}
                        </span>
                      )
                    )
                  : "\u200B"}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );

  return (
    <div className={cn("code-panel", className)}>
      <div className="code-header">
        {tabs && tabs.length > 0 ? (
          <div ref={tabGroupRef} className="tab-group" role="tablist">
            {tabs.length > 1 && <span ref={pillRef} className="sliding-pill" aria-hidden="true" />}
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={cn("tab-btn", idx === activeIdx && "is-active")}
                onClick={() => handleSelectTab(idx)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="code-title-label">{title}</span>
        )}

        <div className="code-header-right">
          <span className="code-meta-count tabular-nums">
            <MorphNumber value={lines.length} numericValue={lines.length} /> lines
          </span>
          <button
            type="button"
            className={cn("btn btn-sm copy-active-btn", copied && "btn-copied")}
            onClick={handleCopy}
          >
            <span className={cn("inline-flex items-center gap-1.5", morphing && "is-blur-morph")}>
              {copied ? <TickIcon className="hi-sm" /> : <CopyIcon className="hi-sm" />}
              <span>{copied ? "Copied" : copyLabel}</span>
            </span>
          </button>
        </div>
      </div>

      <m.div
        className="code-panel-stage"
        animate={{ height: panelHeight }}
        transition={{ duration: 0.38, ease: HEIGHT_EASE }}
        style={{ overflow: "hidden" }}
      >
        <div ref={stageMeasureRef}>
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={activeTab ? activeTab.id : "single"}
              ref={syncPanelHeight}
              initial={{ opacity: 0, x: dirPrev ? -12 : 12, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{
                opacity: 0,
                x: dirPrev ? 12 : -12,
                filter: "blur(4px)",
                transition: { duration: 0.14, ease: HEIGHT_EASE },
              }}
              transition={{ duration: 0.24, ease: HEIGHT_EASE }}
            >
              {isCollapsible ? (
                <m.div
                  className={cn(
                    "code-body is-collapsible",
                    expanded ? "is-expanded" : "is-collapsed"
                  )}
                  initial={false}
                  animate={
                    heights ? { height: expanded ? heights.full : heights.collapsed } : undefined
                  }
                  transition={{ duration: 0.44, ease: HEIGHT_EASE }}
                >
                  {codeContent}
                  <div className="code-fade" aria-hidden="true" />
                </m.div>
              ) : (
                <div className="code-body">{codeContent}</div>
              )}

              {isCollapsible && (
                <button
                  type="button"
                  className={cn("code-expand-bar", expanded && "is-expanded")}
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                >
                  <span className="code-expand-label-stage">
                    <span className={cn("code-expand-label", expanded && "is-hidden")}>
                      Show all {lines.length} lines
                    </span>
                    <span className={cn("code-expand-label", !expanded && "is-hidden")}>
                      Show fewer lines
                    </span>
                  </span>
                  <ArrowDownIcon className="hi-xs code-expand-icon" />
                </button>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </m.div>
    </div>
  );
}
