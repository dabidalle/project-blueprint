"use client";

import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

export function SectionPager({ href }: { href: string }) {
  const idx = NAV_SECTIONS.findIndex((s) => s.href === href);
  const prev = NAV_SECTIONS[idx - 1];
  const next = NAV_SECTIONS[idx + 1];

  return (
    <nav className="section-pager" aria-label="Previous and next section">
      <SectionLink href={prev?.href ?? "/"} className="section-pager-link">
        <span className="section-pager-label">Previous</span>
        <span className="section-pager-title">
          <ArrowRightIcon className="hi-sm section-pager-back" />
          {prev?.title ?? "Home"}
        </span>
      </SectionLink>
      <SectionLink href={next?.href ?? "/"} className="section-pager-link is-next">
        <span className="section-pager-label">Next</span>
        <span className="section-pager-title">
          {next?.title ?? "Home"}
          <ArrowRightIcon className="hi-sm" />
        </span>
      </SectionLink>
    </nav>
  );
}
