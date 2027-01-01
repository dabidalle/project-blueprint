import { MorphNumber } from "@/components/ui/MorphNumber";
import { cn } from "@/lib/cn";

const SIZE = 200;
const RADIUS = 90;
const GAP_DEG = 5;

/** A point on the ring, with 0 degrees at twelve o'clock. */
function point(deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  const at = (v: number) => (SIZE / 2 + RADIUS * v).toFixed(2);
  return `${at(Math.cos(rad))} ${at(Math.sin(rad))}`;
}

/** One arc per step, so each tick lights its own piece of the ring. */
export function PreflightGauge({ steps }: { steps: boolean[] }) {
  const done = steps.filter(Boolean).length;
  const sweep = 360 / steps.length;

  return (
    <div
      className={cn("gauge", done === steps.length && "is-complete")}
      role="progressbar"
      aria-label="Pre-flight progress"
      aria-valuemin={0}
      aria-valuemax={steps.length}
      aria-valuenow={done}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        {steps.map((lit, i) => {
          const from = i * sweep + GAP_DEG / 2;
          const to = (i + 1) * sweep - GAP_DEG / 2;
          const d = `M${point(from)}A${RADIUS} ${RADIUS} 0 0 1 ${point(to)}`;
          return (
            <g key={i}>
              <path className="gauge-track" d={d} />
              <path className={cn("gauge-lit", lit && "is-lit")} d={d} pathLength={1} />
            </g>
          );
        })}
      </svg>
      <span className="gauge-readout" aria-hidden="true">
        <span className="gauge-count">
          <MorphNumber value={done} numericValue={done} />
        </span>
        <span className="gauge-total">of {steps.length}</span>
      </span>
    </div>
  );
}
