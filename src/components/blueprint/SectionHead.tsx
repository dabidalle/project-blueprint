"use client";

import type { ReactNode } from "react";
import { Letters } from "@/components/ui/Letters";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

interface SectionHeadProps {
  num: string;
  title: string;
  desc: ReactNode;
}

/** Static on purpose: the route transition lands the chapter name here. */
export function SectionHead({ num, title, desc }: SectionHeadProps) {
  const number = num.slice(-2);
  const name = NAV_SECTIONS.find((s) => s.num === number)?.title;

  return (
    <div className="section-head">
      <p className="chapter-mark" aria-hidden="true">
        <span className="chapter-mark-num">{number}</span>
        {name && (
          <span className="chapter-mark-word" data-land>
            <Letters text={name} />
          </span>
        )}
      </p>
      <h1 className="section-title">
        <span className="section-title-word">{title}</span>
        <span className="section-title-dot" aria-hidden="true">
          .
        </span>
      </h1>
      <div className="section-head-rule" aria-hidden="true" />
      <p className="section-desc">{desc}</p>
    </div>
  );
}
