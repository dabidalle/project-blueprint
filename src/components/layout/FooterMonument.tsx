"use client";

import * as React from "react";
import { useDevice, useTheme } from "@/components/providers";

interface PixelCell {
  x: number;
  y: number;
  isExt: boolean;
  seed: number;
}

export interface FooterMonumentProps {
  onBackToTop: () => void;
}

const BLOCK = 7;
const LENS_RADIUS = 92;

export function FooterMonument({ onBackToTop }: FooterMonumentProps) {
  const { canHover, isTouch } = useDevice();
  const { theme, accent } = useTheme();

  const wrapRef = React.useRef<HTMLDivElement>(null);
  const linkRef = React.useRef<HTMLAnchorElement>(null);
  const extRef = React.useRef<HTMLSpanElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const engineRef = React.useRef<{
    cells: PixelCell[];
    heat: Float32Array;
    width: number;
    height: number;
    dpr: number;
    inkColor: string;
    accentColor: string;
    dirty: boolean;
    hovering: boolean;
    mx: number;
    my: number;
    rafId: number;
    lastTs: number;
  }>({
    cells: [],
    heat: new Float32Array(0),
    width: 0,
    height: 0,
    dpr: 1,
    inkColor: "#fafafa",
    accentColor: "#dc2626",
    dirty: true,
    hovering: false,
    mx: -999,
    my: -999,
    rafId: 0,
    lastTs: 0,
  });

  const interactive = canHover && !isTouch;

  // Invalidate raster cache whenever theme, accent, or viewport width changes
  React.useEffect(() => {
    engineRef.current.dirty = true;
  }, [theme, accent]);

  React.useEffect(() => {
    if (!interactive) return;
    const onResize = () => {
      engineRef.current.dirty = true;
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      if (engineRef.current.rafId) {
        cancelAnimationFrame(engineRef.current.rafId);
        engineRef.current.rafId = 0;
      }
    };
  }, [interactive]);

  const buildPixelGrid = React.useCallback(() => {
    const link = linkRef.current;
    const ext = extRef.current;
    const canvas = canvasRef.current;
    if (!link || !ext || !canvas) return;

    const rect = link.getBoundingClientRect();
    const extRect = ext.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;

    const w = Math.ceil(rect.width);
    const h = Math.ceil(rect.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    // Sample wordmark onto an offscreen canvas at 1x CSS px
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (!octx) return;

    const linkCs = getComputedStyle(link);
    const extCs = getComputedStyle(ext);
    const inkColor = linkCs.color;
    const accentColor = extCs.color;

    octx.clearRect(0, 0, w, h);
    octx.textBaseline = "alphabetic";

    // Measure exact visual baseline using the main text + .md span
    const mainFont = `${linkCs.fontWeight} ${linkCs.fontSize} ${linkCs.fontFamily}`;
    const extFont = `${extCs.fontWeight} ${extCs.fontSize} ${extCs.fontFamily}`;

    const extLeft = extRect.left - rect.left;
    // Draw main "Blueprint" aligned to the exact left of the wordmark
    octx.font = mainFont;
    if ("letterSpacing" in octx && linkCs.letterSpacing && linkCs.letterSpacing !== "normal") {
      (octx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        linkCs.letterSpacing;
    }
    const mainMetrics = octx.measureText("Blueprint");
    const ascent = mainMetrics.actualBoundingBoxAscent || parseFloat(linkCs.fontSize) * 0.74;
    const descent = mainMetrics.actualBoundingBoxDescent || parseFloat(linkCs.fontSize) * 0.2;
    const baselineY = (h + ascent - descent) / 2;

    // Center horizontally to match text-align: center
    octx.font = extFont;
    const extWidth = octx.measureText(".md").width;
    octx.font = mainFont;
    const mainWidth = mainMetrics.width;
    const startX = Math.max(0, extLeft - mainWidth);

    octx.fillStyle = "#ffffff";
    octx.fillText("Blueprint", startX, baselineY);

    octx.font = extFont;
    if ("letterSpacing" in octx) {
      (octx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        extCs.letterSpacing || "normal";
    }
    octx.fillText(".md", extLeft, baselineY);

    const img = octx.getImageData(0, 0, w, h).data;
    const cells: PixelCell[] = [];
    const extSplitX = extLeft - 2;

    for (let y = 0; y < h; y += BLOCK) {
      for (let x = 0; x < w; x += BLOCK) {
        const sx = Math.min(w - 1, x + (BLOCK >> 1));
        const sy = Math.min(h - 1, y + (BLOCK >> 1));
        const alpha = img[(sy * w + sx) * 4 + 3];
        if (alpha > 80) {
          cells.push({
            x,
            y,
            isExt: x >= extSplitX || (extWidth > 0 && x >= startX + mainWidth - 2),
            seed: ((x * 37 + y * 17) % 100) / 100,
          });
        }
      }
    }

    const eng = engineRef.current;
    eng.cells = cells;
    eng.heat = new Float32Array(cells.length);
    eng.width = w;
    eng.height = h;
    eng.dpr = dpr;
    eng.inkColor = inkColor;
    eng.accentColor = accentColor;
    eng.dirty = false;
  }, []);

  const startLoop = React.useCallback(() => {
    const eng = engineRef.current;
    if (eng.rafId) return;
    eng.lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - eng.lastTs) / 1000));
      eng.lastTs = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        eng.rafId = 0;
        return;
      }

      const { cells, heat, width, height, dpr, inkColor, accentColor, hovering, mx, my } = eng;
      const rSq = LENS_RADIUS * LENS_RADIUS;
      const decay = dt * 3.4; // ~290ms smooth reform

      let anyActive = false;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        let h = heat[i];

        if (hovering) {
          const dx = c.x + BLOCK * 0.5 - mx;
          const dy = c.y + BLOCK * 0.5 - my;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSq) {
            const distRatio = 1 - Math.sqrt(dSq) / LENS_RADIUS;
            const targetH = Math.min(1, distRatio * 1.25);
            if (targetH > h) h = targetH;
          }
        }

        if (h > 0.001) {
          h = Math.max(0, h - decay * (hovering ? 0.55 : 1.15));
          heat[i] = h;
        }

        if (h > 0.02) {
          anyActive = true;
          // Subtle micro-scatter at peak heat, snapping cleanly back into grid as it cools
          const jitter = h > 0.35 ? (c.seed - 0.5) * 2.2 * h : 0;
          const size = Math.max(2, (BLOCK - 1.2) * (0.65 + h * 0.35));
          const offset = (BLOCK - size) * 0.5;
          const isSpark = !c.isExt && h > 0.72 && c.seed > 0.76;

          ctx.globalAlpha = Math.min(1, h * 1.15);
          ctx.fillStyle = c.isExt || isSpark ? accentColor : inkColor;
          ctx.fillRect(c.x + offset + jitter, c.y + offset - jitter * 0.6, size, size);
        }
      }

      ctx.globalAlpha = 1;

      if (anyActive || hovering) {
        eng.rafId = requestAnimationFrame(step);
      } else {
        eng.rafId = 0;
        linkRef.current?.classList.remove("is-pixel-active");
      }
    };

    eng.rafId = requestAnimationFrame(step);
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const eng = engineRef.current;
    if (eng.dirty) buildPixelGrid();
    const link = linkRef.current;
    if (!link) return;
    const rect = link.getBoundingClientRect();
    eng.mx = e.clientX - rect.left;
    eng.my = e.clientY - rect.top;
    eng.hovering = true;
    link.style.setProperty("--px", `${eng.mx.toFixed(1)}px`);
    link.style.setProperty("--py", `${eng.my.toFixed(1)}px`);
    link.classList.add("is-pixel-active");
    startLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const eng = engineRef.current;
    if (!interactive || e.pointerType !== "mouse" || !eng.hovering) return;
    const link = linkRef.current;
    if (!link) return;
    const rect = link.getBoundingClientRect();
    eng.mx = e.clientX - rect.left;
    eng.my = e.clientY - rect.top;
    link.style.setProperty("--px", `${eng.mx.toFixed(1)}px`);
    link.style.setProperty("--py", `${eng.my.toFixed(1)}px`);
    startLoop();
  };

  const handlePointerLeave = () => {
    const eng = engineRef.current;
    eng.hovering = false;
    eng.mx = -999;
    eng.my = -999;
    linkRef.current?.classList.remove("is-pixel-active");
  };

  return (
    <div
      ref={wrapRef}
      className="footer-monument-wrap"
      onPointerEnter={interactive ? handlePointerEnter : undefined}
      onPointerMove={interactive ? handlePointerMove : undefined}
      onPointerLeave={interactive ? handlePointerLeave : undefined}
    >
      <div className="footer-monument-stage">
        <a
          ref={linkRef}
          href="#top"
          className="footer-monument"
          draggable={false}
          aria-label="Back to top — Blueprint.md"
          onClick={(e) => {
            e.preventDefault();
            onBackToTop();
          }}
        >
          Blueprint<span ref={extRef} className="footer-monument-ext">.md</span>
        </a>
        {interactive && (
          <canvas ref={canvasRef} className="footer-pixel-canvas" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
