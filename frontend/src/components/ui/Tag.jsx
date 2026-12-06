import { cn } from "../../lib/cn";
import { TONES } from "../../lib/tones";

export default function Tag({ tone = "peri", icon: Icon, children, className }) {
  const t = TONES[tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold", t.bg, t.fg, className)}>
      {Icon && <Icon className="h-3.5 w-3.5" />}{children}
    </span>
  );
}
