"use client";

import type { ReactNode } from "react";

interface SectionHeadProps {
  num: string;
  title: string;
  desc: ReactNode;
}

/** Static on purpose: the route transition is the only entrance animation. */
export function SectionHead({ num, title, desc }: SectionHeadProps) {
  return (
    <div className="section-head">
      <span className="section-num" aria-hidden="true">
        {num}
      </span>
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
