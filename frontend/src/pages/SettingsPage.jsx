import { Cpu, Fingerprint } from "lucide-react";
import { useMeta } from "../services/summaries";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { getClientId } from "../lib/clientId";
import OptionsPanel, { DEFAULT_OPTIONS } from "../components/composer/OptionsPanel";
import IconTile from "../components/ui/IconTile";
import Tag from "../components/ui/Tag";
import CopyButton from "../components/ui/CopyButton";
import Skeleton from "../components/ui/Skeleton";

export default function SettingsPage() {
  const { data: meta } = useMeta();
  const [options, setOptions] = useLocalStorage("sz-options", DEFAULT_OPTIONS);
  return (
    <div className="animate-rise space-y-5">
      <h1 className="text-4xl font-extrabold tracking-tighter">Settings</h1>
      {!meta ? <Skeleton className="h-96" /> : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          <section className="card min-w-0 p-5 sm:p-6">
            <h2 className="text-lg font-bold">Defaults</h2>
            <p className="mb-5 mt-1 text-sm text-zinc-500">Used whenever you start a new summary.</p>
            <OptionsPanel value={options} onChange={setOptions} meta={meta} />
          </section>
          <div className="min-w-0 space-y-5">
            <section className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-5">
              <IconTile icon={Cpu} tone="peri" size="lg" />
              <div className="min-w-[8rem] flex-1"><p className="font-bold">AI engine</p><p className="break-words text-sm text-zinc-500">{meta.ai.provider} · {meta.ai.model}</p></div>
              <Tag tone={meta.ai.configured ? "mint" : "peach"}>{meta.ai.configured ? "Connected" : "No key"}</Tag>
            </section>
            <section className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-5">
              <IconTile icon={Fingerprint} tone="lilac" size="lg" />
              <div className="min-w-[8rem] flex-1"><p className="font-bold">This browser</p><p className="break-all font-mono text-xs text-zinc-500">{getClientId()}</p></div>
              <CopyButton text={getClientId()} />
            </section>
            <p className="px-2 text-xs leading-relaxed text-zinc-400">Your history is tied to this browser's ID. Clearing site data creates a new, empty history.</p>
          </div>
        </div>
      )}
    </div>
  );
}
