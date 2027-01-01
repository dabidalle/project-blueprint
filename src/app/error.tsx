"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ErrorReference } from "@/components/blueprint/ErrorReference";
import { UnfinishedPage } from "@/components/blueprint/UnfinishedPage";
import { SectionLink } from "@/components/shell/SectionLink";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const pathname = usePathname();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <UnfinishedPage
      word="Error"
      title="The ink ran out."
      actions={
        <>
          <button type="button" className="btn btn-accent hero-cta" onClick={() => retry()}>
            Try again
          </button>
          {pathname !== "/" && (
            <SectionLink href="/" className="btn hero-cta">
              Back to the blueprint
            </SectionLink>
          )}
        </>
      }
    >
      <p>Something broke while drawing this page. Trying again usually fixes it.</p>
      <ErrorReference error={error} />
    </UnfinishedPage>
  );
}
