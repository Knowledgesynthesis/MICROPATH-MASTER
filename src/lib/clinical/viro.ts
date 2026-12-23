import type { SelfTest } from './types';

/* ──────────────────────────────────────────────────────────────
   Bench math for the `viro` domain: amplification curves and
   cycle thresholds, two-by-two test performance, viral-load
   arithmetic in IU and copies, and the marker-pattern decoders
   for hepatitis B, hepatitis C, HIV and Epstein-Barr virus.
   Pure functions only. Values checked in
   /mnt/project-files/micropath-work/verified-viro.md
   ────────────────────────────────────────────────────────────── */

const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
const log10 = (v: number) => Math.log10(Math.max(v, 1e-12));

/* ══════════ 1. Real-time PCR: efficiency, standard curve, Ct ══════════ */

/**
 * Standard-curve slope for a 10-fold dilution series at a given amplification
 * efficiency. E = 1.0 (100%) gives -1/log10(2) = -3.3219; Svec 2015 rounds this
 * to -3.33. Each cycle multiplies target by (1 + E).
 */
export function slopeFromEfficiency(eff: number): number {
  const e = clamp(eff, 0.05, 1.5);
  return -1 / Math.log10(1 + e);
}

/** Efficiency back from a measured slope: E = 10^(-1/slope) - 1 (Svec 2015, eq. 6). */
export function efficiencyFromSlope(slope: number): number {
  const s = slope < -0.1 ? slope : -0.1;
  return Math.pow(10, -1 / s) - 1;
}

/** Cycles needed to cover one log10 of template at a given efficiency (3.32 at 100%). */
export function cyclesPerLog(eff: number): number {
  return -slopeFromEfficiency(eff);
}

/** Ct predicted by a standard curve: Ct = intercept + slope x log10(copies in the reaction). */
export function ctFromCopies(copies: number, intercept: number, slope: number): number {
  return intercept + slope * log10(Math.max(copies, 1e-6));
}

/** Copies in the reaction read back off the same standard curve. */
export function copiesFromCt(ct: number, intercept: number, slope: number): number {
  const s = slope < -0.1 ? slope : -0.1;
  return Math.pow(10, (ct - intercept) / s);
}

/**
 * Copies/mL of original specimen from copies in the reaction.
 * extractedUl = volume of extract added to the reaction, eluateUl = total eluate,
 * specimenMl = volume extracted. Reporting convention: copies/mL, to 2 significant figures.
 */
export function copiesPerMl(copiesInRxn: number, extractedUl: number, eluateUl: number, specimenMl: number): number {
  const ex = clamp(extractedUl, 0.1, 100);
  const el = clamp(eluateUl, 1, 500);
  const sp = clamp(specimenMl, 0.05, 20);
  return (copiesInRxn * (el / ex)) / sp;
}

/** Intercept of a standard curve given the Ct of a known standard. */
export function interceptFrom(ctOfStandard: number, copiesOfStandard: number, slope: number): number {
  return ctOfStandard - slope * log10(copiesOfStandard);
}

/**
 * Normalised fluorescence of an amplification curve at cycle n, as a fraction of
 * plateau. Exponential growth of target saturating against a fixed reagent pool,
 * so the curve has the real sigmoid shape and is deterministic for given inputs.
 */
export function ampSignal(cycle: number, startCopies: number, eff: number, plateauCopies = 1e11): number {
  const n = clamp(cycle, 0, 60);
  const e = clamp(eff, 0.05, 1.5);
  const n0 = Math.max(startCopies, 1e-6);
  const x = (n0 * Math.pow(1 + e, n)) / plateauCopies;
  return x / (1 + x);
}

/** Cycle at which the normalised curve crosses a threshold, by bisection (0 if it never does). */
export function ctOfCurve(startCopies: number, eff: number, threshold = 0.02, maxCycles = 45): number {
  if (ampSignal(maxCycles, startCopies, eff) < threshold) return 0;
  let lo = 0;
  let hi = maxCycles;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (ampSignal(mid, startCopies, eff) < threshold) lo = mid;
    else hi = mid;
  }
  return Number(((lo + hi) / 2).toFixed(2));
}

/** Points for drawing one amplification curve. */
export function ampCurve(startCopies: number, eff: number, maxCycles = 45): [number, number][] {
  const pts: [number, number][] = [];
  for (let n = 0; n <= maxCycles; n++) pts.push([n, ampSignal(n, startCopies, eff)]);
  return pts;
}

/* ══════════ 2. Test performance: predictive values ══════════ */

export interface Table2x2 { tp: number; fp: number; fn: number; tn: number }

/** Expected two-by-two counts for a cohort of `n` at a given prevalence. */
export function expected2x2(sens: number, spec: number, prev: number, n: number): Table2x2 {
  const se = clamp(sens, 0, 1);
  const sp = clamp(spec, 0, 1);
  const p = clamp(prev, 0, 1);
  const N = clamp(n, 1, 100000);
  const dis = N * p;
  const well = N - dis;
  return { tp: dis * se, fn: dis * (1 - se), tn: well * sp, fp: well * (1 - sp) };
}

/** Positive predictive value. Returns 0 when no positive result is expected. */
export function ppv(sens: number, spec: number, prev: number): number {
  const t = expected2x2(sens, spec, prev, 1);
  const den = t.tp + t.fp;
  return den > 0 ? t.tp / den : 0;
}

/** Negative predictive value. Returns 1 when no negative result is expected. */
export function npv(sens: number, spec: number, prev: number): number {
  const t = expected2x2(sens, spec, prev, 1);
  const den = t.tn + t.fn;
  return den > 0 ? t.tn / den : 1;
}

/** Post-test probability of infection after a negative result (1 - NPV). */
export function missRate(sens: number, spec: number, prev: number): number {
  return 1 - npv(sens, spec, prev);
}

/**
 * Probability that at least one of k independent tests is positive in a truly
 * infected person: the arithmetic behind the FDA serial-testing rule for
 * at-home antigen tests. Independence is an approximation; real repeats are
 * correlated, so this is an upper bound.
 */
export function serialSensitivity(sens: number, k: number): number {
  const se = clamp(sens, 0, 1);
  const n = Math.round(clamp(k, 1, 10));
  return 1 - Math.pow(1 - se, n);
}

/* ══════════ 3. Viral load arithmetic ══════════ */

/** log10 change between two loads in the same units. Positive = rise. */
export function log10Change(from: number, to: number): number {
  return log10(to) - log10(from);
}

/** Fold change between two loads. */
export function foldChange(from: number, to: number): number {
  return Math.pow(10, log10Change(from, to));
}

/**
 * Is a change real, or assay noise? Pediatric EBV guidance takes >= 0.5 log10 IU/mL
 * (about 3-fold) in the same laboratory on the same assay as a true change.
 */
export function changeIsReal(from: number, to: number, thresholdLog = 0.5): boolean {
  return Math.abs(log10Change(from, to)) >= thresholdLog;
}

/** IU/mL from copies/mL. `copiesPerIu` is assay-specific and must come from the insert. */
export function iuFromCopies(copies: number, copiesPerIu: number): number {
  const f = clamp(copiesPerIu, 0.1, 20);
  return copies / f;
}

/** copies/mL from IU/mL with the same assay-specific factor. */
export function copiesFromIu(iu: number, copiesPerIu: number): number {
  return iu * clamp(copiesPerIu, 0.1, 20);
}

export type LoadReport = 'not-detected' | 'detected-below-lloq' | 'quantified';

/**
 * How a quantitative viral load is reported against the assay's limits.
 * "Not detected" and "detected, below the limit of quantification" are
 * different results and must not be merged into one line on the report.
 */
export function loadReport(value: number, lloq: number, detected: boolean): LoadReport {
  if (!detected || value <= 0) return 'not-detected';
  return value < lloq ? 'detected-below-lloq' : 'quantified';
}

export function loadReportCode(value: number, lloq: number, detected: boolean): number {
  const r = loadReport(value, lloq, detected);
  return r === 'not-detected' ? 0 : r === 'detected-below-lloq' ? 1 : 2;
}

/* ══════════ 4. Congenital CMV window ══════════ */

/** Days of testing left inside the 3-week window for diagnosing congenital CMV. */
export function cmvWindowDaysLeft(dayOfLife: number): number {
  return clamp(21 - clamp(dayOfLife, 0, 365), 0, 21);
}

export type CmvWindow = 'congenital-provable' | 'last-chance' | 'closed';

/** Inside 21 days a positive proves congenital infection; after it, it cannot. */
export function cmvWindowState(dayOfLife: number): CmvWindow {
  const d = clamp(dayOfLife, 0, 365);
  if (d > 21) return 'closed';
  return d >= 18 ? 'last-chance' : 'congenital-provable';
}

export function cmvWindowCode(dayOfLife: number): number {
  const s = cmvWindowState(dayOfLife);
  return s === 'congenital-provable' ? 2 : s === 'last-chance' ? 1 : 0;
}

/* ══════════ 5. Hepatitis B marker patterns ══════════ */

export interface HbvMarkers {
  hbsag: boolean;
  antiHbs: boolean;
  totalCore: boolean;
  igmCore: boolean;
  hbeag: boolean;
  antiHbe: boolean;
  /** HBV DNA IU/mL; -1 means not done */
  dna: number;
}

export type HbvState =
  | 'susceptible' | 'vaccinated' | 'resolved' | 'acute' | 'chronic'
  | 'isolated-core' | 'occult' | 'window' | 'flare' | 'unusual';

/**
 * Decode a hepatitis B panel. CDC's interpretation table covers the five common
 * patterns and the five readings of an isolated total anti-HBc; occult infection
 * is one of them, confirmed by detectable HBV DNA with a negative HBsAg. The
 * HBsAg-negative with IgM anti-HBc-positive "window" state is read from the
 * markers themselves: CDC's table does not name it.
 */
export function hbvState(m: HbvMarkers): HbvState {
  const dnaPos = m.dna > 0;
  if (m.hbsag) {
    if (m.igmCore && m.totalCore) return 'acute';
    if (m.totalCore) return 'chronic';
    return 'unusual';
  }
  if (m.igmCore && m.totalCore) return 'window';
  if (m.totalCore && m.antiHbs) return 'resolved';
  if (m.totalCore && !m.antiHbs) return dnaPos ? 'occult' : 'isolated-core';
  if (m.antiHbs && !m.totalCore) return 'vaccinated';
  return 'susceptible';
}

const HBV_ORDER: HbvState[] = ['susceptible', 'vaccinated', 'resolved', 'acute', 'chronic', 'isolated-core', 'occult', 'window', 'flare', 'unusual'];
export function hbvStateCode(m: HbvMarkers): number {
  return HBV_ORDER.indexOf(hbvState(m));
}

/** Which single marker settled the call, for the explanation line. */
export function hbvDecider(m: HbvMarkers): string {
  const s = hbvState(m);
  switch (s) {
    case 'acute': return 'HBsAg positive with IgM anti-HBc: infection within the last 6 months';
    case 'chronic': return 'HBsAg positive with total anti-HBc but no IgM anti-HBc';
    case 'resolved': return 'HBsAg negative with total anti-HBc and anti-HBs both positive';
    case 'vaccinated': return 'anti-HBs alone, with no anti-HBc at all';
    case 'isolated-core': return 'total anti-HBc alone, HBV DNA not detected or not done';
    case 'occult': return 'total anti-HBc alone with detectable HBV DNA and no HBsAg';
    case 'window': return 'IgM anti-HBc with HBsAg already cleared and anti-HBs not yet made';
    case 'susceptible': return 'all three screening markers negative';
    default: return 'the combination does not fit a standard pattern';
  }
}

/**
 * Infectivity read from HBeAg, anti-HBe and HBV DNA. The 200,000 IU/mL mark used here
 * for "high" is the figure widely used as a marker of high replication and perinatal
 * transmission risk; it was not confirmed in primary text for this build, so the tool
 * reports it as a direction of travel and never as a guideline threshold.
 */
export function hbvInfectivity(m: HbvMarkers): 'high' | 'lower' | 'unknown' | 'none' {
  if (!m.hbsag && hbvState(m) !== 'occult' && hbvState(m) !== 'window') return 'none';
  if (m.hbeag) return 'high';
  if (m.dna >= 0) return m.dna > 200000 ? 'high' : 'lower';
  if (m.antiHbe) return 'lower';
  return 'unknown';
}

/* ══════════ 6. Hepatitis C reflex ══════════ */

export type HcvState = 'no-evidence' | 'current' | 'past-or-cleared' | 'early' | 'repeat-needed';

/** Antibody with reflex RNA. Antibody alone cannot separate current from past infection. */
export function hcvState(ab: boolean, rna: 'pos' | 'neg' | 'notdone'): HcvState {
  if (!ab) return rna === 'pos' ? 'early' : 'no-evidence';
  if (rna === 'pos') return 'current';
  if (rna === 'neg') return 'past-or-cleared';
  return 'repeat-needed';
}

export function hcvStateCode(ab: boolean, rna: 'pos' | 'neg' | 'notdone'): number {
  const order: HcvState[] = ['no-evidence', 'current', 'past-or-cleared', 'early', 'repeat-needed'];
  return order.indexOf(hcvState(ab, rna));
}

/** The CDC perinatal testing step for a child of a parent with hepatitis C, by age in months. */
export function hcvPerinatalTest(ageMonths: number): { test: string; note: string } {
  const a = clamp(ageMonths, 0, 240);
  if (a < 2) return { test: 'Wait: test at age 2 to 6 months', note: 'A NAT before 2 months of age is not the recommended first test.' };
  if (a <= 6) return { test: 'NAT for HCV RNA', note: 'The recommended first test for a perinatally exposed infant, at age 2 to 6 months.' };
  if (a < 18) return { test: 'NAT for HCV RNA', note: 'Age 7 to 17 months and never tested: go straight to RNA; maternal anti-HCV still confounds serology.' };
  return { test: 'Anti-HCV with reflex to NAT for HCV RNA', note: 'From 18 months of age maternal antibody has cleared, so serology works as the first step.' };
}

/* ══════════ 7. HIV algorithm and the infant schedule ══════════ */

export type HivResult =
  | 'negative' | 'hiv1' | 'hiv2' | 'undifferentiated' | 'acute-hiv1'
  | 'false-positive' | 'nat-needed' | 'repeat';

/**
 * CDC and APHL laboratory algorithm. Step 1 antigen/antibody immunoassay,
 * step 2 HIV-1/HIV-2 antibody differentiation assay, step 3 HIV-1 NAT when the
 * differentiation assay is negative or indeterminate.
 */
export function hivAlgorithm(
  step1: 'reactive' | 'nonreactive',
  step2: 'hiv1' | 'hiv2' | 'both' | 'indeterminate' | 'negative' | 'notdone',
  nat: 'pos' | 'neg' | 'notdone',
): HivResult {
  if (step1 === 'nonreactive') return 'negative';
  if (step2 === 'hiv1') return 'hiv1';
  if (step2 === 'hiv2') return 'hiv2';
  if (step2 === 'both') return 'undifferentiated';
  if (step2 === 'notdone') return 'repeat';
  if (nat === 'pos') return 'acute-hiv1';
  if (nat === 'neg') return 'false-positive';
  return 'nat-needed';
}

export function hivAlgorithmCode(
  step1: 'reactive' | 'nonreactive',
  step2: 'hiv1' | 'hiv2' | 'both' | 'indeterminate' | 'negative' | 'notdone',
  nat: 'pos' | 'neg' | 'notdone',
): number {
  const order: HivResult[] = ['negative', 'hiv1', 'hiv2', 'undifferentiated', 'acute-hiv1', 'false-positive', 'nat-needed', 'repeat'];
  return order.indexOf(hivAlgorithm(step1, step2, nat));
}

/** Infant HIV nucleic acid test ages in days, by perinatal transmission risk. */
export function infantNatSchedule(risk: 'low' | 'high'): { label: string; day: number }[] {
  const base = [
    { label: '14 to 21 days', day: 17 },
    { label: '1 to 2 months', day: 45 },
    { label: '4 to 6 months', day: 150 },
  ];
  if (risk === 'low') return base;
  return [{ label: 'Birth', day: 0 }, ...base, { label: '2 to 6 weeks after infant antiretrovirals stop', day: 70 }];
}

/** Definitive exclusion in a non-breastfed infant: two or more negative NATs, one at >= 1 month and one at >= 4 months. */
export function hivExclusionMet(negativeTestAgesDays: number[]): boolean {
  const ok1 = negativeTestAgesDays.some((d) => d >= 30);
  const ok4 = negativeTestAgesDays.some((d) => d >= 120);
  return negativeTestAgesDays.length >= 2 && ok1 && ok4;
}

/* ══════════ 8. Epstein-Barr virus patterns ══════════ */

export type EbvState = 'susceptible' | 'primary' | 'past' | 'reactivation-possible' | 'indeterminate';

/**
 * VCA IgM, VCA IgG and EBNA IgG. EBNA IgG appears only 2 to 4 months after onset,
 * so VCA IgG without EBNA means recent infection and VCA IgG with EBNA means past.
 */
export function ebvState(vcaIgM: boolean, vcaIgG: boolean, ebna: boolean): EbvState {
  if (!vcaIgM && !vcaIgG && !ebna) return 'susceptible';
  if (vcaIgM && !ebna) return 'primary';
  if (vcaIgG && ebna && !vcaIgM) return 'past';
  if (vcaIgG && ebna && vcaIgM) return 'reactivation-possible';
  return 'indeterminate';
}

export function ebvStateCode(vcaIgM: boolean, vcaIgG: boolean, ebna: boolean): number {
  const order: EbvState[] = ['susceptible', 'primary', 'past', 'reactivation-possible', 'indeterminate'];
  return order.indexOf(ebvState(vcaIgM, vcaIgG, ebna));
}

/** Whether a negative heterophile result can be trusted at this age. */
export function heterophileUseful(ageYears: number): boolean {
  return clamp(ageYears, 0, 100) >= 5;
}

/* ══════════ 9. Shedding curves (schematic) ══════════ */

export type SheddingVirus = 'influenza' | 'rsv' | 'sars2' | 'norovirus';

interface Shape { peakDay: number; peakLog: number; riseDays: number; fallDays: number; tailLog: number; tailDays: number }

/**
 * Schematic shedding shapes: the peak day and the detectable duration come from
 * CDC text (influenza peak 1 to 3 days after onset, shed 5 to 10 days, children
 * 10 or more days; RSV contagious 3 to 8 days, infants 4 weeks or longer;
 * norovirus shedding at least 2 to 3 weeks). The load axis is illustrative:
 * no single primary source gives a copies/mL curve against day of illness.
 */
const SHAPES: Record<SheddingVirus, Shape> = {
  influenza: { peakDay: 2, peakLog: 7.0, riseDays: 2.0, fallDays: 5.0, tailLog: 3.0, tailDays: 10 },
  rsv: { peakDay: 3, peakLog: 6.5, riseDays: 2.5, fallDays: 6.0, tailLog: 3.2, tailDays: 21 },
  sars2: { peakDay: 4, peakLog: 7.2, riseDays: 3.0, fallDays: 7.0, tailLog: 3.0, tailDays: 20 },
  norovirus: { peakDay: 2, peakLog: 9.0, riseDays: 1.5, fallDays: 6.0, tailLog: 4.5, tailDays: 21 },
};

/** log10 units/mL at a given day of illness (negative days = before symptom onset). */
export function sheddingLoad(virus: SheddingVirus, day: number, child = false): number {
  const s = SHAPES[virus];
  const d = clamp(day, -3, 30);
  const stretch = child ? 1.5 : 1;
  const peak = s.peakLog;
  let v: number;
  if (d <= s.peakDay) v = peak - Math.pow((s.peakDay - d) / s.riseDays, 2) * 3.2;
  else v = peak - ((d - s.peakDay) / (s.fallDays * stretch)) * 3.0;
  const floor = d <= s.tailDays * stretch ? s.tailLog - 1.2 : 0;
  return Math.max(0, Math.max(v, floor));
}

/** Points for drawing one shedding curve. */
export function sheddingCurve(virus: SheddingVirus, child = false): [number, number][] {
  const pts: [number, number][] = [];
  for (let d = -3; d <= 28; d += 0.5) pts.push([d, sheddingLoad(virus, d, child)]);
  return pts;
}

/** Illustrative detection floors in log10 units/mL, to show which method turns positive first. */
export const DETECTION_FLOOR = { naat: 2.7, antigen: 5.5, culture: 4.0 } as const;

export function detectedBy(virus: SheddingVirus, day: number, method: keyof typeof DETECTION_FLOOR, child = false): boolean {
  return sheddingLoad(virus, day, child) >= DETECTION_FLOOR[method];
}

/* ══════════ Self-tests ══════════ */

export const TESTS: SelfTest[] = [
  ['viro: 100% efficiency gives a 10-fold slope of -3.32', slopeFromEfficiency(1), -3.3219, 0.001],
  ['viro: slope -3.33 reads back as 99.7% efficiency', efficiencyFromSlope(-3.33), 0.9971, 0.002],
  ['viro: Ct 23.39 on a 40/-3.3219 curve = 1e5 copies in the reaction', copiesFromCt(23.3905, 40, -3.3219), 100000, 300],
  ['viro: 1e5 copies in a 5 µL aliquot of 100 µL eluate from 0.5 mL = 4e6 copies/mL', copiesPerMl(100000, 5, 100, 0.5), 4000000, 1],
  ['viro: PPV of a 60%/98% antigen test at 10% prevalence', ppv(0.6, 0.98, 0.1), 0.7692, 0.001],
  ['viro: NPV of the same test at 10% prevalence', npv(0.6, 0.98, 0.1), 0.9566, 0.001],
  ['viro: two serial 60%-sensitive antigen tests reach 84%', serialSensitivity(0.6, 2), 0.84, 0.001],
  ['viro: 5e3 to 5e5 IU/mL is a 2.0 log10 rise', log10Change(5000, 500000), 2, 0.001],
  ['viro: 200000 copies/mL at 2.5 copies per IU = 80000 IU/mL', iuFromCopies(200000, 2.5), 80000, 1],
  ['viro: day 14 of life leaves 7 days of the congenital CMV window', cmvWindowDaysLeft(14), 7, 0],
  ['viro: day 25 of life leaves none', cmvWindowDaysLeft(25), 0, 0],
  ['viro: HBsAg+ / total core+ / IgM core+ decodes as acute (code 3)', hbvStateCode({ hbsag: true, antiHbs: false, totalCore: true, igmCore: true, hbeag: false, antiHbe: false, dna: -1 }), 3, 0],
  ['viro: core alone with detectable DNA decodes as occult (code 6)', hbvStateCode({ hbsag: false, antiHbs: false, totalCore: true, igmCore: false, hbeag: false, antiHbe: false, dna: 120 }), 6, 0],
  ['viro: reactive immunoassay, negative differentiation, positive NAT = acute HIV-1 (code 4)', hivAlgorithmCode('reactive', 'negative', 'pos'), 4, 0],
  ['viro: reactive immunoassay, indeterminate differentiation, negative NAT = false positive (code 5)', hivAlgorithmCode('reactive', 'indeterminate', 'neg'), 5, 0],
  ['viro: VCA IgG with EBNA and no IgM = past EBV infection (code 2)', ebvStateCode(false, true, true), 2, 0],
  ['viro: anti-HCV reactive with undetectable RNA = past or cleared (code 2)', hcvStateCode(true, 'neg'), 2, 0],
];
