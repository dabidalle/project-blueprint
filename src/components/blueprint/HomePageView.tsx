"use client";

import { useEffect, useState } from "react";
import { HomeHero } from "@/components/blueprint/HomeHero";
import { SectionIndex } from "@/components/blueprint/SectionIndex";
import { cn } from "@/lib/cn";

/** The hero entrance plays once per visit, not every time you come back. */
let hasBeenShown = false;

/** For arrivals that bring their own motion: the rows must not slide while a word lands on one. */
export function skipHomeEntrance() {
  hasBeenShown = true;
}

export function HomePageView({ mdLines }: { mdLines: number }) {
  const [returning] = useState(() => hasBeenShown);
  useEffect(() => {
    hasBeenShown = true;
  }, []);

  return (
    <div className={cn("home-page container", returning && "is-return")}>
      <HomeHero mdLines={mdLines} returning={returning} />
      <SectionIndex returning={returning} />
    </div>
  );
}
