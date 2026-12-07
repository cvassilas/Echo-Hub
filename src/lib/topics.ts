/** Clinical teaching topics (not tied to a single view). */
import type { RefTable } from "./content";

export interface Topic {
  id: string;
  title: string;
  summary: string;
  diagram?: string;
  table?: RefTable;
  sections: { title: string; items: string[]; color?: string }[];
  refs: string[];
}

export const TOPICS: Topic[] = [
  {
    id: "constriction",
    title: "Constrictive pericarditis vs restrictive cardiomyopathy",
    summary: "Both cause heart failure with a small, stiff-filling heart, big atria, a plethoric IVC and raised venous pressure, often with a normal EF. Constriction is a pericardial problem: filling is limited by a rigid shell, so the two ventricles compete for space and filling swings with breathing. Restriction is a myocardial problem: the muscle itself is stiff, so relaxation is poor and filling doesn't vary much with respiration. The distinction matters because constriction can be cured by pericardiectomy.",
    diagram: "constriction",
    table: {
      title: "Echo features side by side", source: "ASE 2013 pericardial disease; Mayo criteria (Welch 2014); ASE 2025 diastology",
      head: ["Feature", "Constriction", "Restriction"],
      rows: [
        ["Septal motion", "Respirophasic shift towards the LV on inspiration; diastolic 'bounce'", "Normal, no respiratory shift"],
        ["Mitral E respiratory variation", "Usually > 25% (falls on inspiration)", "< 10–15%"],
        ["Tricuspid E respiratory variation", "Usually > 40% (rises on inspiration)", "Little"],
        ["Septal (medial) e′", "Normal or high, ≥ 9 cm/s", "Low, often < 6–7 cm/s"],
        ["Septal vs lateral e′", "Septal > lateral ('annulus reversus')", "Both low; lateral ≥ septal"],
        ["E/e′ and filling pressure", "E/e′ may be low despite high pressure ('annulus paradoxus')", "E/e′ high, tracks pressure"],
        ["Hepatic vein", "Expiratory diastolic flow reversal (ratio ≥ 0.79)", "Inspiratory diastolic flow reversal"],
        ["Mitral inflow", "Restrictive pattern possible (E/A > 1.5, short DT) but varies with breathing", "Restrictive: E/A > 2, DT < 160 ms, fixed"],
        ["Pericardium", "Thickened or calcified (often > 4 mm on CT/MRI; echo is poor at this)", "Normal"],
        ["Myocardium and atria", "Normal wall thickness; atria mildly enlarged", "Often thick walls (amyloid), big atria, small effusion common"],
        ["Strain (speckle tracking)", "Longitudinal strain preserved; circumferential reduced; lateral wall strain < septal", "Longitudinal strain reduced; apical sparing in amyloid"],
        ["Pulmonary pressure", "Usually only mildly raised", "Often raised (sPAP > 50 mmHg)"],
      ],
    },
    sections: [
      {
        title: "Mayo Clinic echo criteria (Welch 2014)", color: "#F2B33D",
        items: [
          "1. Respiration-related ventricular septal shift.",
          "2. Septal (medial) e′ ≥ 9 cm/s.",
          "3. Hepatic vein expiratory diastolic reversal ratio ≥ 0.79 (reversal velocity ÷ forward diastolic velocity, in expiration).",
          "Septal shift plus either of the other two: sensitivity 87%, specificity 91% for constriction against surgical or catheter confirmation. All three together raise specificity to 97% (sensitivity falls to 64%).",
        ],
      },
      {
        title: "How to look", color: "var(--c-teal)",
        items: [
          "Connect a respirometer trace (or watch the ECG baseline and the patient's breathing) and use a slow sweep (25–50 mm/s) to see several breaths.",
          "Septal motion: PLAX/PSAX and A4C, and M-mode through the septum. Look for the inspiratory leftward shift and the early diastolic 'bounce'.",
          "Mitral and tricuspid inflow: PW at the leaflet tips. Measure the first beat after inspiration and after expiration: variation = (expiratory E − inspiratory E) ÷ expiratory E.",
          "Tissue Doppler at the septal and lateral mitral annulus: compare e′ values.",
          "Hepatic vein PW (subcostal) with respiration: note diastolic flow reversal in expiration (constriction) or inspiration (restriction).",
          "IVC: plethoric with little collapse in both, so it doesn't separate them.",
          "If available: global and regional longitudinal strain, and a careful look at pericardial thickness and calcification.",
        ],
      },
      {
        title: "Restrictive cardiomyopathy clues", color: "#E05A4F",
        items: [
          "Causes: amyloidosis (most common in older adults), sarcoidosis, haemochromatosis, Fabry disease, radiation, idiopathic, endomyocardial fibrosis.",
          "Amyloid red flags: increased wall thickness with low-voltage ECG, granular 'sparkling' myocardium (non-specific with harmonics), thick valves and interatrial septum, small pericardial effusion, apical sparing of longitudinal strain (apex-to-base ratio > 1), low stroke volume despite normal EF.",
          "Diastology: grade 3 pattern that stays restrictive with no respiratory variation; very low e′ at both annuli.",
        ],
      },
      {
        title: "Pitfalls and mixed pictures", color: "#9aa6ab",
        items: [
          "Respiratory variation is lost in AF, with very high filling pressures, and in mechanically ventilated patients; and is exaggerated in COPD/asthma, large PE, RV infarction, obesity and tamponade.",
          "COPD can mimic constriction, but in COPD the SVC flow rises markedly with inspiration, and in constriction it doesn't.",
          "Effusive-constrictive pericarditis: RA pressure stays high after the effusion is drained.",
          "Radiation can cause both constriction and myocardial restriction in the same patient.",
          "Mitral annular calcification, prosthetic rings or lateral wall infarction affect e′ and can confuse the annulus reversus pattern.",
          "Echo suggests the diagnosis; confirm with CT/MRI (pericardial thickness, inflammation, septal bounce on real-time cine) and, if needed, simultaneous left- and right-heart catheterisation (ventricular interdependence, discordant LV/RV systolic pressures with respiration in constriction).",
        ],
      },
    ],
    refs: ["klein2013", "welch2014", "adler2015", "nagueh2025", "phelan2012"],
  },
  {
    id: "rv_pa_coupling",
    title: "RV–PA coupling",
    summary: "Coupling describes how well RV contractility matches its afterload. The gold standard is Ees/Ea (RV end-systolic elastance over pulmonary arterial elastance) from pressure–volume loops: normally about 1.5–2, with uncoupling below roughly 0.7–0.8. That's the point where the RV stops adapting by contracting harder and starts to dilate. At the bedside, TAPSE/PASP is the usual surrogate: one number built from two measurements you already take.",
    table: {
      title: "Echo surrogates and thresholds", source: "Guazzi 2013; Tello 2019; ESC/ERS 2022 PH guideline; D'Alto 2020; NEDA substudy 2024",
      head: ["Index", "How", "Threshold / evidence"],
      rows: [
        ["TAPSE/PASP", "TAPSE (mm) ÷ (4·TRV² + RAP)", "< 0.55 mm/mmHg: high-risk marker in PH (ESC/ERS 2022). < 0.31 matched invasive uncoupling in severe PH (Tello 2019)"],
        ["TAPSE/TRV", "TAPSE (mm) ÷ peak TR velocity (m/s)", "Avoids guessing RAP; useful when ventilated. < 5.9 mm/(m/s) linked to worse ICU survival (NEDA, 1077 patients)"],
        ["RV free-wall strain/PASP", "RV FWS (%) ÷ PASP", "Less angle-dependent than TAPSE; tracks Ees/Ea at least as well. No agreed ICU cut-off"],
        ["S′/PASP, FAC/PASP", "Same idea with TDI S′ or fractional area change", "FAC/PASP keeps radial function, so it holds up better after cardiac surgery"],
      ],
    },
    sections: [
      {
        title: "Clinical use", color: "var(--c-teal)",
        items: [
          "Phenotype RV failure. Low ratio with high PASP: an afterload problem (ARDS, PE, hypercapnia, high PEEP). Low ratio with only modest PASP: an RV that can't generate pressure. That second picture is dangerous because the 'reassuring' PASP is a sign of failure.",
          "Steer treatment when uncoupled: stop fluid, protect coronary perfusion pressure (noradrenaline or vasopressin), unload the RV (limit plateau and driving pressure, moderate PEEP, correct CO₂ and hypoxia, prone, consider iNO), and add inotropy if contractility is the problem.",
          "Trend it. Repeat after a PEEP change, proning, a fluid challenge or starting iNO. Change within the same patient is more useful than any single cut-off.",
          "Risk-stratify in PE, ARDS and sepsis. In COVID ARDS, TAPSE/PASP was an independent predictor of death alongside the P/F ratio (D'Alto 2020).",
          "Flag early when to involve PH or ECMO teams.",
        ],
      },
      {
        title: "Pitfalls", color: "#E05A4F",
        items: [
          "Severe (laminar) TR underestimates PASP, so the ratio looks falsely good.",
          "RAP from the IVC isn't valid with positive-pressure ventilation: use the CVP, or use TAPSE/TRV.",
          "TAPSE is angle- and load-dependent. It falls after cardiac surgery regardless of RV function, and tethering in severe TR can keep it high.",
          "PASP assumes no RVOT or pulmonary valve obstruction.",
          "Most ICU cut-offs are retrospective and derived within single studies. Treat them as prognostic signals, not treatment thresholds.",
        ],
      },
    ],
    refs: ["guazzi2013", "tello2019", "humbert2022", "dalto2020", "neda2024", "rudski2010"],
  },
  {
    id: "doppler_timing",
    title: "Timing venous Doppler without an ECG",
    summary: "VExUS and hepatic vein grading depend on telling S from D. Without an ECG it's easy to misread them, especially in tachycardia. The fixes below use landmarks you already have. The portal vein doesn't need S/D timing at all: it is graded by pulsatility fraction.",
    sections: [
      {
        title: "Hepatic vein", color: "var(--c-teal)",
        items: [
          "Find the a wave first. The order is a → S → v → D. The a wave is the small reversed blip above the baseline (atrial contraction). The first antegrade wave after it is S; the one after the next small reversal (v) is D.",
          "Check against the arterial line or pulse-oximeter pleth on the monitor while the Doppler scrolls. S falls with arterial systole, just after the upstroke. D comes after the dicrotic notch. Palpating a carotid pulse works too.",
          "Put the gate where it catches a little hepatic artery next to the vein. The arterial peak marks systole on the same sweep.",
          "AF: there's no a wave, so use the arterial trace or the hepatic artery instead.",
          "The severe pattern is S reversal (S above the baseline), not just S smaller than D. Reversal is easy to see even when timing is uncertain.",
        ],
      },
      {
        title: "Portal and intrarenal veins", color: "#F2B33D",
        items: [
          "Portal vein: no S/D needed. Pulsatility fraction = (Vmax − Vmin) / Vmax: normal < 30%, mild 30–49%, severe ≥ 50% or flow reversal.",
          "Intrarenal vein: use a 3–5 mm gate that shows the interlobar artery (above the baseline) and vein (below) together. The arterial peak marks systole, so venous flow during it is S and flow after it is D.",
          "Monophasic flow (D only) fills the gap after the arterial peak; biphasic flow has a pause during the arterial peak.",
        ],
      },
      {
        title: "Pitfalls", color: "#E05A4F",
        items: [
          "Severe TR reverses S whatever the venous pressure.",
          "Tachycardia fuses S and D; slow the sweep and check several beats.",
          "Respiration shifts the vessel out of the gate; record in quiet expiration.",
          "Connect an ECG whenever you can. These tricks are the fallback, not the standard.",
        ],
      },
    ],
    refs: ["beaubien2020"],
  },
  {
    id: "strain_vivid",
    title: "Measuring strain on the GE Vivid (AFI)",
    summary: "On the Vivid S70 and other GE systems, LV global longitudinal strain is measured with Automated Function Imaging (AFI). It needs an ECG for timing. Menu and button names vary a little between software versions; the workflow below is the same in principle.",
    sections: [
      {
        title: "Acquire", color: "var(--c-teal)",
        items: [
          "ECG connected with a clean trace.",
          "APLAX, A4C and A2C, 3 beats each, frame rate about 50–80 fps (narrow the sector and reduce depth to raise it).",
          "No foreshortening; whole endocardium and apex in view. Breath-hold or quiet expiration.",
        ],
      },
      {
        title: "Measure", color: "#F2B33D",
        items: [
          "1. Open the APLAX loop → Measure → AFI (often under the LV folder, or an 'AFI LV' / auto-strain soft key).",
          "2. Set aortic valve closure (AVC). Mark it on the APLAX image or take it from a CW/PW aortic Doppler trace. Newer software sets it automatically; check it.",
          "3. In each view, place three points: two at the mitral annulus and one at the apex (newer versions trace automatically).",
          "4. Adjust the region of interest to cover the myocardium but not the pericardium. Check tracking: each segment should be accepted; reject poorly tracking ones.",
          "5. Approve, then repeat for A4C and A2C. The bull's-eye and GLS appear once all three views are done.",
          "Newer software has AFI RV (RV-focused A4C: free-wall and 4-chamber strain) and AFI LA. On older systems, do these offline in EchoPAC.",
        ],
      },
      {
        title: "What strain adds clinically", color: "#7D8E97",
        items: [
          "LV GLS: magnitude ≥ 18% normal, 16–18% borderline, < 16% reduced. It picks up dysfunction before EF falls.",
          "Cardio-oncology: a relative GLS fall > 15% from baseline suggests cardiotoxicity.",
          "Amyloid: apical sparing (apex-to-base ratio > 1) with reduced basal strain.",
          "Sepsis and critical illness: GLS is less load-dependent than EF and better separates true dysfunction from vasodilated 'hyperdynamic' EF.",
          "RV free-wall strain: magnitude < 20% abnormal. Divided by PASP it gives a strain-based RV–PA coupling index.",
          "LA reservoir strain ≤ 18% supports raised LA pressure (ASE 2025), useful when E/e′ is indeterminate.",
        ],
      },
      {
        title: "Pitfalls", color: "#E05A4F",
        items: [
          "Without an ECG, AFI won't run properly; offline with manual timing is less reliable.",
          "Values differ between vendors and software versions: compare serial studies on the same platform.",
          "Poor tracking in any segment invalidates the global value.",
          "Low frame rate (< 40 fps) or very high frame rate with poor image quality both degrade tracking.",
        ],
      },
    ],
    refs: ["voigt2015", "badano2018", "lang2015", "nagueh2025"],
  },
  {
    id: "measurement_utility",
    title: "What each measurement tells you",
    summary: "Each measurement answers a specific question and has a known way to mislead. Choose measurements by the clinical question, not by habit, and combine indices that fail in different ways.",
    table: {
      title: "Measurements, uses and main limitations", source: "ASE/EACVI 2015 chamber quantification; ASE 2010 right heart; ESC/ERS 2022 PH; ASE 2025 diastology; Beaubien-Souligny 2020",
      head: ["Measurement", "Tells you", "ICU use", "Main limitation"],
      rows: [
        ["Visual EF", "Global LV systolic function", "Fast triage in shock", "Operator-dependent; load-dependent"],
        ["Biplane Simpson's EF", "Quantified LV function and volumes", "Baseline and serial comparison", "Foreshortening; poor endocardial definition"],
        ["MAPSE", "LV longitudinal function", "Quick, works with poor images", "Angle-dependent; regional disease"],
        ["LV GLS", "Early or subtle LV dysfunction", "Separates true dysfunction from hyperdynamic EF", "Needs ECG, frame rate, good tracking; vendor differences"],
        ["LVOT VTI", "Stroke distance (stroke volume proxy)", "Fluid responsiveness with PLR; trending output", "Angle and gate position; LVOT obstruction"],
        ["E/e′", "LV filling pressure", "Is breathlessness or failure to wean cardiac?", "Invalid in MAC, MS, prostheses, constriction; grey zone 8–14"],
        ["LA reservoir strain", "LA pressure", "When E/e′ is indeterminate", "Reduced in AF and significant MR"],
        ["TAPSE", "RV longitudinal function", "Quick RV screen", "Angle; falls after cardiac surgery"],
        ["RV S′", "RV longitudinal velocity", "Alternative to TAPSE", "Angle-dependent; < 9.5 cm/s abnormal"],
        ["RV FAC", "RV global (incl. radial) function", "After cardiac surgery", "Needs the whole free wall in view"],
        ["RV:LV ratio and D-sign", "RV dilatation; pressure vs volume load", "PE, ARDS, acute cor pulmonale", "Off-axis views; PEEP effects"],
        ["TRV / PASP", "PA systolic pressure", "PH probability; RV afterload", "Severe TR underestimates; RAP guess when ventilated"],
        ["PVAT and RVOT notching", "Pulmonary vascular load", "PE and PH when TR is absent", "Heart-rate dependent"],
        ["TAPSE/PASP", "RV–PA coupling", "Phenotyping RV failure; prognosis; trending", "Inherits both TAPSE and PASP errors"],
        ["IVC size/variation", "RA pressure (spontaneous breathing)", "Plethoric IVC argues against more fluid", "Invalid with ventilation, raised IAP, effort"],
        ["VExUS", "Venous congestion", "Organ congestion (AKI); decongestion trend", "Not volume status; AF, severe TR, cirrhosis confound"],
      ],
    },
    sections: [
      {
        title: "Pick by question", color: "var(--c-teal)",
        items: [
          "Shock: LV and RV size and function, LVOT VTI, effusion, IVC/VExUS. Look for a dominant mechanism (hypovolaemic, cardiogenic, obstructive, distributive).",
          "Will fluid help? LVOT VTI change with passive leg raise (10–15%) is more reliable than the IVC in spontaneous breathing.",
          "Will fluid harm? Dilated, uncoupled RV, plethoric IVC and VExUS grade 2–3 argue against more fluid.",
          "Failure to wean: E/e′, LA strain and LV GLS for a cardiac cause; repeat during an SBT if possible.",
          "Acute RV failure: RV:LV ratio, septal motion, TAPSE/S′/FAC, PASP and PVAT, then TAPSE/PASP to judge coupling.",
        ],
      },
      {
        title: "Principles", color: "#7D8E97",
        items: [
          "Most indices are load-dependent. Interpret against the current vasopressors, PEEP and fluid balance.",
          "Trends in the same patient beat single values against population cut-offs.",
          "Combine indices that fail differently (e.g. TAPSE plus FAC after cardiac surgery; E/e′ plus LA strain in MAC).",
        ],
      },
    ],
    refs: ["lang2015", "rudski2010", "humbert2022", "nagueh2025", "beaubien2020", "monnet2006"],
  },
];
