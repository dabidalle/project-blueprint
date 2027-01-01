"use client";

import type * as React from "react";
import { m } from "framer-motion";
import { SectionDrawing } from "@/components/blueprint/SectionDrawing";
import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

export function SectionIndex({ returning }: { returning: boolean }) {
  return (
    <nav className="section-index" aria-label="Blueprint sections">
      {NAV_SECTIONS.map((sec) => (
        <m.div
          key={sec.id}
          initial={returning ? false : { opacity: 0, x: -36, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <SectionLink
            href={sec.href}
            className="section-index-link"
            aria-label={`${sec.num} ${sec.title}`}
          >
            <span className="section-index-num" aria-hidden="true">
              {sec.num}
            </span>
            {/* Two stacked copies of each letter, rolled one after another on hover */}
            <span className="section-index-title" aria-hidden="true" data-word>
              {Array.from(sec.title).map((char, i) => {
                const glyph = char === " " ? "\u00A0" : char;
                return (
                  <span
                    key={i}
                    className="section-index-slot"
                    data-letter={glyph}
                    style={{ "--ci": i } as React.CSSProperties}
                  >
                    <span className="section-index-char">{glyph}</span>
                    <span className="section-index-char is-back">{glyph}</span>
                  </span>
                );
              })}
            </span>
            <SectionDrawing href={sec.href} />
            <span className="section-index-arrow" aria-hidden="true">
              <ArrowRightIcon />
            </span>
            <span className="section-index-rule" aria-hidden="true" />
          </SectionLink>
        </m.div>
      ))}
    </nav>
  );
}
