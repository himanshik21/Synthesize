import { useState } from "react";
import { Bookmark, Search } from "lucide-react";
import { toast } from "sonner";
import { useDeleteSummary, useSummaries, useUpdateSummary } from "../services/summaries";
import { useConfirm } from "../components/ui/ConfirmDialog";
import { useDebounce } from "../hooks/useDebounce";
import { dayGroup } from "../lib/format";
import SummaryRow from "../components/common/SummaryRow";
import Skeleton from "../components/ui/Skeleton";

/** Shared by /history and /saved (saved = bookmarked only). */
export default function HistoryPage({ savedOnly = false }) {
  const [q, setQ] = useState("");
  const { data, isLoading } = useSummaries(useDebounce(q));
  const update = useUpdateSummary();
  const del = useDeleteSummary();
  const confirm = useConfirm();

  const items = (data?.items ?? []).filter((i) => !savedOnly || i.pinned);
  const groups = savedOnly ? [["Saved", items]] : Object.entries(items.reduce((a, i) => { (a[dayGroup(i.createdAt)] ||= []).push(i); return a; }, {}));

  const remove = async (item) => {
    if (await confirm({ title: "Delete this summary?", message: `"${item.title}" and its chat will be removed for good.` })) del.mutate(item._id, { onSuccess: () => toast.success("Summary deleted") });
  };
  const togglePin = (it) => update.mutate({ id: it._id, pinned: !it.pinned }, { onSuccess: () => toast.success(it.pinned ? "Removed from saved" : "Saved") });

  return (
    <div className="animate-rise space-y-5">
      <h1 className="text-4xl font-extrabold tracking-tighter">{savedOnly ? "Saved" : "History"}</h1>
      <div className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search summaries" aria-label="Search" className="w-full rounded-full bg-white py-3.5 pl-12 pr-5 text-base shadow-soft sm:text-sm outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-ink" />
      </div>
      {isLoading && <Skeleton className="h-64" />}
      {!isLoading && items.length === 0 && (
        <div className="card flex flex-col items-center gap-2 p-12 text-center text-sm text-zinc-500">
          <Bookmark className="h-8 w-8 text-zinc-300" strokeWidth={1.5} />
          {q ? "No matches." : savedOnly ? "Tap the bookmark on a summary to keep it here." : "Your summaries will show up here."}
        </div>
      )}
      {groups.map(([label, list]) => list.length > 0 && (
        <section key={label}>
          <h2 className="mb-2 px-1 text-xs font-semibold text-zinc-400">{label}</h2>
          <div className="card divide-y divide-canvas overflow-hidden">
            {list.map((i) => <SummaryRow key={i._id} item={i} onPin={togglePin} onDelete={remove} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
