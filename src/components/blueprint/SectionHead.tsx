"use client";

import type { ReactNode } from "react";
import { m, useReducedMotion } from "framer-motion";

const EXPO_EASE = [0.16, 1, 0.3, 1] as const;

interface SectionHeadProps {
  num: string;
  title: string;
  desc: ReactNode;
}

export function SectionHead({ num, title, desc }: SectionHeadProps) {
  const prefersReduced = useReducedMotion();
  const words = title.trim().split(/\s+/);

  if (prefersReduced) {
    return (
      <div className="section-head">
        <span className="section-num" aria-hidden="true">
          {num}
        </span>
        <h2 className="section-title">
          <span className="section-title-word">{title}</span>
          <span className="section-title-dot" aria-hidden="true">
            .
          </span>
        </h2>
        <div className="section-head-rule" aria-hidden="true" />
        <p className="section-desc">{desc}</p>
      </div>
    );
  }

  return (
    <div className="section-head">
      <m.span
        className="section-num"
        aria-hidden="true"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.82, ease: EXPO_EASE }}
      >
        {num}
      </m.span>

      <h2 className="section-title">
        {words.map((word, idx) => {
          const isLast = idx === words.length - 1;
          return (
            <m.span
              key={`${word}-${idx}`}
              className="section-title-chunk"
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.62,
                delay: 0.03 + idx * 0.042,
                ease: EXPO_EASE,
              }}
            >
              <span className="section-title-word">{word}</span>
              {isLast ? (
                <span className="section-title-dot" aria-hidden="true">
                  .
                </span>
              ) : (
                " "
              )}
            </m.span>
          );
        })}
      </h2>

      <m.div
        className="section-head-rule"
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.78, delay: 0.12, ease: EXPO_EASE }}
      />

      <m.p
        className="section-desc"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.58, delay: 0.16, ease: EXPO_EASE }}
      >
        {desc}
      </m.p>
    </div>
  );
}
