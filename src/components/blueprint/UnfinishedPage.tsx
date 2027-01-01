"use client";

import type * as React from "react";

/** The blank space each word's first letter carries on its left, in em. Removed to meet the margin. */
const BEARING = { "404": 0.04, Error: 0.083 };

interface UnfinishedPageProps {
  /** The big word, left half drawn. */
  word: keyof typeof BEARING;
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}

/**
 * Shared by the 404 and error pages: a drawing that was never finished. The pen stops partway
 * through the word, and whoever lands here can drag it along to ink the rest.
 * It must work without AppShell, because global-error renders outside the layout.
 */
export function UnfinishedPage({ word, title, children, actions }: UnfinishedPageProps) {
  const ink = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    e.currentTarget.style.setProperty("--inked", `${(at * 100).toFixed(1)}%`);
  };

  return (
    <section className="unfinished container">
      <div className="unfinished-sheet">
        <span className="draft-guide" aria-hidden="true" />
        <div
          className="unfinished-word"
          style={
            {
              "--letters": word.length,
              marginInlineStart: `${-BEARING[word]}em`,
            } as React.CSSProperties
          }
          aria-hidden="true"
          onPointerMove={ink}
          onPointerLeave={(e) => e.currentTarget.style.removeProperty("--inked")}
        >
          <span className="draft-outline" data-text={word} />
          <span className="unfinished-ink">{word}</span>
          <span className="unfinished-pen" />
        </div>
      </div>
      <div className="unfinished-body">
        <h1 className="unfinished-title">{title}</h1>
        <div className="unfinished-text">{children}</div>
        <div className="unfinished-actions">{actions}</div>
      </div>
    </section>
  );
}
