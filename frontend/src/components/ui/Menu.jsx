import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { cn } from "../../lib/cn";

/** Kebab menu. items: [{ label, icon, onClick, danger }] */
export default function Menu({ items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div ref={ref} className="no-print relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="More" aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-soft hover:bg-zinc-50"><MoreHorizontal className="h-5 w-5" /></button>
      {open && (
        <div className="absolute right-0 top-13 z-30 mt-2 w-56 animate-rise rounded-3xl bg-white p-2 shadow-float">
          {items.map(({ label, icon: Icon, onClick, danger }) => (
            <button key={label} onClick={() => { setOpen(false); onClick(); }} className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold hover:bg-canvas", danger && "text-red-600")}>
              <Icon className="h-4 w-4" />{label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
