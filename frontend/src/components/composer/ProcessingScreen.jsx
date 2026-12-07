import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { cn } from "../../lib/cn";

const STEPS = ["Reading the source", "Condensing the key ideas", "Writing it in plain English", "Adding the technical view", "Polishing the result"];
const BARS = Array.from({ length: 28 }, (_, i) => i);

/** Full-screen "AI is working" view, modeled on the recording screen. */
export default function ProcessingScreen() {
  const [sec, setSec] = useState(0);
  useEffect(() => { const t = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const step = Math.min(Math.floor(sec / 4), STEPS.length - 1);
  const mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(sec % 60).padStart(2, "0");

  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-8 overflow-y-auto bg-canvas px-6 py-10"
      style={{ backgroundImage: "radial-gradient(60% 45% at 50% 25%, #d9f6e8 0%, transparent 70%)" }}>
      <div className="relative grid h-60 w-60 place-items-center">
        <span className="absolute inset-0 animate-ring rounded-full bg-lime/60 blur-xl" />
        <div className="absolute inset-0 flex items-center justify-center gap-[3px]" aria-hidden>
          {BARS.map((i) => <span key={i} className="h-24 w-[3px] origin-center animate-bar rounded-full bg-ink/70" style={{ animationDelay: `${(i % 9) * 0.11}s`, height: `${40 + ((i * 37) % 60)}%` }} />)}
        </div>
        <div className="relative grid h-36 w-36 place-items-center rounded-full bg-white shadow-float">
          <div className="text-center"><p className="text-3xl font-extrabold tabular-nums tracking-tighter">{mm}:{ss}</p><p className="text-[11px] font-medium text-zinc-500">Working</p></div>
        </div>
      </div>

      {sec >= 20 && <p className="max-w-xs text-center text-sm text-zinc-500">Long sources take a minute or two. Hang tight, it is still working.</p>}

      <div className="card w-full max-w-sm p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4" />Live notes</p>
        <ul className="space-y-2.5">
          {STEPS.map((s, i) => (
            <li key={s} className={cn("flex items-center gap-3 text-sm transition", i > step && "opacity-30")}>
              <span className={cn("grid h-5 w-5 place-items-center rounded-full", i < step ? "bg-ink text-white" : i === step ? "bg-lime ring-2 ring-ink" : "bg-canvas")}>{i < step && <Check className="h-3 w-3" strokeWidth={3} />}</span>
              <span className={cn(i === step && "font-semibold")}>{s}{i === step && "…"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
