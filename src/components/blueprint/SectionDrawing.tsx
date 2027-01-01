import type * as React from "react";

/** Line drawings that sketch themselves on hover. Each entry is one stroke, drawn in order. */
const DRAWINGS: Record<string, string[]> = {
  // A folder tree
  "/architecture": [
    "M4 8h22l5 6h23v12H4z",
    "M16 26v42",
    "M16 40h22",
    "M44 34h44v12H44z",
    "M16 68h22",
    "M44 62h44v12H44z",
    "M98 40h48",
    "M98 68h32",
  ],
  // Colour swatches and a pen-tool curve
  "/design": [
    "M6 22h34v36H6z",
    "M48 22h34v36H48z",
    "M107 23a17 17 0 1 1-.1 0",
    "M134 62C146 12 172 70 194 18",
    "M131 59h6v6h-6z",
    "M191 15h6v6h-6z",
  ],
  // A checklist being ticked off
  "/preflight": [
    "M20 4h16v16H20z",
    "M23 12l4 4 7-9",
    "M48 12h110",
    "M20 32h16v16H20z",
    "M23 40l4 4 7-9",
    "M48 40h84",
    "M20 60h16v16H20z",
    "M23 68l4 4 7-9",
    "M48 68h98",
  ],
};

export function SectionDrawing({ href }: { href: string }) {
  const strokes = DRAWINGS[href];
  if (!strokes) return null;

  return (
    <span className="section-drawing" aria-hidden="true">
      <svg viewBox="0 0 200 80" fill="none">
        {strokes.map((d, i) => (
          <path key={d} d={d} pathLength={1} style={{ "--si": i } as React.CSSProperties} />
        ))}
      </svg>
    </span>
  );
}
