import type { SelfTest } from './types';

/* ════════════════ staining and direct-smear bench maths ════════════════
 * Every constant here is traceable to /mnt/project-files/micropath-work/verified-stain.md.
 * Pure functions only: no React, no randomness except the seeded generators below.
 * ===================================================================== */

export const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/* ───────────── Gram stain bench simulation ───────────── */

export type SmearThickness = 'thin' | 'medium' | 'thick';
export type GramStep = 0 | 1 | 2 | 3 | 4; // 0 fixed smear, 1 crystal violet, 2 iodine, 3 decolorizer, 4 safranin

/** Seconds of decolorizer a smear of this thickness tolerates before Gram-positive cells start to empty. */
export function decolorizeWindow(thickness: SmearThickness): [number, number] {
  if (thickness === 'thin') return [3, 10];
  if (thickness === 'thick') return [12, 30];
  return [5, 15];
}

export interface GramOutcome {
  /** 'purple' | 'pink' | 'clear' for each population at the chosen step */
  gramPositive: 'purple' | 'pink' | 'clear';
  gramNegative: 'purple' | 'pink' | 'clear';
  /** 'ok' | 'under' | 'over' */
  state: 'ok' | 'under' | 'over';
  headline: string;
  why: string;
}

/**
 * What the two populations look like after `step` reagents, with `sec` of decolorizer
 * on a smear of the given thickness. Below the window the Gram-negative cells keep the
 * complex (under-decolorized); above it the Gram-positive cells lose it (over-decolorized).
 */
export function gramOutcome(step: GramStep, sec: number, thickness: SmearThickness): GramOutcome {
  const [lo, hi] = decolorizeWindow(thickness);
  const s = clamp(sec, 0, 30);
  if (step <= 0) return { gramPositive: 'clear', gramNegative: 'clear', state: 'ok', headline: 'Fixed smear, no dye yet', why: 'The smear is air dried and heat or methanol fixed. Fixation holds the cells on the glass; it is not the mordant step.' };
  if (step === 1) return { gramPositive: 'purple', gramNegative: 'purple', state: 'ok', headline: 'Crystal violet: every walled cell is purple', why: 'The primary stain enters both populations. Nothing has discriminated yet, which is why a stain read at this step would call everything Gram positive.' };
  if (step === 2) return { gramPositive: 'purple', gramNegative: 'purple', state: 'ok', headline: 'Iodine: the complex forms inside both cells', why: 'Iodine is the mordant. It makes an insoluble crystal violet-iodine complex in the cytoplasm of both populations. It does not fix the smear and it does not yet separate them.' };
  if (step === 3 || step === 4) {
    const under = s < lo;
    const over = s > hi;
    const gp: 'purple' | 'pink' = over ? 'pink' : 'purple';
    const gn: 'purple' | 'pink' | 'clear' = under ? 'purple' : step === 4 ? 'pink' : 'clear';
    const state: 'ok' | 'under' | 'over' = under ? 'under' : over ? 'over' : 'ok';
    const headline = under
      ? 'Under-decolorized: Gram-negative cells still read purple'
      : over
        ? 'Over-decolorized: Gram-positive cells have gone pink'
        : step === 3
          ? 'Decolorized correctly: Gram-negative cells are now colourless'
          : 'Safranin: Gram positive purple, Gram negative pink';
    const why = under
      ? `Only ${s} s of acetone-alcohol on a ${thickness} smear. The outer membrane was never fully dissolved, so the complex stayed in the Gram-negative cells and the whole field reads purple, host-cell nuclei included.`
      : over
        ? `${s} s on a ${thickness} smear is past the ${lo}-${hi} s window. The alcohol re-opened the dehydrated peptidoglycan and the complex left the Gram-positive cells, which now take the counterstain.`
        : `${s} s sits inside the ${lo}-${hi} s window for a ${thickness} smear: the Gram-positive mesh dehydrated shut around the complex while the Gram-negative outer membrane dissolved and the complex washed out.`;
    return { gramPositive: gp, gramNegative: gn, state, headline, why };
  }
  return { gramPositive: 'purple', gramNegative: 'pink', state: 'ok', headline: 'Complete', why: 'All four reagents applied.' };
}

/* ───────────── semiquantitative smear counting ───────────── */

/**
 * Bartlett-style sputum quality score. Nair and others state the component ranges as
 * 0 to +3 for neutrophils and -3 to 0 for squamous epithelial cells, counted per
 * low-power (10x) field; a total of at least 1 accepts the specimen for culture.
 * The band boundaries below are this app's explicit implementation of those ranges.
 */
export function neutrophilPoints(perLpf: number): number {
  const n = clamp(perLpf, 0, 200);
  if (n < 10) return 0;
  if (n < 25) return 1;
  if (n <= 50) return 2;
  return 3;
}
export function squamousPoints(perLpf: number): number {
  const n = clamp(perLpf, 0, 200);
  if (n < 10) return 0;
  if (n < 25) return -1;
  if (n <= 50) return -2;
  return -3;
}
export function qScore(neutPerLpf: number, squamousPerLpf: number): number {
  return neutrophilPoints(neutPerLpf) + squamousPoints(squamousPerLpf);
}
export function qVerdict(q: number): { accept: boolean; label: string } {
  if (q >= 1) return { accept: true, label: 'Acceptable for culture (Q score at least 1)' };
  if (q === 0) return { accept: false, label: 'Borderline: Q score 0, below the acceptance cut-off' };
  return { accept: false, label: 'Reject: squamous contamination outweighs the inflammatory response' };
}

/* ───────────── acid-fast smear grading ───────────── */

/** Bacilli per field expected at a given load, from a 0.01 mL smear spread over 200 mm^2. */
export function bacilliPerField(orgPerMl: number, magnification: 250 | 1000): number {
  const load = clamp(orgPerMl, 0, 1e12);
  const smearMl = 0.01;
  const smearArea = 200; // mm^2
  const fieldArea = magnification === 1000 ? Math.PI * 0.1 * 0.1 : Math.PI * 0.4 * 0.4; // mm^2
  return (load * smearMl * fieldArea) / smearArea;
}

export type AfbGrade = 'negative' | 'scanty' | '1+' | '2+' | '3+' | '4+';

/** CDC carbol fuchsin scale, read at 800-1000x (verified-stain row 19). */
export function afbGradeCarbol(perField: number): { grade: AfbGrade; basis: string } {
  const f = clamp(perField, 0, 1e6);
  const per100 = f * 100;
  const per300 = f * 300;
  if (per300 < 1) return { grade: 'negative', basis: 'no AFB in 300 fields' };
  if (per300 <= 2) return { grade: 'scanty', basis: `${per300.toFixed(0)} per 300 fields: report the number, repeat the smear` };
  if (per100 <= 9) return { grade: '1+', basis: `${per100.toFixed(0)} per 100 fields` };
  if (f * 10 <= 9) return { grade: '2+', basis: `${(f * 10).toFixed(0)} per 10 fields` };
  if (f <= 9) return { grade: '3+', basis: `${f.toFixed(1)} per field` };
  return { grade: '4+', basis: `${f.toFixed(0)} per field, more than 9` };
}

/**
 * WHO/IUATLD scale (verified-stain rows 21-22). One "length" is about 100 fields at
 * 1000x and about 300 fields at 200-250x. Where the published bands leave a gap
 * (per-length above 299 but per-field below 10) the app grades 2+ and says so.
 */
export function afbGradeWho(perField: number, magnification: 250 | 1000): { grade: AfbGrade; basis: string; bridged: boolean } {
  const f = clamp(perField, 0, 1e6);
  const fieldsPerLength = magnification === 1000 ? 100 : 300;
  const perLength = f * fieldsPerLength;
  if (magnification === 1000) {
    if (perLength < 1) return { grade: 'negative', basis: 'no AFB in one length (100 fields)', bridged: false };
    if (perLength <= 9) return { grade: 'scanty', basis: `${perLength.toFixed(0)} per length: report the exact number`, bridged: false };
    if (perLength <= 99) return { grade: '1+', basis: `${perLength.toFixed(0)} per length (10-99)`, bridged: false };
    if (f <= 10) return { grade: '2+', basis: `${f.toFixed(1)} per field, read over at least 50 fields`, bridged: false };
    return { grade: '3+', basis: `${f.toFixed(0)} per field, read over at least 20 fields`, bridged: false };
  }
  if (perLength < 1) return { grade: 'negative', basis: 'no AFB in one length (300 fields)', bridged: false };
  if (perLength <= 29) return { grade: 'scanty', basis: `${perLength.toFixed(0)} per length: report the exact number`, bridged: false };
  if (f > 100) return { grade: '3+', basis: `${f.toFixed(0)} per field on average, more than 100`, bridged: false };
  if (f >= 10) return { grade: '2+', basis: `${f.toFixed(0)} per field on average (10-100)`, bridged: false };
  if (perLength <= 299) return { grade: '1+', basis: `${perLength.toFixed(0)} per length (30-299)`, bridged: false };
  return { grade: '2+', basis: `${perLength.toFixed(0)} per length but only ${f.toFixed(1)} per field: between published bands, graded on the per-field average`, bridged: true };
}

/** Detection thresholds on one log10 axis (organisms or CFU per mL). */
export const DETECTION = {
  smearLow: 1e4, // 10^4 bacilli/mL: lower edge of the smear threshold
  smearHigh: 1e5, // 10^5 bacilli/mL: upper edge
  xpert: 112.6, // CFU/mL, Xpert MTB/RIF
  ultra: 15.6, // CFU/mL, Xpert MTB/RIF Ultra
} as const;

/** log10 gap between the geometric mean smear threshold and the Ultra limit of detection. */
export function smearToUltraLogGap(): number {
  const smearMid = Math.sqrt(DETECTION.smearLow * DETECTION.smearHigh);
  return Math.log10(smearMid / DETECTION.ultra);
}

/* ───────────── cerebrospinal fluid ───────────── */

/** La Scolea and Dryja 1984: positive-smear proportion by bacterial concentration. */
export function csfSmearSensitivity(cfuPerMl: number): number {
  const c = clamp(cfuPerMl, 0, 1e12);
  if (c <= 1e3) return 0.25;
  if (c <= 1e5) return 0.6;
  return 0.97;
}

/** IDSA 2004: organism-specific proportion of positive CSF Gram stains. */
export const CSF_YIELD: Record<string, number> = {
  'Streptococcus pneumoniae': 0.9,
  'Haemophilus influenzae': 0.86,
  'Neisseria meningitidis': 0.75,
  'Aerobic Gram-negative bacilli': 0.5,
  'Listeria monocytogenes': 0.33,
};

/** Prior antimicrobial therapy lowers CSF Gram stain yield by about 20 percentage points. */
export function csfYieldAfterAntibiotics(base: number): number {
  return clamp(base - 0.2, 0, 1);
}

/* ───────────── colony counts ───────────── */

/** CFU/mL from a calibrated loop: colonies divided by the loop volume in mL. */
export function cfuFromLoop(colonies: number, loopMicrolitres: number): number {
  const vol = clamp(loopMicrolitres, 0.1, 100);
  return clamp(colonies, 0, 1e6) * (1000 / vol);
}

/** CFU/mL from a plated dilution: colonies / volume plated, times the dilution factor. */
export function cfuFromDilution(colonies: number, mlPlated: number, dilutionFactor: number): number {
  const v = clamp(mlPlated, 0.001, 10);
  return (clamp(colonies, 0, 1e6) / v) * clamp(dilutionFactor, 1, 1e6);
}

export type LowerRespSpecimen = 'bal' | 'psb';
export const LOWER_RESP_THRESHOLD: Record<LowerRespSpecimen, number> = { bal: 1e4, psb: 1e3 };
/** 2016 IDSA/ATS: below the threshold supports withholding or stopping antibiotics. */
export function lowerRespCall(cfuPerMl: number, specimen: LowerRespSpecimen): 'below' | 'at-or-above' {
  return cfuPerMl < LOWER_RESP_THRESHOLD[specimen] ? 'below' : 'at-or-above';
}

/* ───────────── urine ───────────── */

/** Cardoso 1998: at least 2 organisms per oil field of uncentrifuged urine predicts >=10^5 CFU/mL. */
export const URINE_SMEAR_CUTOFF = 2;
export const URINE_SMEAR_SENS = 0.96;
export const URINE_SMEAR_SPEC = 0.992;
/** AAP 2011 paediatric UTI colony threshold, catheter or suprapubic specimen. */
export const AAP_UTI_CFU = 50000;

/* ───────────── Nugent score ───────────── */

/**
 * Nugent 1991: a 0-10 weighted combination of three morphotypes. Lactobacilli score
 * inversely, Gardnerella/Bacteroides morphotypes directly, curved Gram-variable rods
 * are weighted most heavily per cell but contribute at most 2 points.
 * Inputs are morphotype quantities 0-4 (0, 1+, 2+, 3+, 4+ per oil immersion field).
 */
export function nugentLacto(q: number): number {
  return 4 - clamp(Math.round(q), 0, 4);
}
export function nugentGardnerella(q: number): number {
  return clamp(Math.round(q), 0, 4);
}
export function nugentCurved(q: number): number {
  const v = clamp(Math.round(q), 0, 4);
  if (v === 0) return 0;
  if (v <= 2) return 1;
  return 2;
}
export function nugentTotal(lacto: number, gardnerella: number, curved: number): number {
  return nugentLacto(lacto) + nugentGardnerella(gardnerella) + nugentCurved(curved);
}
export function nugentBand(total: number): { band: 'normal' | 'intermediate' | 'bv'; label: string } {
  const t = clamp(total, 0, 10);
  if (t <= 3) return { band: 'normal', label: '0-3: Lactobacillus-predominant microbiota' };
  if (t <= 6) return { band: 'intermediate', label: '4-6: intermediate microbiota, emergence of Gardnerella' };
  return { band: 'bv', label: '7-10: bacterial vaginosis' };
}

/* ───────────── deterministic field generation ───────────── */

/** Mulberry-style integer hash: same seed, same field, every render. */
export function seeded(seed: number): () => number {
  let s = Math.floor(Math.abs(seed)) % 2147483647 || 1;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface Dot { x: number; y: number; r: number; a: number }
/** n marks laid out deterministically inside a w x h box, with a margin. */
export function scatter(n: number, w: number, h: number, seed: number, margin = 6): Dot[] {
  const rnd = seeded(seed);
  const out: Dot[] = [];
  const count = clamp(Math.round(n), 0, 400);
  for (let i = 0; i < count; i++) {
    out.push({
      x: margin + rnd() * (w - 2 * margin),
      y: margin + rnd() * (h - 2 * margin),
      r: 0.8 + rnd() * 0.6,
      a: rnd() * 180,
    });
  }
  return out;
}

/* ───────────── self-tests (hand worked) ───────────── */

export const TESTS: SelfTest[] = [
  ['Q score: 30 neutrophils and 5 squamous per LPF', qScore(30, 5), 2, 0],
  ['Q score: 8 neutrophils and 30 squamous per LPF', qScore(8, 30), -2, 0],
  ['Q score 2 is acceptable for culture', qVerdict(qScore(30, 5)).accept ? 1 : 0, 1, 0],
  ['CDC carbol fuchsin grade at 10 bacilli per field is 4+', afbGradeCarbol(10).grade === '4+' ? 1 : 0, 1, 0],
  ['CDC grade at 5 bacilli per 100 fields is 1+', afbGradeCarbol(0.05).grade === '1+' ? 1 : 0, 1, 0],
  ['CDC grade at 2 bacilli per 300 fields is scanty', afbGradeCarbol(2 / 300).grade === 'scanty' ? 1 : 0, 1, 0],
  ['WHO ZN grade at 0.5 bacilli per field is 1+ (50 per length)', afbGradeWho(0.5, 1000).grade === '1+' ? 1 : 0, 1, 0],
  ['Bacilli per oil field at 10^5 organisms/mL', bacilliPerField(1e5, 1000), 0.157, 0.005],
  ['log10 gap, smear threshold to Xpert Ultra', smearToUltraLogGap(), 3.307, 0.01],
  ['Nugent: no lactobacilli, 4+ Gardnerella, 2+ curved rods', nugentTotal(0, 4, 2), 9, 0],
  ['Nugent: 4+ lactobacilli, no Gardnerella, no curved rods', nugentTotal(4, 0, 0), 0, 0],
  ['Nugent 9 falls in the bacterial vaginosis band', nugentBand(nugentTotal(0, 4, 2)).band === 'bv' ? 1 : 0, 1, 0],
  ['CFU/mL from a 1 microlitre loop with 85 colonies', cfuFromLoop(85, 1), 85000, 0],
  ['BAL CFU/mL: 40 colonies, 0.01 mL plated, 1:100 dilution', cfuFromDilution(40, 0.01, 100), 400000, 0],
  ['400 000 CFU/mL is at or above the BAL threshold', lowerRespCall(400000, 'bal') === 'at-or-above' ? 1 : 0, 1, 0],
  ['5 x 10^3 CFU/mL is below the BAL threshold', lowerRespCall(5000, 'bal') === 'below' ? 1 : 0, 1, 0],
  ['CSF smear sensitivity at 5 x 10^4 CFU/mL', csfSmearSensitivity(5e4), 0.6, 0],
  ['CSF smear sensitivity at 10^6 CFU/mL', csfSmearSensitivity(1e6), 0.97, 0],
  ['Pneumococcal CSF yield after prior antibiotics', csfYieldAfterAntibiotics(CSF_YIELD['Streptococcus pneumoniae']), 0.7, 0.001],
  ['Decolorizer window for a thick smear starts at 12 s', decolorizeWindow('thick')[0], 12, 0],
];
