"use client";

import * as React from "react";
import { CopyIcon, TickIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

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

  const tabGroupRef = React.useRef<HTMLDivElement>(null);
  const pillRef = React.useRef<HTMLSpanElement>(null);
  const btnRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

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
    };
  }, []);

  const currentCode = tabs ? (tabs[activeIdx]?.code ?? "") : (code ?? "");

  const handleSelectTab = (idx: number) => {
    if (idx === activeIdx) return;
    setDirPrev(idx < activeIdx);
    setActiveIdx(idx);
    requestAnimationFrame(() => positionPill(idx, false));
  };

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

      <div
        key={tabs ? tabs[activeIdx]?.id : "single"}
        className={cn("tab-pane is-active", dirPrev && "is-dir-prev")}
      >
        <pre className="code-block">
          <code>{currentCode}</code>
        </pre>
      </div>
    </div>
  );
}
