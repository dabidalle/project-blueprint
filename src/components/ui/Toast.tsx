"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowDownIcon,
  CancelIcon,
  CheckCircleIcon,
  InfoIcon,
} from "@/components/ui/Icons";
import { useDevice } from "@/components/providers";
import { cn } from "@/lib/cn";

export type ToastTone = "default" | "success" | "error";

export interface ToastOptions {
  description?: string;
  onUndo?: () => void;
  undoLabel?: string;
  key?: string;
  unique?: boolean;
  persistent?: boolean;
  durationMs?: number;
}

interface ToastItem {
  id: string;
  dedupeKey: string;
  message: string;
  description?: string;
  tone: ToastTone;
  persistent: boolean;
  durationMs: number;
  count: number;
  onUndo?: () => void;
  undoLabel?: string;
  expiresAt?: number;
  createdAt: number;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone, options?: ToastOptions) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const MAX_VISIBLE_STACK = 3;
const MAX_STORED = 5;
const STACK_GAP = 10;
const PEEK_OFFSET = 10;
const DEFAULT_TOAST_HEIGHT = 58;
const SWIPE_DISMISS_OFFSET = 72;
const SWIPE_DISMISS_VELOCITY = 420;
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { canHover, isTouch } = useDevice();
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const [expanded, setExpanded] = React.useState(false);
  const [totalErrorCount, setTotalErrorCount] = React.useState(0);
  const [heights, setHeights] = React.useState<Record<string, number>>({});

  const regionRef = React.useRef<HTMLDivElement>(null);
  const expandedRef = React.useRef(false);
  const timersRef = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const leaveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const seqRef = React.useRef(0);

  React.useEffect(() => {
    expandedRef.current = expanded;
  }, [expanded]);

  // Collapse expanded deck when tapping outside on touch devices
  React.useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (regionRef.current && !regionRef.current.contains(e.target as Node | null)) {
        setExpanded(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [expanded]);

  const cancelLeaveTimer = React.useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  const clearTimer = React.useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = React.useCallback(
    (id: string) => {
      clearTimer(id);
      setHeights((prev) => {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setToasts((prev) => {
        const next = prev.filter((t) => t.id !== id);
        if (!next.some((t) => t.tone === "error")) {
          setTotalErrorCount(0);
        }
        if (next.length <= 1) {
          setExpanded(false);
        }
        return next;
      });
    },
    [clearTimer]
  );

  const scheduleDismiss = React.useCallback(
    (id: string, durationMs: number, force = false) => {
      clearTimer(id);
      const timer = setTimeout(() => {
        if (force || !expandedRef.current) {
          dismissToast(id);
        }
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [clearTimer, dismissToast]
  );

  React.useEffect(() => {
    if (expanded) {
      for (const t of toasts) {
        if (!t.persistent && !t.onUndo) {
          clearTimer(t.id);
        }
      }
    } else {
      for (const t of toasts) {
        if (!t.persistent && !t.onUndo && !timersRef.current.has(t.id)) {
          scheduleDismiss(t.id, Math.min(t.durationMs, 2400), false);
        }
      }
    }
  }, [expanded, toasts, clearTimer, scheduleDismiss]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const clearToasts = React.useCallback(() => {
    cancelLeaveTimer();
    for (const timer of timersRef.current.values()) clearTimeout(timer);
    timersRef.current.clear();
    setToasts([]);
    setHeights({});
    setTotalErrorCount(0);
    setExpanded(false);
  }, [cancelLeaveTimer]);

  const showToast = React.useCallback(
    (message: string, tone: ToastTone = "default", options: ToastOptions = {}) => {
      const hasUndo = typeof options.onUndo === "function";
      const persistent = hasUndo ? false : (options.persistent ?? tone === "error");
      const durationMs = options.durationMs ?? (hasUndo ? 5000 : 3600);
      seqRef.current += 1;
      const dedupeKey =
        options.key ??
        (hasUndo || options.unique ? `unique:${seqRef.current}` : `${tone}:${message}`);
      const now = Date.now();
      const expiresAt = hasUndo ? now + durationMs : undefined;
      let resultingId = `toast-${seqRef.current}`;

      if (tone === "error") {
        setTotalErrorCount((c) => c + 1);
      }

      setToasts((prev) => {
        const existingIdx = prev.findIndex((t) => t.dedupeKey === dedupeKey);
        if (existingIdx !== -1) {
          const existing = prev[existingIdx];
          resultingId = existing.id;
          const updated: ToastItem = {
            ...existing,
            message,
            description: options.description ?? existing.description,
            tone,
            persistent,
            durationMs,
            onUndo: options.onUndo ?? existing.onUndo,
            undoLabel: options.undoLabel ?? existing.undoLabel,
            expiresAt,
            count: existing.count + 1,
            createdAt: now,
          };
          const rest = prev.filter((_, i) => i !== existingIdx);
          return [updated, ...rest];
        }
        const item: ToastItem = {
          id: resultingId,
          dedupeKey,
          message,
          description: options.description,
          tone,
          persistent,
          durationMs,
          count: 1,
          onUndo: options.onUndo,
          undoLabel: options.undoLabel,
          expiresAt,
          createdAt: now,
        };
        return [item, ...prev].slice(0, MAX_STORED);
      });

      if (hasUndo) {
        scheduleDismiss(resultingId, durationMs, true);
      } else if (!persistent && !expandedRef.current) {
        scheduleDismiss(resultingId, durationMs, false);
      } else {
        clearTimer(resultingId);
      }

      return resultingId;
    },
    [clearTimer, scheduleDismiss]
  );

  const measureHeight = React.useCallback((id: string, node: HTMLDivElement | null) => {
    if (!node) return;
    const h = Math.ceil(node.getBoundingClientRect().height);
    if (h > 0) {
      setHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }));
    }
  }, []);

  const activeErrors = toasts.filter((t) => t.tone === "error").length;
  const visibleCount = expanded ? toasts.length : Math.min(toasts.length, MAX_VISIBLE_STACK);
  const hiddenCount =
    !expanded && toasts.length > MAX_VISIBLE_STACK ? toasts.length - MAX_VISIBLE_STACK : 0;

  const offsets = React.useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (let i = 0; i < toasts.length; i += 1) {
      out.push(acc);
      acc += (heights[toasts[i].id] ?? DEFAULT_TOAST_HEIGHT) + STACK_GAP;
    }
    return out;
  }, [toasts, heights]);

  const frontHeight = toasts[0] ? (heights[toasts[0].id] ?? DEFAULT_TOAST_HEIGHT) : 0;
  const expandedHeight =
    toasts.length > 0
      ? offsets[toasts.length - 1] + (heights[toasts[toasts.length - 1].id] ?? DEFAULT_TOAST_HEIGHT)
      : 0;
  const stackedHeight =
    toasts.length > 0 ? frontHeight + Math.max(0, visibleCount - 1) * PEEK_OFFSET : 0;
  const deckHeight = expanded ? expandedHeight : stackedHeight;

  const handleMouseEnter = () => {
    cancelLeaveTimer();
    if (toasts.length > 1) {
      setExpanded(true);
    } else {
      for (const t of toasts) {
        if (!t.persistent && !t.onUndo) clearTimer(t.id);
      }
    }
  };

  const handleMouseLeave = () => {
    cancelLeaveTimer();
    leaveTimerRef.current = setTimeout(() => {
      setExpanded(false);
    }, 180);
  };

  const value = React.useMemo(
    () => ({ showToast, dismissToast, clearToasts }),
    [showToast, dismissToast, clearToasts]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {toasts.length > 0 && (
        <div
          ref={regionRef}
          className={cn("toast-region", expanded && "is-expanded")}
          aria-live="polite"
          aria-relevant="additions text"
          onMouseEnter={canHover ? handleMouseEnter : undefined}
          onMouseLeave={canHover ? handleMouseLeave : undefined}
          onFocusCapture={canHover ? handleMouseEnter : undefined}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setExpanded(false);
            }
          }}
        >
          {/* Pinned top control bar — never collides with mobile bottom gesture bar */}
          <AnimatePresence>
            {(activeErrors > 0 || toasts.length > 1) && (
              <m.div
                key="toast-controls"
                initial={{ opacity: 0, y: -6, scale: 0.96, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -4, scale: 0.96, filter: "blur(4px)" }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="toast-controls is-shown"
              >
                {activeErrors > 0 && (
                  <span className="toast-error-pill">
                    <span className="toast-error-dot" />
                    {totalErrorCount} {totalErrorCount === 1 ? "error" : "errors"}
                  </span>
                )}

                {toasts.length > 1 && (
                  <>
                    {activeErrors > 0 && <span className="toast-ctrl-sep" />}
                    <button
                      type="button"
                      className={cn("toast-ctrl-btn", expanded && "is-expanded")}
                      onClick={(e) => {
                        e.stopPropagation();
                        cancelLeaveTimer();
                        setExpanded((v) => !v);
                      }}
                    >
                      <span>
                        {expanded
                          ? "Stack"
                          : `${toasts.length} alerts${hiddenCount > 0 ? ` (+${hiddenCount})` : ""}`}
                      </span>
                      <ArrowDownIcon className="hi-xs" />
                    </button>
                    <span className="toast-ctrl-sep" />
                    <button
                      type="button"
                      className="toast-ctrl-btn is-danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearToasts();
                      }}
                    >
                      Clear all
                    </button>
                  </>
                )}
              </m.div>
            )}
          </AnimatePresence>

          <div className={cn("toast-deck-scroll", expanded && "is-expanded")}>
            <div className="toast-deck" style={{ height: deckHeight }}>
              <AnimatePresence initial={false}>
                {toasts.map((toast, idx) => {
                  const isFront = idx === 0;
                  const isHidden = !expanded && idx >= MAX_VISIBLE_STACK;
                  const targetY = expanded
                    ? offsets[idx]
                    : Math.min(idx, MAX_VISIBLE_STACK - 1) * PEEK_OFFSET;
                  const targetScale = expanded
                    ? 1
                    : 1 - Math.min(idx, MAX_VISIBLE_STACK - 1) * 0.045;
                  const targetOpacity = isHidden
                    ? 0
                    : expanded
                      ? 1
                      : Math.max(0.62, 1 - idx * 0.16);

                  return (
                    <m.div
                      key={toast.id}
                      ref={(node) => measureHeight(toast.id, node)}
                      data-tone={toast.tone}
                      drag={isTouch && !isHidden ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.45}
                      onDragEnd={(_, info) => {
                        if (
                          Math.abs(info.offset.x) > SWIPE_DISMISS_OFFSET ||
                          Math.abs(info.velocity.x) > SWIPE_DISMISS_VELOCITY
                        ) {
                          dismissToast(toast.id);
                        }
                      }}
                      initial={{ opacity: 0, y: -12, scale: 0.96, filter: "blur(6px)" }}
                      animate={{
                        opacity: targetOpacity,
                        y: targetY,
                        scale: targetScale,
                        filter: "blur(0px)",
                      }}
                      exit={{ opacity: 0, x: 36, scale: 0.95, filter: "blur(6px)" }}
                      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                      style={{
                        zIndex: 50 - idx,
                        transformOrigin: "top center",
                        pointerEvents: isHidden ? "none" : "auto",
                      }}
                      onClick={(e) => {
                        if ((e.target as HTMLElement | null)?.closest?.("button, a")) return;
                        if (toasts.length <= 1) return;
                        if (!canHover) {
                          setExpanded((v) => !v);
                        } else if (!expanded && !isFront) {
                          setExpanded(true);
                        }
                      }}
                      className={cn("toast-card", !expanded && !isFront && !isHidden && "is-peek")}
                    >
                      <div className={cn("toast-row", !toast.description && "is-single")}>
                        <span className="toast-icon-badge">
                          {toast.tone === "error" ? (
                            <CancelIcon className="hi-sm" />
                          ) : toast.tone === "success" ? (
                            <CheckCircleIcon className="hi-sm" />
                          ) : (
                            <InfoIcon className="hi-sm" />
                          )}
                        </span>

                        <div className="toast-body">
                          <div className="toast-title-row">
                            <p className="toast-msg">{toast.message}</p>
                            {toast.count > 1 && (
                              <span key={toast.count} className="toast-count is-pop">
                                ×{toast.count}
                              </span>
                            )}
                          </div>
                          {toast.description && <p className="toast-desc">{toast.description}</p>}
                        </div>

                        {toast.onUndo && toast.expiresAt && (
                          <UndoCountdownButton
                            expiresAt={toast.expiresAt}
                            label={toast.undoLabel ?? "Undo"}
                            onClick={(e) => {
                              e.stopPropagation();
                              const cb = toast.onUndo;
                              dismissToast(toast.id);
                              cb?.();
                            }}
                          />
                        )}

                        <button
                          type="button"
                          className="toast-dismiss"
                          aria-label="Dismiss notification"
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissToast(toast.id);
                          }}
                        >
                          <CancelIcon className="hi-xs" />
                        </button>
                      </div>

                      {toast.onUndo && (
                        <m.div
                          key={`bar-${toast.id}-${toast.createdAt}`}
                          initial={{ scaleX: 1 }}
                          animate={{ scaleX: 0 }}
                          transition={{ duration: toast.durationMs / 1000, ease: "linear" }}
                          className="toast-countdown"
                        />
                      )}
                    </m.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

function UndoCountdownButton({
  expiresAt,
  label,
  onClick,
}: {
  expiresAt: number;
  label: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const [secondsLeft, setSecondsLeft] = React.useState(() =>
    Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000))
  );

  React.useEffect(() => {
    const tick = () => {
      setSecondsLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [expiresAt]);

  return (
    <button type="button" className="toast-undo-btn" onClick={onClick}>
      <span>{label}</span>
      <span className="toast-undo-sec">{secondsLeft}s</span>
    </button>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
