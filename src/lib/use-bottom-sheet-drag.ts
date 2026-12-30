"use client";

import * as React from "react";

interface UseBottomSheetDragOptions {
  open: boolean;
  onClose: () => void;
  /** Viewport width below which the sheet is in mobile bottom-sheet mode (e.g. 640 or 768). */
  mobileBreakpoint: number;
  backdropRef: React.RefObject<HTMLDivElement | null>;
  sheetRef: React.RefObject<HTMLDivElement | null>;
  handleRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * 60fps GPU-driven iOS-style bottom-sheet drag-to-dismiss hook.
 * - 1:1 finger tracking downward with proportional backdrop scrim fade
 * - Rubber-band resistance when pulling upward
 * - Velocity + distance dismiss threshold with critically-damped spring snap-back
 * - Zero React re-renders per frame; handles pointercancel & lostpointercapture safely
 */
export function useBottomSheetDrag({
  open,
  onClose,
  mobileBreakpoint,
  backdropRef,
  sheetRef,
  handleRef,
}: UseBottomSheetDragOptions): void {
  const openRef = React.useRef(open);
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    openRef.current = open;
  }, [open]);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    const handleEl = handleRef.current;
    if (!handleEl) return;

    let active = false;
    let pointerId = -1;
    let startY = 0;
    let lastY = 0;
    let lastTime = 0;
    let vy = 0;
    let currentY = 0;
    let sheetHeight = 320;
    let rafId: number | null = null;

    const stopSpring = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const clearInlineStyles = () => {
      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (sheet) {
        sheet.classList.remove("is-sheet-dragging");
        sheet.style.transform = "";
        sheet.style.transition = "";
      }
      if (backdrop) {
        backdrop.style.opacity = "";
        backdrop.style.transition = "";
      }
    };

    const applyOffset = (y: number, h: number) => {
      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (sheet) {
        sheet.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }
      if (backdrop && y >= 0) {
        const progress = Math.min(1, y / Math.max(180, h * 1.1));
        backdrop.style.opacity = `${Math.max(0, 1 - progress * 0.92).toFixed(3)}`;
      } else if (backdrop && y < 0) {
        backdrop.style.opacity = "1";
      }
    };

    const runSpring = (
      fromY: number,
      toY: number,
      initialVyPxPerSec: number,
      h: number,
      onDone: () => void
    ) => {
      stopSpring();
      const stiffness = 460;
      const damping = 38;
      let y = fromY;
      let v = initialVyPxPerSec;
      let lastTs = performance.now();

      const step = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        const force = -stiffness * (y - toY) - damping * v;
        v += force * dt;
        y += v * dt;

        applyOffset(y, h);

        if (Math.abs(y - toY) < 0.6 && Math.abs(v) < 8) {
          applyOffset(toY, h);
          rafId = null;
          onDone();
          return;
        }
        rafId = requestAnimationFrame(step);
      };

      rafId = requestAnimationFrame(step);
    };

    const finishDrag = (cancelled: boolean) => {
      if (!active) return;
      active = false;
      pointerId = -1;

      const sheet = sheetRef.current;
      const h = sheetHeight || sheet?.offsetHeight || 320;
      const shouldDismiss =
        !cancelled &&
        ((currentY > h * 0.3 && vy > -0.2) || (vy > 0.45 && currentY > 18));

      if (shouldDismiss) {
        const targetY = h + 28;
        runSpring(currentY, targetY, Math.max(vy * 1000, 650), h, () => {
          onCloseRef.current();
          requestAnimationFrame(clearInlineStyles);
        });
      } else {
        runSpring(currentY, 0, vy * 1000, h, clearInlineStyles);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!openRef.current) return;
      if (window.innerWidth >= mobileBreakpoint) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;

      stopSpring();
      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (!sheet) return;

      try {
        handleEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }

      const now = performance.now();
      active = true;
      pointerId = e.pointerId;
      startY = e.clientY;
      lastY = e.clientY;
      lastTime = now;
      vy = 0;
      currentY = 0;
      sheetHeight = sheet.offsetHeight || 320;

      sheet.classList.add("is-sheet-dragging");
      sheet.style.transition = "none";
      if (backdrop) {
        backdrop.style.transition = "none";
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!active || e.pointerId !== pointerId) return;

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const instantVy = (e.clientY - lastY) / dt;
      vy = vy * 0.55 + instantVy * 0.45;
      lastY = e.clientY;
      lastTime = now;

      const rawDy = e.clientY - startY;
      // 1:1 downward, authentic iOS rubber-band upward
      const y = rawDy >= 0 ? rawDy : -Math.min(22, Math.pow(-rawDy, 0.72) * 0.55);
      currentY = y;
      applyOffset(y, sheetHeight);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!active || e.pointerId !== pointerId) return;
      try {
        if (handleEl.hasPointerCapture(e.pointerId)) {
          handleEl.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      finishDrag(false);
    };

    const onPointerCancel = () => finishDrag(true);
    const onLostPointerCapture = () => finishDrag(false);

    handleEl.addEventListener("pointerdown", onPointerDown);
    handleEl.addEventListener("pointermove", onPointerMove);
    handleEl.addEventListener("pointerup", onPointerUp);
    handleEl.addEventListener("pointercancel", onPointerCancel);
    handleEl.addEventListener("lostpointercapture", onLostPointerCapture);

    return () => {
      stopSpring();
      clearInlineStyles();
      handleEl.removeEventListener("pointerdown", onPointerDown);
      handleEl.removeEventListener("pointermove", onPointerMove);
      handleEl.removeEventListener("pointerup", onPointerUp);
      handleEl.removeEventListener("pointercancel", onPointerCancel);
      handleEl.removeEventListener("lostpointercapture", onLostPointerCapture);
    };
  }, [mobileBreakpoint, backdropRef, sheetRef, handleRef]);
}
