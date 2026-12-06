import { cn } from "../../lib/cn";

export default function PillTabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="no-print scroll-hide -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
      {tabs.map((t) => (
        <button
          key={t.value} role="tab" aria-selected={t.value === value} onClick={() => onChange(t.value)}
          className={cn("shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition", t.value === value ? "bg-ink text-white" : "bg-white text-zinc-600 shadow-soft hover:text-ink")}
        >
          {t.label}{t.count != null && <span className="ml-1.5 text-xs opacity-60">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
