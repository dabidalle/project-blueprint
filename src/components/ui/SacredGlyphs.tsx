import * as React from "react";
import { cn } from "@/lib/cn";

export type SacredGlyphId =
  | "horus"
  | "ankh"
  | "scarab"
  | "maat"
  | "obelisk"
  | "pyramids"
  | "tut"
  | "cartouche"
  | "cartouche-horizontal"
  | "lotus"
  | "winged-sun";

export interface SacredGlyphProps extends React.HTMLAttributes<HTMLSpanElement> {
  id: SacredGlyphId;
  strokeWidth?: number;
}

const GLYPH_SRC: Record<SacredGlyphId, string> = {
  horus: "/glyphs/horus.png",
  ankh: "/glyphs/ankh.png",
  scarab: "/glyphs/scarab.png",
  maat: "/glyphs/maat.png",
  obelisk: "/glyphs/obelisk.png",
  pyramids: "/glyphs/pyramids.png",
  tut: "/glyphs/tut.png",
  cartouche: "/glyphs/cartouche.png",
  "cartouche-horizontal": "/glyphs/cartouche-horizontal.png",
  lotus: "/glyphs/lotus.png",
  "winged-sun": "/glyphs/winged-sun.png",
};

/**
 * High-resolution Nano Banana sacred emblems rendered as CSS alpha masks
 * so they dynamically inherit `currentColor` across Dark, Light, and Gold modes.
 */
export function SacredGlyph({
  id,
  className,
  style,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  strokeWidth,
  ...rest
}: SacredGlyphProps) {
  const src = GLYPH_SRC[id];
  return (
    <span
      className={cn("sacred-glyph-mask", className)}
      style={{
        ...style,
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
      }}
      {...rest}
    />
  );
}
