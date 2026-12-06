import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Hash, Sparkles } from "lucide-react";
import PillTabs from "../ui/PillTabs";
import Markdown from "../ui/Markdown";
import CopyButton from "../ui/CopyButton";
import Tag from "../ui/Tag";
import { TONE_CYCLE, TONES } from "../../lib/tones";
import { cn } from "../../lib/cn";

const Panel = ({ children, className }) => <div className={cn("card p-6", className)}>{children}</div>;

function Overview({ result, source }) {
  const readMin = Math.max(1, Math.round((source.wordCount || 0) / 230));
  const sumWords = [result.layman, result.technical].join(" ").split(/\s+/).filter(Boolean).length;
  const stats = [
    { label: "Source", value: (source.wordCount || 0).toLocaleString(), unit: "words", cls: "bg-peri text-white" },
    { label: "Time saved", value: Math.max(0, readMin - Math.max(1, Math.round(sumWords / 230))), unit: "min", cls: "bg-lilac text-ink" },
  ];
  return (
    <div className="space-y-4">
      <Panel>
        <p className="mb-2 flex items-center gap-1.5 text-sm font-bold"><Sparkles className="h-4 w-4" />AI Summary</p>
        <p className="text-[17px] leading-relaxed text-zinc-700">{result.tldr}</p>
        {result.tags?.length > 0 && (<>
          <p className="mb-2 mt-6 text-sm font-bold">Key topics</p>
          <div className="flex flex-wrap gap-2">{result.tags.map((t, i) => <Tag key={t} tone={TONE_CYCLE[i % 4]} icon={Hash}>{t}</Tag>)}</div>
        </>)}
      </Panel>
      <div className="grid grid-cols-2 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={cn("relative flex min-h-32 flex-col justify-between overflow-hidden rounded-4xl p-5", s.cls)}>
            <span className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full border border-current opacity-20" />
            <p className="text-sm font-medium opacity-80">{s.label}</p>
            <p className="text-4xl font-extrabold tracking-tighter">{s.value}<span className="ml-1 text-base font-bold opacity-80">{s.unit}</span></p>
          </div>
        ))}
      </div>
      {result.keyPoints?.length > 0 && (
        <Panel>
          <p className="mb-3 text-sm font-bold">Highlights</p>
          <List items={result.keyPoints.slice(0, 4)} />
        </Panel>
      )}
    </div>
  );
}

function List({ items, numbered }) {
  return (
    <ul className="space-y-3">
      {items.map((p, i) => (
        <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
          <span className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[11px] font-bold", TONES[TONE_CYCLE[i % 4]].bg, TONES[TONE_CYCLE[i % 4]].fg)}>{numbered ? i + 1 : <ArrowRight className="h-3 w-3" strokeWidth={3} />}</span>
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

function Flashcard({ f }) {
  const [flip, setFlip] = useState(false);
  return (
    <button onClick={() => setFlip((v) => !v)} className={cn("min-h-32 rounded-4xl p-5 text-left transition active:scale-[.98]", flip ? "bg-lime" : "bg-white shadow-soft")}>
      <span className="mb-2 block text-[11px] font-semibold text-zinc-500">{flip ? "Answer" : "Question · tap to flip"}</span>
      <span className="text-[15px] font-semibold leading-snug">{flip ? f.a : f.q}</span>
    </button>
  );
}

export default function ResultTabs({ result, source }) {
  const tabs = useMemo(() => [
    { value: "overview", label: "Overview" },
    result.layman && { value: "layman", label: "Plain English" },
    result.technical && { value: "technical", label: "Technical" },
    result.keyPoints?.length > 0 && { value: "points", label: "Key points", count: result.keyPoints.length },
    result.actionItems?.length > 0 && { value: "actions", label: "Actions", count: result.actionItems.length },
    result.glossary?.length > 0 && { value: "glossary", label: "Glossary", count: result.glossary.length },
    result.flashcards?.length > 0 && { value: "cards", label: "Flashcards", count: result.flashcards.length },
  ].filter(Boolean), [result]);

  const [tab, setTab] = useState("overview");
  useEffect(() => { if (!tabs.some((t) => t.value === tab)) setTab("overview"); }, [tabs, tab]);

  return (
    <div className="space-y-4">
      <PillTabs tabs={tabs} value={tab} onChange={setTab} />
      <div key={tab} className="animate-rise">
        {tab === "overview" && <Overview result={result} source={source} />}
        {tab === "layman" && <Panel><Markdown>{result.layman}</Markdown><div className="mt-4"><CopyButton text={result.layman} /></div></Panel>}
        {tab === "technical" && <Panel><Markdown>{result.technical}</Markdown><div className="mt-4"><CopyButton text={result.technical} /></div></Panel>}
        {tab === "points" && <Panel><List items={result.keyPoints} numbered /></Panel>}
        {tab === "actions" && <Panel><List items={result.actionItems} /></Panel>}
        {tab === "glossary" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {result.glossary.map((g, i) => (
              <div key={g.term} className="card p-5"><Tag tone={TONE_CYCLE[i % 4]}>{g.term}</Tag><p className="mt-3 text-sm leading-relaxed text-zinc-600">{g.definition}</p></div>
            ))}
          </div>
        )}
        {tab === "cards" && <div className="grid gap-3 sm:grid-cols-2">{result.flashcards.map((f, i) => <Flashcard key={i} f={f} />)}</div>}
      </div>
    </div>
  );
}
