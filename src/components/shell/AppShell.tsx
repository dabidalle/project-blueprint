"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { EasterEggs } from "@/components/blueprint/EasterEggs";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CancelIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { NAV_SECTIONS, PREFLIGHT_ITEMS } from "@/lib/blueprint-data";
import { cn } from "@/lib/cn";
import { useBottomSheetDrag } from "@/lib/use-bottom-sheet-drag";
import { skipHomeEntrance } from "@/components/blueprint/HomePageView";
import { enterPage } from "@/lib/entrances";
import { takeOff, type Flight } from "@/lib/flight";
import { zoomIn, zoomOut } from "@/lib/zoom";

const CHECKLIST_STORAGE_KEY = "bp-preflight-checks";

interface ShellContextValue {
  openModal: () => void;
  openDrawer: () => void;
  /** Animated route change. `title` is the text to fly into, if one was clicked. */
  navigateTo: (href: string, title?: HTMLElement | null) => void;
}

interface ChecklistContextValue {
  checks: Record<number, boolean>;
  completedChecks: number;
  toggleCheck: (id: number) => void;
  resetChecklist: () => void;
}

const ShellContext = React.createContext<ShellContextValue | null>(null);
const ChecklistContext = React.createContext<ChecklistContextValue | null>(null);

export function useShell() {
  const ctx = React.useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used within AppShell");
  return ctx;
}

export function useChecklist() {
  const ctx = React.useContext(ChecklistContext);
  if (!ctx) throw new Error("useChecklist must be used within AppShell");
  return ctx;
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [menuOpen, setMenuOpen] = React.useState(false);
  const [chosenSection, setChosenSection] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [checks, setChecks] = React.useState<Record<number, boolean>>({});

  const mainRef = React.useRef<HTMLElement>(null);
  const leavingRef = React.useRef<Animation | null>(null);
  const flightRef = React.useRef<Flight | null>(null);
  const homeScrollRef = React.useRef<number | null>(null);
  const prevPathRef = React.useRef(pathname);
  const lastFocusRef = React.useRef<HTMLElement | null>(null);
  const modalCloseRef = React.useRef<HTMLButtonElement>(null);
  const drawerCloseRef = React.useRef<HTMLButtonElement>(null);

  const activeSection = NAV_SECTIONS.find((s) => s.href === pathname)?.id ?? "";
  // Chapters flow into the next one on scroll, so only the last one ends with the footer.
  const chapterIndex = NAV_SECTIONS.findIndex((s) => s.href === pathname);
  const hideFooter = chapterIndex !== -1 && chapterIndex < NAV_SECTIONS.length - 1;

  const handleSetMenuOpen = React.useCallback<React.Dispatch<React.SetStateAction<boolean>>>(
    (action) => {
      setMenuOpen(action);
      setChosenSection(null);
    },
    []
  );

  const navigateTo = React.useCallback(
    (href: string, title: HTMLElement | null = null) => {
      if (href === pathname) {
        handleSetMenuOpen(false);
        scrollToTop();
        return;
      }
      if (leavingRef.current) return;
      if (pathname === "/") homeScrollRef.current = window.scrollY;

      // Going home restores the scroll position itself, in the layout effect below.
      const go = () => router.push(href, { scroll: href !== "/" });
      const main = mainRef.current;
      if (!main || prefersReducedMotion()) {
        go();
        return;
      }
      // Carry the chapter's name across; going home, it flies back to its row.
      const word = title ?? (href === "/" ? main.querySelector<HTMLElement>("[data-land]") : null);
      flightRef.current?.cancel();
      flightRef.current = word ? takeOff(main, word, href) : null;
      if (href === "/" && flightRef.current) skipHomeEntrance();
      leavingRef.current = flightRef.current?.departed ?? zoomOut(main, href === "/");
      leavingRef.current.finished.then(go, () => {});
    },
    [pathname, router, handleSetMenuOpen]
  );

  const navigate = React.useCallback(
    (id: string, opts?: { fromCurtain?: boolean }) => {
      const href =
        id === "top" ? pathname : (NAV_SECTIONS.find((s) => s.id === id)?.href ?? "/");

      // From the menu, the curtain lifts first and the new page zooms in behind it.
      if (opts?.fromCurtain && href !== pathname) {
        if (pathname === "/") homeScrollRef.current = window.scrollY;
        setChosenSection(id);
        router.push(href, { scroll: href !== "/" });
        return;
      }

      navigateTo(href);
    },
    [pathname, router, navigateTo]
  );

  // Every route change, browser back and forward included, arrives the same way.
  React.useLayoutEffect(() => {
    if (prevPathRef.current === pathname) return;
    const from = prevPathRef.current;
    prevPathRef.current = pathname;

    leavingRef.current?.cancel();
    leavingRef.current = null;
    const flight = flightRef.current;
    document.documentElement.style.setProperty("--menu-clip-top", "0px");

    if (pathname === "/") {
      if (homeScrollRef.current !== null) {
        window.scrollTo({ top: homeScrollRef.current, behavior: "instant" });
      } else {
        document
          .querySelector(`.section-index a[href="${from}"]`)
          ?.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }

    const main = mainRef.current;
    let stop: (() => void) | null = null;
    if (main && flight && flight.href === pathname) {
      if (pathname !== "/") window.scrollTo({ top: 0, behavior: "instant" });
      flight.land(
        main.querySelector<HTMLElement>(
          pathname === "/" ? `.section-index a[href="${from}"] [data-word]` : "[data-land]"
        )
      );
      flight.href = ""; // Used up: coming back here later must not replay it.
      stop = enterPage(main, pathname, from, 420);
    } else {
      flight?.cancel();
      if (main && !prefersReducedMotion()) {
        // Without a title in the air, chapters can start building right away.
        if (pathname === "/") {
          const zoom = zoomIn(main, true);
          stop = () => zoom.cancel();
        } else {
          stop = enterPage(main, pathname, from, 120);
        }
      }
    }
    const closeTimer = setTimeout(() => handleSetMenuOpen(false), 60);
    return () => {
      clearTimeout(closeTimer);
      stop?.();
    };
  }, [pathname, handleSetMenuOpen]);

  // Keep old single-page anchors (/#section-4) working.
  React.useEffect(() => {
    if (window.location.pathname !== "/") return;
    const section = NAV_SECTIONS.find((s) => `#${s.id}` === window.location.hash);
    if (section) router.replace(section.href);
  }, [router]);

  const openModal = React.useCallback(() => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setModalOpen(true);
  }, []);

  const closeModal = React.useCallback(() => {
    setModalOpen(false);
    requestAnimationFrame(() => lastFocusRef.current?.focus?.());
  }, []);

  const openDrawer = React.useCallback(() => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setDrawerOpen(true);
  }, []);

  const closeDrawer = React.useCallback(() => {
    setDrawerOpen(false);
    requestAnimationFrame(() => lastFocusRef.current?.focus?.());
  }, []);

  const modalBackdropRef = React.useRef<HTMLDivElement | null>(null);
  const modalSheetRef = React.useRef<HTMLDivElement | null>(null);
  const modalHandleRef = React.useRef<HTMLDivElement | null>(null);
  const drawerBackdropRef = React.useRef<HTMLDivElement | null>(null);
  const drawerSheetRef = React.useRef<HTMLDivElement | null>(null);
  const drawerHandleRef = React.useRef<HTMLDivElement | null>(null);

  useBottomSheetDrag({
    open: modalOpen,
    onClose: closeModal,
    mobileBreakpoint: 640,
    backdropRef: modalBackdropRef,
    sheetRef: modalSheetRef,
    handleRef: modalHandleRef,
  });
  useBottomSheetDrag({
    open: drawerOpen,
    onClose: closeDrawer,
    mobileBreakpoint: 768,
    backdropRef: drawerBackdropRef,
    sheetRef: drawerSheetRef,
    handleRef: drawerHandleRef,
  });

  // Hydrate persisted Pre-Flight Checklist
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Record<number, boolean>;
          if (parsed && typeof parsed === "object") setChecks(parsed);
        }
      } catch {
        // Ignore invalid JSON
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Scroll lock, focus management & Escape close for Modal / Drawer
  React.useEffect(() => {
    const locked = modalOpen || drawerOpen;
    if (locked) {
      document.documentElement.classList.add("scroll-locked");
    } else if (!menuOpen) {
      document.documentElement.classList.remove("scroll-locked");
    }
    const focusRaf = modalOpen
      ? requestAnimationFrame(() => modalCloseRef.current?.focus())
      : drawerOpen
        ? requestAnimationFrame(() => drawerCloseRef.current?.focus())
        : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modalOpen) closeModal();
        if (drawerOpen) closeDrawer();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      if (focusRaf !== null) cancelAnimationFrame(focusRaf);
      document.removeEventListener("keydown", onKey);
    };
  }, [modalOpen, drawerOpen, menuOpen, closeModal, closeDrawer]);

  const completedChecks = PREFLIGHT_ITEMS.filter((item) => checks[item.id]).length;

  const toggleCheck = React.useCallback(
    (id: number) => {
      const next = { ...checks, [id]: !checks[id] };
      setChecks(next);
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      const done = Object.values(next).filter(Boolean).length;
      if (done === PREFLIGHT_ITEMS.length && next[id]) {
        showToast(`All ${PREFLIGHT_ITEMS.length} pre-flight checks complete!`, "success", {
          key: "checklist-complete",
        });
      }
    },
    [checks, showToast]
  );

  const resetChecklist = React.useCallback(() => {
    setChecks({});
    try {
      localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast("Checklist reset", "default", { key: "checklist-reset" });
  }, [showToast]);

  const shell = React.useMemo(
    () => ({ openModal, openDrawer, navigateTo }),
    [openModal, openDrawer, navigateTo]
  );
  const checklist = React.useMemo(
    () => ({ checks, completedChecks, toggleCheck, resetChecklist }),
    [checks, completedChecks, toggleCheck, resetChecklist]
  );

  return (
    <ShellContext.Provider value={shell}>
      <ChecklistContext.Provider value={checklist}>
        <EasterEggs />
        <Navbar
          activeSection={activeSection}
          onNavigate={navigate}
          onOpenModal={openModal}
          menuOpen={menuOpen}
          setMenuOpen={handleSetMenuOpen}
          chosenSection={chosenSection}
          isCurtainNavigating={chosenSection !== null}
        />

        <div className="page-curtain">
          <main ref={mainRef} id="top">
            {children}
          </main>
        </div>

        <Footer onNavigate={navigate} hidden={hideFooter} />

      {/* Accessible Scroll-Lock Test Modal (Bottom sheet on mobile, origin-scale dialog on desktop) */}
        <div
          ref={modalBackdropRef}
          className={cn("modal-backdrop", modalOpen && "is-open")}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
          aria-hidden={!modalOpen}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div ref={modalSheetRef} className="modal-dialog">
            <div ref={modalHandleRef} className="modal-handle-zone" aria-hidden="true">
              <div className="modal-handle" />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                marginBottom: "0.85rem",
              }}
            >
              <h3 id="modalTitle" className="card-title" style={{ margin: 0 }}>
                Accessible Scroll-Lock Modal
              </h3>
              <button
                ref={modalCloseRef}
                type="button"
                className="btn btn-icon"
                aria-label="Close modal"
                onClick={closeModal}
              >
                <CancelIcon className="hi-sm" />
              </button>
            </div>
            <p className="card-text" style={{ marginBottom: "1.25rem" }}>
              Bottom-sheet motion on mobile (<code className="inline">&lt; 640px</code>), origin-scale
              dialog on desktop, solid surface elevation, clean <code className="inline">--scrim</code>{" "}
              tint, and focus restoration on close.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
              <button type="button" className="btn btn-sm" onClick={closeModal}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => {
                  closeModal();
                  showToast("Modal confirmed cleanly", "success", { key: "modal-confirm" });
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
  
        {/* Accessible Slide-Over Drawer / Mobile Bottom Sheet */}
        <div
          ref={drawerBackdropRef}
          className={cn("drawer-backdrop", drawerOpen && "is-open")}
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawerTitle"
          aria-hidden={!drawerOpen}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
        >
          <div ref={drawerSheetRef} className="drawer-panel">
            <div ref={drawerHandleRef} className="drawer-handle-zone" aria-hidden="true">
              <div className="drawer-handle" />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                marginBottom: "0.9rem",
              }}
            >
              <h3 id="drawerTitle" className="card-title" style={{ margin: 0 }}>
                Responsive Drawer / Bottom Sheet
              </h3>
              <button
                ref={drawerCloseRef}
                type="button"
                className="btn btn-icon"
                aria-label="Close drawer"
                onClick={closeDrawer}
              >
                <CancelIcon className="hi-sm" />
              </button>
            </div>
            <p className="card-text" style={{ marginBottom: "1.25rem" }}>
              Renders as a rounded-top bottom sheet on mobile (with{" "}
              <code className="inline">env(safe-area-inset-bottom)</code>) and a crisp right-side
              slide-over panel on desktop (<code className="inline">&gt;= 768px</code>).
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => {
                  closeDrawer();
                  showToast("Drawer closed", "default", { key: "drawer-close" });
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </ChecklistContext.Provider>
    </ShellContext.Provider>
  );
}
