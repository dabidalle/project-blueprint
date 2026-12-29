"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { domMax, LazyMotion, MotionConfig } from "framer-motion";
import { ToastProvider } from "@/components/ui/Toast";
import { TooltipPortal } from "@/components/ui/TooltipPortal";

export type ThemeMode = "dark" | "light";
export type AccentKey =
  | "monochrome"
  | "crimson"
  | "gold"
  | "emerald"
  | "cobalt"
  | "amethyst"
  | "copper"
  | "titanium";
export type DeviceType = "phone" | "tablet" | "desktop";
export type InputModality = "touch" | "mouse";

export interface DeviceContextValue {
  device: DeviceType;
  input: InputModality;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  canHover: boolean;
}

const DeviceContext = React.createContext<DeviceContextValue | null>(null);

function detectDevice(): { device: DeviceType; input: InputModality } {
  if (typeof window === "undefined") {
    return { device: "desktop", input: "mouse" };
  }
  const ua = navigator.userAgent || "";
  const mtp = navigator.maxTouchPoints || 0;
  const isIPad = /iPad/i.test(ua) || (navigator.platform === "MacIntel" && mtp > 1);
  const isPhoneUA =
    /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(ua);
  const isTabletUA =
    isIPad || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || /Tablet|Silk/i.test(ua);

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const noHover = window.matchMedia("(hover: none)").matches;
  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const w = window.innerWidth || 0;

  const touch =
    Boolean((coarse || noHover || isPhoneUA || isTabletUA) && !fineHover) ||
    ((isPhoneUA || isTabletUA) && mtp > 0);

  const device: DeviceType = isPhoneUA
    ? "phone"
    : isTabletUA
      ? "tablet"
      : touch
        ? w < 768
          ? "phone"
          : w < 1280
            ? "tablet"
            : "desktop"
        : "desktop";

  return { device, input: touch ? "touch" : "mouse" };
}

function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<{ device: DeviceType; input: InputModality }>({
    device: "desktop",
    input: "mouse",
  });

  React.useEffect(() => {
    const sync = () => {
      const next = detectDevice();
      const root = document.documentElement;
      root.setAttribute("data-device", next.device);
      root.setAttribute("data-input", next.input);
      setState((prev) =>
        prev.device === next.device && prev.input === next.input ? prev : next
      );
    };

    const raf = requestAnimationFrame(sync);
    const queries = [
      window.matchMedia("(pointer: coarse)"),
      window.matchMedia("(hover: none)"),
      window.matchMedia("(hover: hover) and (pointer: fine)"),
    ];
    for (const mq of queries) {
      mq.addEventListener("change", sync);
    }
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("orientationchange", sync, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      for (const mq of queries) {
        mq.removeEventListener("change", sync);
      }
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
    };
  }, []);

  const value = React.useMemo<DeviceContextValue>(() => {
    const isTouch = state.input === "touch";
    return {
      device: state.device,
      input: state.input,
      isPhone: state.device === "phone",
      isTablet: state.device === "tablet",
      isDesktop: state.device === "desktop",
      isTouch,
      canHover: !isTouch,
    };
  }, [state.device, state.input]);

  return <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>;
}

export function useDevice() {
  const ctx = React.useContext(DeviceContext);
  if (!ctx) throw new Error("useDevice must be used within Providers");
  return ctx;
}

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
    label: "Champagne Gold",
    swatch: "linear-gradient(135deg, #f7de8b 0%, #d9a438 48%, #a67418 100%)",
  },
  emerald: {
    label: "Royal Emerald",
    swatch: "#10b981",
  },
  cobalt: {
    label: "Sapphire Cobalt",
    swatch: "#2563eb",
  },
  amethyst: {
    label: "Imperial Plum",
    swatch: "#9333ea",
  },
  copper: {
    label: "Burnt Copper",
    swatch: "#d97745",
  },
  titanium: {
    label: "Natural Titanium",
    swatch: "#94a3b8",
  },
};

export const ACCENT_KEYS: AccentKey[] = [
  "monochrome",
  "crimson",
  "gold",
  "emerald",
  "cobalt",
  "amethyst",
  "copper",
  "titanium",
];

interface ThemeContextValue {
  theme: ThemeMode;
  accent: AccentKey;
  bgHex: string;
  fgHex: string;
  sacredUnlocked: boolean;
  unlockSacred: () => void;
  toggleTheme: (event?: React.MouseEvent<HTMLElement>) => void;
  setAccent: (next: AccentKey, event?: React.MouseEvent<HTMLElement>) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function expandHex(raw: string, fallback: string): string {
  const clean = raw.trim().toUpperCase();
  const shortMatch = clean.match(/^#([0-9A-F]{3})$/);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return clean || fallback;
}

function readComputedTokens(): { bg: string; fg: string } {
  if (typeof window === "undefined") return { bg: "#000000", fg: "#FAFAFA" };
  const styles = getComputedStyle(document.documentElement);
  return {
    bg: expandHex(styles.getPropertyValue("--background"), "#000000"),
    fg: expandHex(styles.getPropertyValue("--foreground"), "#FAFAFA"),
  };
}

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { isPhone, isTouch } = useDevice();
  const [theme, setTheme] = React.useState<ThemeMode>("dark");
  const [accent, setAccentState] = React.useState<AccentKey>("monochrome");
  const [sacredUnlocked, setSacredUnlocked] = React.useState(false);
  const sacredUnlockedRef = React.useRef(false);
  const [tokens, setTokens] = React.useState<{ bg: string; fg: string }>({
    bg: "#000000",
    fg: "#FAFAFA",
  });

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const root = document.documentElement;
      const initialTheme: ThemeMode = root.classList.contains("light") ? "light" : "dark";
      let unlocked = false;
      try {
        unlocked = localStorage.getItem("bp-sacred-unlocked") === "1";
      } catch {
        // Ignore storage errors
      }
      sacredUnlockedRef.current = unlocked;
      setSacredUnlocked(unlocked);
      const attrAccent = root.getAttribute("data-accent") as AccentKey | null;
      const validAccent: AccentKey =
        attrAccent && ACCENT_KEYS.includes(attrAccent) ? attrAccent : "monochrome";
      const initialAccent: AccentKey =
        validAccent === "gold" && !unlocked ? "monochrome" : validAccent;
      if (validAccent === "gold" && !unlocked) {
        root.setAttribute("data-accent", "monochrome");
      }
      setTheme(initialTheme);
      setAccentState(initialAccent);
      const nextTokens = readComputedTokens();
      setTokens((prev) =>
        prev.bg === nextTokens.bg && prev.fg === nextTokens.fg ? prev : nextTokens
      );
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const activeTransitionRef = React.useRef<{
    skipTransition?: () => void;
    finished?: Promise<void>;
  } | null>(null);

  const runAppearanceTransition = React.useCallback(
    (
      event: React.MouseEvent<HTMLElement> | undefined,
      applyDom: () => void,
      options: { desktopDuration: number; softOpacity?: boolean }
    ) => {
      const root = document.documentElement;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const startVT = (
        document as Document & {
          startViewTransition?: (cb: () => void) => {
            ready: Promise<void>;
            finished?: Promise<void>;
            skipTransition?: () => void;
          };
        }
      ).startViewTransition;

      if (!startVT || prefersReduced) {
        root.classList.add("theme-switching");
        flushSync(applyDom);
        void window.getComputedStyle(root).color;
        requestAnimationFrame(() => root.classList.remove("theme-switching"));
        return;
      }

      const isMobile = isPhone || isTouch || window.innerWidth < 768;

      // Resolve origin from the clicked button/dot center (keyboard-safe)
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      const targetEl = event?.currentTarget;
      if (targetEl && typeof targetEl.getBoundingClientRect === "function") {
        const rect = targetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          x = rect.left + rect.width / 2;
          y = rect.top + rect.height / 2;
        }
      } else if (event && typeof event.clientX === "number" && event.clientX > 0) {
        x = event.clientX;
        y = event.clientY;
      }

      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const launchTransition = () => {
        // Freeze CSS transitions during snapshot capture so nothing races the GPU reveal
        root.classList.add("theme-switching");

        const transition = startVT.call(document, () => {
          flushSync(applyDom);
        });
        activeTransitionRef.current = transition;

        const duration = isMobile
          ? Math.min(options.desktopDuration, 360)
          : options.desktopDuration;

        transition.ready
          .then(() => {
            root.animate(
              [
                { clipPath: `circle(0px at ${x}px ${y}px)` },
                { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)` },
              ],
              {
                duration,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {});

        const cleanup = () => {
          if (activeTransitionRef.current === transition) {
            activeTransitionRef.current = null;
          }
          root.classList.remove("theme-switching");
        };

        if (transition.finished) {
          transition.finished.then(cleanup, cleanup);
        } else {
          transition.ready.finally(() => {
            setTimeout(cleanup, duration + 24);
          });
        }
      };

      if (activeTransitionRef.current) {
        try {
          activeTransitionRef.current.skipTransition?.();
        } catch {
          // Ignore already-finished transitions
        }
        activeTransitionRef.current = null;
        root.classList.remove("theme-switching");
      }

      try {
        launchTransition();
      } catch {
        // Fallback if browser rejects back-to-back ViewTransition in same tick
        root.classList.add("theme-switching");
        flushSync(applyDom);
        requestAnimationFrame(() => root.classList.remove("theme-switching"));
      }
    },
    [isPhone, isTouch]
  );

  const toggleTheme = React.useCallback(
    (event?: React.MouseEvent<HTMLElement>) => {
      const root = document.documentElement;
      const nextMode: ThemeMode = root.classList.contains("dark") ? "light" : "dark";

      runAppearanceTransition(
        event,
        () => {
          root.classList.remove("dark", "light");
          root.classList.add(nextMode);
          try {
            localStorage.setItem("bp-theme", nextMode);
          } catch {
            // Ignore storage errors
          }
          setTheme(nextMode);
          setTokens(readComputedTokens());
        },
        { desktopDuration: 460 }
      );
    },
    [runAppearanceTransition]
  );

  const applyAccent = React.useCallback(
    (next: AccentKey, event?: React.MouseEvent<HTMLElement>, force = false) => {
      if (next === "gold" && !force && !sacredUnlockedRef.current) return;
      const root = document.documentElement;
      const current = (root.getAttribute("data-accent") as AccentKey | null) || "monochrome";
      if (current === next) return;

      runAppearanceTransition(
        event,
        () => {
          root.setAttribute("data-accent", next);
          try {
            localStorage.setItem("bp-accent", next);
          } catch {
            // Ignore storage errors
          }
          setAccentState(next);
          setTokens(readComputedTokens());
        },
        { desktopDuration: 340 }
      );
    },
    [runAppearanceTransition]
  );

  const setAccent = React.useCallback(
    (next: AccentKey, event?: React.MouseEvent<HTMLElement>) => {
      applyAccent(next, event, false);
    },
    [applyAccent]
  );

  const unlockSacred = React.useCallback(() => {
    sacredUnlockedRef.current = true;
    setSacredUnlocked(true);
    try {
      localStorage.setItem("bp-sacred-unlocked", "1");
    } catch {
      // Ignore storage errors
    }
    applyAccent("gold", undefined, true);
  }, [applyAccent]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      accent,
      bgHex: tokens.bg,
      fgHex: tokens.fg,
      sacredUnlocked,
      unlockSacred,
      toggleTheme,
      setAccent,
    }),
    [theme, accent, tokens.bg, tokens.fg, sacredUnlocked, unlockSacred, toggleTheme, setAccent]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within Providers");
  return ctx;
}

/* ==========================================================================
   Site-wide Magnetic Pull (delegated, GPU translate, mouse-only)
   ========================================================================== */
interface MagneticContextValue {
  enabled: boolean;
  strength: number;
  setEnabled: (next: boolean) => void;
  setStrength: (next: number) => void;
}

const MagneticContext = React.createContext<MagneticContextValue | null>(null);
const MAGNETIC_SELECTOR = ".btn, .btn-icon, .header-menu-btn";

function MagneticProvider({ children }: { children: React.ReactNode }) {
  const { isTouch } = useDevice();
  const [enabled, setEnabledState] = React.useState(true);
  const [strength, setStrengthState] = React.useState(6);

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const e = localStorage.getItem("bp-magnetic");
        const s = Number(localStorage.getItem("bp-magnetic-strength"));
        if (e !== null) setEnabledState(e === "1");
        if (Number.isFinite(s) && s > 0) setStrengthState(s);
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const setEnabled = React.useCallback((next: boolean) => {
    setEnabledState(next);
    try {
      localStorage.setItem("bp-magnetic", next ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setStrength = React.useCallback((next: number) => {
    setStrengthState(next);
    try {
      localStorage.setItem("bp-magnetic-strength", String(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  React.useEffect(() => {
    const active =
      enabled &&
      !isTouch &&
      strength > 0 &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!active) return;

    let current: HTMLElement | null = null;
    let raf = 0;
    let lastX = 0;
    let lastY = 0;

    const release = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("translate");
      el.classList.remove("is-magnetic");
    };

    const apply = () => {
      raf = 0;
      if (!current) return;
      const r = current.getBoundingClientRect();
      const dx = (lastX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (lastY - (r.top + r.height / 2)) / (r.height / 2);
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      current.style.translate = `${(clamp(dx) * strength).toFixed(2)}px ${(
        clamp(dy) * strength * 0.6
      ).toFixed(2)}px`;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target instanceof Element ? e.target : null;
      const el = target?.closest<HTMLElement>(MAGNETIC_SELECTOR) ?? null;
      const usable = el && !el.closest(".magnetic-wrap") && !(el as HTMLButtonElement).disabled;
      const next = usable ? el : null;
      if (next !== current) {
        release(current);
        current = next;
        current?.classList.add("is-magnetic");
      }
      if (!current) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      release(current);
      current = null;
    };

    let attached = false;
    const attachListeners = () => {
      attached = true;
      document.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      window.addEventListener("scroll", onLeave, { passive: true });
    };

    // Wait until after hydration settles so pointermove never mutates unhydrated SSR nodes
    let initRaf2 = 0;
    const initRaf1 = requestAnimationFrame(() => {
      initRaf2 = requestAnimationFrame(attachListeners);
    });

    return () => {
      cancelAnimationFrame(initRaf1);
      if (initRaf2) cancelAnimationFrame(initRaf2);
      if (raf) cancelAnimationFrame(raf);
      release(current);
      if (attached) {
        document.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("blur", onLeave);
        window.removeEventListener("scroll", onLeave);
      }
    };
  }, [enabled, strength, isTouch]);

  const value = React.useMemo(
    () => ({ enabled, strength, setEnabled, setStrength }),
    [enabled, strength, setEnabled, setStrength]
  );

  return <MagneticContext.Provider value={value}>{children}</MagneticContext.Provider>;
}

export function useMagnetic() {
  const ctx = React.useContext(MagneticContext);
  if (!ctx) throw new Error("useMagnetic must be used within Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <DeviceProvider>
          <ThemeProvider>
            <MagneticProvider>
              <ToastProvider>
                {children}
                <TooltipPortal />
              </ToastProvider>
            </MagneticProvider>
          </ThemeProvider>
        </DeviceProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
