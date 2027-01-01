"use client";

import { useEffect, useState } from "react";
import { HomeHero } from "@/components/blueprint/HomeHero";
import { SectionIndex } from "@/components/blueprint/SectionIndex";
import { cn } from "@/lib/cn";

/** How long the page takes to draw itself, in ms (see "Home draws itself" in globals.css). */
const DRAFT_TIME = 2600;

/** The drawing plays once per visit, not every time you come back. */
let hasBeenShown = false;

/** For arrivals that bring their own motion: the rows must not slide while a word lands on one. */
export function skipHomeEntrance() {
  hasBeenShown = true;
}

export function HomePageView({ mdLines }: { mdLines: number }) {
  const [returning] = useState(() => hasBeenShown);
  const [drafting, setDrafting] = useState(!returning);
  useEffect(() => {
    hasBeenShown = true;
    const timer = setTimeout(() => setDrafting(false), DRAFT_TIME);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cn("home-page container", drafting && "is-drafting")}>
      <HomeHero mdLines={mdLines} returning={returning} drafting={drafting} />
      <SectionIndex returning={returning} />
    </div>
  );
}
