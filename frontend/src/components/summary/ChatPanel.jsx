import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useChat, useClearChat } from "../../services/summaries";
import Markdown from "../ui/Markdown";
import { cn } from "../../lib/cn";
import { TONE_CYCLE, TONES } from "../../lib/tones";

const SUGGESTIONS = ["What are the main takeaways?", "Explain the hardest part simply", "What should I do next?"];

/** Fills its parent's height; the parent decides if it is a column or a sheet. */
export default function ChatPanel({ summary }) {
  const chat = useChat(summary._id);
  const clear = useClearChat(summary._id);
  const [draft, setDraft] = useState("");
  const boxRef = useRef(null);
  useEffect(() => { boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" }); }, [summary.chat.length, chat.isPending]);

  const send = (message) => {
    const m = (message ?? draft).trim();
    if (!m || chat.isPending) return;
    setDraft("");
    chat.mutate(m, { onError: (e) => toast.error(e.message) });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between pb-3">
        <h2 className="flex items-center gap-2 text-base font-bold"><Sparkles className="h-4 w-4" />Ask AI</h2>
        {summary.chat.length > 0 && <button onClick={() => clear.mutate()} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:bg-canvas"><Trash2 className="h-3.5 w-3.5" />Clear</button>}
      </div>

      <div ref={boxRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto pb-3">
        {summary.chat.length === 0 && (
          <div className="space-y-2">
            <p className="pb-1 text-sm text-zinc-500">Ask follow-ups. Answers come only from the source.</p>
            {SUGGESTIONS.map((s, i) => (
              <button key={s} onClick={() => send(s)} className={cn("block w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition active:scale-[.98]", TONES[TONE_CYCLE[i]].bg, TONES[TONE_CYCLE[i]].fg)}>{s}</button>
            ))}
          </div>
        )}
        {summary.chat.map((m, i) => (
          <div key={i} className={cn("max-w-[90%] rounded-3xl px-4 py-3 text-sm", m.role === "user" ? "ml-auto rounded-br-lg bg-ink text-white" : "rounded-bl-lg bg-canvas")}>
            {m.role === "user" ? m.content : <Markdown>{m.content}</Markdown>}
          </div>
        ))}
        {chat.isPending && <div className="w-fit rounded-3xl rounded-bl-lg bg-canvas px-4 py-3"><Loader2 className="h-4 w-4 animate-spin text-zinc-400" /></div>}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 rounded-full bg-canvas p-1.5">
        <input className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none sm:text-sm placeholder:text-zinc-400" placeholder="Ask a question…" aria-label="Question" value={draft} maxLength={2000} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" disabled={!draft.trim() || chat.isPending} aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white transition active:scale-95 disabled:opacity-30"><ArrowUp className="h-4 w-4" strokeWidth={2.5} /></button>
      </form>
    </div>
  );
}
