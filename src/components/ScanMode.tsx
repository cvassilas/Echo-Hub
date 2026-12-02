import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, SkipForward, ListChecks, FileText } from "lucide-react";
import { FIELD, derive, gradeField, checkValues, num, Values } from "../lib/echo";
import { SCAN_STEPS, SCAN_VIEWS, stepVisible } from "../lib/scan";
import { setValue } from "../lib/store";
import { useBackHandler } from "../lib/nav";
import { RwmaChart } from "./RwmaChart";
import { GradeBadge, InfoButton, Sheet, CaveatList, inputCls } from "./ui";
import { unitHint } from "./ReportScreen";

const POS_KEY = "echo_scan_pos";
const loadPos = () => { try { const n = Number(localStorage.getItem(POS_KEY)); return Number.isFinite(n) && n >= 0 && n < SCAN_STEPS.length ? n : 0; } catch { return 0; } };

/** One measurement at a time in scan order, with auto-advance and skip. */
export const ScanMode: React.FC<{ values: Values; onClose: () => void; onFinish: () => void }> = ({ values: v, onClose, onFinish }) => {
  const [pos, setPos] = useState(loadPos);
  const [draft, setDraftVal] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [tips, setTips] = useState(false);
  const [jump, setJump] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const visible = useMemo(() => SCAN_STEPS.map((st, i) => ({ st, i })).filter(({ st }) => stepVisible(st, v)), [v]);
  // If the current step became hidden (e.g. MR downgraded), move to the next visible one.
  const cur = visible.find((x) => x.i >= pos) ?? visible[visible.length - 1];
  const step = cur.st;
  const f = FIELD[step.key];
  const idx = visible.indexOf(cur);
  const current = v[step.key] || "";

  useEffect(() => { try { localStorage.setItem(POS_KEY, String(cur.i)); } catch { /* */ } }, [cur.i]);
  useEffect(() => {
    setDraftVal(step.max ? "" : current);
    setNote(null);
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [cur.i]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (delta: 1 | -1) => {
    const j = idx + delta;
    if (j < 0) return;
    if (j >= visible.length) { onFinish(); return; }
    setPos(visible[j].i);
    window.scrollTo(0, 0);
  };
  useBackHandler(true, () => (idx > 0 ? go(-1) : onClose()));

  /** Save the typed value (numbers / text) and move on. */
  const commit = () => {
    const raw = draft.trim();
    if (f.kind === "num" || f.kind === "text" || f.kind === "longtext") {
      if (step.max && raw) {
        const n = Number(raw.replace(",", ".")), old = num(v, step.key);
        if (old !== undefined && Number.isFinite(n) && n <= old) { setNote(`Kept ${old}${f.unit ? ` ${f.unit}` : ""} (higher)`); setTimeout(() => go(1), 700); return; }
        setValue(step.key, raw);
      } else if (raw !== current) setValue(step.key, raw);
    }
    go(1);
  };
  const pick = (o: string) => { setValue(step.key, o === current ? "" : o); if (o !== current) setTimeout(() => go(1), 180); };

  const valForGrade = f.kind === "num" && draft.trim() ? { ...v, [step.key]: draft.trim() } : v;
  const grade = gradeField(step.key, valForGrade, derive(valForGrade));
  const hint = f.kind === "num" ? unitHint(f, draft) : null;
  const checks = checkValues(valForGrade).filter((c) => c.key === step.key);
  const viewSteps = visible.filter((x) => x.st.view === step.view);

  return (
    <div className="fixed inset-0 z-[65] bg-[var(--c-bg)] flex flex-col">
      {/* Header */}
      <div className="px-4 pt-[calc(env(safe-area-inset-top,0px)+12px)] pb-2 space-y-2 border-b border-[var(--c-border)]">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={onClose} aria-label="Close scan mode" className="m3-press w-10 h-10 rounded-full flex items-center justify-center text-[var(--c-text2)]"><X className="w-6 h-6" /></button>
          <button type="button" onClick={() => setJump(true)} className="m3-press flex-1 text-center">
            <span className="block text-[18px] font-bold text-[var(--c-teal)] leading-tight">{step.view}</span>
            <span className="block text-[12px] text-[var(--c-muted)]">{viewSteps.indexOf(cur) + 1} of {viewSteps.length} in view · {idx + 1}/{visible.length} overall</span>
          </button>
          <button type="button" onClick={() => setJump(true)} aria-label="Jump to a view" className="m3-press w-10 h-10 rounded-full flex items-center justify-center text-[var(--c-text2)]"><ListChecks className="w-6 h-6" /></button>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--c-surface2)] overflow-hidden"><div className="h-full bg-[var(--c-teal)] transition-all" style={{ width: `${((idx + 1) / visible.length) * 100}%` }} /></div>
      </div>

      {/* Step */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 max-w-2xl w-full mx-auto">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-[22px] font-bold text-[var(--c-text)] leading-tight">{f.label}{f.unit ? <span className="text-[16px] font-normal text-[var(--c-muted)]"> ({f.unit})</span> : null}</h2>
          {f.caveats?.length ? <InfoButton label={f.label} onClick={() => setTips(true)} /> : null}
        </div>
        {step.max && num(v, step.key) !== undefined && (
          <p className="text-[14px] text-[var(--c-text2)]">Highest so far: <b className="text-[var(--c-text)]">{v[step.key]} {f.unit}</b>. A new value replaces it only if higher.</p>
        )}

        {f.kind === "segments" ? (
          <RwmaChart key={`${step.chart}`} value={current} onChange={(x) => setValue(step.key, x)} initialView={step.chart || "bull"} />
        ) : f.kind === "select" ? (
          <div className="grid gap-2.5">
            {f.options!.filter(Boolean).map((o) => {
              const on = current === o;
              return (
                <button key={o} type="button" onClick={() => pick(o)}
                  className={`m3-press min-h-[56px] px-4 py-3 rounded-2xl text-[17px] font-semibold text-left border ${on ? "border-transparent bg-[var(--c-tonal)] text-[var(--c-on-tonal)]" : "border-[var(--c-border2)] text-[var(--c-text)]"}`}>
                  {on ? "✓ " : ""}{o}
                </button>
              );
            })}
          </div>
        ) : f.kind === "longtext" ? (
          <textarea ref={(el) => { inputRef.current = el; }} value={draft} onChange={(e) => setDraftVal(e.target.value)} placeholder={f.placeholder || ""} rows={5}
            className={`${inputCls} text-[17px] min-h-[140px] py-3 leading-snug`} />
        ) : (
          <input ref={(el) => { inputRef.current = el; }} value={draft} onChange={(e) => setDraftVal(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
            inputMode={f.kind === "num" ? "decimal" : "text"} enterKeyHint="next" placeholder={f.placeholder || (step.max && num(v, step.key) !== undefined ? `Current ${v[step.key]}` : "")}
            className={`${inputCls} text-[28px] font-bold text-center min-h-[72px] py-3`} aria-label={f.label} />
        )}

        {hint && <button type="button" onClick={() => setDraftVal(hint.to)} className="text-[14px] font-bold text-[var(--c-teal)] underline underline-offset-2">{hint.why}</button>}
        {note && <p className="text-[14px] font-bold text-[var(--c-teal)]">{note}</p>}
        {grade && <GradeBadge g={grade} />}
        {checks.map((c, i) => <p key={i} className="text-[13px] leading-snug rounded-xl p-2.5 bg-[color-mix(in_srgb,#F2B33D_14%,transparent)] text-[var(--c-text)]">{c.text}</p>)}
      </div>

      {/* Footer */}
      <div className="px-4 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] border-t border-[var(--c-border)] bg-[var(--c-surface)]">
        <div className="max-w-2xl mx-auto grid grid-cols-[auto_1fr_1.4fr] gap-2">
          <button type="button" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous" className="m3-press min-h-[54px] px-4 rounded-full border border-[var(--c-border2)] text-[var(--c-text2)] disabled:opacity-40"><ChevronLeft className="w-6 h-6" /></button>
          <button type="button" onClick={() => go(1)} className="m3-press min-h-[54px] rounded-full border border-[var(--c-border2)] text-[16px] font-bold text-[var(--c-text2)] flex items-center justify-center gap-1.5"><SkipForward className="w-5 h-5" /> Skip</button>
          {idx === visible.length - 1 ? (
            <button type="button" onClick={() => { commit(); onFinish(); }} className="m3-press min-h-[54px] rounded-full bg-[var(--c-teal)] text-[var(--c-on-primary)] text-[16px] font-bold flex items-center justify-center gap-1.5"><FileText className="w-5 h-5" /> Finish</button>
          ) : (
            <button type="button" onClick={commit} className="m3-press min-h-[54px] rounded-full bg-[var(--c-teal)] text-[var(--c-on-primary)] text-[16px] font-bold flex items-center justify-center gap-1.5">Next <ChevronRight className="w-5 h-5" /></button>
          )}
        </div>
      </div>

      {tips && <Sheet title={f.label} onClose={() => setTips(false)}><CaveatList ids={f.caveats || []} /></Sheet>}
      {jump && (
        <Sheet title="Jump to" onClose={() => setJump(false)}>
          <div className="grid gap-2">
            {SCAN_VIEWS.map((view) => {
              const first = visible.find((x) => x.st.view === view);
              if (!first) return null;
              const items = visible.filter((x) => x.st.view === view);
              const done = items.filter((x) => (v[x.st.key] || "").trim()).length;
              return (
                <button key={view} type="button" onClick={() => { setPos(first.i); setJump(false); }}
                  className={`m3-press min-h-[52px] px-4 rounded-2xl text-left flex items-center justify-between border ${view === step.view ? "border-transparent bg-[var(--c-tonal)] text-[var(--c-on-tonal)]" : "border-[var(--c-border2)] text-[var(--c-text)]"}`}>
                  <span className="text-[16px] font-bold">{view}</span>
                  <span className="text-[13px] opacity-80">{done}/{items.length}</span>
                </button>
              );
            })}
            <button type="button" onClick={() => { setJump(false); onFinish(); }} className="m3-press min-h-[52px] rounded-2xl bg-[var(--c-teal)] text-[var(--c-on-primary)] text-[16px] font-bold flex items-center justify-center gap-1.5"><FileText className="w-5 h-5" /> Finish and see report</button>
          </div>
        </Sheet>
      )}
    </div>
  );
};
