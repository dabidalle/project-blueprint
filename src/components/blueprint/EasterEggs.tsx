"use client";

import * as React from "react";
import { useTheme } from "@/components/providers";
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
  const { unlockSacred } = useTheme();
  const { showToast } = useToast();

  const toggleSacred = React.useCallback(() => {
    const root = document.documentElement;
    const isAlready = root.getAttribute("data-sacred") === "true";
    if (isAlready) {
      root.removeAttribute("data-sacred");
      showToast("Sacred Architect aura off (Champagne Gold stays unlocked)", "default", {
        key: "easter-sacred",
      });
      return;
    }
    root.setAttribute("data-sacred", "true");
    unlockSacred();
    showToast("𓂀 𓋹 𓆣 𓆃  Sacred Architect unlocked — Champagne Gold is yours", "success", {
      key: "easter-sacred",
    });
  }, [unlockSacred, showToast]);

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
      "background:#09090b;color:#d4af37;font-weight:700;font-size:13px;padding:6px 10px;border-radius:6px;border:1px solid #d4af37;",
      "color:#8e8e93;font-size:11px;line-height:1.6;",
      "color:#fafafa;font-weight:600;",
      "color:#8e8e93;",
      "color:#d4af37;font-weight:600;",
      "color:#8e8e93;"
    );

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
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("bp:sacred-architect", onSacredEvent);
      window.removeEventListener("bp:toggle-xray", onXrayEvent);
    };
  }, [showToast, toggleSacred, toggleXray]);

  return <div className="xray-grid-overlay" aria-hidden="true" />;
}
