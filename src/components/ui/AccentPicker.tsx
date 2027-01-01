"use client";

import { ACCENT_KEYS, ACCENT_META, useDevice, useTheme } from "@/components/providers";
import { LockIcon } from "@/components/ui/Icons";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

/** Brand accent swatches. Gold stays locked until the footer relics are aligned. */
export function AccentPicker() {
  const { accent, sacredUnlocked, setAccent } = useTheme();
  const { canHover } = useDevice();
  const { showToast } = useToast();

  const nudgeLocked = (button: HTMLButtonElement) => {
    button.classList.remove("is-locked-shake");
    void button.offsetWidth; // Restart the shake
    button.classList.add("is-locked-shake");
    showToast("Champagne Gold is locked — align the 4 footer relics (𓂀 𓋹 𓆣 𓆃)", "default", {
      key: "locked-gold",
    });
  };

  return (
    <div className="accent-picker" role="group" aria-label="Brand accent color">
      {ACCENT_KEYS.map((key) => {
        const meta = ACCENT_META[key];
        const isLocked = key === "gold" && !sacredUnlocked;
        const isActive = accent === key && !isLocked;
        const tip = isLocked ? "Locked · Align the 4 relics (𓂀 𓋹 𓆣 𓆃)" : meta.label;

        return (
          <button
            key={key}
            type="button"
            className={cn("accent-chip", isActive && "is-active", isLocked && "is-locked")}
            data-set-accent={key}
            data-tooltip={canHover ? tip : undefined}
            data-tooltip-swatch={canHover ? meta.swatch : undefined}
            aria-label={
              isLocked ? "Champagne Gold (Locked — align the 4 relics)" : `${meta.label} accent`
            }
            aria-pressed={isActive}
            aria-disabled={isLocked || undefined}
            onClick={(e) => (isLocked ? nudgeLocked(e.currentTarget) : setAccent(key, e))}
          >
            <span className="accent-swatch" aria-hidden="true">
              {isLocked && (
                <span className="accent-chip-lock">
                  <LockIcon className="hi-xs" />
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
