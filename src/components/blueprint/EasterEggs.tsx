"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { type AccentKey, useTheme } from "@/components/providers";
import { useToast } from "@/components/ui/Toast";

const KONAMI_SEQ = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

import type { SacredGlyphId } from "@/components/ui/SacredGlyphs";

export const SACRED_RELICS: ReadonlyArray<{ id: SacredGlyphId; name: string }> = [
  { id: "horus", name: "Eye of Horus" },
  { id: "ankh", name: "Ankh" },
  { id: "scarab", name: "Khepri" },
  { id: "maat", name: "Maat" },
];

export function triggerSacredArchitectEvent() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("bp:sacred-architect"));
  }
}

export function triggerXrayEvent() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("bp:toggle-xray"));
  }
}

export function EasterEggs() {
  const { accent, setAccent, unlockSacred } = useTheme();
  const { showToast } = useToast();
  const pathname = usePathname();
  const prevAccentRef = React.useRef<AccentKey>("monochrome");

  const toggleSacred = React.useCallback(() => {
    const root = document.documentElement;
    const isAlready = root.getAttribute("data-sacred") === "true";
    if (isAlready) {
      root.removeAttribute("data-sacred");
      setAccent(prevAccentRef.current);
      showToast("Sacred Architect off — restored previous accent", "default", {
        key: "easter-sacred",
      });
      return;
    }
    const current = (root.getAttribute("data-accent") as AccentKey | null) || accent;
    if (current && current !== "gold") {
      prevAccentRef.current = current;
    }
    root.setAttribute("data-sacred", "true");
    unlockSacred();
    showToast("𓂀 𓋹 𓆣 𓆃  Sacred Architect unlocked — Champagne Gold is yours", "success", {
      key: "easter-sacred",
    });
  }, [accent, setAccent, unlockSacred, showToast]);

  const toggleXray = React.useCallback(() => {
    const root = document.documentElement;
    const isAlready = root.getAttribute("data-xray") === "true";
    if (isAlready) {
      root.removeAttribute("data-xray");
      showToast("Drafting grid off", "default", { key: "easter-xray" });
      return;
    }
    root.setAttribute("data-xray", "true");
    showToast("𓆃  Architectural Grid Mode — press Esc to exit", "success", {
      key: "easter-xray",
    });
  }, [showToast]);

  React.useEffect(() => {
    // DevTools console greeting (once per page load)
    console.log(
      "%c 𓂀 𓋹 𓆣 𓆃  Blueprint.md %c\nCurious engineer detected. Try typing %cgrid%c or %ckemet%c, the Konami code, or tapping the 4 footer relics in order.",
      "background:#09090b;color:#e6b84c;font-weight:700;font-size:13px;padding:6px 10px;border-radius:6px;border:1px solid #e6b84c;",
      "color:#8e8e93;font-size:11px;line-height:1.6;",
      "color:#fafafa;font-weight:600;",
      "color:#8e8e93;",
      "color:#e6b84c;font-weight:600;",
      "color:#8e8e93;"
    );
  }, []);

  // Re-runs per route so the watermarks of the new page are picked up
  React.useEffect(() => {
    let konamiIdx = 0;
    let typedBuffer = "";

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isEditable) return;

      if (e.key === "Escape" && document.documentElement.getAttribute("data-xray") === "true") {
        document.documentElement.removeAttribute("data-xray");
        showToast("Drafting grid off", "default", { key: "easter-xray" });
        return;
      }

      // Konami code detector
      const expected = KONAMI_SEQ[konamiIdx];
      if (e.key.toLowerCase() === expected.toLowerCase()) {
        konamiIdx += 1;
        if (konamiIdx === KONAMI_SEQ.length) {
          konamiIdx = 0;
          toggleXray();
        }
      } else {
        konamiIdx = e.key === KONAMI_SEQ[0] ? 1 : 0;
      }

      // Keyword buffer detector ("grid" / "xray" / "kemet" / "pharaoh")
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-10);
        if (typedBuffer.endsWith("grid") || typedBuffer.endsWith("xray")) {
          typedBuffer = "";
          toggleXray();
        } else if (typedBuffer.endsWith("kemet") || typedBuffer.endsWith("pharaoh")) {
          typedBuffer = "";
          toggleSacred();
        }
      }
    };

    const onSacredEvent = () => toggleSacred();
    const onXrayEvent = () => toggleXray();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("bp:sacred-architect", onSacredEvent);
    window.addEventListener("bp:toggle-xray", onXrayEvent);

    // Watermark FX: viewport-only scroll parallax + desktop cursor-proximity lantern spotlight
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const watermarks = Array.from(document.querySelectorAll<HTMLElement>(".glyph-watermark"));
    const visibleSet = new Set<HTMLElement>();

    let io: IntersectionObserver | null = null;
    let scrollRaf = 0;
    let pointerRaf = 0;
    let lastClientX = -9999;
    let lastClientY = -9999;

    const updateParallax = () => {
      scrollRaf = 0;
      const vh = window.innerHeight || 800;
      visibleSet.forEach((el) => {
        if (el.classList.contains("glyph-watermark-footer")) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const norm = (center - vh * 0.5) / vh; // -0.5 .. +0.5
        const shift = Math.max(-24, Math.min(24, norm * 32));
        el.style.setProperty("--wm-py", `${shift.toFixed(1)}px`);
      });
    };

    const updateSpotlight = () => {
      pointerRaf = 0;
      visibleSet.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const lx = lastClientX - rect.left;
        const ly = lastClientY - rect.top;
        const inside = lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height;
        el.classList.toggle("is-hovered", inside);
        if (inside) {
          el.style.setProperty("--wm-x", `${lx.toFixed(1)}px`);
          el.style.setProperty("--wm-y", `${ly.toFixed(1)}px`);
          el.style.setProperty("--wm-p", "1");
        } else {
          el.style.setProperty("--wm-p", "0");
        }
      });
    };

    const onScroll = () => {
      if (!scrollRaf && visibleSet.size > 0) {
        scrollRaf = requestAnimationFrame(updateParallax);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || visibleSet.size === 0) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!pointerRaf) pointerRaf = requestAnimationFrame(updateSpotlight);
    };

    const onPointerLeave = () => {
      visibleSet.forEach((el) => {
        el.classList.remove("is-hovered");
        el.style.setProperty("--wm-p", "0");
      });
    };

    if (!reduced && watermarks.length > 0) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) {
              visibleSet.add(el);
            } else {
              visibleSet.delete(el);
              el.classList.remove("is-hovered");
              el.style.setProperty("--wm-p", "0");
            }
          }
          if (visibleSet.size > 0 && !scrollRaf) {
            scrollRaf = requestAnimationFrame(updateParallax);
          }
        },
        { rootMargin: "120px 0px" }
      );
      watermarks.forEach((el) => io?.observe(el));
      window.addEventListener("scroll", onScroll, { passive: true });
      if (finePointer) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onPointerLeave);
      }
    }

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("bp:sacred-architect", onSacredEvent);
      window.removeEventListener("bp:toggle-xray", onXrayEvent);
      io?.disconnect();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (pointerRaf) cancelAnimationFrame(pointerRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [pathname, showToast, toggleSacred, toggleXray]);

  return <div className="xray-grid-overlay" aria-hidden="true" />;
}
