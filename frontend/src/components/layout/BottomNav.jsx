import { NavLink, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { NAV } from "./nav";
import { cn } from "../../lib/cn";

const item = ({ isActive }) => cn("flex flex-1 flex-col items-center gap-0.5 py-1 text-[11px] font-semibold transition", isActive ? "text-ink" : "text-zinc-400");

/** Floating pill with a raised center action, mobile only. */
export default function BottomNav() {
  const nav = useNavigate();
  const [a, b, c, d] = NAV;
  const link = ({ to, label, icon: Icon, end }) => (
    <NavLink key={to} to={to} end={end} className={item}>
      {({ isActive }) => (<><Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />{label}</>)}
    </NavLink>
  );
  return (
    <nav className="no-print fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-end rounded-[2rem] bg-ink/95 px-3 pb-2.5 pt-3 text-white shadow-float backdrop-blur lg:hidden [&_a]:text-zinc-500 [&_a.text-ink]:!text-lime" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
      {link(a)}{link(b)}
      <div className="flex flex-1 justify-center">
        <button onClick={() => nav("/new")} aria-label="New summary" className="-mt-9 grid h-16 w-16 place-items-center rounded-full bg-lime text-ink shadow-[0_8px_24px_-4px_rgba(200,238,95,.7)] ring-[6px] ring-canvas transition active:scale-95">
          <Plus className="h-7 w-7" strokeWidth={2.5} />
        </button>
      </div>
      {link(c)}{link(d)}
    </nav>
  );
}
