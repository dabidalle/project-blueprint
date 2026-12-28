"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import { AddIcon, RemoveIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

export interface CollapsibleProps {
  label: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function Collapsible({ label, children, defaultOpen = false }: CollapsibleProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className={cn("collapsible", open && "is-expanded")} style={{ borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", backgroundColor: "var(--surface-1)", marginTop: "1.2rem", overflow: "hidden" }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          padding: "0.9rem 1.15rem",
          fontSize: "0.86rem",
          fontWeight: 600,
          color: "var(--foreground)",
          background: "transparent",
          border: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          textAlign: "start",
        }}
      >
        <span className="summary-label">{label}</span>
        <span className="collapsible-toggle-icon" aria-hidden="true">
          <AddIcon className="hi-sm collapsible-icon-add" />
          <RemoveIcon className="hi-sm collapsible-icon-remove" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <m.div
            initial={{ height: 0, opacity: 0, filter: "blur(6px)" }}
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={{ height: 0, opacity: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="collapsible-body">{children}</div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
