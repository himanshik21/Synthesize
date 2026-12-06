import { Check } from "lucide-react";
import { cn } from "../../lib/cn";

/** Single-choice cards (outlined in ink when selected, like a role picker). */
export function ChoiceGroup({ value, onChange, options, className }) {
  return (
    <div role="radiogroup" className={cn("grid gap-2", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={cn("flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition", on ? "border-ink bg-white" : "border-transparent bg-canvas hover:bg-zinc-200/60")}
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{o.label}</span>
              {o.hint && <span className="block truncate text-[11px] text-zinc-500">{o.hint}</span>}
            </span>
            <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-md border-2", on ? "border-ink bg-ink text-white" : "border-zinc-300")}>{on && <Check className="h-3 w-3" strokeWidth={3} />}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Multi-select pills. */
export function PillToggle({ active, onClick, children }) {
  return (
    <button
      type="button" aria-pressed={active} onClick={onClick}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition", active ? "bg-ink text-white" : "bg-canvas text-zinc-600 hover:bg-zinc-200/70")}
    >
      {active && <Check className="h-3 w-3" strokeWidth={3} />}{children}
    </button>
  );
}
