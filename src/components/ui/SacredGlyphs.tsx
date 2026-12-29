import * as React from "react";
import { cn } from "@/lib/cn";

export type SacredGlyphId = "horus" | "ankh" | "scarab" | "maat";

export interface SacredGlyphProps extends React.SVGProps<SVGSVGElement> {
  id: SacredGlyphId;
  strokeWidth?: number;
}

/**
 * Custom geometric monoline SVGs for Blueprint.md:
 * - horus:  Eye of Horus (Vision / Design System)
 * - ankh:   Ankh (Core / Mindset)
 * - scarab: Khepri Scarab (Transformation / Architecture)
 * - maat:   Feather of Maat (Balance / Responsive Precision)
 */
export function SacredGlyph({
  id,
  className,
  strokeWidth = 1.6,
  ...rest
}: SacredGlyphProps) {
  switch (id) {
    case "horus":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("sacred-glyph-svg", className)}
          {...rest}
        >
          {/* Arched brow */}
          <path d="M10 21 C20 12, 40 12, 54 20" />
          {/* Almond eye contour + outer cosmetic line */}
          <path d="M12 29 C21 20, 39 20, 48 29 C39 36, 21 36, 12 29 Z" />
          <path d="M48 29 L56 29" />
          {/* Iris + pupil */}
          <circle cx="30" cy="28" r="5.5" />
          <circle cx="30" cy="28" r="1.8" fill="currentColor" stroke="none" />
          {/* Vertical falcon teardrop */}
          <path d="M30 35 L30 50" />
          {/* Iconic spiral tail */}
          <path d="M35 35 C40 43, 47 47, 52 46 C56 45, 56 40, 52 39 C49 38.5, 48 41, 50 42.5" />
          {/* Inner bridge mark */}
          <path d="M18 33 L12 37" />
        </svg>
      );

    case "ankh":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("sacred-glyph-svg", className)}
          {...rest}
        >
          {/* Geometric teardrop loop */}
          <path d="M32 10 C40 10, 43 18, 39 25 C36.5 29.5, 33.5 32, 32 33 C30.5 32, 27.5 29.5, 25 25 C21 18, 24 10, 32 10 Z" />
          {/* Inner architectural echo */}
          <path d="M32 15.5 C36 15.5, 37.5 20, 35 24 C33.8 26, 32.6 27.5, 32 28.2 C31.4 27.5, 30.2 26, 29 24 C26.5 20, 28 15.5, 32 15.5 Z" opacity="0.55" />
          {/* Crossbar */}
          <path d="M18 33 L46 33" />
          {/* Pillar */}
          <path d="M32 33 L32 55" />
          {/* Subtle architectural base cap */}
          <path d="M27 55 L37 55" />
        </svg>
      );

    case "scarab":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("sacred-glyph-svg", className)}
          {...rest}
        >
          {/* Solar disc */}
          <circle cx="32" cy="11" r="4.5" />
          {/* Front legs cradling the sun */}
          <path d="M25 22 L19 15 L23 11" />
          <path d="M39 22 L45 15 L41 11" />
          {/* Head & pronotum */}
          <path d="M24 25 C24 20, 40 20, 40 25" />
          <path d="M21 31 C21 24, 43 24, 43 31 Z" />
          {/* Wing-case (elytra) + center suture */}
          <path d="M21 31 C20 44, 24 53, 32 54 C40 53, 44 44, 43 31" />
          <path d="M32 31 L32 54" />
          {/* Middle & hind symmetrical legs */}
          <path d="M21 35 L13 33 L11 39" />
          <path d="M43 35 L51 33 L53 39" />
          <path d="M22 44 L14 48 L15 54" />
          <path d="M42 44 L50 48 L49 54" />
        </svg>
      );

    case "maat":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("sacred-glyph-svg", className)}
          {...rest}
        >
          {/* Graceful ostrich feather silhouette */}
          <path d="M28 55 C28 40, 29 24, 38 11 C46 14, 48 24, 43 35 C39 43, 33 48, 28 50" />
          {/* Central curved quill spine */}
          <path d="M26 55 C27 42, 31 28, 39 14" />
          {/* Left plume edge */}
          <path d="M38 11 C28 15, 22 25, 22 36 C22 42, 24 46, 27.5 49" />
          {/* Subtle geometric barb lines */}
          <path d="M33 25 L41 22" opacity="0.65" />
          <path d="M31 33 L41 30" opacity="0.65" />
          <path d="M29 41 L37 39" opacity="0.65" />
          <path d="M32 23 L25 22" opacity="0.65" />
          <path d="M30 31 L23 31" opacity="0.65" />
        </svg>
      );
  }
}
