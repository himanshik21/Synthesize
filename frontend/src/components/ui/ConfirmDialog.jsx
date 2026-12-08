import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import Button from "./Button";

const Ctx = createContext(() => Promise.resolve(false));

/** Promise-based confirm: `if (await confirm({ title, message })) …` */
export const useConfirm = () => useContext(Ctx);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((opts) => new Promise((resolve) => { resolver.current = resolve; setState(opts); }), []);
  const close = (answer) => { resolver.current?.(answer); resolver.current = null; setState(null); };

  useEffect(() => {
    if (!state) return;
    const onKey = (e) => e.key === "Escape" && close(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state]);

  return (
    <Ctx.Provider value={confirm}>
      {children}
      {state && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center">
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm" onClick={() => close(false)} />
          <div role="alertdialog" aria-modal="true" aria-labelledby="cd-title" className="relative max-h-full w-full max-w-sm animate-rise overflow-y-auto rounded-4xl bg-white p-5 sm:p-6 text-center shadow-float">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600"><Trash2 className="h-6 w-6" /></span>
            <h2 id="cd-title" className="text-lg font-bold">{state.title}</h2>
            {state.message && <p className="mt-1.5 text-sm text-zinc-500">{state.message}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button size="lg" onClick={() => close(false)} autoFocus>Cancel</Button>
              <Button size="lg" className="bg-red-600 text-white hover:bg-red-700" onClick={() => close(true)}>{state.confirmLabel || "Delete"}</Button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
