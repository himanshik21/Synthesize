import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { cn } from "../../lib/cn";

const STEPS = ["Reading the source", "Condensing the key ideas", "Writing it in plain English", "Adding the technical view", "Polishing the result"];
const N = 27;
// Bell-shaped, symmetric waveform so it looks tidy at any size.
const BARS = Array.from({ length: N }, (_, i) => {
  const d = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2);
  return Math.round(18 + 62 * (1 - d * d) * (0.65 + 0.35 * (((i * 7) % 5) / 4)));
});

/** Full-screen "AI is working" view. Scrolls on short screens, sits side by side in landscape. */
export default function ProcessingScreen() {
  const [sec, setSec] = useState(0);
  useEffect(() => { const t = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const step = Math.min(Math.floor(sec / 4), STEPS.length - 1);
  const mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(sec % 60).padStart(2, "0");

  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-canvas"
      style={{ backgroundImage: "radial-gradient(60% 45% at 50% 20%, #d9f6e8 0%, transparent 70%)" }}>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col items-center justify-center gap-6 px-5 py-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] [@media(max-height:480px)_and_(orientation:landscape)]:flex-row [@media(max-height:480px)_and_(orientation:landscape)]:gap-10">
        <div className="relative grid aspect-square w-[min(15rem,64vw,36dvh)] shrink-0 place-items-center [@media(max-height:480px)_and_(orientation:landscape)]:w-[min(12rem,62dvh)]">
          <span className="absolute inset-0 animate-ring rounded-full bg-lime/60 blur-xl" />
          <div className="absolute inset-[6%] flex items-center justify-between" aria-hidden>
            {BARS.map((h, i) => <span key={i} className="w-[2.5%] origin-center animate-bar rounded-full bg-ink/70" style={{ height: `${h}%`, animationDelay: `${(i % 9) * 0.11}s` }} />)}
          </div>
          <div className="relative grid aspect-square w-[58%] place-items-center rounded-full bg-white shadow-float">
            <div className="text-center"><p className="text-[clamp(1.5rem,8vw,1.875rem)] font-extrabold tabular-nums leading-none tracking-tighter">{mm}:{ss}</p><p className="mt-1 text-[11px] font-medium text-zinc-500">Working</p></div>
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col items-center gap-4">
          <div className="card w-full p-4 sm:p-5">
            <p className="mb-3 flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4" />Live notes</p>
            <ul className="space-y-2.5">
              {STEPS.map((s, i) => (
                <li key={s} className={cn("flex items-center gap-3 text-sm transition", i > step && "opacity-30")}>
                  <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full", i < step ? "bg-ink text-white" : i === step ? "bg-lime ring-2 ring-ink" : "bg-canvas")}>{i < step && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                  <span className={cn("min-w-0", i === step && "font-semibold")}>{s}{i === step && "…"}</span>
                </li>
              ))}
            </ul>
          </div>
          {sec >= 20 && <p className="text-center text-sm text-zinc-500">Long sources take a minute or two. Hang tight, it is still working.</p>}
        </div>
      </div>
    </div>
  );
}
