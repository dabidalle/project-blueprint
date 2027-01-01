"use client";

import * as React from "react";
import { useShell } from "@/components/shell/AppShell";
import { SectionLink } from "@/components/shell/SectionLink";
import { Letters } from "@/components/ui/Letters";
import { NAV_SECTIONS } from "@/lib/blueprint-data";

/** How long the reader has to stay at the very end before the next chapter opens. */
const DWELL_MS = 220;

/** Keep scrolling past the end of a chapter: the next title grows, then you go into it. */
export function SectionPager({ href }: { href: string }) {
  const { navigateTo } = useShell();
  const next = NAV_SECTIONS[NAV_SECTIONS.findIndex((s) => s.href === href) + 1];
  const nextHref = next?.href;

  const runwayRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const runway = runwayRef.current;
    if (!nextHref || !runway) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let timer = 0;
    let done = false;
    // Only a deliberate scroll from above may open the next chapter. Without this,
    // coming back with the browser's Back button would bounce straight forward again.
    let userActed = false;
    let armed = false;

    const progress = () => {
      const box = runway.getBoundingClientRect();
      const travel = box.height - window.innerHeight;
      return travel > 0 ? Math.min(1, Math.max(0, -box.top / travel)) : 0;
    };

    const update = () => {
      frame = 0;
      if (done) return;
      const p = progress();
      runway.style.setProperty("--p", p.toFixed(3));
      if (userActed && p < 0.5) armed = true;

      if (armed && p >= 0.995) {
        timer ||= window.setTimeout(() => {
          timer = 0;
          if (progress() < 0.995) return;
          done = true;
          navigateTo(nextHref, titleRef.current);
        }, DWELL_MS);
      } else if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const markUser = () => {
      userActed = true;
      schedule();
    };

    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    inputs.forEach((type) => window.addEventListener(type, markUser, { passive: true }));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      inputs.forEach((type) => window.removeEventListener(type, markUser));
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [nextHref, navigateTo]);

  // The last chapter ends normally, so the footer stays reachable.
  if (!next) {
    return (
      <nav className="next-chapter-end" aria-label="End of the blueprint">
        <SectionLink href="/" className="btn btn-sm">
          Back to all sections
        </SectionLink>
      </nav>
    );
  }

  return (
    <div ref={runwayRef} className="next-chapter">
      <div className="next-chapter-stage">
        <SectionLink
          href={next.href}
          className="next-chapter-link"
          aria-label={`Next: ${next.title}`}
        >
          <span className="next-chapter-num">
            Next · {next.num}
          </span>
          <span ref={titleRef} className="next-chapter-title" data-word>
            <Letters text={next.title} />
          </span>
          <span className="next-chapter-meter" aria-hidden="true" />
          <span className="next-chapter-hint" aria-hidden="true">
            Keep scrolling
          </span>
        </SectionLink>
      </div>
    </div>
  );
}
