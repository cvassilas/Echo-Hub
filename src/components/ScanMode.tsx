import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, SkipForward, ListChecks, FileText, Mic, MicOff, CheckCheck } from "lucide-react";
import { useDictation } from "../lib/useDictation";
import { parseMeasurements, spokenNumber, matchOption, voiceCommand } from "../lib/voice";
import { FIELD, derive, gradeField, checkValues, num, Values } from "../lib/echo";
import { SCAN_STEPS, SCAN_VIEWS, stepVisible } from "../lib/scan";
import { setValue } from "../lib/store";
import { useBackHandler } from "../lib/nav";
import { RwmaChart } from "./RwmaChart";
import { GradeBadge, InfoButton, Sheet, CaveatList, inputCls } from "./ui";
import { unitHint, normalOption } from "./ReportScreen";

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
  const commit = (override?: string) => {
    const raw = (override ?? draft).trim();
    if (f.kind === "num" || f.kind === "text" || f.kind === "longtext") {
      if (step.max && raw) {
        const n = Number(raw.replace(",", ".")), old = num(v, step.key);
        if (old !== undefined && Number.isFinite(n) && n <= old) { setNote(`Kept ${old}${f.unit ? ` ${f.unit}` : ""} (higher)`); setTimeout(() => go(1), 700); return; }
        setValue(step.key, raw);
      } else if (raw !== current) setValue(step.key, raw);
    }
    go(1);
  };
  /** Fill the rest of this view's unanswered choices with their normal answer and move to the next view. */
  const restNormal = () => {
    const rest = visible.filter((x) => x.st.view === step.view && x.i >= cur.i);
    rest.forEach(({ st }) => { const fd = FIELD[st.key]; const n = fd && normalOption(fd); if (n && !(v[st.key] || "").trim()) setValue(st.key, n); if (fd?.kind === "segments" && !(v[st.key] || "").trim()) setValue(st.key, "N".repeat(17)); });
    const nextView = visible.find((x) => x.i > cur.i && x.st.view !== step.view);
    if (nextView) setPos(nextView.i); else onFinish();
  };

  // Voice: numbers fill this box and move on; "mild"/"normal" etc. answer choices; "skip", "back", "next", "rest normal", "stop".
  const voice = useDictation((phrase) => {
    const cmd = voiceCommand(phrase);
    if (cmd === "stop") { voice.stop(); return; }
    if (cmd === "next") { commit(); return; }
    if (cmd === "skip") { go(1); return; }
    if (cmd === "back") { go(-1); return; }
    if (cmd === "normal") { restNormal(); return; }
    const named = parseMeasurements(phrase);
    const others = named.filter((m) => m.key !== step.key);
    others.forEach((m) => setValue(m.key, m.value));
    if (others.length) setNote(`Saved ${others.map((m) => `${FIELD[m.key].label.replace(/ \(.*\)$/, "")} ${m.value}`).join(", ")}`);
    if (f.kind === "num") {
      const mine = named.find((m) => m.key === step.key)?.value ?? (others.length ? null : spokenNumber(phrase));
      if (mine) { setDraftVal(mine); commit(mine); }
    } else if (f.kind === "select") {
      const o = matchOption(f, phrase) ?? (/\bnormal\b/i.test(phrase) ? normalOption(f) ?? null : null);
      if (o) pick(o);
    } else if (f.kind === "text" || f.kind === "longtext") {
      setDraftVal((d0) => [d0.trim(), phrase].filter(Boolean).join(d0.trim() && !/[.!?]$/.test(d0.trim()) ? ". " : " "));
    }
  });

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
          <div className="flex items-center gap-1">
            <button type="button" onClick={voice.toggle} aria-label={voice.listening ? "Stop voice input" : "Start voice input"} aria-pressed={voice.listening}
              className={`m3-press w-11 h-11 rounded-full flex items-center justify-center ${voice.listening ? "bg-[#E05A4F] text-white animate-pulse" : "text-[var(--c-text2)] border border-[var(--c-border2)]"}`}>{voice.listening ? <Mic className="w-6 h-6" /> : <MicOff className="w-5 h-5" />}</button>
            <button type="button" onClick={() => setJump(true)} aria-label="Jump to a view" className="m3-press w-10 h-10 rounded-full flex items-center justify-center text-[var(--c-text2)]"><ListChecks className="w-6 h-6" /></button>
          </div>
        </div>
        {voice.listening && <p className="text-[12.5px] text-[var(--c-text2)] truncate">🎙 {voice.transcript.slice(-80) || "Listening… say a value, an answer, or skip / back / rest normal"}</p>}
        {voice.error && <p className="text-[12.5px] text-[#E05A4F]">{voice.error}</p>}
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
        {visible.some((x) => x.st.view === step.view && x.i >= cur.i && (normalOption(FIELD[x.st.key]) || FIELD[x.st.key].kind === "segments") && !(v[x.st.key] || "").trim()) && (
          <button type="button" onClick={restNormal} className="m3-press w-full min-h-[48px] rounded-full border border-[var(--c-border2)] text-[15px] font-bold text-[var(--c-teal)] flex items-center justify-center gap-1.5"><CheckCheck className="w-5 h-5" /> Rest of {step.view} normal</button>
        )}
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
            <button type="button" onClick={() => commit()} className="m3-press min-h-[54px] rounded-full bg-[var(--c-teal)] text-[var(--c-on-primary)] text-[16px] font-bold flex items-center justify-center gap-1.5">Next <ChevronRight className="w-5 h-5" /></button>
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
