"use client";

import * as React from "react";
import { useDevice } from "@/components/providers";
import { PhoneIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";

export function OverflowCheck() {
  const { isTouch } = useDevice();
  const { showToast } = useToast();
  const [overflowMsg, setOverflowMsg] = React.useState<{ text: string; ok: boolean | null }>({
    text: "",
    ok: null,
  });

  const runOverflowCheck = () => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    const ok = sw <= iw;
    setOverflowMsg({
      text: `${ok ? "PASS" : "OVERFLOW"} — scrollWidth: ${sw}px / innerWidth: ${iw}px`,
      ok,
    });
    showToast(
      ok ? "Zero horizontal overflow" : `Overflow detected: ${sw - iw}px`,
      ok ? "success" : "error",
      { key: "overflow-check" }
    );
  };

  return (
    <div className="callout">
    <div>
      <strong>Target Viewports:</strong> <code className="inline">375×812</code> ·{" "}
      <code className="inline">768×1024</code> · <code className="inline">1280×720</code> ·{" "}
      <code className="inline">1440×900</code>
      <div
        style={{
          marginTop: "0.25rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.78rem",
          color:
            overflowMsg.ok === null
              ? "var(--muted)"
              : overflowMsg.ok
                ? "var(--success)"
                : "var(--danger)",
        }}
      >
        {overflowMsg.ok === null
          ? isTouch
            ? "Tap to measure scrollWidth vs. innerWidth right now."
            : "Click to measure scrollWidth vs. innerWidth right now."
          : overflowMsg.text}
      </div>
    </div>
    <button type="button" className="btn btn-accent btn-sm" onClick={runOverflowCheck}>
      <PhoneIcon className="hi-sm" />
      <span>Run Overflow Check</span>
    </button>
  </div>
  );
}
