import React, { useMemo, useState } from "react";
import { Mic, MicOff, Check } from "lucide-react";
import { useDictation } from "../lib/useDictation";
import { parseMeasurements } from "../lib/voice";
import { FIELD, gradeField, derive, Values } from "../lib/echo";
import { setValue } from "../lib/store";
import { Sheet, GradeBadge } from "./ui";

/** Mic button that appends what you say to a free-text field. */
export const DictateButton: React.FC<{ fieldKey: string; value: string }> = ({ fieldKey, value }) => {
  const latest = React.useRef(value);
  latest.current = value;
  const d = useDictation((phrase) => {
    const cur = latest.current.trim();
    const sep = !cur ? "" : /[.!?]$/.test(cur) ? " " : ". ";
    const p = phrase.charAt(0).toUpperCase() + phrase.slice(1);
    setValue(fieldKey, `${cur}${sep}${p}`);
  });
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={d.toggle} aria-label={d.listening ? "Stop dictation" : "Dictate"} aria-pressed={d.listening}
        className={`m3-press w-9 h-9 rounded-full flex items-center justify-center ${d.listening ? "bg-[#E05A4F] text-white animate-pulse" : "border border-[var(--c-border2)] text-[var(--c-teal)]"}`}>
        <Mic className="w-4 h-4" />
      </button>
      {d.error && <span className="text-[11px] text-[#E05A4F]">{d.error}</span>}
    </span>
  );
};

/** Say several measurements in one go ("IVSd 1.1, LVIDd 5.2, TAPSE 18"), check them, then apply. */
export const DictateMeasurementsSheet: React.FC<{ values: Values; onClose: () => void }> = ({ values, onClose }) => {
  const [heard, setHeard] = useState("");
  const [skip, setSkip] = useState<Record<string, boolean>>({});
  const d = useDictation(() => {}, 600);
  // Text from earlier listening stretches plus what's being heard now
  const all = d.listening ? `${heard} ${d.transcript}`.trim() : heard;
  const toggle = () => { if (d.listening) { setHeard(all); d.stop(); } else d.start(); };
  const items = useMemo(() => parseMeasurements(all), [all]);
  const merged = { ...values, ...Object.fromEntries(items.map((m) => [m.key, m.value])) };
  const der = derive(merged);
  const apply = () => { if (d.listening) d.stop(); items.forEach((m) => { if (!skip[m.key]) setValue(m.key, m.value); }); onClose(); };
  return (
    <Sheet title="Dictate measurements" onClose={() => { d.stop(); onClose(); }}>
      <p className="text-[13px] text-[var(--c-text2)] leading-snug">Say the name then the number, e.g. "IVSd one point one, LVIDd five point two, TAPSE eighteen, TR Vmax three point two, four chamber EDV one twenty". Units are assumed to be the app's (cm, mm, m/s, cm/s, ml).</p>
      <button type="button" onClick={toggle} className={`m3-press w-full min-h-[56px] rounded-full text-[16px] font-bold flex items-center justify-center gap-2 ${d.listening ? "bg-[#E05A4F] text-white" : "bg-[var(--c-teal)] text-[var(--c-on-primary)]"}`}>
        {d.listening ? <><MicOff className="w-5 h-5" /> Stop listening</> : <><Mic className="w-5 h-5" /> {heard ? "Keep talking" : "Start talking"}</>}
      </button>
      {d.error && <p className="text-[12px] text-[#E05A4F]">{d.error}</p>}
      <textarea aria-label="What was heard" value={all} onChange={(e) => setHeard(e.target.value)} readOnly={d.listening} rows={3}
        className="w-full bg-[var(--c-surface2)] text-[var(--c-text)] rounded-2xl p-3 text-[13px] leading-snug outline-none" placeholder="What you say appears here; you can correct it." />
      {items.length > 0 ? (
        <div className="space-y-1.5">
          {items.map((m) => {
            const f = FIELD[m.key];
            const gr = gradeField(m.key, merged, der);
            const old = values[m.key];
            return (
              <label key={m.key} className="flex items-center gap-3 bg-[var(--c-surface2)] rounded-2xl px-3 py-2.5">
                <input type="checkbox" checked={!skip[m.key]} onChange={(e) => setSkip({ ...skip, [m.key]: !e.target.checked })} className="w-5 h-5 accent-[var(--c-teal)]" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-bold text-[var(--c-text)]">{f.label.replace(/ \(.*\)$/, "")} <span className="text-[var(--c-teal)]">{m.value} {f.unit}</span></span>
                  {old && old !== m.value && <span className="block text-[11px] text-[var(--c-muted)]">replaces {old}</span>}
                </span>
                {gr && <GradeBadge g={gr} small />}
              </label>
            );
          })}
        </div>
      ) : <p className="text-[12px] text-[var(--c-muted)]">No measurements recognised yet.</p>}
      <button type="button" disabled={!items.length} onClick={apply} className="m3-press w-full min-h-[52px] rounded-full bg-[var(--c-tonal)] text-[var(--c-on-tonal)] text-[15px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-40">
        <Check className="w-5 h-5" /> Add {items.filter((m) => !skip[m.key]).length} to the report
      </button>
    </Sheet>
  );
};
