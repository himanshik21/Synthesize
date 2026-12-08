import { useRef } from "react";
import { FileUp, X } from "lucide-react";
import { KINDS } from "../../lib/sourceMeta";
import { detectSource } from "../../lib/format";
import Tag from "../ui/Tag";

export default function SourceField({ kind, url, setUrl, text, setText, file, setFile, maxMb, onSubmit }) {
  const ref = useRef(null);
  const k = KINDS.find((x) => x.key === kind);
  const detected = k.mode === "url" ? detectSource(url) : null;

  return (
    <div className="card p-3">
      {k.mode === "url" && (
        <div className="flex items-center gap-2">
          <input
            key={kind} autoFocus type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSubmit()} placeholder={k.placeholder} aria-label="Link"
            className="min-w-0 flex-1 rounded-2xl bg-canvas px-4 py-4 text-base outline-none sm:text-[15px] transition placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-ink"
          />
          {detected && <Tag tone="mint" className="hidden shrink-0 sm:inline-flex">{detected.label}</Tag>}
        </div>
      )}
      {k.mode === "text" && (
        <textarea
          autoFocus rows={8} value={text} onChange={(e) => setText(e.target.value)} aria-label="Notes"
          placeholder="Paste lecture notes, a transcript, an email thread, anything…"
          className="w-full resize-y rounded-2xl bg-canvas px-4 py-4 text-base leading-relaxed outline-none sm:text-sm transition placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-ink"
        />
      )}
      {k.mode === "file" && (
        <div
          onClick={() => ref.current?.click()} onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); e.dataTransfer.files[0] && setFile(e.dataTransfer.files[0]); }}
          className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-zinc-200 px-4 py-10 text-center transition hover:border-ink"
        >
          <input ref={ref} type="file" hidden accept=".pdf,.docx,.txt,.md,.srt,.vtt,.csv" onChange={(e) => e.target.files[0] && setFile(e.target.files[0])} />
          {file ? (
            <span className="inline-flex items-center gap-2 text-sm font-semibold">{file.name}
              <button type="button" aria-label="Remove file" onClick={(e) => { e.stopPropagation(); setFile(null); }}><X className="h-4 w-4 text-zinc-400 hover:text-ink" /></button>
            </span>
          ) : (<>
            <FileUp className="h-7 w-7 text-zinc-400" strokeWidth={1.5} />
            <span className="text-sm font-semibold">Tap to choose a file</span>
            <span className="text-xs text-zinc-500">PDF, DOCX, TXT, MD, SRT · up to {maxMb} MB</span>
          </>)}
        </div>
      )}
    </div>
  );
}
