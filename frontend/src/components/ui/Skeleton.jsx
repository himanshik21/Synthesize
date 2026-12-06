import { cn } from "../../lib/cn";
export default function Skeleton({ className }) {
  return <div className={cn("animate-pulse rounded-3xl bg-zinc-200/60", className)} />;
}
