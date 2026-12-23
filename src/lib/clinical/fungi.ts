import type { SelfTest } from './types';

/* ═══════════════ deterministic scatter for generated fields ═══════════════ */

/** Linear congruential generator: the same seed always gives the same field. */
export function rand(seed: number) {
  let s = Math.abs(Math.trunc(seed)) % 2147483647 || 1;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

export interface Dot { x: number; y: number; a: number; r: number }

/** n items spread over a w x h field, deterministic for a given seed. */
export function scatter(n: number, w: number, h: number, seed: number, pad = 10): Dot[] {
  const r = rand(seed);
  const out: Dot[] = [];
  const count = Math.max(0, Math.min(400, Math.trunc(n)));
  for (let i = 0; i < count; i++) {
    out.push({
      x: pad + r() * Math.max(1, w - 2 * pad),
      y: pad + r() * Math.max(1, h - 2 * pad),
      a: r() * 360,
      r: r(),
    });
  }
  return out;
}

/* ═══════════════ scale: every drawing is measurable ═══════════════ */

/** Micrometres to drawing units at a stated magnification scale. */
export function umToPx(um: number, pxPerUm: number): number {
  return Math.max(0, um) * Math.max(0.01, pxPerUm);
}

/**
 * The two branch tips of a hypha branching at a measured angle.
 * The angle between the two returned vectors is exactly `angleDeg`, so a
 * learner can protractor the drawing and get the number the tool states.
 */
export function branchTips(angleDeg: number, len: number, headingDeg = -90): { x: number; y: number }[] {
  const a = Math.max(0, Math.min(180, angleDeg)) / 2;
  const L = Math.max(1, len);
  return [headingDeg - a, headingDeg + a].map((d) => {
    const rad = (d * Math.PI) / 180;
    return { x: Math.cos(rad) * L, y: Math.sin(rad) * L };
  });
}

/* ═══════════════ galactomannan and beta-D-glucan ═══════════════ */

export type GmSource = 'serum' | 'bal';
/**
 * Platelia Aspergillus EIA rule as stated in the FDA biomarker qualification review:
 * serum is positive at an index >= 0.5 on two separate samples or a single value >= 1.0;
 * bronchoalveolar lavage is positive at >= 1.0 on two aliquots of one sample.
 * Returns 0 negative, 1 not yet positive (repeat or duplicate needed), 2 positive.
 */
export function gmCall(index: number, source: GmSource, confirmed: boolean): number {
  const i = Number.isFinite(index) ? Math.max(0, index) : 0;
  if (source === 'serum') {
    if (i >= 1.0) return 2;
    if (i >= 0.5) return confirmed ? 2 : 1;
    return 0;
  }
  if (i >= 1.0) return confirmed ? 2 : 1;
  return 0;
}

export const GM_WORDS = ['negative', 'below the positive rule', 'positive'] as const;

/** Fungitell serum interpretation: negative < 60, indeterminate 60-79, positive >= 80 pg/mL. */
export function bdgCall(pgPerMl: number): number {
  const v = Number.isFinite(pgPerMl) ? Math.max(0, pgPerMl) : 0;
  if (v >= 80) return 2;
  if (v >= 60) return 1;
  return 0;
}
export const BDG_WORDS = ['negative', 'indeterminate', 'positive'] as const;

/* ═══════════════ predictive values at a chosen pre-test probability ═══════════════ */

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(0.999, Math.max(0.001, v)) : 0.5);

/** Positive predictive value from sensitivity, specificity and prevalence (all 0-1). */
export function ppv(sens: number, spec: number, prev: number): number {
  const se = clamp01(sens), sp = clamp01(spec), p = clamp01(prev);
  const tp = se * p;
  const fp = (1 - sp) * (1 - p);
  return tp + fp === 0 ? 0 : tp / (tp + fp);
}

/** Negative predictive value from sensitivity, specificity and prevalence (all 0-1). */
export function npv(sens: number, spec: number, prev: number): number {
  const se = clamp01(sens), sp = clamp01(spec), p = clamp01(prev);
  const tn = sp * (1 - p);
  const fn = (1 - se) * p;
  return tn + fn === 0 ? 0 : tn / (tn + fn);
}

/** Probability of disease after a positive or a negative result, as a fraction. */
export function postTest(sens: number, spec: number, prev: number, positive: boolean): number {
  return positive ? ppv(sens, spec, prev) : 1 - npv(sens, spec, prev);
}

/* ═══════════════ antigen titres ═══════════════ */

/**
 * Reciprocal end-point titre after n further two-fold dilutions of a starting titre.
 * A cryptococcal antigen lateral flow titre of 1:5 taken through 7 two-fold steps reads 1:640.
 */
export function titre(start: number, dilutions: number): number {
  const s = Number.isFinite(start) ? Math.max(1, start) : 1;
  const n = Number.isFinite(dilutions) ? Math.max(0, Math.min(20, Math.trunc(dilutions))) : 0;
  return s * 2 ** n;
}

/** Two-fold steps between two reciprocal titres (0 if the target is at or below the start). */
export function titreSteps(start: number, target: number): number {
  const s = Math.max(1, start), t = Math.max(1, target);
  return t <= s ? 0 : Math.round(Math.log2(t / s));
}

/* ═══════════════ reading a hypha ═══════════════ */

export type MoldGroup = 'aspergillus' | 'mucorales' | 'fusarium' | 'candida' | 'dematiaceous';
const GROUP_ORDER: MoldGroup[] = ['aspergillus', 'mucorales', 'fusarium', 'candida', 'dematiaceous'];

/**
 * Decode a tissue or mount field from measurements a learner can actually take:
 * hyphal width in micrometres, branch angle in degrees, regular septation,
 * conidia formed in tissue (adventitious sporulation) and melanin pigment.
 */
export function hyphaGroup(widthUm: number, angleDeg: number, septate: boolean, adventitious = false, pigmented = false): MoldGroup {
  const w = Number.isFinite(widthUm) ? widthUm : 4;
  const a = Number.isFinite(angleDeg) ? angleDeg : 45;
  if (!septate && w >= 5) return 'mucorales';
  if (w <= 3) return 'candida';
  if (pigmented) return 'dematiaceous';
  if (adventitious) return 'fusarium';
  if (a <= 60) return 'aspergillus';
  return 'mucorales';
}

export function groupCode(g: MoldGroup): number {
  return GROUP_ORDER.indexOf(g);
}
export function hyphaGroupCode(widthUm: number, angleDeg: number, septate: boolean, adventitious = false, pigmented = false): number {
  return groupCode(hyphaGroup(widthUm, angleDeg, septate, adventitious, pigmented));
}

/* ═══════════════ thermal dimorphism ═══════════════ */

/** Mould phase below 35 °C, tissue phase at 35 °C and above. */
export function phaseAt(tempC: number): 'mould' | 'tissue' {
  return (Number.isFinite(tempC) ? tempC : 25) >= 35 ? 'tissue' : 'mould';
}
export function phaseCode(tempC: number): number {
  return phaseAt(tempC) === 'tissue' ? 1 : 0;
}
export const cToF = (c: number) => (Number.isFinite(c) ? (c * 9) / 5 + 32 : 0);
export const fToC = (f: number) => (Number.isFinite(f) ? ((f - 32) * 5) / 9 : 0);

/* ═══════════════ colony growth ═══════════════ */

/** Colony diameter in mm, capped by the plate. 90 mm means the plate is full. */
export function colonyMm(mmPerDay: number, days: number, plateMm = 90): number {
  const r = Number.isFinite(mmPerDay) ? Math.max(0, mmPerDay) : 0;
  const d = Number.isFinite(days) ? Math.max(0, days) : 0;
  return Math.min(Math.max(1, plateMm), r * d);
}

/* ═══════════════ MIC reading and EUCAST v12.1 categories ═══════════════ */

/** The doubling dilution series a broth microdilution panel is built from (mg/L). */
export const DOUBLING = [0.002, 0.004, 0.008, 0.016, 0.03, 0.06, 0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256];

/** Round a value up to the next concentration actually present in the panel. */
export function nextDoubling(v: number): number {
  const x = Number.isFinite(v) ? v : 0;
  for (const c of DOUBLING) if (c >= x - 1e-9) return c;
  return DOUBLING[DOUBLING.length - 1];
}

/** The MIC is the lowest concentration with no growth; returns 0 when every well grew. */
export function micFromGrowth(concs: number[], growth: boolean[]): number {
  for (let i = 0; i < concs.length; i++) if (growth[i] === false) return concs[i];
  return 0;
}

export type Cat = 'S' | 'I' | 'R' | 'IE' | 'none' | 'wt';
export interface Bp { s: number; r: number; note?: string }

/**
 * Only the species columns whose mapping in the EUCAST v12.1 table was confirmed are
 * given as numbers. 'IE' = insufficient evidence, 'none' = susceptibility testing not
 * recommended (the dash in the table), 'wt' = the whole wild-type population is in I.
 */
export const EUCAST: Record<string, Record<string, Bp | Cat>> = {
  calbicans: {
    amphotericinB: { s: 1, r: 1 }, fluconazole: { s: 2, r: 4 }, voriconazole: { s: 0.06, r: 0.25 },
    posaconazole: { s: 0.06, r: 0.06 }, isavuconazole: 'IE', anidulafungin: { s: 0.016, r: 0.016 },
    micafungin: { s: 0.03, r: 0.03 }, rezafungin: { s: 0.008, r: 0.008 }, caspofungin: 'none',
  },
  afumigatus: {
    fluconazole: 'none',
    amphotericinB: { s: 1, r: 1 }, itraconazole: { s: 1, r: 1 }, posaconazole: { s: 0.125, r: 0.125 },
    voriconazole: { s: 1, r: 1 }, isavuconazole: { s: 1, r: 1 }, caspofungin: 'none',
    micafungin: 'IE', anidulafungin: 'IE',
  },
  nglabratus: { fluconazole: { s: 0.001, r: 16, note: 'wild type in I' }, voriconazole: 'IE', caspofungin: 'none' },
  pkudriavzevii: { fluconazole: 'none', micafungin: 'IE', caspofungin: 'none' },
};

/** CDC tentative MIC breakpoints for Candidozyma auris, resistant at or above (µg/mL). */
export const AURIS_R: Record<string, number> = {
  fluconazole: 32, amphotericinB: 2, anidulafungin: 4, caspofungin: 2, micafungin: 4,
};

export function micCategory(species: string, drug: string, mic: number): Cat {
  const m = Number.isFinite(mic) ? Math.max(0, mic) : 0;
  if (species === 'cauris') {
    const r = AURIS_R[drug];
    if (r === undefined) return 'none';
    return m >= r ? 'R' : 'wt';
  }
  const row = EUCAST[species];
  if (!row) return 'none';
  const bp = row[drug];
  if (bp === undefined) return 'none';
  if (typeof bp === 'string') return bp;
  if (m <= bp.s) return 'S';
  if (m > bp.r) return 'R';
  return 'I';
}

export function catCode(c: Cat): number {
  return c === 'S' ? 0 : c === 'I' ? 1 : c === 'R' ? 2 : 3;
}
export function micCategoryCode(species: string, drug: string, mic: number): number {
  return catCode(micCategory(species, drug, mic));
}

/* ═══════════════ invasive fungal disease definitions (EORTC/MSGERC 2020) ═══════════════ */

export type Ifd = 'proven' | 'probable' | 'possible' | 'none';
/**
 * Proven needs tissue or a sterile-site culture and applies to any patient.
 * Probable needs a host factor AND a clinical feature AND mycological evidence,
 * and is reserved for immunocompromised patients.
 * A host factor with a clinical feature and no mycology is possible.
 */
export function ifdClass(provenTissue: boolean, host: boolean, clinical: boolean, myco: boolean): Ifd {
  if (provenTissue) return 'proven';
  if (host && clinical && myco) return 'probable';
  if (host && clinical) return 'possible';
  return 'none';
}
export function ifdCode(provenTissue: boolean, host: boolean, clinical: boolean, myco: boolean): number {
  return ['none', 'possible', 'probable', 'proven'].indexOf(ifdClass(provenTissue, host, clinical, myco));
}

/* ═══════════════ hand-worked checks ═══════════════ */

export const TESTS: SelfTest[] = [
  ['Serum galactomannan index 1.2 on one sample is positive', gmCall(1.2, 'serum', false), 2, 0],
  ['Serum galactomannan index 0.6 on one sample is not yet positive', gmCall(0.6, 'serum', false), 1, 0],
  ['Lavage galactomannan 1.0 on a single aliquot is not yet positive', gmCall(1.0, 'bal', false), 1, 0],
  ['Fungitell 70 pg/mL is indeterminate', bdgCall(70), 1, 0],
  ['Serum galactomannan PPV at 74% sensitivity, 85% specificity, 10% prevalence', ppv(0.74, 0.85, 0.1), 0.3541, 0.002],
  ['Serum galactomannan NPV at the same inputs', npv(0.74, 0.85, 0.1), 0.9671, 0.002],
  ['Cryptococcal antigen titre 1:5 after 7 two-fold dilutions', titre(5, 7), 640, 0],
  ['Two-fold steps from 1:5 to 1:640', titreSteps(5, 640), 7, 0],
  ['10 µm pauciseptate hypha branching at 85 degrees is Mucorales', hyphaGroupCode(10, 85, false), 1, 0],
  ['4 µm septate hypha branching at 45 degrees is Aspergillus', hyphaGroupCode(4, 45, true), 0, 0],
  ['2.5 µm element with constrictions is a Candida pseudohypha', hyphaGroupCode(2.5, 45, true), 3, 0],
  ['A dimorphic fungus is in its tissue phase at 37 °C', phaseCode(37), 1, 0],
  ['37 °C phase switch in Fahrenheit', cToF(37), 98.6, 0.05],
  ['Fusarium oxysporum colony at 11.25 mm per day for 4 days', colonyMm(11.25, 4), 45, 0.01],
  ['Candida albicans fluconazole MIC 4 mg/L is intermediate (EUCAST v12.1)', micCategoryCode('calbicans', 'fluconazole', 4), 1, 0],
  ['Candida albicans fluconazole MIC 8 mg/L is resistant (EUCAST v12.1)', micCategoryCode('calbicans', 'fluconazole', 8), 2, 0],
  ['Candidozyma auris fluconazole MIC 32 µg/mL meets the CDC resistant value', micCategoryCode('cauris', 'fluconazole', 32), 2, 0],
  ['MIC read off a doubling series as the first clear well', micFromGrowth([0.06, 0.125, 0.25, 0.5, 1], [true, true, false, false, false]), 0.25, 0],
  ['An off-scale reading is reported at the next doubling dilution', nextDoubling(0.7), 1, 0],
  ['Host factor, clinical feature and mycology make probable invasive fungal disease', ifdCode(false, true, true, true), 2, 0],
  ['Host factor and clinical feature without mycology is possible', ifdCode(false, true, true, false), 1, 0],
];
