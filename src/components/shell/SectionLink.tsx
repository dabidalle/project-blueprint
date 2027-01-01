"use client";

import Link from "next/link";
import type * as React from "react";
import { useShell } from "@/components/shell/AppShell";

type SectionLinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & { href: string };

export function SectionLink({ href, onClick, ...props }: SectionLinkProps) {
  const { navigateTo } = useShell();

  return (
    <Link
      {...props}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        // Let the browser handle open-in-new-tab and friends.
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigateTo(href, e.currentTarget.querySelector<HTMLElement>("[data-zoom-title]"));
      }}
    />
  );
}
