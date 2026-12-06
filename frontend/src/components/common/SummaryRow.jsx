import { Link } from "react-router-dom";
import { Bookmark, ChevronRight, Trash2 } from "lucide-react";
import IconTile from "../ui/IconTile";
import Tag from "../ui/Tag";
import { metaFor } from "../../lib/sourceMeta";
import { timeAgo } from "../../lib/format";
import { cn } from "../../lib/cn";

/** A history row. Pass onPin/onDelete to show actions. */
export default function SummaryRow({ item, onPin, onDelete }) {
  const m = metaFor(item.source?.type);
  return (
    <div className="group flex items-center gap-3 px-4 py-3.5">
      <Link to={`/s/${item._id}`} className="flex min-w-0 flex-1 items-center gap-3.5">
        <IconTile icon={m.icon} tone={m.tone} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{item.title}</span>
          <span className="block truncate text-xs text-zinc-500">{item.source?.siteName || m.label} · {timeAgo(item.createdAt)}</span>
        </span>
        {item.options?.length && <Tag tone="mint" className="hidden sm:inline-flex">{item.options.length}</Tag>}
        {!onPin && <ChevronRight className="h-4 w-4 shrink-0 text-zinc-300" />}
      </Link>
      {onPin && (
        <button aria-label={item.pinned ? "Unsave" : "Save"} onClick={() => onPin(item)} className={cn("grid h-9 w-9 place-items-center rounded-full transition hover:bg-canvas", item.pinned ? "text-ink" : "text-zinc-300")}>
          <Bookmark className="h-4 w-4" fill={item.pinned ? "currentColor" : "none"} />
        </button>
      )}
      {onDelete && <button aria-label="Delete" onClick={() => onDelete(item)} className="grid h-9 w-9 place-items-center rounded-full text-zinc-300 transition hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
    </div>
  );
}
