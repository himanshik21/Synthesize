import { ChoiceGroup, PillToggle } from "../ui/Choice";

export const DEFAULT_OPTIONS = { length: "onepager", audience: "both", language: "English", focus: "", extras: ["keyPoints"] };

/** Controlled editor for summary options. Used by New, Adjust and Settings. */
export default function OptionsPanel({ value, onChange, meta }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const toggle = (k) => set({ extras: value.extras.includes(k) ? value.extras.filter((x) => x !== k) : [...value.extras, k] });
  const opts = (obj) => Object.entries(obj).map(([v, o]) => ({ value: v, label: o.label, hint: o.hint }));

  return (
    <div className="space-y-6">
      <div>
        <span className="label">How long should it be?</span>
        <ChoiceGroup value={value.length} onChange={(length) => set({ length })} options={opts(meta.lengths)} className="grid-cols-1 min-[400px]:grid-cols-2" />
      </div>
      <div>
        <span className="label">Explain it for</span>
        <ChoiceGroup value={value.audience} onChange={(audience) => set({ audience })} options={opts(meta.audiences)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="lang">Language</label>
          <select id="lang" className="field" value={value.language} onChange={(e) => set({ language: e.target.value })}>
            {meta.languages.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="focus">Focus on (optional)</label>
          <input id="focus" className="field" maxLength={200} placeholder="e.g. pricing, exam topics" value={value.focus} onChange={(e) => set({ focus: e.target.value })} />
        </div>
      </div>
      <div>
        <span className="label">Also include</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(meta.extras).map(([k, e]) => <PillToggle key={k} active={value.extras.includes(k)} onClick={() => toggle(k)}>{e.label}</PillToggle>)}
        </div>
      </div>
    </div>
  );
}
