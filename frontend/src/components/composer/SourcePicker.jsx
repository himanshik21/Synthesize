import { Check } from "lucide-react";
import { KINDS } from "../../lib/sourceMeta";
import { cn } from "../../lib/cn";

/** 2x2 gradient cards, like "Choose a recording". */
export default function SourcePicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {KINDS.map(({ key, label, sub, icon: Icon, art }) => {
        const on = value === key;
        return (
          <button
            key={key} type="button" onClick={() => onChange(key)} aria-pressed={on}
            className={cn("relative flex flex-col items-center rounded-4xl border-2 p-4 text-center transition active:scale-[.98] sm:p-5", on ? "border-ink shadow-soft" : "border-transparent")}
            style={{ background: art }}
          >
            {on && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-ink text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>}
            <Icon className="h-10 w-10 sm:h-12 sm:w-12" strokeWidth={1.1} />
            <span className="mt-3 text-sm font-bold">{label}</span>
            <span className="text-[11px] text-zinc-600">{sub}</span>
          </button>
        );
      })}
    </div>
  );
}
