/**
 * Clinical relevance for each measurement and calculation: what the number means for the patient
 * and what to do with it. Keyed by caveat id, so it appears wherever that caveat is shown
 * (report field tips, calculators and Learn).
 * Written for this app as teaching guidance for critical care echo. It supports, and does not
 * replace, clinical judgement, local policy and current society guidance.
 */
export const CLINICAL: Record<string, string[]> = {
  // LV
  ef_visual: [
    "Answers 'is the LV the problem?' in shock within seconds. Severely impaired function points to cardiogenic shock; hyperdynamic function with a small cavity points to hypovolaemia or vasodilatation.",
    "If impaired: look for a cause (RWMA → ischaemia, global → sepsis, myocarditis or Takotsubo), avoid fluid loading, and consider inotropes guided by output (LVOT VTI) and perfusion.",
    "If hyperdynamic with cavity obliteration: think fluid and check for LVOT obstruction before adding inotropes.",
    "Quantify (Simpson's or GLS) when the result will change management or needs serial comparison.",
  ],
  simpson: [
    "The reference standard for LVEF on 2D echo: use it for baselines, serial comparison and decisions with thresholds (ICD, heart failure therapy, cardio-oncology).",
    "EF ≤ 40% is reduced, 41–49% mildly reduced, ≥ 50% preserved (with BSE normal limits by sex). A change of more than about 10 points between studies is likely real.",
    "In shock, EF is load-dependent: vasodilatation flatters it and high afterload hides contractility. Read it alongside the BP, vasopressor dose and LVOT VTI.",
    "LVEDV index helps: a large ventricle with low EF suggests chronic disease; a normal-sized one with low EF suggests an acute process.",
  ],
  linear_lv: [
    "Wall thickness: IVSd or LVPWd ≥ 1.2 cm suggests hypertrophy. Consider hypertension, AS, HCM or infiltration (amyloid if low ECG voltages).",
    "Thick walls with a small cavity mean a stiff ventricle that needs adequate filling and rate control; it tolerates tachycardia and hypovolaemia poorly.",
    "Asymmetric septal hypertrophy with SAM and LVOT acceleration: avoid inotropes and vasodilators; give fluid, beta-blockade and vasopressors such as phenylephrine or vasopressin.",
    "Dilated LVIDd suggests a chronic volume load or cardiomyopathy rather than an acute event.",
  ],
  mapse: [
    "A quick global LV index that still works when endocardial borders are poor. Lateral MAPSE < 10 mm suggests reduced LV systolic function, and lower values have been linked to worse outcome in septic shock.",
    "Use it to trend LV function in poor-window ICU patients, and as a cross-check when visual EF is uncertain.",
  ],
  strain: [
    "LV GLS detects dysfunction before EF falls and is less load-dependent than EF. Reduced GLS with normal EF in sepsis suggests true septic cardiomyopathy rather than vasodilatation.",
    "Cardio-oncology: a relative GLS fall > 15% from baseline suggests cardiotoxicity; discuss with oncology and cardiology before further cardiotoxic doses.",
    "Apical sparing (base reduced, apex preserved) with thick walls: consider cardiac amyloid; check ECG voltages, troponin, NT-proBNP and refer for further imaging.",
    "RV free-wall strain magnitude < 20% means RV dysfunction even when TAPSE looks acceptable. LA reservoir strain ≤ 18% supports raised filling pressure when E/e′ is indeterminate.",
  ],
  rwma: [
    "A regional abnormality in a coronary territory suggests ischaemia or infarction: correlate with ECG and troponin, and discuss urgently with cardiology if new or with ongoing ischaemia.",
    "Apical ballooning with basal sparing beyond one territory suggests Takotsubo; check for LVOT obstruction and avoid inotropes if present.",
    "Regional dysfunction raises the risk of LV thrombus (especially an akinetic apex): look carefully with a zoomed apical view or contrast.",
    "Septal abnormal motion can be from LBBB, pacing or post-cardiac surgery rather than ischaemia.",
  ],
  lvot_d: [
    "Needed for stroke volume, cardiac output, aortic valve area and continuity. Errors are squared, so a 1 mm error changes SV by about 10%.",
    "For trending output in the same patient, use LVOT VTI alone and measure the diameter once.",
  ],
  lvot_vti: [
    "Stroke distance: the bedside stroke volume proxy. Normal about 18–22 cm; < 15 cm suggests low output; < 10 cm is a marker of severe low-output state and poor prognosis.",
    "Fluid responsiveness: a rise of ≥ 10–15% with a passive leg raise (or a 250 ml mini-challenge) predicts a response. No rise means more fluid is unlikely to help.",
    "Use it to trend the effect of inotropes, vasopressors, PEEP changes and fluid removal on output.",
    "A very high VTI (> 25–30 cm) suggests a high-output state: sepsis, anaemia, shunt, thyrotoxicosis or significant AR.",
  ],
  epss: [
    "E-point septal separation > 7 mm suggests reduced LVEF (often < 40%); > 10–12 mm suggests severe impairment. Quick in poor apical windows.",
    "Unreliable with mitral stenosis, significant AR (jet holds the leaflet), asymmetric septal hypertrophy or abnormal septal motion.",
  ],
  dpdt: [
    "A load-independent-ish marker of contractility. LV dP/dt < 1000 mmHg/s supports significantly impaired contractility; < 800 is severe and prognostically poor.",
    "Useful in MR when EF overestimates function, and to support a decision for inotropes or mechanical support.",
    "RV dP/dt < 400 mmHg/s suggests RV systolic dysfunction.",
  ],
  tei: [
    "The myocardial performance index combines systolic and diastolic function; a higher value means worse global function. RV MPI > 0.43 (PW) or > 0.54 (TDI) suggests RV dysfunction (ASE/EACVI 2015).",
    "Use it as a supporting index for global dysfunction, especially of the RV, rather than as a stand-alone decision maker. It falls (pseudo-normalises) with raised RA pressure.",
  ],
  vac: [
    "Ea/Ees ≤ 1 means the LV and arterial system are coupled; > 1.36 means uncoupled, with wasted cardiac energy.",
    "High Ea with normal Ees: an afterload problem; consider whether vasopressor dose can be reduced or vasodilators used.",
    "Low Ees (poor contractility) with uncoupling: inotropic support may help more than vasopressors.",
    "In septic shock, uncoupling has been linked to poor response to noradrenaline and to worse outcome. Use the ratio to trend therapy, not as a fixed target.",
  ],

  // Diastology and LA
  mitral_inflow: [
    "The pattern helps grade diastolic function: impaired relaxation (E/A ≤ 0.8) usually means normal LA pressure; restrictive filling (E/A ≥ 2, short DT < 160 ms) means high LA pressure and worse prognosis.",
    "A restrictive pattern with pulmonary oedema supports a cardiac cause: consider diuresis, afterload reduction and caution with fluid.",
    "Short DT after MI or in dilated cardiomyopathy is an adverse prognostic sign.",
  ],
  eprime: [
    "Low e′ (septal < 7 cm/s, lateral < 10 cm/s) means impaired relaxation. Combined with E it estimates LV filling pressure.",
    "Average E/e′ > 14 supports raised LV filling pressure: in a breathless patient or failed weaning, this points to a cardiac cause; consider diuresis and avoid further fluid.",
    "E/e′ < 8 makes raised LA pressure unlikely; 8–14 is indeterminate, so add LA volume, TR velocity or LA strain.",
    "For weaning: rising E/e′ during a spontaneous breathing trial suggests weaning-induced pulmonary oedema.",
  ],
  diast_invalid: [
    "When the algorithm doesn't apply, don't report a diastolic grade. Use LA size, TR velocity, LA strain, B-lines and the clinical picture instead.",
    "Say why in the report (e.g. 'Diastolic function not graded: moderate MAC').",
  ],
  pv_flow: [
    "Pulmonary vein S < D (S/D < 1) in an older patient supports raised LA pressure; it's normal in young people.",
    "Ar − A duration > 30 ms suggests raised LV end-diastolic pressure. Useful when mitral inflow is indeterminate.",
  ],
  la_vol: [
    "LA volume index > 34 ml/m² means chronic raised LA pressure or volume load (diastolic dysfunction, MR, AF). It reflects the long-term picture, not acute changes.",
    "A dilated LA supports chronic diastolic dysfunction and AF risk. In AF it lowers the chance of maintaining sinus rhythm.",
    "A normal-sized LA with acute pulmonary oedema suggests an acute cause: ischaemia, acute MR, hypertensive crisis or arrhythmia.",
  ],
  ra_area: [
    "RA area > 18 cm² suggests chronic raised RA pressure: TR, pulmonary hypertension, RV failure or AF.",
    "A large RA with a plethoric IVC argues against fluid loading.",
  ],

  // RV and pulmonary circulation
  rv_size: [
    "RV basal diameter > 41 mm or RV:LV > 1 means significant RV dilatation. With a normal wall thickness this suggests an acute cause (PE, ARDS, RV infarct, excessive fluid or PEEP).",
    "If dilated: stop fluid loading, maintain systemic pressure (noradrenaline or vasopressin) to protect RV coronary perfusion, and look for and treat the cause.",
    "In ARDS: RV dilatation with septal dyskinesia is acute cor pulmonale; limit driving pressure and plateau pressure, avoid hypercapnia and consider prone positioning.",
    "In suspected PE: RV dilatation with dysfunction and a raised troponin defines intermediate-high risk; with shock, it supports thrombolysis.",
  ],
  rv_wall: [
    "RV free wall > 5 mm suggests chronic pressure load (chronic PH, pulmonary stenosis) or infiltration. An acutely loaded RV is usually thin-walled.",
    "A thick-walled RV with high PASP (often > 60 mmHg) suggests chronic disease; a thin-walled dilated RV with PASP < 60 mmHg suggests an acute event such as PE.",
  ],
  tapse: [
    "TAPSE < 17 mm or RV S′ < 9.5 cm/s indicates RV systolic dysfunction.",
    "In PE, RV dysfunction changes risk class; in septic shock and ARDS, RV dysfunction is linked to higher mortality.",
    "If reduced: avoid fluid loading, keep systemic pressure up, reduce RV afterload (ventilation, oxygen, CO₂, iNO) and consider inotropes (e.g. dobutamine, milrinone with care).",
    "Divide TAPSE by PASP to judge RV–PA coupling (see the RV–PA coupling calculator).",
  ],
  fac: [
    "RV FAC < 35% indicates RV systolic dysfunction. It includes radial function, so it's preferred after cardiac surgery when TAPSE falls regardless.",
    "Use it alongside TAPSE and S′; agreement between indices that fail differently makes the conclusion stronger.",
  ],
  septum: [
    "Diastolic flattening (D-sign) means RV volume overload: TR, ASD, excessive fluid. Systolic and diastolic flattening means pressure overload: PE, PH, ARDS.",
    "Septal shift reduces LV filling and output (ventricular interdependence), so fluid can worsen shock. Treat the RV: reduce afterload, maintain systemic pressure, consider inotropes.",
    "Eccentricity index > 1 in systole quantifies pressure overload; use it to trend response to treatment.",
  ],
  trv: [
    "TR velocity > 2.8 m/s raises the echo probability of pulmonary hypertension; > 3.4 m/s is high probability (ESC/ERS 2022).",
    "In the ICU, high PASP with a dilated, failing RV means acute afterload excess: optimise ventilation and oxygenation, correct acidosis and hypercapnia, and consider iNO or treatment of PE.",
    "A low TR velocity in a dilated, poorly contracting RV doesn't exclude a problem: the failing RV may be unable to generate pressure.",
    "In chronic PH, refer to the PH service if the probability is intermediate or high and symptoms aren't explained.",
  ],
  pvat: [
    "RVOT acceleration time < 105 ms suggests raised pulmonary vascular resistance; < 60 ms with mid-systolic notching strongly suggests pre-capillary PH or acute PE.",
    "Useful when TR is absent or too weak to measure PASP.",
    "The '60/60 sign' (AT < 60 ms with TR gradient < 60 mmHg) suggests acute PE: consider CT pulmonary angiography or, if unstable, treatment.",
  ],
  pvr: [
    "PVR > 2 WU means raised pulmonary vascular resistance (pre-capillary PH), pointing to lung, vascular or thromboembolic disease rather than left heart disease.",
    "Helps separate PH from high flow (normal PVR with a high output) or from left heart disease (raised E/e′, big LA).",
    "Raised PVR in the ICU: treat reversible causes (hypoxia, hypercapnia, acidosis, high PEEP) and consider pulmonary vasodilators. For chronic PH, refer for right heart catheterisation.",
  ],
  pa_size: [
    "Main PA > 25 mm (or larger than the aortic root) suggests pulmonary hypertension, usually chronic.",
    "A dilated PA with PH supports chronic disease; refer for PH assessment if not already known.",
  ],
  rvpa: [
    "TAPSE/sPAP < 0.55 mm/mmHg marks higher risk in PH; < 0.31 matched invasive uncoupling (Tello 2019).",
    "Low ratio with high PASP: afterload excess. Reduce it (lung-protective ventilation, moderate PEEP, correct CO₂ and hypoxia, prone, iNO, treat PE).",
    "Low ratio with only modest PASP: a failing RV that can't generate pressure. Stop fluid, protect systemic pressure and consider inotropes; involve PH, cardiology or ECMO teams early.",
    "Trend it after each intervention: change within the same patient is more useful than any single cut-off.",
  ],
  qpqs: [
    "Qp:Qs > 1.5 suggests a haemodynamically significant left-to-right shunt (ASD, VSD, PDA), which may need closure; refer to congenital cardiology.",
    "Unexplained RV dilatation should prompt a search for an ASD or anomalous pulmonary venous drainage, including bubble contrast.",
  ],

  // Haemodynamics
  ivc_vent: [
    "Spontaneous breathing: IVC < 2.1 cm collapsing > 50% suggests RAP about 3 mmHg; > 2.1 cm collapsing < 50% suggests about 15 mmHg.",
    "A small, collapsing IVC in a hypotensive patient supports hypovolaemia, but doesn't prove fluid responsiveness. Confirm with a PLR and LVOT VTI.",
    "A plethoric, non-collapsing IVC argues against more fluid and should prompt a look for RV failure, tamponade or fluid overload (VExUS).",
    "In ventilated patients, use distensibility (see the respiratory variation calculator) or the CVP instead.",
  ],
  fluid_resp: [
    "A positive test means stroke volume will probably rise with fluid. It doesn't mean fluid is needed: only give it if the patient also has hypoperfusion.",
    "A negative test with ongoing shock: stop fluid and move to vasopressors or inotropes guided by the echo.",
    "If the test isn't valid (spontaneous breathing, low tidal volume, arrhythmia), use a PLR with LVOT VTI or a mini-fluid challenge.",
  ],
  svr: [
    "Low SVR (< 800) with high output: distributive shock (sepsis, anaphylaxis, liver failure); vasopressors are the mainstay once fluid responsiveness has been dealt with.",
    "High SVR (> 1200) with low output: cardiogenic or hypovolaemic shock; consider inotropes or fluid, and avoid escalating vasopressors.",
    "Relies on an accurate cardiac output: use it to check the direction of change, not as an exact number.",
  ],
  bernoulli: [
    "Converts a velocity to a pressure gradient (ΔP = 4V²). It underlies AS gradients, PASP, LVOT obstruction and LA/LV pressure estimates.",
    "If the proximal velocity is > 1.5 m/s (e.g. LVOT acceleration), use the full form 4(V₂² − V₁²) or the gradient will be overestimated.",
  ],
  bsa: [
    "Indexing to BSA allows comparison between body sizes: LA volume, LV volumes, aortic valve area and stroke volume index.",
    "In obesity, indexing can underestimate dilatation; in very small patients it can overestimate. Use height-indexed values where available for the aorta.",
  ],
  vexus: [
    "Describes venous congestion, not volume status. Grade 2–3 is linked to AKI after cardiac surgery and suggests organ congestion.",
    "If grade 2–3: stop fluid, look for the cause (RV failure, TR, tamponade, fluid overload) and consider decongestion (diuretics or fluid removal on RRT) if BP allows.",
    "Repeat after decongestion: an improving grade supports continuing; a static grade with falling BP suggests RV failure, which needs a different approach.",
    "Grade 0–1 doesn't mean fluid is needed. Make that decision with perfusion and fluid responsiveness.",
  ],

  // Valves
  as_grade: [
    "Severe AS (Vmax ≥ 4 m/s, mean gradient ≥ 40 mmHg, AVA < 1.0 cm²): a fixed outflow obstruction. Avoid vasodilatation and tachycardia, maintain preload and SVR (phenylephrine or noradrenaline), and avoid neuraxial anaesthesia without careful planning.",
    "Symptomatic severe AS: refer to cardiology for valve intervention (TAVI or AVR).",
    "Low gradient with a small valve area and low EF: low-flow, low-gradient AS; consider dobutamine stress echo or CT calcium scoring.",
    "Low gradient with normal EF and small LV: paradoxical low-flow AS; check the stroke volume index (< 35 ml/m²).",
  ],
  regurg: [
    "Acute severe MR or AR (e.g. papillary muscle rupture, endocarditis, dissection) causes sudden pulmonary oedema and shock with a normal-sized heart: urgent cardiology and cardiac surgery referral.",
    "Severe regurgitation: avoid bradycardia (AR) and high afterload (MR). Afterload reduction and inotropes help; vasopressors can worsen the regurgitant fraction.",
    "Significant MR makes E/e′ and EF less reliable: EF overestimates true function.",
    "Severe TR causes venous congestion (check VExUS) and underestimates PASP. New severe TR with a dilated RV suggests acute RV pressure overload.",
  ],
  ar_pht: [
    "AR pressure half-time < 200 ms suggests severe AR, or a rapid rise in LV diastolic pressure (acute AR, or very stiff LV).",
    "A short PHT with a normal-sized LV suggests acute AR: urgent cardiology review, especially with endocarditis or dissection. Avoid bradycardia and an intra-aortic balloon pump.",
  ],
  pisa: [
    "EROA ≥ 0.4 cm² or regurgitant volume ≥ 60 ml means severe primary MR. In secondary MR, ESC uses ≥ 0.3 cm² and ≥ 45 ml (other guidelines differ).",
    "Severe MR with symptoms, LV dilatation or falling EF: refer for valve assessment (surgery or transcatheter repair).",
    "In shock, severe MR reduces forward flow: afterload reduction and inotropes help more than vasopressors.",
  ],
  ms_grade: [
    "Severe MS (MVA ≤ 1.5 cm², or mean gradient often > 10 mmHg at normal heart rate): rate control is critical because tachycardia shortens filling time and raises LA pressure.",
    "Avoid tachycardia and treat AF promptly; maintain preload. Refer to cardiology for valvuloplasty or surgery if symptomatic.",
  ],
  aorta: [
    "Aortic root or ascending aorta > 4.0 cm is dilated (index to body size); ≥ 5.0–5.5 cm reaches surgical thresholds depending on the cause (lower for bicuspid valves and Marfan syndrome).",
    "With chest pain and a dilated aorta, AR or a pericardial effusion: suspect dissection and arrange urgent CT aortography.",
    "Control blood pressure and heart rate in significant dilatation; refer to cardiology or aortic surgery for follow-up.",
  ],

  // Pericardium and other
  effusion: [
    "Size alone doesn't make tamponade; speed of accumulation and haemodynamics do. A small, fast effusion (after cardiac surgery or trauma) can cause tamponade.",
    "Signs of tamponade (RA systolic collapse, RV diastolic collapse, plethoric IVC, exaggerated respiratory variation) with hypotension: urgent drainage. Give fluid and avoid positive-pressure ventilation and sedation where possible until drained.",
    "Large effusion without tamponade: investigate the cause and repeat echo.",
    "After cardiac surgery, look for localised clots compressing a single chamber; the classic signs may be absent.",
  ],
  visual_size: [
    "Visual size is a screening judgement. When it changes management (e.g. RV dilatation in suspected PE), measure it.",
    "A small, underfilled LV with kissing papillary muscles suggests hypovolaemia or vasodilatation; check LVOT for dynamic obstruction.",
  ],
  other_findings: [
    "LV thrombus: discuss anticoagulation with cardiology. Mobile or protruding thrombus has the highest embolic risk.",
    "Vegetation: blood cultures and urgent cardiology or endocarditis team review; consider TOE.",
    "Mass or unexplained finding: report clearly and refer for formal echo, CT or MRI.",
    "Lines and wires: note the position (e.g. pacing wire, catheter tip) and any associated thrombus.",
  ],
  rhythm: [
    "AF changes how measurements are made (average 5–10 beats) and removes the A wave, so diastolic grading and VExUS hepatic patterns need care.",
    "Fast AF itself can cause low output and pulmonary oedema; rate or rhythm control may help more than further fluid or inotropes.",
    "Very high or low heart rates change filling and stroke volume: record the rate with every measurement used for trending.",
  ],
  image_quality: [
    "State the limitations in the report so that the reader knows how much to trust the conclusions.",
    "If the question is unanswered (e.g. regional wall motion, valve disease, endocarditis), recommend a formal departmental TTE, contrast echo or TOE.",
  ],
  reference_ranges: [
    "Sex, age and body size change normal limits: a value normal for a large man can be abnormal for a small woman.",
    "Borderline values in the wrong demographic should be interpreted in context and re-checked rather than called abnormal.",
  ],

  // Lung, brain, eye
  lus: [
    "B-profile (bilateral diffuse B-lines) with a reduced LV or high E/e′: cardiogenic pulmonary oedema; consider diuresis and stop fluid.",
    "Focal B-lines, consolidation or pleural irregularity: pneumonia, contusion or ARDS rather than oedema.",
    "A-lines with absent sliding and no B-lines: suspect pneumothorax; a lung point confirms it.",
    "A-profile with a DVT: consider PE (BLUE protocol).",
  ],
  lus_score: [
    "Higher scores mean more aeration loss. A score > 15–18 has been linked to weaning failure; scores fall as aeration improves.",
    "Use it to trend recruitment with PEEP or proning, response to antibiotics and diuresis, and readiness to wean.",
    "A rising score during a breathing trial suggests derecruitment or weaning-induced oedema.",
  ],
  effusion_vol: [
    "Estimated volume (Balik: 20 × separation in mm) helps decide whether drainage is worthwhile: more than about 500 ml is often enough to improve oxygenation or weaning.",
    "Septations, echogenic fluid or a thickened pleura suggest an exudate, empyema or haemothorax: sample it and involve respiratory teams.",
    "Always mark the site and check for lung, diaphragm and organs before needle insertion.",
  ],
  diaphragm: [
    "Excursion < 10 mm (quiet breathing) or thickening fraction < 20–30% suggests diaphragm dysfunction and a higher risk of weaning failure.",
    "Paradoxical movement on a sniff test suggests paralysis (phrenic injury after surgery or line insertion, neuromuscular disease).",
    "If dysfunction is found: reduce sedation, avoid over-assistance on the ventilator, optimise nutrition and electrolytes, and consider a slower wean or tracheostomy.",
  ],
  tcd: [
    "MCA mean velocity > 120 cm/s with a Lindegaard ratio > 3 suggests vasospasm after SAH; > 200 cm/s or ratio > 6 suggests severe vasospasm. Discuss with neurosurgery and consider CT angiography.",
    "High pulsatility index (> 1.2–1.4) with low diastolic velocity suggests raised intracranial pressure or reduced cerebral perfusion pressure: check ICP, MAP, CO₂ and sedation.",
    "Oscillating flow or systolic spikes only, in the right clinical setting, are consistent with cerebral circulatory arrest; confirm by the formal brainstem death process.",
  ],
  onsd: [
    "ONSD > 5.0–5.8 mm (varies by study) suggests raised intracranial pressure. Use the higher cut-off for specificity.",
    "A raised ONSD should prompt neuroimaging and ICP-lowering measures (head up, normocapnia, sedation, osmotherapy) while you seek neurosurgical advice.",
    "Trend it after interventions: a falling ONSD supports a response. A normal value doesn't exclude raised ICP.",
  ],
};
