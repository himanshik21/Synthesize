import { ExternalLink } from "lucide-react";
import IconTile from "../ui/IconTile";
import Tag from "../ui/Tag";
import { metaFor } from "../../lib/sourceMeta";
import { readMinutes, timeAgo } from "../../lib/format";

/** Compact card at the top of a summary (like the audio-player card). */
export default function SourceHeader({ summary }) {
  const s = summary.source;
  const m = metaFor(s.type);
  return (
    <div className="card flex items-center gap-4 p-4">
      {s.thumbnail
        ? <img src={s.thumbnail} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
        : <IconTile icon={m.icon} tone={m.tone} size="lg" className="h-16 w-16" />}
      <div className="min-w-0 flex-1">
        <h2 className="line-clamp-2 text-[17px] font-bold leading-snug">{summary.title}</h2>
        <p className="mt-1 truncate text-xs text-zinc-500">{[m.label, s.siteName !== m.label && s.siteName, s.author].filter(Boolean).join(" · ")} · {timeAgo(summary.createdAt)}</p>
      </div>
      <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
        <Tag tone="peri">{readMinutes(s.wordCount)} min read</Tag>
        {s.url && <a href={s.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-ink">Open source<ExternalLink className="h-3 w-3" /></a>}
      </div>
    </div>
  );
}
