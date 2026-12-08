import { Link, NavLink, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Logo from "../ui/Logo";
import Button from "../ui/Button";
import { NAV } from "./nav";
import { cn } from "../../lib/cn";
import { useSummaries } from "../../services/summaries";
import { metaFor } from "../../lib/sourceMeta";
import IconTile from "../ui/IconTile";

export default function DesktopNav() {
  const nav = useNavigate();
  const { data } = useSummaries("");
  const recent = (data?.items ?? []).slice(0, 8);
  return (
    <aside className="no-print sticky top-0 hidden h-[100dvh] w-72 shrink-0 flex-col gap-6 p-5 lg:flex">
      <Link to="/" className="flex items-center gap-3 px-2 text-xl font-extrabold tracking-tight"><Logo />Synthesize</Link>
      <Button variant="primary" size="lg" onClick={() => nav("/new")}><Plus className="h-5 w-5" />New summary</Button>
      <nav className="flex flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cn("flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition", isActive ? "bg-white text-ink shadow-soft" : "text-zinc-500 hover:bg-white/60 hover:text-ink")}>
            <Icon className="h-[18px] w-[18px]" />{label}
          </NavLink>
        ))}
      </nav>
      {recent.length > 0 && (
        <div className="min-h-0">
          <p className="mb-2 px-2 text-xs font-semibold text-zinc-400">History</p>
          <div className="flex flex-col gap-0.5">
            {recent.map((s) => (
              <NavLink key={s._id} to={`/s/${s._id}`} className={({ isActive }) => cn("flex items-center gap-3 rounded-2xl px-2 py-2 text-sm font-medium transition", isActive ? "bg-white shadow-soft" : "hover:bg-white/60")}>
                <IconTile icon={metaFor(s.source?.type).icon} tone={metaFor(s.source?.type).tone} size="sm" />
                <span className="truncate">{s.title}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
