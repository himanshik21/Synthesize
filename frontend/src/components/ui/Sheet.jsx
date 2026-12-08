import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";

/** Bottom sheet on phones, centered dialog on desktop. */
export default function Sheet({ open, onClose, title, children, className }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className={cn("relative flex max-h-[92dvh] w-full animate-rise flex-col rounded-t-[2rem] bg-white shadow-float lg:max-w-xl lg:rounded-4xl", className)}>
        <header className="flex items-center justify-between px-5 pb-2 pt-5 sm:px-6">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-canvas hover:bg-zinc-200"><X className="h-4 w-4" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">{children}</div>
      </div>
    </div>
  );
}
