"use client";

import * as React from "react";
import { useInView } from "framer-motion";
import { SectionDrawing } from "@/components/blueprint/SectionDrawing";
import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

/** On a first visit the rows wait for the headline to be drawn, then follow one by one. */
const FIRST_ROW_AT = 900;
const ROW_STEP = 110;

/** Draws a row when it scrolls into view: its rule first, then the name rises off it. */
function IndexRow({
  index,
  returning,
  children,
}: {
  index: number;
  returning: boolean;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const mountedAt = React.useRef(0);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [drawn, setDrawn] = React.useState(returning);

  React.useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  React.useEffect(() => {
    if (!inView) return;
    const turn = FIRST_ROW_AT + index * ROW_STEP;
    const wait = Math.max(0, turn - (performance.now() - mountedAt.current));
    const timer = setTimeout(() => setDrawn(true), wait);
    return () => clearTimeout(timer);
  }, [inView, index]);

  return (
    <div ref={ref} className={drawn ? undefined : "is-undrawn"}>
      {children}
    </div>
  );
}

export function SectionIndex({ returning }: { returning: boolean }) {
  return (
    <nav className="section-index" aria-label="Blueprint sections">
      {NAV_SECTIONS.map((sec, index) => (
        <IndexRow key={sec.id} index={index} returning={returning}>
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
        </IndexRow>
      ))}
    </nav>
  );
}
