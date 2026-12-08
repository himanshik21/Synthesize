import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useCreateSummary, useMeta } from "../services/summaries";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { KINDS } from "../lib/sourceMeta";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Skeleton from "../components/ui/Skeleton";
import SourcePicker from "../components/composer/SourcePicker";
import SourceField from "../components/composer/SourceField";
import OptionsPanel, { DEFAULT_OPTIONS } from "../components/composer/OptionsPanel";
import ProcessingScreen from "../components/composer/ProcessingScreen";

export default function NewPage() {
  const nav = useNavigate();
  const init = useLocation().state || {};
  const { data: meta } = useMeta();
  const create = useCreateSummary();
  const [kind, setKind] = useState(init.kind || "web");
  const [url, setUrl] = useState(init.url || "");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [options, setOptions] = useLocalStorage("sz-options", DEFAULT_OPTIONS);

  const mode = KINDS.find((k) => k.key === kind).mode;
  const ready = mode === "url" ? url.trim() : mode === "text" ? text.trim().length > 80 : Boolean(file);

  const submit = () => {
    if (!ready || create.isPending) return;
    create.mutate({ mode, url: url.trim(), text, file, options }, {
      onSuccess: (d) => nav(`/s/${d._id}`, { replace: true }),
      onError: (e) => toast.error(e.message),
    });
  };

  return (
    <div className="animate-rise space-y-6">
      <PageHeader title="New summary" close />
      {create.isPending && <ProcessingScreen />}
      {!meta ? <Skeleton className="h-96" /> : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold tracking-tighter">What are we summarizing?</h2>
            <SourcePicker value={kind} onChange={setKind} />
            <SourceField {...{ kind, url, setUrl, text, setText, file, setFile, onSubmit: submit }} maxMb={meta.limits.maxUploadMb} />
            {!meta.ai.configured && (
              <p className="rounded-2xl bg-peach-soft px-4 py-3 text-sm text-[#b45a14]">The server has no AI key yet. Add <code className="font-semibold">LLM_API_KEY</code> to <code className="font-semibold">backend/.env</code> and restart.</p>
            )}
          </div>

          <div className="space-y-4 lg:sticky lg:top-8">
            <div className="card p-6"><h2 className="mb-5 text-lg font-bold">Customize</h2><OptionsPanel value={options} onChange={setOptions} meta={meta} /></div>
            <div className="sticky bottom-4 z-10">
              <Button variant="primary" size="lg" className="w-full shadow-float" disabled={!ready} onClick={submit}><Sparkles className="h-5 w-5" />Summarize</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
