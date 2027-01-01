"use client";

import { useSyncExternalStore } from "react";
import { UnfinishedPage } from "@/components/blueprint/UnfinishedPage";
import { SectionLink } from "@/components/shell/SectionLink";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { closestChapter } from "@/lib/closest-chapter";

const subscribe = () => () => {};

export function NotFoundView() {
  // The 404 page is prerendered once for every address, so the address is only known in the browser.
  const path = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => ""
  );
  const chapter = closestChapter(path);

  return (
    <UnfinishedPage
      word="404"
      title="This page was never drawn."
      actions={
        <>
          {chapter && (
            <SectionLink href={chapter.href} className="btn btn-accent hero-cta">
              <span>Go to {chapter.title}</span>
              <ArrowRightIcon className="hi-sm" />
            </SectionLink>
          )}
          <SectionLink href="/" className={`btn hero-cta${chapter ? "" : " btn-accent"}`}>
            <span>Back to the blueprint</span>
            {!chapter && <ArrowRightIcon className="hi-sm" />}
          </SectionLink>
        </>
      }
    >
      <p>
        {path ? <code className="inline">{path}</code> : "This address"} isn&apos;t in the blueprint.
        {chapter && <> Did you mean {chapter.title}?</>}
      </p>
    </UnfinishedPage>
  );
}
