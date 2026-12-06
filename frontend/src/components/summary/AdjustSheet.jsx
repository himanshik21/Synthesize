import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useMeta, useRegenerate } from "../../services/summaries";
import OptionsPanel from "../composer/OptionsPanel";
import Sheet from "../ui/Sheet";
import Button from "../ui/Button";

/** Re-run the same source with a different length, audience or language. */
export default function AdjustSheet({ summary, open, onClose }) {
  const { data: meta } = useMeta();
  const regen = useRegenerate(summary._id);
  const [options, setOptions] = useState(summary.options);
  useEffect(() => { if (open) setOptions({ focus: "", extras: [], ...summary.options }); }, [open, summary.options]);

  return (
    <Sheet open={open} onClose={onClose} title="Adjust summary" className="lg:max-w-2xl">
      {meta && <OptionsPanel value={options} onChange={setOptions} meta={meta} />}
      <Button variant="primary" size="lg" className="mt-6 w-full" loading={regen.isPending}
        onClick={() => regen.mutate(options, { onSuccess: () => { toast.success("Summary updated"); onClose(); }, onError: (e) => toast.error(e.message) })}>
        Regenerate
      </Button>
    </Sheet>
  );
}
