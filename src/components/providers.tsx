"use client";

import * as React from "react";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { ToastProvider } from "@/components/ui/Toast";
import { TooltipPortal } from "@/components/ui/TooltipPortal";

export type ThemeMode = "dark" | "light";
export type AccentKey = "monochrome" | "crimson" | "gold" | "lime" | "cobalt";

export const ACCENT_META: Record<
  AccentKey,
  { label: string; swatch: string; isSecondary?: boolean }
> = {
  monochrome: {
    label: "Monochrome",
    swatch: "linear-gradient(135deg, #ffffff 50%, #09090b 50%)",
  },
  crimson: {
    label: "Brand Crimson",
    swatch: "#dc2626",
    isSecondary: true,
  },
  gold: {
    label: "Scarab Gold",
    swatch: "#d4af37",
  },
  lime: {
    label: "Electric Lime",
    swatch: "#d0ff00",
  },
  cobalt: {
    label: "Brand Cobalt",
    swatch: "#1748e8",
  },
};

export const ACCENT_KEYS: AccentKey[] = [
  "monochrome",
  "crimson",
  "gold",
  "lime",
  "cobalt",
];

interface ThemeContextValue {
  theme: ThemeMode;
  accent: AccentKey;
  bgHex: string;
  fgHex: string;
  toggleTheme: (event?: React.MouseEvent<HTMLElement>) => void;
  setAccent: (next: AccentKey) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function readComputedTokens(): { bg: string; fg: string } {
  if (typeof window === "undefined") return { bg: "#000000", fg: "#FAFAFA" };
  const styles = getComputedStyle(document.documentElement);
  return {
    bg: styles.getPropertyValue("--background").trim().toUpperCase() || "#000000",
    fg: styles.getPropertyValue("--foreground").trim().toUpperCase() || "#FAFAFA",
  };
}

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<ThemeMode>("dark");
  const [accent, setAccentState] = React.useState<AccentKey>("monochrome");
  const [tokens, setTokens] = React.useState<{ bg: string; fg: string }>({
    bg: "#000000",
    fg: "#FAFAFA",
  });

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const root = document.documentElement;
      const initialTheme: ThemeMode = root.classList.contains("light") ? "light" : "dark";
      const attrAccent = root.getAttribute("data-accent") as AccentKey | null;
      const initialAccent: AccentKey =
        attrAccent && ACCENT_KEYS.includes(attrAccent) ? attrAccent : "monochrome";
      setTheme(initialTheme);
      setAccentState(initialAccent);
      setTokens(readComputedTokens());
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const syncTokens = React.useCallback(() => {
    requestAnimationFrame(() => {
      setTokens(readComputedTokens());
    });
  }, []);

  const toggleTheme = React.useCallback(
    (event?: React.MouseEvent<HTMLElement>) => {
      const root = document.documentElement;
      const nextMode: ThemeMode = root.classList.contains("dark") ? "light" : "dark";
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const applyDom = () => {
        root.classList.remove("dark", "light");
        root.classList.add(nextMode);
        try {
          localStorage.setItem("bp-theme", nextMode);
        } catch {
          // Ignore storage errors
        }
        setTheme(nextMode);
        setTokens(readComputedTokens());
      };

      const startVT = (
        document as Document & {
          startViewTransition?: (cb: () => void) => { ready: Promise<void> };
        }
      ).startViewTransition;

      if (!startVT || prefersReduced) {
        root.classList.add("theme-switching");
        applyDom();
        void window.getComputedStyle(root).color;
        requestAnimationFrame(() => root.classList.remove("theme-switching"));
        return;
      }

      const isMobile =
        window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
      const x =
        event && typeof event.clientX === "number" && event.clientX > 0
          ? event.clientX
          : window.innerWidth / 2;
      const y =
        event && typeof event.clientY === "number" && event.clientY > 0
          ? event.clientY
          : window.innerHeight / 2;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = startVT.call(document, applyDom);
      transition.ready
        .then(() => {
          if (isMobile) {
            root.animate(
              { opacity: [1, 0] },
              { duration: 180, easing: "ease-out", pseudoElement: "::view-transition-old(root)" }
            );
            root.animate(
              { opacity: [0, 1] },
              { duration: 180, easing: "ease-out", pseudoElement: "::view-transition-new(root)" }
            );
          } else {
            root.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 420,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          }
        })
        .catch(() => {});
    },
    []
  );

  const setAccent = React.useCallback(
    (next: AccentKey) => {
      const root = document.documentElement;
      root.setAttribute("data-accent", next);
      try {
        localStorage.setItem("bp-accent", next);
      } catch {
        // Ignore storage errors
      }
      setAccentState(next);
      syncTokens();
    },
    [syncTokens]
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      accent,
      bgHex: tokens.bg,
      fgHex: tokens.fg,
      toggleTheme,
      setAccent,
    }),
    [theme, accent, tokens.bg, tokens.fg, toggleTheme, setAccent]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <ToastProvider>
            {children}
            <TooltipPortal />
          </ToastProvider>
        </ThemeProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
