"use client";

import * as React from "react";
import { useToast } from "@/components/ui/Toast";

/** Text to copy, or a loader for text that is only fetched on click. */
export type CopySource = string | (() => Promise<string>);

export async function fetchBlueprint() {
  const res = await fetch("/blueprint.md");
  if (!res.ok) throw new Error(`blueprint.md request failed: ${res.status}`);
  return res.text();
}

async function writeClipboard(source: CopySource) {
  if (typeof source === "string") return navigator.clipboard.writeText(source);
  // Safari drops the click permission after an await, so hand the clipboard a promise.
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
    const blob = source().then((text) => new Blob([text], { type: "text/plain" }));
    return navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
  }
  return navigator.clipboard.writeText(await source());
}

export function useCopy() {
  const { showToast } = useToast();
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const copy = React.useCallback(
    async (key: string, source: CopySource, toastMsg?: string) => {
      try {
        await writeClipboard(source);
      } catch {
        showToast("Copy failed", "error", { key: "clipboard-copy" });
        return;
      }
      setCopiedKey(key);
      if (toastMsg) showToast(toastMsg, "success", { key: "clipboard-copy" });
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    },
    [showToast]
  );

  return { copiedKey, copy };
}
