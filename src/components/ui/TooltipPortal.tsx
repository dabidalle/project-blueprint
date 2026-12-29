"use client";

import * as React from "react";

export function TooltipPortal() {
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);
  const swatchRef = React.useRef<HTMLSpanElement>(null);
  const textRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const tip = tooltipRef.current;
    const inner = innerRef.current;
    const swatch = swatchRef.current;
    const text = textRef.current;
    if (!tip || !inner || !swatch || !text) return;

    let activeEl: HTMLElement | null = null;
    let showTimer: ReturnType<typeof setTimeout> | null = null;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let isVisible = false;
    let warmUntil = 0;

    const place = (target: HTMLElement, instant: boolean) => {
      const rect = target.getBoundingClientRect();
      const tipW = tip.offsetWidth || 120;
      const tipH = tip.offsetHeight || 32;
      const margin = 12;
      const gap = 8;

      const explicit = target.getAttribute("data-tooltip-placement");
      const canPlaceTop = rect.top >= tipH + gap + margin;
      const canPlaceBottom = window.innerHeight - rect.bottom >= tipH + gap + margin;
      const preferTop =
        explicit === "bottom"
          ? !canPlaceBottom && canPlaceTop
          : explicit === "top"
            ? canPlaceTop || !canPlaceBottom
            : canPlaceTop;
      const top = preferTop ? rect.top - tipH - gap : rect.bottom + gap;
      const triggerCenterX = rect.left + rect.width / 2;
      let left = triggerCenterX - tipW / 2;
      left = Math.max(margin, Math.min(window.innerWidth - tipW - margin, left));
      const originX = Math.max(12, Math.min(tipW - 12, Math.round(triggerCenterX - left)));

      const fromY = preferTop ? top + 4 : top - 4;
      if (instant) tip.classList.add("is-instant");
      tip.style.setProperty("--tx", `${Math.round(left)}px`);
      tip.style.setProperty("--ty", `${Math.round(top)}px`);
      tip.style.setProperty("--ty-from", `${Math.round(fromY)}px`);
      tip.style.setProperty("--origin-x", `${originX}px`);
      tip.setAttribute("data-placement", preferTop ? "top" : "bottom");
      if (instant) {
        void tip.offsetWidth;
        tip.classList.remove("is-instant");
      }
    };

    const showFor = (target: HTMLElement) => {
      const label = target.getAttribute("data-tooltip");
      if (!label) return;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }

      const sw = target.getAttribute("data-tooltip-swatch");
      const updateContent = () => {
        text.textContent = label;
        if (sw) {
          swatch.style.display = "inline-block";
          swatch.style.background = sw;
        } else {
          swatch.style.display = "none";
        }
      };

      const isWarm = isVisible || Date.now() < warmUntil;
      const run = () => {
        activeEl = target;
        if (isVisible) {
          inner.classList.add("is-swapping");
          setTimeout(() => {
            updateContent();
            place(target, false);
            inner.classList.remove("is-swapping");
          }, 55);
        } else {
          updateContent();
          place(target, true);
          requestAnimationFrame(() => {
            tip.classList.add("is-visible");
            isVisible = true;
          });
        }
      };

      if (isWarm) run();
      else showTimer = setTimeout(run, 120);
    };

    const hide = () => {
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      if (!isVisible) return;
      warmUntil = Date.now() + 260;
      hideTimer = setTimeout(() => {
        tip.classList.remove("is-visible");
        isVisible = false;
        activeEl = null;
      }, 60);
    };

    const isTouchEnv = () =>
      document.documentElement.getAttribute("data-input") === "touch" ||
      window.matchMedia("(hover: none), (pointer: coarse)").matches;

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch" || isTouchEnv()) return;
      const target = (e.target as HTMLElement | null)?.closest?.("[data-tooltip]") as HTMLElement | null;
      if (target && target !== activeEl) showFor(target);
    };

    const onPointerOut = (e: PointerEvent) => {
      if (!activeEl) return;
      const related = e.relatedTarget as HTMLElement | null;
      if (related && activeEl.contains(related)) return;
      const next = related?.closest?.("[data-tooltip]") as HTMLElement | null;
      if (next) showFor(next);
      else hide();
    };

    const onFocusIn = (e: FocusEvent) => {
      if (isTouchEnv()) return;
      const target = (e.target as HTMLElement | null)?.closest?.("[data-tooltip]") as HTMLElement | null;
      if (target && target.matches(":focus-visible")) showFor(target);
    };

    const onFocusOut = () => hide();
    const onScroll = () => hide();

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (showTimer) clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={tooltipRef} className="ui-tooltip" role="tooltip" aria-hidden="true">
      <div ref={innerRef} className="ui-tooltip-inner">
        <span ref={swatchRef} className="ui-tooltip-swatch" />
        <span ref={textRef} />
      </div>
    </div>
  );
}
