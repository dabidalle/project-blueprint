"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ErrorReference } from "@/components/blueprint/ErrorReference";
import { UnfinishedPage } from "@/components/blueprint/UnfinishedPage";
import { fontVariables } from "./fonts";
import "./globals.css";

const subscribe = () => () => {};

/** The saved theme and accent. Storage can be blocked, so fall back to the defaults. */
function useSaved(key: string, fallback: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    },
    () => fallback
  );
}

/** Replaces the whole document when the layout itself fails, so it brings its own styles. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const theme = useSaved("bp-theme", "dark") === "light" ? "light" : "dark";
  const accent = useSaved("bp-accent", "monochrome");
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${theme} ${fontVariables}`} data-accent={accent}>
      <body>
        <title>Something broke — Blueprint.md</title>
        <main style={{ backgroundColor: "var(--background)" }}>
          <UnfinishedPage
            word="Error"
            title="The ink ran out."
            actions={
              <>
                <button type="button" className="btn btn-accent hero-cta" onClick={() => retry()}>
                  Try again
                </button>
                {/* A full page load: nothing that is still running can be trusted here */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/" className="btn hero-cta">
                  Back to the blueprint
                </a>
              </>
            }
          >
            <p>Something broke before this page could be drawn. Trying again usually fixes it.</p>
            <ErrorReference error={error} />
          </UnfinishedPage>
        </main>
      </body>
    </html>
  );
}
