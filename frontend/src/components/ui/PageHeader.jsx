import { useNavigate } from "react-router-dom";
import { ChevronLeft, X } from "lucide-react";

/** Circle back/close button, centered title, optional right slot (like the reference screens). */
export default function PageHeader({ title, close, right }) {
  const nav = useNavigate();
  return (
    <header className="flex items-center justify-between gap-3">
      <button onClick={() => (window.history.length > 1 ? nav(-1) : nav("/"))} aria-label={close ? "Close" : "Back"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-soft hover:bg-zinc-50">
        {close ? <X className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
      </button>
      <h1 className="min-w-0 truncate text-base font-bold">{title}</h1>
      <div className="flex w-11 shrink-0 justify-end">{right}</div>
    </header>
  );
}
