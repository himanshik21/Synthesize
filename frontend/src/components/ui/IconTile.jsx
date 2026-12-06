import { cn } from "../../lib/cn";
import { TONES } from "../../lib/tones";

const sizes = { sm: "h-9 w-9 rounded-xl [&>svg]:h-4 [&>svg]:w-4", md: "h-11 w-11 rounded-2xl [&>svg]:h-5 [&>svg]:w-5", lg: "h-14 w-14 rounded-2xl [&>svg]:h-6 [&>svg]:w-6" };

export default function IconTile({ icon: Icon, tone = "peri", size = "md", className }) {
  const t = TONES[tone];
  return <span className={cn("inline-flex shrink-0 items-center justify-center", t.bg, t.fg, sizes[size], className)}><Icon strokeWidth={2} /></span>;
}
