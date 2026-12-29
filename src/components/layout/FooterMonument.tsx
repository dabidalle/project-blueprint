"use client";

import * as React from "react";
import { useDevice } from "@/components/providers";

export interface FooterMonumentProps {
  onBackToTop: () => void;
}

export function FooterMonument({ onBackToTop }: FooterMonumentProps) {
  const { canHover, isTouch } = useDevice();
  const stageRef = React.useRef<HTMLDivElement>(null);
  const lensRef = React.useRef<{
    tx: number;
    ty: number;
    cx: number;
    cy: number;
    hovering: boolean;
    rafId: number;
  }>({
    tx: -999,
    ty: -999,
    cx: -999,
    cy: -999,
    hovering: false,
    rafId: 0,
  });

  const interactive = canHover && !isTouch;

  React.useEffect(() => {
    const lens = lensRef.current;
    return () => {
      if (lens.rafId) {
        cancelAnimationFrame(lens.rafId);
        lens.rafId = 0;
      }
    };
  }, []);

  const startLoop = React.useCallback(() => {
    const lens = lensRef.current;
    if (lens.rafId) return;

    const step = () => {
      const stage = stageRef.current;
      if (!stage) {
        lens.rafId = 0;
        return;
      }

      lens.cx += (lens.tx - lens.cx) * 0.24;
      lens.cy += (lens.ty - lens.cy) * 0.24;
      stage.style.setProperty("--px", `${lens.cx.toFixed(1)}px`);
      stage.style.setProperty("--py", `${lens.cy.toFixed(1)}px`);

      const settled =
        Math.abs(lens.tx - lens.cx) < 0.4 && Math.abs(lens.ty - lens.cy) < 0.4;

      if (!settled && lens.hovering) {
        lens.rafId = requestAnimationFrame(step);
      } else {
        lens.cx = lens.tx;
        lens.cy = lens.ty;
        stage.style.setProperty("--px", `${lens.cx.toFixed(1)}px`);
        stage.style.setProperty("--py", `${lens.cy.toFixed(1)}px`);
        lens.rafId = 0;
      }
    };

    lens.rafId = requestAnimationFrame(step);
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const lens = lensRef.current;
    lens.tx = x;
    lens.ty = y;
    lens.cx = x;
    lens.cy = y;
    lens.hovering = true;
    stage.style.setProperty("--px", `${x.toFixed(1)}px`);
    stage.style.setProperty("--py", `${y.toFixed(1)}px`);
    stage.classList.add("is-pixel-hover");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const lens = lensRef.current;
    if (!interactive || e.pointerType !== "mouse" || !lens.hovering) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    lens.tx = e.clientX - rect.left;
    lens.ty = e.clientY - rect.top;
    startLoop();
  };

  const handlePointerLeave = () => {
    const lens = lensRef.current;
    lens.hovering = false;
    if (lens.rafId) {
      cancelAnimationFrame(lens.rafId);
      lens.rafId = 0;
    }
    stageRef.current?.classList.remove("is-pixel-hover");
  };

  return (
    <div className="footer-monument-wrap">
      <div
        ref={stageRef}
        className="footer-monument-stage"
        onPointerEnter={interactive ? handlePointerEnter : undefined}
        onPointerMove={interactive ? handlePointerMove : undefined}
        onPointerLeave={interactive ? handlePointerLeave : undefined}
      >
        <a
          href="#top"
          className="footer-monument"
          draggable={false}
          aria-label="Back to top — Blueprint.md"
          onClick={(e) => {
            e.preventDefault();
            onBackToTop();
          }}
        >
          Blueprint<span className="footer-monument-ext">.md</span>
        </a>
        {interactive && (
          <span className="footer-monument footer-monument-pixel" aria-hidden="true">
            Blueprint<span className="footer-monument-ext">.md</span>
          </span>
        )}
      </div>
    </div>
  );
}
