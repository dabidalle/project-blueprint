import { cn } from "@/lib/cn";

interface PreflightStepProps {
  num: string;
  title: string;
  desc: string;
  done: boolean;
  onToggle: () => void;
}

/** The step's own number is the control: a ring closes around it and it turns into a tick. */
export function PreflightStep({ num, title, desc, done, onToggle }: PreflightStepProps) {
  return (
    <li>
      <label className={cn("step", done && "is-done")}>
        <input type="checkbox" className="step-input" checked={done} onChange={onToggle} />
        <span className="step-dial" aria-hidden="true">
          <span className="step-fill" />
          <svg className="step-ring" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="23" pathLength={1} />
          </svg>
          <span className="step-num">{num}</span>
          <svg className="step-tick" viewBox="0 0 24 24">
            <path d="M5.5 12.5l4.2 4.2L18.5 8" pathLength={1} />
          </svg>
        </span>
        <span className="step-body">
          <span className="step-title">{title}</span>
          <span className="step-desc">{desc}</span>
        </span>
      </label>
    </li>
  );
}
