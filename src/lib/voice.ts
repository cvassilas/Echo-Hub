/**
 * Turning speech into measurements: spoken numbers ("five point two", "nought point nine"),
 * field names ("TAPSE 18", "LVIDd 5.2") and answers for choice fields ("mild", "normal").
 */
import { FIELD, FieldDef } from "./echo";

const UNITS: Record<string, number> = { zero: 0, nought: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** Replace spoken numbers with digits: "one point two" → "1.2", "a hundred and ten" → "110". */
export function wordsToDigits(text: string): string {
  const toks = text.toLowerCase().replace(/[,;]/g, " ").replace(/(\d)\s*point\s*(\d)/g, "$1.$2").split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let i = 0;
  const isNumWord = (t?: string) => !!t && (t in UNITS || t in TENS || t === "hundred");
  while (i < toks.length) {
    const t = toks[i];
    if (isNumWord(t) || (t === "a" && toks[i + 1] === "hundred") || (t === "point" && (isNumWord(toks[i + 1]) || /^\d+$/.test(toks[i + 1] || "")))) {
      let val = 0, cur = 0, seen = false;
      while (i < toks.length) {
        const w = toks[i];
        if (w === "a" && toks[i + 1] === "hundred") { cur = 1; i++; continue; }
        if (w === "and" && seen && isNumWord(toks[i + 1])) { i++; continue; }
        if (w in UNITS) { cur += UNITS[w]; seen = true; i++; continue; }
        if (w in TENS) { cur += TENS[w]; seen = true; i++; continue; }
        if (w === "hundred") { cur = (cur || 1) * 100; seen = true; i++; continue; }
        break;
      }
      val += cur;
      let s = seen ? String(val) : "0";
      if (toks[i] === "point") {
        i++;
        let dec = "";
        while (i < toks.length && (toks[i] in UNITS && UNITS[toks[i]] < 10 || /^\d$/.test(toks[i]))) { dec += /^\d$/.test(toks[i]) ? toks[i] : String(UNITS[toks[i]]); i++; }
        if (dec) s += "." + dec;
      }
      out.push(s);
      continue;
    }
    out.push(t);
    i++;
  }
  return out.join(" ");
}

/** First number in the phrase, e.g. "about 5.2 centimetres" → "5.2". */
export function spokenNumber(text: string): string | null {
  const m = wordsToDigits(text).match(/-?\d+(?:\.\d+)?/);
  return m ? m[0] : null;
}

/** Spoken names for fields (longest match wins). */
const ALIASES: Record<string, string[]> = {
  age: ["age"], height: ["height"], weight: ["weight"], hr: ["heart rate", "hr"],
  ivsd: ["ivsd", "ivs d", "ivs", "septal thickness", "interventricular septum"],
  lvidd: ["lvidd", "lvid d", "lv id d", "lvedd", "lv end diastolic diameter", "lv diastolic diameter", "lvid diastole"],
  lvids: ["lvids", "lvid s", "lv id s", "lvesd", "lv end systolic diameter", "lv systolic diameter", "lvid systole"],
  lvpwd: ["lvpwd", "lvpw d", "lvpw", "posterior wall", "pwd"],
  lvot_d: ["lvot diameter", "lvot d", "lvot"], lvot_vti: ["lvot vti"],
  ao_sinus: ["sinuses", "sinus", "aortic root", "root"], ao_stj: ["stj", "sinotubular junction", "sinotubular"], ao_asc: ["ascending aorta", "ascending"], ao_arch: ["arch", "aortic arch"],
  la_d: ["la diameter", "left atrial diameter", "la ap diameter"],
  trv: ["tr vmax", "tr v max", "tr velocity", "tr peak velocity", "tr peak", "trv", "tricuspid velocity"],
  rvot_d: ["rvot diameter", "rvot d"], rvot_vti: ["rvot vti"], pv_at: ["acceleration time", "pvat", "rvot at", "rvot acceleration time"], pa_d: ["pa diameter", "pulmonary artery", "main pa", "pa"],
  e: ["mitral e", "e wave", "e velocity", "big e"], a: ["mitral a", "a wave", "a velocity"], dt: ["deceleration time", "decel time", "dt"],
  e_sept: ["septal e prime", "septal e dash", "septal e'", "e prime septal", "septal e"], e_lat: ["lateral e prime", "lateral e dash", "lateral e'", "e prime lateral", "lateral e"],
  edv_4c: ["four chamber edv", "4 chamber edv", "a4c edv", "4c edv", "four chamber diastolic volume", "4 chamber diastolic volume"],
  esv_4c: ["four chamber esv", "4 chamber esv", "a4c esv", "4c esv", "four chamber systolic volume", "4 chamber systolic volume"],
  edv_2c: ["two chamber edv", "2 chamber edv", "a2c edv", "2c edv", "two chamber diastolic volume", "2 chamber diastolic volume"],
  esv_2c: ["two chamber esv", "2 chamber esv", "a2c esv", "2c esv", "two chamber systolic volume", "2 chamber systolic volume"],
  la_vol_4c: ["la volume four chamber", "la volume 4 chamber", "four chamber la volume", "4 chamber la volume", "la four chamber", "la 4 chamber"],
  la_vol_2c: ["la volume two chamber", "la volume 2 chamber", "two chamber la volume", "2 chamber la volume", "la two chamber", "la 2 chamber"],
  lv_basal: ["lv basal diameter", "lv basal"], mapse: ["mapse"], lv_gls: ["gls", "global longitudinal strain"],
  av_vmax: ["av vmax", "av v max", "aortic vmax", "av peak velocity", "aortic peak velocity", "av peak", "av velocity"],
  av_meanpg: ["av mean gradient", "aortic mean gradient", "mean gradient", "av mean"], av_vti: ["av vti", "aortic vti"], ivrt: ["ivrt"],
  mr_vc: ["mr vena contracta", "mr vc"], pisa_r: ["pisa radius", "pisa"], pisa_va: ["aliasing velocity", "aliasing"], mr_vmax: ["mr vmax", "mr velocity", "mr peak"], mr_vti: ["mr vti"],
  ar_vc: ["ar vena contracta", "ar vc"], ar_pht: ["pressure half time", "ar pht", "pht"],
  rv_basal: ["rv basal diameter", "rv basal", "rvd1", "rvd 1"], rv_mid: ["rv mid diameter", "rv mid", "rvd2", "rvd 2"], rv_long: ["rv length", "rv long", "rvd3", "rvd 3"],
  tapse: ["tapse", "tap see", "tap c"], rv_s: ["rv s prime", "rv s dash", "rv s'", "s prime", "tricuspid s"],
  rv_eda: ["rv diastolic area", "rv end diastolic area", "rv eda"], rv_esa: ["rv systolic area", "rv end systolic area", "rv esa"], rv_fws: ["rv free wall strain", "free wall strain"],
  ra_area: ["ra area", "right atrial area"], rv_wall: ["rv wall", "rv free wall thickness", "rv wall thickness"], tr_vc: ["tr vena contracta", "tr vc"],
  ivc_d: ["ivc diameter", "ivc"], eff_depth: ["effusion depth", "effusion"], pl_sep_r: ["right pleural", "right effusion"], pl_sep_l: ["left pleural", "left effusion"],
  pv_vmax: ["portal vmax", "portal max"], pv_vmin: ["portal vmin", "portal min"],
};
const ALIAS_LIST = Object.entries(ALIASES).flatMap(([key, al]) => al.map((a) => ({ key, a }))).sort((x, y) => y.a.length - x.a.length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\']/g, "\\$&");

/** Pull every "name number" pair out of a phrase: "IVSd 1.1 LVIDd 5.2 TAPSE 18". */
export function parseMeasurements(text: string): { key: string; value: string; heard: string }[] {
  let t = ` ${wordsToDigits(text).toLowerCase().replace(/[′’]/g, "'")} `;
  const found: { key: string; value: string; heard: string; at: number }[] = [];
  for (const { key, a } of ALIAS_LIST) {
    if (!FIELD[key] || FIELD[key].kind !== "num") continue;
    const re = new RegExp(`(^|\\s)${esc(a)}\\s*(?:is|of|was|=|:)?\\s*(-?\\d+(?:\\.\\d+)?)`, "g");
    let m: RegExpExecArray | null;
    while ((m = re.exec(t))) {
      if (!found.some((f) => f.key === key)) found.push({ key, value: m[2], heard: `${a} ${m[2]}`, at: m.index });
      t = t.slice(0, m.index) + " ".repeat(m[0].length) + t.slice(m.index + m[0].length); // consume
    }
  }
  return found.sort((x, y) => x.at - y.at).map(({ key, value, heard }) => ({ key, value, heard }));
}

const SYN: Record<string, string> = { male: "M", man: "M", female: "F", woman: "F", sinus: "Sinus rhythm", af: "Atrial fibrillation", "atrial fibrillation": "Atrial fibrillation", ventilated: "Mechanically ventilated", spontaneous: "Spontaneous", none: "None", no: "No", yes: "Yes" };

/** Best matching option for a choice field, or null. */
export function matchOption(f: FieldDef, text: string): string | null {
  const opts = (f.options || []).filter(Boolean);
  const s = text.toLowerCase().trim();
  for (const [w, o] of Object.entries(SYN)) if (new RegExp(`\\b${esc(w)}\\b`).test(s)) { const hit = opts.find((x) => x === o || x.startsWith(o)); if (hit) return hit; }
  let best: string | null = null, bestScore = 0;
  for (const o of opts) {
    const words = o.toLowerCase().replace(/[()/,]/g, " ").split(/\s+/).filter((w) => w.length > 1);
    const score = words.filter((w) => s.includes(w)).length + (s.startsWith(words[0] || "~") ? 0.5 : 0);
    if (score > bestScore) { bestScore = score; best = o; }
  }
  return bestScore >= 1 ? best : null;
}

/** "go to TAPSE", "enter LVOT VTI", "jump to RV focused": the field (or view) to move to. */
export function parseGoto(text: string, views: string[]): { key?: string; view?: string } | null {
  const m = text.toLowerCase().trim().replace(/[.!]$/, "").match(/^(?:go to|goto|jump to|enter|open|change|redo|edit)\s+(.+)$/);
  if (!m) return null;
  const target = ` ${wordsToDigits(m[1]).replace(/[′’]/g, "'")} `;
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const view = views.find((v) => norm(target) === norm(v) || norm(target) === norm(v).replace(/^a(\d)c$/, "$1 chamber") || norm(target).replace(/^apical /, "") === norm(v).replace(/^a(\d)c$/, "$1 chamber"));
  if (view) return { view };
  for (const { key, a } of ALIAS_LIST) if (FIELD[key] && new RegExp(`(^|\\s)${esc(a)}(\\s|$)`).test(target)) return { key };
  const byLabel = Object.values(FIELD).find((f) => norm(f.label.replace(/\(.*\)/, "")) === norm(target));
  return byLabel ? { key: byLabel.key } : null;
}

export type VoiceCommand = "next" | "skip" | "back" | "normal" | "stop" | "repeat" | null;
export function voiceCommand(text: string): VoiceCommand {
  const s = text.toLowerCase().trim().replace(/[.!]$/, "");
  if (/^(next|okay next|ok next|done)$/.test(s)) return "next";
  if (/^(skip|skip it|skip this|pass)$/.test(s)) return "skip";
  if (/^(back|go back|previous)$/.test(s)) return "back";
  if (/^(rest normal|rest of (the )?view normal|all normal)$/.test(s)) return "normal";
  if (/^(stop|stop listening|finish)$/.test(s)) return "stop";
  if (/^(repeat|say again|what('s| is) next|where am i)$/.test(s)) return "repeat";
  return null;
}
