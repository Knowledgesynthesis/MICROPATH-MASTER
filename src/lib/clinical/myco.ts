/**
 * Bench mathematics and rules for mycobacteriology: specimen handling, digestion and
 * decontamination, culture end points, immunological tests, resistance categories and
 * nontuberculous mycobacteria. Pure functions, no React.
 * Every threshold is sourced in verified-myco.md.
 */
import type { SelfTest } from './types';

const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
const round = (v: number, dp = 2) => Math.round(v * 10 ** dp) / 10 ** dp;

/* ═════════════════════ specimens and processing ═════════════════════ */

export type SpecimenKind = 'sputum' | 'induced' | 'gastric' | 'stool' | 'bal' | 'tissue' | 'blood' | 'csf' | 'urine' | 'fluid';

export interface SpecimenRule {
  label: string;
  volume: string;
  count: string;
  decontaminate: boolean;
  smear: boolean;
  note: string;
}

/** Collection and processing rules per specimen type (CDC level II guide, Forbes 2018 practice guideline). */
export const SPECIMEN_RULES: Record<SpecimenKind, SpecimenRule> = {
  sputum: { label: 'Expectorated sputum', volume: '5–10 mL optimal; under 3 mL is a rejection criterion', count: '3 consecutive specimens, 8–24 h apart, at least one early morning', decontaminate: true, smear: true, note: 'Pooled 24 h collections are rejected. Collection happens in a ventilated area, preferably outdoors, never in the laboratory.' },
  induced: { label: 'Induced sputum', volume: '5–10 mL', count: 'Counts as one of the three specimens', decontaminate: true, smear: true, note: 'Label it as induced: hypertonic saline makes it watery and it can be mistaken for saliva and rejected.' },
  gastric: { label: 'Gastric aspirate', volume: '5–10 mL', count: 'On separate mornings in a child who cannot expectorate', decontaminate: true, smear: true, note: 'Taken in the morning before the child gets out of bed or eats; neutralised at collection or immediately in the laboratory.' },
  stool: { label: 'Stool', volume: 'A walnut-sized portion', count: '1–2', decontaminate: true, smear: false, note: 'For Xpert MTB/RIF Ultra in children (WHO 2022). Culture from stool is not a routine request.' },
  bal: { label: 'Bronchoalveolar lavage or bronchial wash', volume: 'As obtained', count: '1 answers the nontuberculous microbiological criterion on its own', decontaminate: true, smear: true, note: 'Lavage fluid beats a swab. A bronchoscope rinsed in tap water is the classic pseudo-outbreak source.' },
  tissue: { label: 'Tissue biopsy', volume: 'As much tissue as possible, in sterile saline', count: '1', decontaminate: false, smear: true, note: 'Never in formalin: formalin-fixed tissue is rejected for growth detection, though molecular detection may still work.' },
  blood: { label: 'Blood', volume: 'Dedicated mycobacterial bottle, or an SPS, heparin or citrate tube', count: '1–2', decontaminate: false, smear: false, note: 'EDTA tubes must not be used. A smear is not applicable to blood.' },
  csf: { label: 'Cerebrospinal fluid', volume: '5–10 mL preferred', count: '1', decontaminate: false, smear: true, note: 'Centrifuge and inoculate the sediment. Small volumes cut sensitivity sharply.' },
  urine: { label: 'Urine', volume: 'First morning, full volume', count: 'Repeated on separate mornings', decontaminate: true, smear: true, note: 'Pooled 24 h urine is rejected.' },
  fluid: { label: 'Pleural, pericardial, peritoneal or joint fluid', volume: 'As much as possible', count: '1', decontaminate: false, smear: true, note: 'Aseptically collected fluid is centrifuged and the sediment inoculated directly, without decontamination.' },
};

/** 1 when a specimen type goes through NALC-NaOH, 0 when it is inoculated directly. */
export function needsDecontamination(kind: SpecimenKind): number {
  return SPECIMEN_RULES[kind].decontaminate ? 1 : 0;
}

/** Culture contamination rate as a percentage of inoculated cultures. */
export function contaminationRate(contaminated: number, total: number): number {
  const t = clamp(total, 0, 1e6);
  if (t <= 0) return 0;
  return round((clamp(contaminated, 0, t) / t) * 100, 2);
}

/**
 * Where a contamination rate sits against the accepted 3–5% band on solid medium.
 * -1 below the band (decontamination too harsh), 0 inside it, 1 above it.
 */
export function contaminationBand(pct: number): number {
  const p = clamp(pct, 0, 100);
  if (p < 3) return -1;
  if (p > 5) return 1;
  return 0;
}

/**
 * Teaching model of the digestion-decontamination trade-off. NaOH strength (%) in the final
 * digestant and contact time (min) move contaminant survival and mycobacterial survival in
 * opposite directions. Anchored on the CDC level II guide: 2% NaOH for 15 min, never beyond
 * 20 min, is the standard, and 5–6% is the step taken for persistently contaminated specimens.
 */
export function decontamOutcome(naohPct: number, minutes: number): { contamination: number; recovery: number; harshness: number } {
  const n = clamp(naohPct, 1, 6);
  const m = clamp(minutes, 5, 30);
  const harshness = round((n / 2) * (m / 15), 3);
  const contamination = round(Math.max(0, 22 * Math.exp(-1.75 * harshness)), 2);
  const recovery = round(Math.max(5, 100 * Math.exp(-0.42 * Math.max(0, harshness - 0.55) ** 1.8)), 1);
  return { contamination, recovery, harshness };
}

/* ═════════════════════ culture end points ═════════════════════ */

export type Medium = 'broth' | 'solid';

/**
 * Day on which a negative mycobacterial culture is reported.
 * Broth is finalised at 42 days, solid medium is read weekly for a minimum of 8 weeks,
 * and a smear-positive culture-negative specimen or a suspected fastidious species is held
 * an extra 2 weeks.
 */
export function negativeReportDay(medium: Medium, smearPositive = false, fastidious = false): number {
  const base = medium === 'broth' ? 42 : 56;
  return base + (smearPositive || fastidious ? 14 : 0);
}

/** Growth-rate group from days to mature colonies on subculture: 0 rapid (<= 7 days), 1 slow (> 7 days). */
export function growthRateGroup(daysToMature: number): number {
  return clamp(daysToMature, 1, 120) <= 7 ? 0 : 1;
}

/** Mean time to detection in days (Zhao 2016, 1676 sputa): MGIT 11.78, Lowenstein-Jensen 24.17. */
export const MEAN_TTD: Record<Medium, number> = { broth: 11.78, solid: 24.17 };

/** Days saved by broth over solid medium, from the same study. */
export function ttdDifference(): number {
  return round(MEAN_TTD.solid - MEAN_TTD.broth, 2);
}

export type GrowthModel = 'rapid' | 'mtb' | 'mac';

/** Model generation times in hours used to draw the growth curves (see notConfirmed). */
export const GENERATION_H: Record<GrowthModel, number> = { rapid: 4, mtb: 22, mac: 26 };

/** log10 CFU/mL after `days` from a starting inoculum, by model generation time. */
export function logLoad(model: GrowthModel, days: number, startLog = 2): number {
  const d = clamp(days, 0, 90);
  const doublings = (d * 24) / GENERATION_H[model];
  return round(Math.min(9, startLog + doublings * Math.log10(2)), 3);
}

/** Day on which a model culture crosses a detection threshold in log10 CFU/mL. */
export function dayAtLoad(model: GrowthModel, targetLog: number, startLog = 2): number {
  const t = clamp(targetLog, startLog, 9);
  const doublings = (t - startLog) / Math.log10(2);
  return round((doublings * GENERATION_H[model]) / 24, 2);
}

/* ═════════════════════ turnaround times ═════════════════════ */

export interface TurnaroundInput {
  smearPositive: boolean;
  solidToo: boolean;
  rapidNaat: boolean;
  medium: Medium;
}

export interface TurnaroundStep { label: string; day: number; detail: string }

/**
 * Report dates in days from collection, against the APHL/CDC targets: a positive smear within
 * 24 h of specimen receipt, M. tuberculosis complex identification within 21 days of
 * collection, first-line susceptibility results within 28 days.
 */
export function turnaround(i: TurnaroundInput): { steps: TurnaroundStep[]; idDay: number; dstDay: number; negativeDay: number } {
  const steps: TurnaroundStep[] = [];
  steps.push({ label: 'Collection and transport', day: 0, detail: 'The specimen reaches the laboratory; the clock for every target starts here.' });
  steps.push({ label: 'Digestion, decontamination, concentration', day: 1, detail: 'NALC-NaOH for 15 min, then 2000–3000 × g for 15 min in sealed aerosol-free cups.' });
  steps.push({ label: 'Fluorochrome smear reported', day: 1, detail: 'Target: a positive microscopy result within 24 h of specimen receipt.' });
  if (i.rapidNaat) steps.push({ label: 'Xpert MTB/RIF Ultra reported', day: 1, detail: 'Under 80 min on the instrument: complex detected or not, plus a rifampicin call unless the result is trace.' });
  const growth = i.smearPositive ? 9 : 16;
  steps.push({ label: 'Broth flags positive', day: growth, detail: i.smearPositive ? 'A heavy smear-positive specimen seeds the tube well, so detection runs ahead of the 11.78-day mean.' : 'Mean time to detection in MGIT is 11.78 ± 5.16 days; a paucibacillary specimen sits beyond it.' });
  if (i.solidToo) steps.push({ label: 'Colonies readable on solid medium', day: Math.round(MEAN_TTD.solid), detail: 'Mean 24.17 ± 8.73 days on Lowenstein-Jensen. The colony is what gives morphology, pigment and a pure subculture.' });
  const idDay = growth + 2;
  steps.push({ label: 'Species identified', day: idDay, detail: 'Probe, line probe assay, sequencing or MALDI-TOF from the positive broth. Target: the complex confirmed within 21 days of collection.' });
  const dstDay = idDay + 12;
  steps.push({ label: 'First-line susceptibility reported', day: dstDay, detail: 'MGIT proportion method against the critical concentrations. Target: within 28 days of collection.' });
  const negativeDay = negativeReportDay(i.medium, i.smearPositive);
  steps.push({ label: 'A negative culture would be finalised', day: negativeDay, detail: i.smearPositive ? 'Held an extra 2 weeks because the smear was positive.' : 'Broth is negative at 42 days; solid medium is read weekly to 8 weeks.' });
  return { steps: steps.sort((a, b) => a.day - b.day), idDay, dstDay, negativeDay };
}

/* ═════════════════════ interferon-gamma release assays ═════════════════════ */

export type IgraCall = 0 | 1 | 2; // 0 negative, 1 positive, 2 indeterminate

/**
 * QuantiFERON-TB Gold Plus, in IU/mL.
 * Positive: nil <= 8.0 and (TB1 - nil) or (TB2 - nil) >= 0.35 and >= 25% of nil.
 * Negative: nil <= 8.0, neither antigen tube qualifies, and (mitogen - nil) >= 0.50.
 * Anything else is indeterminate.
 */
export function qftCall(nil: number, tb1: number, tb2: number, mitogen: number): IgraCall {
  const n = clamp(nil, 0, 20);
  const a1 = clamp(tb1, 0, 20) - n;
  const a2 = clamp(tb2, 0, 20) - n;
  const mit = clamp(mitogen, 0, 20) - n;
  if (n > 8) return 2;
  const qualifies = (v: number) => v >= 0.35 && v >= 0.25 * n;
  if (qualifies(a1) || qualifies(a2)) return 1;
  if (mit >= 0.5) return 0;
  return 2;
}

/** The threshold a QFT-Plus antigen tube must clear: 0.35 IU/mL, or 25% of nil when that is higher. */
export function qftAntigenThreshold(nil: number): number {
  return round(Math.max(0.35, 0.25 * clamp(nil, 0, 20)), 3);
}

/**
 * T-SPOT.TB spot counts. Positive when (Panel A - nil) or (Panel B - nil) >= 6 spots,
 * negative when both are <= 5, nil above 10 spots is indeterminate, and a positive control
 * under 20 spots is indeterminate unless a panel is already positive.
 */
export function tspotCall(nil: number, panelA: number, panelB: number, positiveControl: number): IgraCall {
  const n = Math.round(clamp(nil, 0, 50));
  const a = Math.round(clamp(panelA, 0, 200)) - n;
  const b = Math.round(clamp(panelB, 0, 200)) - n;
  if (n > 10) return 2;
  if (a >= 6 || b >= 6) return 1;
  if (clamp(positiveControl, 0, 500) < 20) return 2;
  return 0;
}

/* ═════════════════════ tuberculin skin test ═════════════════════ */

export type TstGroup = 'high' | 'medium' | 'low';

export const TST_CUTOFF: Record<TstGroup, number> = { high: 5, medium: 10, low: 15 };

/** 1 when the induration in mm is positive for the risk group, 0 when it is not. */
export function tstPositive(mm: number, group: TstGroup): number {
  return clamp(mm, 0, 60) >= TST_CUTOFF[group] ? 1 : 0;
}

/* ═════════════════════ resistance categories and susceptibility ═════════════════════ */

export interface ResistanceFlags {
  isoniazid?: boolean;
  rifampicin?: boolean;
  fluoroquinolone?: boolean;
  bedaquiline?: boolean;
  linezolid?: boolean;
  /** ethambutol, pyrazinamide or another drug outside Group A */
  other?: boolean;
}

/**
 * WHO 2021 categories, as a code:
 * 0 susceptible to all tested, 1 mono-resistant, 2 rifampicin-resistant (RR-TB),
 * 3 multidrug-resistant (MDR-TB), 4 pre-XDR-TB, 5 XDR-TB.
 * Rifampicin-resistant disease is managed as MDR-TB whether or not isoniazid is resistant.
 */
export function resistanceCategory(f: ResistanceFlags): number {
  const inh = !!f.isoniazid;
  const rif = !!f.rifampicin;
  const fq = !!f.fluoroquinolone;
  const groupA = !!f.bedaquiline || !!f.linezolid;
  if (rif && fq && groupA) return 5;
  if (rif && fq) return 4;
  if (rif && inh) return 3;
  if (rif) return 2;
  if (inh || fq || groupA || !!f.other) return 1;
  return 0;
}

export const CATEGORY_LABEL: Record<number, string> = {
  0: 'Susceptible to every drug tested',
  1: 'Mono-resistant tuberculosis',
  2: 'Rifampicin-resistant tuberculosis (RR-TB)',
  3: 'Multidrug-resistant tuberculosis (MDR-TB)',
  4: 'Pre-XDR tuberculosis',
  5: 'Extensively drug-resistant tuberculosis (XDR-TB)',
};

export type DstDrug = 'isoniazid' | 'rifampicin' | 'ethambutol' | 'pyrazinamide' | 'levofloxacin' | 'moxifloxacin' | 'bedaquiline' | 'linezolid' | 'clofazimine' | 'delamanid';

/** WHO critical concentrations in µg/mL. 0 means no value is published for that medium. */
export const CRITICAL_CONCENTRATION: Record<DstDrug, { mgit: number; lj: number; m7h10: number }> = {
  isoniazid: { mgit: 0.1, lj: 0.2, m7h10: 0.2 },
  rifampicin: { mgit: 0.5, lj: 40, m7h10: 0.5 },
  ethambutol: { mgit: 5, lj: 2, m7h10: 5 },
  pyrazinamide: { mgit: 100, lj: 0, m7h10: 0 },
  levofloxacin: { mgit: 1, lj: 2, m7h10: 0 },
  moxifloxacin: { mgit: 0.25, lj: 1, m7h10: 0 },
  bedaquiline: { mgit: 1, lj: 0, m7h10: 0 },
  linezolid: { mgit: 1, lj: 0, m7h10: 1 },
  clofazimine: { mgit: 1, lj: 0, m7h10: 0 },
  delamanid: { mgit: 0.06, lj: 0, m7h10: 0 },
};

/** Critical concentration for a drug on a medium, in µg/mL; 0 when none is published. */
export function criticalConcentration(drug: DstDrug, medium: 'mgit' | 'lj' | 'm7h10'): number {
  return CRITICAL_CONCENTRATION[drug][medium];
}

/** Growth at the critical concentration as a percentage of the drug-free control. */
export function proportionGrowth(control: number, atDrug: number): number {
  const c = clamp(control, 0, 1e6);
  if (c <= 0) return 0;
  return round((clamp(atDrug, 0, c) / c) * 100, 2);
}

/** Proportion method: 1 = resistant when at least 1% of growth appears at the critical concentration. */
export function proportionResistant(control: number, atDrug: number): number {
  return proportionGrowth(control, atDrug) >= 1 ? 1 : 0;
}

/* ═════════════════════ nontuberculous mycobacteria ═════════════════════ */

export type MicroEvidence = 'none' | 'one-sputum' | 'two-sputa' | 'two-sputa-different' | 'bal' | 'biopsy-culture' | 'biopsy-histology-plus-sputum';

export interface NtmInput {
  symptoms: boolean;
  otherDiagnosesExcluded: boolean;
  imaging: boolean;
  micro: MicroEvidence;
}

export interface NtmVerdict { met: boolean; missing: string[]; advice: string }

/**
 * ATS/ERS/ESCMID/IDSA 2020 diagnostic criteria for nontuberculous mycobacterial pulmonary
 * disease: all three domains must be satisfied.
 */
export function ntmCriteria(i: NtmInput): NtmVerdict {
  const missing: string[] = [];
  if (!i.symptoms) missing.push('Pulmonary or systemic symptoms');
  if (!i.otherDiagnosesExcluded) missing.push('Exclusion of other diagnoses');
  if (!i.imaging) missing.push('Nodular or cavitary opacities on radiograph, or bronchiectasis with multiple small nodules on high-resolution CT');
  const microOk = i.micro === 'two-sputa' || i.micro === 'bal' || i.micro === 'biopsy-culture' || i.micro === 'biopsy-histology-plus-sputum';
  if (!microOk) missing.push('A microbiological criterion');
  let advice: string;
  switch (i.micro) {
    case 'none': advice = 'No positive culture: collect at least two expectorated sputa on separate days, or a bronchial wash or lavage.'; break;
    case 'one-sputum': advice = 'One positive sputum culture rarely means disease. Repeat it: two positive cultures of the same species raise the likelihood of M. avium complex pulmonary disease to as high as 98%.'; break;
    case 'two-sputa-different': advice = 'Two positive sputa of different species do not satisfy the criterion, which needs the same species, and the same subspecies for M. abscessus. Repeat and identify to subspecies.'; break;
    case 'two-sputa': advice = 'Two separate expectorated sputa growing the same species satisfy the microbiological criterion.'; break;
    case 'bal': advice = 'One positive bronchial wash or lavage satisfies the microbiological criterion on its own.'; break;
    case 'biopsy-culture': advice = 'A transbronchial or lung biopsy with mycobacterial histological features plus a positive culture satisfies the criterion.'; break;
    default: advice = 'Biopsy features plus a culture-positive sputum or wash satisfy the criterion.'; break;
  }
  return { met: missing.length === 0, missing, advice };
}

export type AbscessusSub = 'abscessus-T28' | 'abscessus-C28' | 'massiliense' | 'bolletii';

export const ABSCESSUS_LABEL: Record<AbscessusSub, string> = {
  'abscessus-T28': 'M. abscessus subsp. abscessus, erm(41) T28 sequevar',
  'abscessus-C28': 'M. abscessus subsp. abscessus, erm(41) C28 sequevar',
  massiliense: 'M. abscessus subsp. massiliense',
  bolletii: 'M. abscessus subsp. bolletii',
};

/** 1 when the subspecies carries a functional erm(41) and can show inducible macrolide resistance. */
export function ermFunctional(sub: AbscessusSub): number {
  return sub === 'abscessus-T28' ? 1 : 0;
}

/** Clarithromycin broth microdilution category for rapidly growing mycobacteria: 0 S (<= 2), 1 I (4), 2 R (>= 8) µg/mL. */
export function clarithromycinCategory(mic: number): number {
  const m = clamp(mic, 0.03, 128);
  if (m <= 2) return 0;
  if (m >= 8) return 2;
  return 1;
}

/** Day-14 clarithromycin MIC predicted from the day-3 MIC and erm(41) status, in µg/mL. */
export function ermDay14Mic(sub: AbscessusSub, day3Mic: number, acquiredMutation = false): number {
  const base = clamp(day3Mic, 0.03, 128);
  if (acquiredMutation) return 128;
  if (!ermFunctional(sub)) return base;
  return Math.min(128, base * 32);
}

/* ═════════════════════ self-tests ═════════════════════ */

export const TESTS: SelfTest[] = [
  ['QFT-Plus nil 0.10, TB1 0.40: antigen 0.30 is below the 0.35 IU/mL floor, so negative', qftCall(0.1, 0.4, 0.2, 3.5), 0, 0],
  ['QFT-Plus nil 0.10, TB2 0.50: antigen 0.40 clears 0.35 and 25% of nil, so positive', qftCall(0.1, 0.2, 0.5, 3.5), 1, 0],
  ['QFT-Plus nil 2.00, TB1 2.45: antigen 0.45 clears 0.35 but not 25% of nil (0.50), so negative', qftCall(2.0, 2.45, 2.1, 5.0), 0, 0],
  ['QFT-Plus nil 8.50: above the 8.0 IU/mL ceiling, so indeterminate', qftCall(8.5, 9.2, 9.0, 12), 2, 0],
  ['QFT-Plus mitogen minus nil 0.30 with low antigens: below 0.50, so indeterminate', qftCall(0.05, 0.1, 0.1, 0.35), 2, 0],
  ['QFT-Plus antigen threshold at nil 2.0 IU/mL is 25% of nil, not 0.35', qftAntigenThreshold(2.0), 0.5, 0],
  ['T-SPOT.TB nil 2, Panel A 8: 6 spots reaches the cut-off, so positive', tspotCall(2, 8, 3, 60), 1, 0],
  ['T-SPOT.TB nil 12: above 10 spots, so indeterminate', tspotCall(12, 18, 16, 80), 2, 0],
  ['T-SPOT.TB positive control 14 spots with negative panels: indeterminate', tspotCall(1, 4, 3, 14), 2, 0],
  ['TST 6 mm in a person with HIV: positive at the 5 mm cut-off', tstPositive(6, 'high'), 1, 0],
  ['TST 11 mm in mycobacteriology laboratory staff: positive at the 10 mm cut-off', tstPositive(11, 'medium'), 1, 0],
  ['TST 11 mm with no risk factor: negative, because the cut-off is 15 mm', tstPositive(11, 'low'), 0, 0],
  ['A negative broth culture is reported on day 42', negativeReportDay('broth'), 42, 0],
  ['Smear-positive, culture-negative broth is held an extra 2 weeks: day 56', negativeReportDay('broth', true), 56, 0],
  ['Solid medium is read weekly and finalised at day 56', negativeReportDay('solid'), 56, 0],
  ['Contamination rate: 18 of 400 inoculated cultures is 4.5%', contaminationRate(18, 400), 4.5, 0.001],
  ['4.5% sits inside the accepted 3–5% band', contaminationBand(4.5), 0, 0],
  ['0.4% is below the band: decontamination is too harsh and mycobacteria are dying', contaminationBand(0.4), -1, 0],
  ['9% is above the band: the digestant is too weak or the batch too large', contaminationBand(9), 1, 0],
  ['Broth saves 12.39 days over Lowenstein-Jensen on the mean time to detection', ttdDifference(), 12.39, 0.01],
  ['Mature colonies in 5 days on subculture: rapid grower', growthRateGroup(5), 0, 0],
  ['Mature colonies in 21 days: slow grower', growthRateGroup(21), 1, 0],
  ['Proportion method: 2 colonies against a control of 120 is 1.67%, which is resistant', proportionResistant(120, 2), 1, 0],
  ['Proportion method: 1 colony against a control of 200 is 0.5%, which is susceptible', proportionResistant(200, 1), 0, 0],
  ['Growth at the critical concentration: 2 of 120 colonies is 1.67%', proportionGrowth(120, 2), 1.67, 0.01],
  ['Moxifloxacin critical concentration in MGIT is 0.25 µg/mL', criticalConcentration('moxifloxacin', 'mgit'), 0.25, 0],
  ['Rifampicin critical concentration on Lowenstein-Jensen is 40 µg/mL, not 0.5', criticalConcentration('rifampicin', 'lj'), 40, 0],
  ['Isoniazid plus rifampicin resistance is MDR-TB (code 3)', resistanceCategory({ isoniazid: true, rifampicin: true }), 3, 0],
  ['Rifampicin resistance alone is RR-TB (code 2), managed as MDR-TB', resistanceCategory({ rifampicin: true }), 2, 0],
  ['MDR plus a fluoroquinolone is pre-XDR (code 4)', resistanceCategory({ isoniazid: true, rifampicin: true, fluoroquinolone: true }), 4, 0],
  ['MDR plus a fluoroquinolone plus bedaquiline is XDR under the 2021 definition (code 5)', resistanceCategory({ isoniazid: true, rifampicin: true, fluoroquinolone: true, bedaquiline: true }), 5, 0],
  ['Isoniazid resistance alone is mono-resistance (code 1), never MDR', resistanceCategory({ isoniazid: true }), 1, 0],
  ['Clarithromycin MIC 4 µg/mL in a rapid grower is intermediate', clarithromycinCategory(4), 1, 0],
  ['Clarithromycin MIC 8 µg/mL is resistant', clarithromycinCategory(8), 2, 0],
  ['M. abscessus subsp. abscessus T28: a day-3 MIC of 0.5 reads 16 µg/mL at the 14-day read', ermDay14Mic('abscessus-T28', 0.5), 16, 0],
  ['M. abscessus subsp. massiliense: the erm(41) deletions leave the MIC at 0.5 µg/mL on day 14', ermDay14Mic('massiliense', 0.5), 0.5, 0],
  ['Tissue is inoculated directly, not decontaminated', needsDecontamination('tissue'), 0, 0],
  ['Sputum goes through NALC-NaOH', needsDecontamination('sputum'), 1, 0],
  ['Model growth: a rapid grower reaches 10^7 CFU/mL in about 2.8 days', dayAtLoad('rapid', 7), 2.77, 0.05],
  ['Model growth: M. tuberculosis takes about 15.2 days to reach the same load', dayAtLoad('mtb', 7), 15.22, 0.05],
];
