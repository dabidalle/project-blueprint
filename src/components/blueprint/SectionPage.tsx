import type { ReactNode } from "react";
import { SectionPager } from "@/components/blueprint/SectionPager";
import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function SectionPage({ href, children }: { href: string; children: ReactNode }) {
  return (
    <div className="section-page container">
      <SectionLink href="/" className="section-back">
        <ArrowRightIcon className="hi-sm" />
        <span>All sections</span>
      </SectionLink>
      {children}
      <SectionPager href={href} />
    </div>
  );
}
