"use client";

import * as React from "react";
import { AddIcon, RemoveIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

export interface CollapsibleProps {
  label: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function Collapsible({ label, children, defaultOpen = false }: CollapsibleProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const contentId = React.useId();

  return (
    <div className={cn("collapsible", open && "is-expanded")}>
      <button
        type="button"
        className="collapsible-trigger"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="summary-label">{label}</span>
        <span className="collapsible-toggle-icon" aria-hidden="true">
          <AddIcon className="hi-sm collapsible-icon-add" />
          <RemoveIcon className="hi-sm collapsible-icon-remove" />
        </span>
      </button>

      <div id={contentId} className="collapsible-grid" aria-hidden={!open}>
        <div className="collapsible-grid-inner">
          <div className="collapsible-body">{children}</div>
        </div>
      </div>
    </div>
  );
}
