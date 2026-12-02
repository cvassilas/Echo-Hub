/**
 * Scan mode: one measurement at a time, in the order a TTE is acquired.
 * Steps with `when` only appear when relevant (e.g. PISA if MR is more than mild, VExUS if the IVC is ≥ 2 cm).
 * Steps with `max` keep the highest value entered across windows (TR Vmax, AV Vmax).
 */
import { Values, num, vexusApplies } from "./echo";

export interface ScanStep { key: string; view: string; when?: (v: Values) => boolean; max?: boolean; chart?: "a4c" | "a2c" | "a3c" }

const moreThanMild = (k: string) => (v: Values) => v[k] === "Moderate" || v[k] === "Severe";
const s = (view: string, keys: string[], extra: Partial<ScanStep> = {}): ScanStep[] => keys.map((key) => ({ key, view, ...extra }));

export const SCAN_STEPS: ScanStep[] = [
  ...s("Patient", ["indication", "sex", "age", "height", "weight", "hr", "rhythm", "ventilated", "quality"]),

  ...s("PLAX", ["lv_size_vis", "lv_visual", "ivsd", "lvidd", "lvpwd", "lvids", "lvot_d", "ao_sinus", "ao_stj", "ao_asc", "la_d", "mv_morph"]),

  ...s("PSAX", ["av_morph"]),
  { key: "trv", view: "PSAX", max: true },
  ...s("PSAX", ["rvot_d", "rvot_vti", "pv_at", "pv_notch", "pa_d", "pr", "septum"]),

  ...s("A4C", ["la_size_vis", "e", "a", "dt", "e_sept", "e_lat"]),
  { key: "mv_meanpg", view: "A4C", when: (v) => /Rheumatic|Thickened|MAC|Repair/i.test(v.mv_morph || "") },
  { key: "mv_pht", view: "A4C", when: (v) => /Rheumatic/i.test(v.mv_morph || "") },
  { key: "mr", view: "A4C" },
  ...s("A4C", ["mr_vc", "pisa_r", "pisa_va", "mr_vmax", "mr_vti"], { when: moreThanMild("mr") }),
  ...s("A4C", ["edv_4c", "esv_4c", "lv_basal", "la_vol_4c"]),
  { key: "rwma_seg", view: "A4C", chart: "a4c" },
  ...s("A4C", ["mapse", "lv_gls"]),

  ...s("A5C", ["lvot_vti", "av_vti"]),
  { key: "av_vmax", view: "A5C", max: true },
  ...s("A5C", ["av_meanpg", "ivrt", "ar"]),
  ...s("A5C", ["ar_vc", "ar_pht"], { when: moreThanMild("ar") }),

  ...s("A2C", ["edv_2c", "esv_2c", "la_vol_2c"]),
  { key: "rwma_seg", view: "A2C", chart: "a2c" },

  { key: "rwma_seg", view: "A3C", chart: "a3c" },

  ...s("RV-focused", ["rv_size_vis", "rv_func_vis", "rv_basal", "rv_mid", "rv_long", "tapse", "rv_s", "rv_eda", "rv_esa", "rv_fws", "ra_area", "ra_size_vis"]),
  { key: "trv", view: "RV-focused", max: true },
  { key: "tr", view: "RV-focused" },
  { key: "tr_vc", view: "RV-focused", when: moreThanMild("tr") },

  ...s("Subcostal", ["rv_wall"]),
  ...s("IVC", ["ivc_d", "ivc_collapse"]),
  ...s("VExUS", ["hv_pattern", "pv_vmax", "pv_vmin", "irv_pattern"], { when: vexusApplies }),

  { key: "eff", view: "Pericardium and pleura" },
  ...s("Pericardium and pleura", ["eff_depth", "tamponade"], { when: (v) => v.eff === "Present" }),
  { key: "pl_sep_r", view: "Pericardium and pleura" },
  { key: "pl_char_r", view: "Pericardium and pleura", when: (v) => (num(v, "pl_sep_r") ?? 0) > 0 },
  { key: "pl_sep_l", view: "Pericardium and pleura" },
  { key: "pl_char_l", view: "Pericardium and pleura", when: (v) => (num(v, "pl_sep_l") ?? 0) > 0 },
  ...s("Pericardium and pleura", ["lung_sliding"]),
  { key: "lung_point", view: "Pericardium and pleura", when: (v) => /^Absent/.test(v.lung_sliding || "") },
  ...s("Pericardium and pleura", ["b_lines", "consolidation"]),
  { key: "air_bronch", view: "Pericardium and pleura", when: (v) => !!v.consolidation && v.consolidation !== "None" },

  ...s("Suprasternal", ["ao_arch", "desc_ao"]),
  ...s("Other", ["other_findings", "summary_note"]),
];

export const SCAN_VIEWS = Array.from(new Set(SCAN_STEPS.map((x) => x.view)));
export const stepVisible = (st: ScanStep, v: Values) => !st.when || st.when(v);
