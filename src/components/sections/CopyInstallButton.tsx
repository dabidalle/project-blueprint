"use client";

import { CopyIcon, TickIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { useCopy } from "@/lib/use-copy";

export function CopyInstallButton() {
  const { copiedKey, copy } = useCopy();
  const copied = copiedKey === "pnpm-cmd";

  return (
    <button
      type="button"
      className={cn("btn btn-sm", copied && "btn-copied")}
      onClick={() =>
        copy("pnpm-cmd", "pnpm add <package>@latest", "Copied pnpm add <package>@latest")
      }
    >
      {copied ? <TickIcon className="hi-sm" /> : <CopyIcon className="hi-sm" />}
      <span>{copied ? "Copied" : "Copy install cmd"}</span>
    </button>
  );
}
