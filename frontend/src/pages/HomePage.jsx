import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useSummaries } from "../services/summaries";
import { KINDS } from "../lib/sourceMeta";
import { detectSource, readMinutes } from "../lib/format";
import Logo from "../components/ui/Logo";

function HeroCard() {
  const nav = useNavigate();
  const [url, setUrl] = useState("");
  const go = (e) => {
    e.preventDefault();
    const d = detectSource(url);
    nav("/new", { state: d ? { kind: d.key === "youtube" ? "youtube" : "web", url: url.trim() } : {} });
  };
  return (
    <section className="relative overflow-hidden rounded-4xl bg-lime p-5 sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-72 rounded-full bg-lime-deep/50 blur-2xl" />
      <div className="relative">
        <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Sparkles className="h-4 w-4" />Got something to read?</p>
        <h2 className="max-w-md text-[1.75rem] font-extrabold leading-[1.1] sm:text-4xl">Paste it. Get the gist in seconds.</h2>
        <form onSubmit={go} className="mt-6 flex flex-col gap-2 rounded-3xl bg-white p-2 shadow-soft min-[400px]:flex-row min-[400px]:items-center min-[400px]:rounded-full min-[400px]:p-1.5">
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a link…" aria-label="Link to summarize" className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none placeholder:text-zinc-400 min-[400px]:py-0 sm:text-sm" />
          <button type="submit" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition active:scale-95 min-[400px]:h-11">
            Summarize<ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

function Stat({ tone, label, value, unit, sub }) {
  const bg = tone === "peri" ? "bg-peri text-white" : "bg-lilac text-ink";
  return (
    <div className={`relative flex min-h-40 flex-col justify-between overflow-hidden rounded-4xl p-5 ${bg}`}>
      <span className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-current opacity-20" />
      <span className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full border border-current opacity-10" />
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-4xl font-extrabold tracking-tighter sm:text-5xl">{value}<span className="ml-1 text-xl font-bold opacity-80">{unit}</span></p>
      <p className="text-xs font-medium opacity-80">{sub}</p>
    </div>
  );
}

export default function HomePage() {
  const { data } = useSummaries("");
  const nav = useNavigate();
  const items = data?.items ?? [];
  const saved = Math.max(0, items.reduce((n, i) => n + Math.max(0, readMinutes(i.source?.wordCount) - 1), 0));

  return (
    <div className="space-y-6 animate-rise">
      <header className="flex items-center justify-between lg:hidden">
        <div className="flex items-center gap-2.5"><Logo className="h-10 w-10" /><span className="text-xl font-extrabold tracking-tight">Synthesize</span></div>
      </header>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <HeroCard />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <Stat tone="peri" label="Summaries" value={data?.total ?? 0} sub={items[0] ? `Last: ${items[0].title.slice(0, 28)}…` : "Your first one is a paste away"} />
          <Stat tone="lilac" label="Time saved" value={saved} unit="min" sub="Estimated reading time" />
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">Choose a source</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {KINDS.map(({ key, label, sub, icon: Icon, art }) => (
            <button key={key} onClick={() => nav("/new", { state: { kind: key } })} className="group flex flex-col items-center rounded-4xl p-5 text-center transition hover:-translate-y-0.5 hover:shadow-soft active:scale-[.98]" style={{ background: art }}>
              <Icon className="h-14 w-14 text-ink transition group-hover:scale-110" strokeWidth={1.1} />
              <span className="mt-4 text-[15px] font-bold">{label}</span>
              <span className="text-xs text-zinc-600">{sub}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
