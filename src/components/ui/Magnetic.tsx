"use client";

import * as React from "react";
import { m, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/cn";

const MAGNETIC_SPRING = { stiffness: 320, damping: 20, mass: 0.45 };

function supportsMagnetic(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  disabled?: boolean;
  className?: string;
}

export function Magnetic({
  children,
  strength = 6,
  disabled = false,
  className,
}: MagneticProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  React.useEffect(() => {
    if (disabled || strength <= 0) {
      rawX.set(0);
      rawY.set(0);
    }
  }, [disabled, strength, rawX, rawY]);

  const onPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (disabled || strength <= 0 || e.pointerType !== "mouse" || !supportsMagnetic()) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(nx * strength);
    rawY.set(ny * strength);
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <m.span
      ref={ref}
      style={{ x, y }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={cn("inline-flex", className)}
    >
      {children}
    </m.span>
  );
}
