/**
 * Bench mathematics and rules for susceptibility testing, resistance mechanisms and reporting.
 * Pure functions, no React. Every threshold used here is sourced in verified-ast.md.
 *
 * Breakpoints: EUCAST clinical breakpoint tables v16.1 (valid 24 June 2026 to 31 December 2026)
 * and the EUCAST 2026 per-organism disk criteria documents, or the named FDA interpretive
 * criteria page. No CLSI M100 table is reproduced.
 */
import type { SelfTest } from './types';

const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/* ───────────────────────── the doubling dilution series ───────────────────────── */

/** Twofold dilution series used on MIC panels, 0.002 to 512 mg/L. */
export const DILUTIONS: number[] = [0.002, 0.004, 0.008, 0.016, 0.03, 0.06, 0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512];

/** Label a concentration the way a panel prints it. */
export function dilutionLabel(mg: number): string {
  if (mg >= 1) return String(Math.round(mg));
  return String(Number(mg.toFixed(3)));
}

/** Index of the nearest series value at or above v (-1 when above the series). */
export function dilutionIndex(v: number): number {
  for (let i = 0; i < DILUTIONS.length; i++) if (DILUTIONS[i] >= v - 1e-9) return i;
  return -1;
}

/** Round a reading up to the next twofold dilution, the convention for a gradient strip. */
export function nextDilutionUp(v: number): number {
  const i = dilutionIndex(v);
  return i < 0 ? DILUTIONS[DILUTIONS.length - 1] : DILUTIONS[i];
}

/** How many doubling dilutions apart two MICs are (log2 distance, absolute). */
export function dilutionDistance(a: number, b: number): number {
  const x = clamp(a, 0.001, 1024);
  const y = clamp(b, 0.001, 1024);
  return Math.abs(Math.log2(x) - Math.log2(y));
}

/** Essential agreement: 1 when the test MIC is within one doubling dilution of the reference. */
export function essentialAgreement(testMic: number, refMic: number): number {
  return dilutionDistance(testMic, refMic) <= 1.0000001 ? 1 : 0;
}

/* ───────────────────────── categories ───────────────────────── */

/** 0 = S, 1 = I (susceptible, increased exposure), 2 = R. */
export type CatCode = 0 | 1 | 2;
export const CAT_LABEL: Record<CatCode, string> = { 0: 'S', 1: 'I', 2: 'R' };
export const CAT_LONG: Record<CatCode, string> = {
  0: 'Susceptible, standard dosing regimen',
  1: 'Susceptible, increased exposure',
  2: 'Resistant',
};

/** A EUCAST MIC breakpoint pair in mg/L: susceptible at or below s, resistant above r. */
export interface MicBp { s: number; r: number }
/** A EUCAST zone breakpoint pair in mm: susceptible at or above s, resistant below r. */
export interface ZoneBp { s: number; r: number }

/** MIC to category against a EUCAST pair (S <= s, R > r, otherwise I). */
export function micCategory(mic: number, bp: MicBp): CatCode {
  const m = clamp(mic, 0.001, 1024);
  if (m <= bp.s + 1e-9) return 0;
  if (m > bp.r + 1e-9) return 2;
  return 1;
}

/** Zone to category against a EUCAST pair (S >= s, R < r, otherwise I). */
export function zoneCategory(zoneMm: number, bp: ZoneBp): CatCode {
  const z = clamp(zoneMm, 0, 60);
  if (z >= bp.s) return 0;
  if (z < bp.r) return 2;
  return 1;
}

/** Categorical agreement: 1 when two categories match. */
export function categoricalAgreement(a: CatCode, b: CatCode): number {
  return a === b ? 1 : 0;
}

/**
 * Error grade when a test category is compared with the reference category.
 * 0 none, 1 minor (either involves I), 2 major (S reported for a resistant isolate is
 * "very major"; R reported for a susceptible isolate is "major"), 3 very major.
 */
export function errorGrade(refCat: CatCode, testCat: CatCode): number {
  if (refCat === testCat) return 0;
  if (refCat === 2 && testCat === 0) return 3;
  if (refCat === 0 && testCat === 2) return 2;
  return 1;
}

/* ───────────────────────── named breakpoints used by the tools ───────────────────────── */

export interface AgentBp {
  key: string;
  agent: string;
  /** disk content as printed on the disk */
  disk: string;
  mic: MicBp;
  zone: ZoneBp;
  /** source id for the Cite chip */
  src: string;
  /** reporting restriction, if any */
  note?: string;
}

/** EUCAST v16.1 / 2026 disk criteria, Enterobacterales. */
export const BP_ENTERO: AgentBp[] = [
  { key: 'cro', agent: 'Ceftriaxone', disk: '30 µg', mic: { s: 1, r: 2 }, zone: { s: 27, r: 24 }, src: 'as-eucast-bp', note: 'Meningitis: MIC R >1 mg/L, zone R <27 mm' },
  { key: 'mem', agent: 'Meropenem', disk: '10 µg', mic: { s: 2, r: 8 }, zone: { s: 22, r: 16 }, src: 'as-eucast-bp', note: 'Carbapenemase screen: MIC >0.125 mg/L or zone <28 mm' },
  { key: 'etp', agent: 'Ertapenem', disk: '10 µg', mic: { s: 0.5, r: 0.5 }, zone: { s: 23, r: 23 }, src: 'as-eucast-ent' },
  { key: 'tzp', agent: 'Piperacillin-tazobactam', disk: '30-6 µg', mic: { s: 8, r: 8 }, zone: { s: 20, r: 20 }, src: 'as-eucast-ent' },
  { key: 'amc', agent: 'Amoxicillin-clavulanate (iv)', disk: '20-10 µg', mic: { s: 8, r: 8 }, zone: { s: 19, r: 19 }, src: 'as-eucast-bp', note: 'Clavulanic acid fixed at 2 mg/L for testing' },
  { key: 'cip', agent: 'Ciprofloxacin', disk: '5 µg', mic: { s: 0.25, r: 0.5 }, zone: { s: 25, r: 22 }, src: 'as-eucast-bp' },
  { key: 'gen', agent: 'Gentamicin', disk: '10 µg', mic: { s: 2, r: 2 }, zone: { s: 17, r: 17 }, src: 'as-eucast-ent' },
  { key: 'sxt', agent: 'Trimethoprim-sulfamethoxazole', disk: '1.25-23.75 µg', mic: { s: 0.5, r: 0.5 }, zone: { s: 15, r: 15 }, src: 'as-eucast-ent' },
  { key: 'nit', agent: 'Nitrofurantoin', disk: '100 µg', mic: { s: 64, r: 64 }, zone: { s: 11, r: 11 }, src: 'as-eucast-bp', note: 'Escherichia coli, uncomplicated UTI only' },
];

/** EUCAST 2026 disk criteria, Pseudomonas aeruginosa. */
export const BP_PSEUDO: AgentBp[] = [
  { key: 'mem', agent: 'Meropenem', disk: '10 µg', mic: { s: 2, r: 8 }, zone: { s: 20, r: 14 }, src: 'as-eucast-pae', note: 'Meningitis: MIC R >2 mg/L, zone R <20 mm' },
  { key: 'caz', agent: 'Ceftazidime', disk: '10 µg', mic: { s: 0.001, r: 8 }, zone: { s: 50, r: 17 }, src: 'as-eucast-pae', note: 'No reachable S category: report I at increased exposure' },
  { key: 'tzp', agent: 'Piperacillin-tazobactam', disk: '30-6 µg', mic: { s: 0.001, r: 16 }, zone: { s: 50, r: 18 }, src: 'as-eucast-pae', note: 'No reachable S category' },
  { key: 'cip', agent: 'Ciprofloxacin', disk: '5 µg', mic: { s: 0.001, r: 0.5 }, zone: { s: 50, r: 26 }, src: 'as-eucast-pae', note: 'No reachable S category; an MIC of 0.5 mg/L is I, not S' },
  { key: 'lev', agent: 'Levofloxacin', disk: '5 µg', mic: { s: 0.001, r: 2 }, zone: { s: 50, r: 18 }, src: 'as-eucast-pae', note: 'No reachable S category' },
  { key: 'amk', agent: 'Amikacin', disk: '30 µg', mic: { s: 16, r: 16 }, zone: { s: 15, r: 15 }, src: 'as-eucast-pae', note: 'A real S category, unlike the beta-lactams and quinolones' },
];

/** EUCAST 2026 disk criteria, Enterococcus (E. faecalis and E. faecium). */
export const BP_ENTEROCOCCUS: AgentBp[] = [
  { key: 'amp', agent: 'Ampicillin', disk: '2 µg', mic: { s: 4, r: 4 }, zone: { s: 10, r: 10 }, src: 'as-eucast-ecc', note: 'Disk-resistant E. faecalis is confirmed by MIC' },
  { key: 'van', agent: 'Vancomycin', disk: '5 µg', mic: { s: 4, r: 4 }, zone: { s: 12, r: 12 }, src: 'as-eucast-ecc', note: 'No intermediate band: an MIC of 8 mg/L is resistant' },
  { key: 'tec', agent: 'Teicoplanin', disk: '30 µg', mic: { s: 2, r: 2 }, zone: { s: 16, r: 16 }, src: 'as-eucast-ecc', note: 'vanB isolates are often teicoplanin susceptible' },
];

/** FDA susceptibility test interpretive criteria for cefiderocol, page current 5 February 2026. */
export interface FdaBp { organism: string; micS: number; micI: number; micR: number; zoneS: number; zoneIlow: number; zoneR: number }
export const FDA_CEFIDEROCOL: FdaBp[] = [
  { organism: 'Pseudomonas aeruginosa', micS: 1, micI: 2, micR: 4, zoneS: 22, zoneIlow: 13, zoneR: 12 },
  { organism: 'Acinetobacter baumannii complex', micS: 1, micI: 2, micR: 4, zoneS: 19, zoneIlow: 12, zoneR: 11 },
];

/** Three-band FDA/CLSI-style MIC call: 0 S, 1 I, 2 R. */
export function fdaMicCategory(mic: number, bp: FdaBp): CatCode {
  const m = clamp(mic, 0.001, 1024);
  if (m <= bp.micS) return 0;
  if (m >= bp.micR) return 2;
  return 1;
}

/* ───────────────────────── reading an MIC panel ───────────────────────── */

export interface PanelRead {
  /** index in DILUTIONS of the first well with no growth at all, -1 when every well grew */
  firstClear: number;
  /** MIC in mg/L read by the strict rule (first well with no visible growth), Infinity when every well grew */
  mic: number;
  /** MIC in mg/L when faint trailing growth is read as inhibition (the end point used for trimethoprim-sulfamethoxazole) */
  micTrailingRule: number;
  /** how the strict result is reported ("<= 0.06", "4", "> 32") */
  report: string;
  /** growth strength per well, 0 clear to 3 heavy, index-matched to the panel window */
  wells: number[];
  /** reading notes raised by the pattern */
  notes: string[];
}

/**
 * Simulate and read one row of a panel. Wells run from startIdx for n dilutions.
 * inoculumLog10 is the deviation from the specified inoculum (+1 = ten times too heavy).
 * trailing adds faint growth for the given number of wells above the true MIC.
 * skipWell, when >= 0, blanks one well inside the growth range to teach the skipped-well rule.
 */
export function readPanel(trueMic: number, startIdx: number, n: number, inoculumLog10 = 0, trailing = 0, skipWell = -1): PanelRead {
  const start = Math.round(clamp(startIdx, 0, DILUTIONS.length - 1));
  const count = Math.round(clamp(n, 2, DILUTIONS.length - start));
  const shift = clamp(inoculumLog10, -2, 2);
  // a heavier inoculum raises the apparent MIC by about one dilution per log10
  const effective = clamp(trueMic * Math.pow(2, shift), DILUTIONS[0], DILUTIONS[DILUTIONS.length - 1]);
  const micIdx = dilutionIndex(effective);
  const wells: number[] = [];
  const notes: string[] = [];
  for (let k = 0; k < count; k++) {
    const i = start + k;
    let g = i < micIdx ? 3 : 0;
    if (g === 3 && i >= micIdx - 1) g = 3;
    if (trailing > 0 && i >= micIdx && i < micIdx + Math.round(clamp(trailing, 0, 4))) g = 1;
    if (skipWell >= 0 && k === Math.round(skipWell) && i < micIdx) g = 0;
    wells.push(g);
  }
  // read: the first well with NO growth at all; faint growth counts as growth
  let firstClear = -1;
  for (let k = 0; k < wells.length; k++) {
    if (wells[k] === 0) {
      const anyGrowthAbove = wells.slice(k + 1).some((g) => g > 0);
      if (!anyGrowthAbove) { firstClear = k; break; }
      notes.push('A clear well sits below further growth: this is a skipped well. One is read through, two or more mean a repeat.');
    }
  }
  // the 80% inhibition end point: the first well whose growth is faint or absent
  let firstFaint = -1;
  for (let k = 0; k < wells.length; k++) if (wells[k] <= 1) { firstFaint = k; break; }
  const micTrailing = firstFaint === -1 ? Infinity : DILUTIONS[start + firstFaint];
  if (firstClear === -1) {
    return { firstClear: -1, mic: Infinity, micTrailingRule: micTrailing, report: '> ' + dilutionLabel(DILUTIONS[start + count - 1]), wells, notes };
  }
  const mic = DILUTIONS[start + firstClear];
  if (trailing > 0) notes.push('Faint growth continues above the true end point. Read strictly as "no growth" the MIC comes out one or two dilutions high; for trimethoprim-sulfamethoxazole the end point is a marked (about 80%) reduction in growth instead, which gives ' + dilutionLabel(micTrailing) + ' mg/L here.');
  if (shift > 0.4) notes.push('The inoculum is heavier than 5 x 10^5 CFU/mL, which raises the apparent MIC: beta-lactams against a beta-lactamase producer shift most.');
  if (shift < -0.4) notes.push('The inoculum is lighter than specified, which lowers the apparent MIC and can turn a resistant isolate susceptible.');
  const report = firstClear === 0 ? '\u2264 ' + dilutionLabel(mic) : dilutionLabel(mic);
  return { firstClear, mic, micTrailingRule: micTrailing, report, wells, notes };
}

/* ───────────────────────── disk zones ───────────────────────── */

/**
 * Teaching model of the zone-MIC relationship: a straight line on a log2 MIC axis,
 * anchored so that the EUCAST MIC and zone breakpoints agree. Not a published regression.
 */
export function zoneFromMic(mic: number, bp: AgentBp): number {
  const m = clamp(mic, DILUTIONS[0], DILUTIONS[DILUTIONS.length - 1]);
  const slope = bp.mic.r > bp.mic.s
    ? (bp.zone.s - bp.zone.r) / (Math.log2(bp.mic.r * 2) - Math.log2(bp.mic.s))
    : 4;
  const z = bp.zone.s - slope * (Math.log2(m) - Math.log2(bp.mic.s));
  return clamp(Math.round(z), 6, 50);
}

export interface ZoneErrors {
  /** deviation from 0.5 McFarland in log10 units (+ = heavier) */
  inoculumLog10?: number;
  /** agar depth in mm (specification 4.0 +/- 0.5) */
  agarMm?: number;
  /** minutes between flooding the plate and applying the disks (specification < 15) */
  delayMin?: number;
  /** incubation hours (specification 16 to 20) */
  hours?: number;
}

export interface ZoneResult { zone: number; shifts: { label: string; mm: number }[]; flags: string[] }

/** Apply the technical errors to a true zone, each in its published direction. */
export function zoneWithErrors(trueZone: number, e: ZoneErrors): ZoneResult {
  const shifts: { label: string; mm: number }[] = [];
  const flags: string[] = [];
  const ino = clamp(e.inoculumLog10 ?? 0, -1, 1);
  if (Math.abs(ino) > 0.05) {
    const mm = -ino * 4;
    shifts.push({ label: ino > 0 ? 'Inoculum heavier than 0.5 McFarland' : 'Inoculum lighter than 0.5 McFarland', mm: Math.round(mm * 10) / 10 });
    if (ino < -0.3) flags.push('Single colonies visible inside the lawn: the inoculum is too light and the test is repeated.');
    if (ino > 0.3) flags.push('A heavy lawn shrinks every zone, and a beta-lactamase producer shrinks further through the inoculum effect.');
  }
  const agar = clamp(e.agarMm ?? 4, 2, 7);
  if (Math.abs(agar - 4) > 0.5) {
    const mm = (4 - agar) * 2;
    shifts.push({ label: 'Agar depth ' + agar.toFixed(1) + ' mm (specification 4.0 \u00b1 0.5)', mm: Math.round(mm * 10) / 10 });
    flags.push(agar > 4.5 ? 'Agar poured too deep: the drug diffuses through more medium and zones shrink.' : 'Agar poured too thin: the drug spreads further and zones enlarge.');
  }
  const delay = clamp(e.delayMin ?? 0, 0, 240);
  if (delay > 15) {
    const mm = -clamp((delay - 15) / 105, 0, 1) * 3;
    shifts.push({ label: 'Disks applied ' + Math.round(delay) + ' min after inoculation', mm: Math.round(mm * 10) / 10 });
    flags.push('Disks go on within 15 min: a 2 h delay shrank control zones by 1 to 3 mm.');
  }
  const hours = clamp(e.hours ?? 18, 6, 48);
  if (hours < 16 || hours > 20) {
    const mm = hours < 16 ? (16 - hours) * 0.8 : -(hours - 20) * 0.5;
    shifts.push({ label: 'Incubation ' + Math.round(hours) + ' h (specification 16 to 20 h)', mm: Math.round(mm * 10) / 10 });
    flags.push(hours < 16 ? 'Short incubation leaves zones larger and hides heteroresistant subpopulations.' : 'Over-incubation lets resistant subpopulations grow into the zone.');
  }
  const total = shifts.reduce((a, s) => a + s.mm, 0);
  return { zone: Math.round(clamp(trueZone + total, 6, 50)), shifts, flags };
}

/* ───────────────────────── why a breakpoint sits where it sits ───────────────────────── */

/**
 * A bimodal log2 MIC distribution: a wild-type peak and a resistant peak.
 * Returns counts per dilution index, deterministic for the same inputs.
 */
export function micDistribution(wildPeakIdx: number, resistantPeakIdx: number, resistantFraction: number, n = 1000): number[] {
  const f = clamp(resistantFraction, 0, 1);
  const wp = clamp(wildPeakIdx, 0, DILUTIONS.length - 1);
  const rp = clamp(resistantPeakIdx, 0, DILUTIONS.length - 1);
  const total0 = clamp(n, 1, 1e6);
  const out = DILUTIONS.map((_, i) => {
    const w = Math.exp(-Math.pow(i - wp, 2) / 2.2) * (1 - f);
    const r = Math.exp(-Math.pow(i - rp, 2) / 3.4) * f;
    return (w + r) * total0;
  });
  const total = out.reduce((a, b) => a + b, 0) || 1;
  return out.map((v) => Math.round((v / total) * total0));
}

/** The ECOFF index: the first dilution above the wild-type peak holding under 1% of the wild-type population. */
export function ecoffIndex(counts: number[], wildPeakIdx: number): number {
  const start = Math.round(clamp(wildPeakIdx, 0, Math.max(0, counts.length - 1)));
  const peak = counts[start] || 1;
  for (let i = start; i < counts.length; i++) if ((counts[i] ?? 0) / peak < 0.01) return i;
  return Math.max(0, counts.length - 1);
}

/** How many isolates of a distribution fall at or below a breakpoint index (the %S the table would give). */
export function percentAtOrBelow(counts: number[], idx: number): number {
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  const upto = counts.slice(0, Math.round(clamp(idx, 0, counts.length - 1)) + 1).reduce((a, b) => a + b, 0);
  return Math.round((upto / total) * 1000) / 10;
}

/**
 * Fraction of the dosing interval during which free drug stays above the MIC,
 * for a one-compartment model after an intravenous dose: fT>MIC.
 */
export function timeAboveMic(peakMgL: number, halfLifeH: number, intervalH: number, mic: number): number {
  const c0 = clamp(peakMgL, 0.01, 1000);
  const t12 = clamp(halfLifeH, 0.1, 48);
  const tau = clamp(intervalH, 0.5, 48);
  const m = clamp(mic, 0.002, 1024);
  if (c0 <= m) return 0;
  const t = (Math.log2(c0 / m) * t12);
  return Math.round(clamp(t / tau, 0, 1) * 1000) / 1000;
}

/** 24 h area under the curve divided by the MIC, the index for fluoroquinolones and glycopeptides. */
export function aucOverMic(auc24: number, mic: number): number {
  const m = clamp(mic, 0.002, 1024);
  return Math.round((clamp(auc24, 0, 10000) / m) * 10) / 10;
}

/** Peak concentration divided by the MIC, the index for aminoglycosides. */
export function peakOverMic(peakMgL: number, mic: number): number {
  const m = clamp(mic, 0.002, 1024);
  return Math.round((clamp(peakMgL, 0, 1000) / m) * 10) / 10;
}

/* ───────────────────────── resistance mechanisms ───────────────────────── */

export type AgentGroup = 'penicillin' | 'amino-pen' | 'bl-inhibitor' | 'ceph3' | 'cefoxitin' | 'carbapenem' | 'aztreonam' | 'fluoroquinolone' | 'aminoglycoside' | 'glycopeptide' | 'macrolide' | 'clindamycin' | 'polymyxin' | 'new-bli';

export const AGENT_GROUP_LABEL: Record<AgentGroup, string> = {
  penicillin: 'Benzylpenicillin / oxacillin',
  'amino-pen': 'Ampicillin / amoxicillin',
  'bl-inhibitor': 'Amoxicillin-clavulanate, piperacillin-tazobactam',
  ceph3: 'Ceftriaxone, ceftazidime',
  cefoxitin: 'Cefoxitin',
  carbapenem: 'Meropenem, ertapenem',
  aztreonam: 'Aztreonam',
  fluoroquinolone: 'Ciprofloxacin, levofloxacin',
  aminoglycoside: 'Gentamicin, amikacin',
  glycopeptide: 'Vancomycin, teicoplanin',
  macrolide: 'Erythromycin',
  clindamycin: 'Clindamycin',
  polymyxin: 'Colistin',
  'new-bli': 'Ceftazidime-avibactam, aztreonam-avibactam, cefiderocol',
};

export interface Mechanism {
  id: string;
  name: string;
  /** one-line statement of what the mechanism does */
  action: string;
  /** where it sits on the drawn cell */
  site: 'enzyme' | 'target' | 'porin' | 'pump' | 'ribosome';
  /** expected category per agent group */
  profile: Partial<Record<AgentGroup, CatCode>>;
  /** the bench test that shows it */
  test: string;
  /** what stays active */
  keeps: string[];
  /** infection control or reporting action */
  action2: string;
  src: string[];
}

export const MECHANISMS: Mechanism[] = [
  {
    id: 'esbl', name: 'Extended-spectrum beta-lactamase (ESBL)',
    action: 'A plasmid-borne class A enzyme (TEM, SHV, CTX-M) that hydrolyses penicillins, oxyimino-cephalosporins and aztreonam, and is inhibited by clavulanate.',
    site: 'enzyme',
    profile: { 'amino-pen': 2, ceph3: 2, aztreonam: 2, cefoxitin: 0, carbapenem: 0, 'bl-inhibitor': 1, 'new-bli': 0 },
    test: 'Cephalosporin zone or MIC restored by clavulanate (combination disk or double-disk synergy). Since the cephalosporin breakpoints were lowered this is an epidemiological test, not a reporting test.',
    keeps: ['Carbapenems', 'Ceftazidime-avibactam', 'Cefoxitin is often unaffected, but is not a treatment'],
    action2: 'Report the cephalosporins as tested. Detection is for infection control and public health.',
    src: ['as-eucast-bp', 'as-lbl-avycaz'],
  },
  {
    id: 'ampc', name: 'AmpC cephalosporinase',
    action: 'A chromosomal (inducible) or plasmid-borne class C enzyme giving resistance to cefoxitin, most penicillins and beta-lactamase inhibitor combinations, and derepressible on therapy.',
    site: 'enzyme',
    profile: { 'amino-pen': 2, cefoxitin: 2, 'bl-inhibitor': 2, ceph3: 1, carbapenem: 0, aztreonam: 1, 'new-bli': 0 },
    test: 'Cefoxitin resistance with clavulanate showing no synergy is the clue; an isolate "initially susceptible to these agents may become resistant upon therapy", so a repeat isolate on a cephalosporin is retested.',
    keeps: ['Carbapenems', 'Cefepime (stable to AmpC)', 'Ceftazidime-avibactam'],
    action2: 'For the inducible chromosomal organisms, comment that a third-generation cephalosporin may fail during treatment even when it tests susceptible.',
    src: ['as-ampc'],
  },
  {
    id: 'kpc', name: 'KPC carbapenemase (class A)',
    action: 'A serine carbapenemase that hydrolyses carbapenems as well as cephalosporins, and is inhibited by avibactam and vaborbactam.',
    site: 'enzyme',
    profile: { 'amino-pen': 2, ceph3: 2, 'bl-inhibitor': 2, carbapenem: 2, aztreonam: 2, 'new-bli': 0 },
    test: 'Meropenem screen (MIC >0.125 mg/L or zone <28 mm), then mCIM, lateral flow or PCR.',
    keeps: ['Ceftazidime-avibactam', 'Aztreonam-avibactam', 'Cefiderocol'],
    action2: 'Carbapenemase-producing Enterobacterales: alert infection prevention the same day and notify as required locally.',
    src: ['as-eucast-bp', 'as-mcim', 'as-lbl-avycaz'],
  },
  {
    id: 'mbl', name: 'Metallo-beta-lactamase (NDM, VIM, IMP; class B)',
    action: 'A zinc-dependent carbapenemase that hydrolyses penicillins, cephalosporins and carbapenems but not aztreonam, and is not inhibited by avibactam.',
    site: 'enzyme',
    profile: { 'amino-pen': 2, ceph3: 2, 'bl-inhibitor': 2, carbapenem: 2, aztreonam: 0, 'new-bli': 1 },
    test: 'Meropenem screen, then mCIM (with the EDTA variant) or lateral flow or PCR naming the enzyme.',
    keeps: ['Aztreonam-avibactam (aztreonam is "stable to class B beta-lactamase enzymes")', 'Cefiderocol'],
    action2: 'Name the enzyme on the report: ceftazidime-avibactam "is not active against bacteria that produce metallo-beta lactamases".',
    src: ['as-lbl-emblaveo', 'as-lbl-avycaz', 'as-carba5'],
  },
  {
    id: 'oxa48', name: 'OXA-48-like carbapenemase (class D)',
    action: 'A serine carbapenemase with weak carbapenem hydrolysis, so carbapenem MICs may stay below the clinical breakpoint while the enzyme is present.',
    site: 'enzyme',
    profile: { 'amino-pen': 2, 'bl-inhibitor': 2, ceph3: 1, carbapenem: 1, aztreonam: 1, 'new-bli': 0 },
    test: 'This is the classic screen-positive, breakpoint-susceptible isolate: the meropenem screen at >0.125 mg/L catches it, then lateral flow or PCR.',
    keeps: ['Ceftazidime-avibactam', 'Cefiderocol'],
    action2: 'The reason the screening cut-off sits far below the clinical breakpoint. Confirm before calling an isolate carbapenemase-negative.',
    src: ['as-eucast-bp', 'as-carba5'],
  },
  {
    id: 'porin', name: 'Porin loss with a weak enzyme',
    action: 'Loss of an outer membrane porin (OmpK35/36, OprD) plus an ESBL or AmpC raises carbapenem MICs without any carbapenemase.',
    site: 'porin',
    profile: { 'amino-pen': 2, ceph3: 2, 'bl-inhibitor': 2, carbapenem: 1, aztreonam: 2, 'new-bli': 0 },
    test: 'Carbapenem resistance with a negative mCIM and negative lateral flow and PCR. Ertapenem rises first and furthest.',
    keeps: ['Often ceftazidime-avibactam, though inhibitor combinations "may not have activity" where efflux or porin mutations dominate'],
    action2: 'Report as tested; this isolate is not a carbapenemase producer and does not trigger the same infection-control pathway.',
    src: ['as-ampc', 'as-lbl-avycaz'],
  },
  {
    id: 'mecA', name: 'mecA / mecC and PBP2a',
    action: 'An additional penicillin-binding protein with low affinity for almost every beta-lactam, so cell wall synthesis continues while the drug is present.',
    site: 'target',
    profile: { penicillin: 2, 'amino-pen': 2, 'bl-inhibitor': 2, ceph3: 2, cefoxitin: 2, carbapenem: 2, glycopeptide: 0 },
    test: 'Cefoxitin 30 µg screen (S. aureus S >= 22 mm), which is "a better inducer of the mecA gene" than oxacillin; confirm with PBP2a detection or mecA/mecC PCR.',
    keeps: ['Ceftaroline and ceftobiprole, which bind PBP2a', 'Vancomycin', 'Non-beta-lactam agents as tested'],
    action2: 'Report every other penicillin, cephalosporin, inhibitor combination and carbapenem as resistant whatever the plate shows.',
    src: ['as-cdc-mrsa', 'as-eucast-sau'],
  },
  {
    id: 'vanA', name: 'vanA / vanB peptidoglycan remodelling',
    action: 'The terminal D-alanyl-D-alanine of the peptidoglycan precursor is replaced by D-alanyl-D-lactate, so the glycopeptide no longer binds.',
    site: 'target',
    profile: { glycopeptide: 2, 'amino-pen': 1, aminoglycoside: 1 },
    test: 'Vancomycin 5 µg disk (S >= 12 mm for E. faecalis and E. faecium) with teicoplanin: "vanB is often associated with variable resistance to vancomycin and preserved susceptibility to teicoplanin", while vanA gives resistance to both.',
    keeps: ['Linezolid (unless optrA is present)', 'Daptomycin', 'Teicoplanin in many vanB isolates'],
    action2: 'Vancomycin-variable enterococci "harbor the vanA gene but display phenotypic susceptibility" and "may be missed by routine phenotypic susceptibility testing": in an outbreak, screen genotypically.',
    src: ['as-eucast-ecc', 'as-vve'],
  },
  {
    id: 'erm', name: 'erm ribosomal methylation (inducible or constitutive)',
    action: 'Methylation of the 23S rRNA binding site gives cross-resistance to macrolides, lincosamides and streptogramin B. Expression may be inducible, so clindamycin tests susceptible until the macrolide induces it.',
    site: 'ribosome',
    profile: { macrolide: 2, clindamycin: 1 },
    test: 'D-test: erythromycin 15 µg and clindamycin 2 µg disks 26 to 28 mm apart on unsupplemented Mueller-Hinton, 16 to 18 h at 35 °C; "flattening or blunting of the clindamycin zone" on the side facing the erythromycin disk is positive.',
    keeps: ['Clindamycin only when the D-test is negative and the mechanism is efflux'],
    action2: 'A positive D-test is reported as clindamycin resistant, or as susceptible with a comment that inducible resistance may emerge during treatment.',
    src: ['as-dtest'],
  },
  {
    id: 'msr', name: 'msrA efflux (macrolide only)',
    action: 'An ATP-binding efflux pump that removes macrolides but not lincosamides, giving erythromycin resistance with true clindamycin susceptibility.',
    site: 'pump',
    profile: { macrolide: 2, clindamycin: 0 },
    test: 'D-test negative: the clindamycin zone stays circular beside an erythromycin-resistant isolate. No positive test occurred among msrA-only isolates in the derivation study.',
    keeps: ['Clindamycin'],
    action2: 'Report clindamycin as susceptible; this is the phenotype the D-test exists to separate from inducible erm.',
    src: ['as-dtest'],
  },
  {
    id: 'ame', name: 'Aminoglycoside-modifying enzymes and 16S methylases',
    action: 'Acetyl-, phospho- and nucleotidyl-transferases modify specific aminoglycosides; 16S rRNA methyltransferases methylate G1405 in the ribosome and knock out the whole class.',
    site: 'enzyme',
    profile: { aminoglycoside: 2 },
    test: 'The pattern across agents is the clue: AAC(3) enzymes "show high activity against gentamicin, tobramycin, and sisomicin but weak activity against amikacin", AAC(6\u2032)-Ib hits amikacin, and ANT(2\u2033)-Ia "efficiently modifies gentamicin and tobramycin". In enterococci the high-level screens settle synergy: gentamicin 30 µg zone <8 mm or MIC >128 mg/L, streptomycin 300 µg zone <14 mm or MIC >512 mg/L.',
    keeps: ['Amikacin against some modifying enzymes', 'Nothing in the class when a G1405 methylase is present'],
    action2: 'A high-level aminoglycoside screen answers one question only: whether a cell-wall agent plus an aminoglycoside will be synergistic.',
    src: ['as-amg', 'as-eucast-ecc'],
  },
  {
    id: 'qrdr', name: 'Quinolone target mutations and plasmid-mediated quinolone resistance',
    action: 'Stepwise mutations in "the quinolone resistance determining region (QRDR) of GyrA and ParC" raise MICs; plasmid determinants add a small increment on top.',
    site: 'target',
    profile: { fluoroquinolone: 2 },
    test: 'Phenotype only in routine work. Qnr proteins "protect the target enzymes from quinolone action", aac(6\u2032)-Ib-cr acetylates ciprofloxacin and norfloxacin, and QepA and OqxAB pump them out; in an E. coli background these raised the ciprofloxacin MIC from 0.008 to 0.25 mg/L, about 32-fold, and "all provide a decrease in susceptibility that does not reach the clinical breakpoint".',
    keeps: ['Non-quinolone classes as tested'],
    action2: 'The point for the bench: a low but non-wild-type ciprofloxacin MIC is a warning, because plasmid-mediated resistance "promotes the selection of mutational high-level resistance".',
    src: ['as-hooper'],
  },
  {
    id: 'mcr', name: 'mcr-mediated colistin resistance',
    action: 'A plasmid-borne phosphoethanolamine transferase that adds phosphoethanolamine to lipid A, so polymyxins bind less well.',
    site: 'target',
    profile: { polymyxin: 2 },
    test: 'Broth microdilution only. EUCAST has a standing warning about "the failure of colistin gradient tests to provide the correct MIC", issued July 2016 and extended 1 April 2025.',
    keeps: ['Agents outside the polymyxin class, as tested'],
    action2: 'mcr-1 was "the first plasmid-mediated polymyxin resistance mechanism" and conjugated at 10^-1 to 10^-3 per recipient cell: a transferable result, so tell infection prevention.',
    src: ['as-mcr1', 'as-eucast-warn'],
  },
];

export const MECHANISM: Record<string, Mechanism> = Object.fromEntries(MECHANISMS.map((m) => [m.id, m]));

/** Score a learner's mechanism answer: 1 right, 0 wrong. */
export function mechanismScore(answerId: string, truthId: string): number {
  return answerId === truthId ? 1 : 0;
}

/** How well a reported profile fits a mechanism: fraction of the mechanism's own expectations met. */
export function profileFit(profile: Partial<Record<AgentGroup, CatCode>>, m: Mechanism): number {
  const keys = Object.keys(m.profile) as AgentGroup[];
  const seen = keys.filter((k) => profile[k] !== undefined);
  if (!seen.length) return 0;
  const hits = seen.filter((k) => profile[k] === m.profile[k]).length;
  return Math.round((hits / seen.length) * 100) / 100;
}

/* ───────────────────────── confirmatory tests ───────────────────────── */

/** mCIM zone to result: 0 negative (>= 19 mm), 1 indeterminate (16 to 18 mm), 2 positive (6 to 15 mm). */
export function mcimResult(zoneMm: number): number {
  const z = clamp(zoneMm, 6, 40);
  if (z <= 15) return 2;
  if (z <= 18) return 1;
  return 0;
}

/** High-level gentamicin screen in enterococci: 1 = screen positive (zone < 8 mm with a 30 µg disk). */
export function hlarGentamicin(zoneMm: number): number {
  return clamp(zoneMm, 0, 40) < 8 ? 1 : 0;
}

/** High-level streptomycin screen in enterococci: 1 = screen positive (zone < 14 mm with a 300 µg disk). */
export function hlarStreptomycin(zoneMm: number): number {
  return clamp(zoneMm, 0, 40) < 14 ? 1 : 0;
}

/** Carbapenemase screen in Enterobacterales: 1 = screen positive (meropenem MIC > 0.125 mg/L). */
export function carbapenemaseScreenMic(mic: number): number {
  return clamp(mic, 0.002, 1024) > 0.125 ? 1 : 0;
}

/** Carbapenemase screen by disk: 1 = screen positive (meropenem 10 µg zone < 28 mm). */
export function carbapenemaseScreenZone(zoneMm: number): number {
  return clamp(zoneMm, 6, 50) < 28 ? 1 : 0;
}

export type DtestGenotype = 'erm-inducible' | 'erm-constitutive' | 'msr' | 'none';
export interface DtestResult {
  eryZone: number;
  cliZone: number;
  /** 0 = no D, 1 = D-zone (inducible), 2 = constitutive (no clindamycin zone) */
  pattern: 0 | 1 | 2;
  report: string;
}

/** The D-test disk pair, with EUCAST S. aureus cut-offs (erythromycin S >= 21 mm, clindamycin S >= 22 mm). */
export function dTest(g: DtestGenotype): DtestResult {
  if (g === 'none') return { eryZone: 26, cliZone: 27, pattern: 0, report: 'Erythromycin and clindamycin both susceptible: report both as tested.' };
  if (g === 'msr') return { eryZone: 12, cliZone: 26, pattern: 0, report: 'Erythromycin resistant, clindamycin susceptible with a circular zone: efflux (msrA). Report clindamycin susceptible.' };
  if (g === 'erm-constitutive') return { eryZone: 6, cliZone: 6, pattern: 2, report: 'Growth up to both disks: constitutive MLSb resistance. Report clindamycin resistant; no D-test is needed.' };
  return { eryZone: 11, cliZone: 24, pattern: 1, report: 'Clindamycin zone blunted on the side facing the erythromycin disk: inducible MLSb. Report clindamycin resistant, or susceptible with an inducible-resistance comment.' };
}

/* ───────────────────────── reporting rules ───────────────────────── */

export type ReportAction = 'release' | 'cascade' | 'suppress';
export interface ReportRule { action: ReportAction; why: string; src: string[] }

export interface ReportCase {
  organism: string;
  specimen: 'urine' | 'blood' | 'wound' | 'sputum' | 'csf';
  /** agent key with its tested category */
  panel: { agent: string; cat: CatCode }[];
}

/**
 * The rule-based answer for one agent on one organism and specimen.
 * Suppression reasons are the published ones: an expected resistant phenotype, an agent that
 * fails in vivo whatever the plate shows, or a urine-only breakpoint used outside the bladder.
 */
export function reportRule(organism: string, agent: string, specimen: ReportCase['specimen'], cat: CatCode): ReportRule {
  const o = organism.toLowerCase();
  const a = agent.toLowerCase();
  const urineOnly = ['nitrofurantoin', 'fosfomycin', 'pivmecillinam', 'norfloxacin', 'trimethoprim'];
  if (urineOnly.some((u) => a.includes(u)) && specimen !== 'urine') {
    return { action: 'suppress', why: 'The breakpoint is valid for uncomplicated urinary tract infection only, so the category cannot be applied to this specimen.', src: ['as-eucast-bp'] };
  }
  if (o.includes('enterococ') && (a.includes('cef') || a.includes('ceftriaxone') || a.includes('cephalexin'))) {
    return { action: 'suppress', why: 'EUCAST publishes no cephalosporin breakpoint for Enterococcus: the genus is an expected resistant phenotype and a zone on the plate means nothing.', src: ['as-eucast-ecc', 'as-eucast-exp'] };
  }
  if (o.includes('enterococ') && (a.includes('gentamicin') || a.includes('amikacin')) && !a.includes('high')) {
    return { action: 'suppress', why: 'An aminoglycoside alone does not treat an enterococcal infection; only the high-level screen is reported, and only to answer whether a cell-wall agent plus an aminoglycoside would be synergistic.', src: ['as-eucast-ecc'] };
  }
  if (o.includes('mrsa') || o.includes('methicillin-resistant')) {
    const betaLactam = ['penicillin', 'oxacillin', 'amoxicillin', 'ampicillin', 'piperacillin', 'ceftriaxone', 'cefazolin', 'cefuroxime', 'meropenem', 'ertapenem', 'imipenem'];
    if (betaLactam.some((b) => a.includes(b))) {
      return { action: 'suppress', why: 'PBP2a has low affinity for nearly every beta-lactam, so a methicillin-resistant isolate is reported resistant to all of them whatever the plate shows; ceftaroline and ceftobiprole are the exceptions.', src: ['as-cdc-mrsa'] };
    }
  }
  if (o.includes('stenotrophomonas') && (a.includes('meropenem') || a.includes('imipenem') || a.includes('ertapenem'))) {
    return { action: 'suppress', why: 'Carbapenem resistance is an expected phenotype for Stenotrophomonas maltophilia: a susceptible result contradicts the expected phenotype and is confirmed, not released.', src: ['as-eucast-exp'] };
  }
  const broad = ['meropenem', 'ertapenem', 'imipenem', 'piperacillin-tazobactam', 'ceftazidime-avibactam', 'cefiderocol', 'colistin', 'linezolid', 'daptomycin', 'vancomycin'];
  if (broad.some((b) => a.includes(b))) {
    return { action: 'cascade', why: 'A reserve agent: released only when the narrower agents on the panel are resistant, so that the first thing the clinician sees is the narrowest drug that works.', src: ['as-nudge', 'as-cascade'] };
  }
  return { action: 'release', why: cat === 2 ? 'A first-line agent on this panel: release the result, resistant as tested.' : 'A first-line agent for this organism and specimen: release it.', src: ['as-abgm-spec'] };
}

/** Expected-resistance verification: 0 plausible, 1 unusual (repeat), 2 impossible (confirm before release). */
export function verifyResult(organism: string, agent: string, cat: CatCode): number {
  const o = organism.toLowerCase();
  const a = agent.toLowerCase();
  if (o.includes('staphylococcus aureus') && a.includes('vancomycin') && cat === 2) return 2;
  if (o.includes('stenotrophomonas') && a.includes('meropenem') && cat === 0) return 2;
  if (o.includes('enterococ') && a.includes('ceftriaxone') && cat === 0) return 2;
  if (o.includes('klebsiella') && a.includes('ampicillin') && cat === 0) return 2;
  if (o.includes('streptococcus pyogenes') && a.includes('penicillin') && cat === 2) return 2;
  if (o.includes('escherichia coli') && a.includes('colistin') && cat === 2) return 1;
  if (o.includes('enterobacter') && a.includes('cefoxitin') && cat === 0) return 1;
  if (o.includes('escherichia coli') && a.includes('meropenem') && cat === 2) return 1;
  return 0;
}

/* ───────────────────────── the cumulative antibiogram ───────────────────────── */

export interface Isolate {
  patient: string;
  organism: string;
  /** day of the year, used to pick the first isolate per patient */
  day: number;
  specimen: 'urine' | 'blood' | 'wound' | 'sputum' | 'csf';
  /** category for the agent being counted */
  cat: CatCode;
  /** collected as part of a surveillance programme rather than for diagnosis */
  surveillance?: boolean;
}

export interface AntibiogramOptions {
  /** keep only the first isolate of that organism per patient per period */
  dedupe: boolean;
  /** drop surveillance isolates */
  excludeSurveillance: boolean;
  /** count EUCAST "susceptible, increased exposure" with S (EUCAST practice) or exclude it (CLSI practice) */
  countIwithS: boolean;
  /** the minimum number of isolates before a percentage is published */
  minIsolates: number;
}

export interface AntibiogramResult {
  n: number;
  susceptible: number;
  percent: number;
  reportable: boolean;
  dropped: { duplicates: number; surveillance: number };
  note: string;
}

/** Build one cell of a cumulative antibiogram under the rules the user has switched on. */
export function antibiogram(isolates: Isolate[], opt: AntibiogramOptions): AntibiogramResult {
  let rows = [...isolates];
  const before = rows.length;
  let surveillanceDropped = 0;
  if (opt.excludeSurveillance) {
    const kept = rows.filter((r) => !r.surveillance);
    surveillanceDropped = rows.length - kept.length;
    rows = kept;
  }
  let duplicates = 0;
  if (opt.dedupe) {
    const seen = new Set<string>();
    const kept: Isolate[] = [];
    for (const r of [...rows].sort((x, y) => x.day - y.day)) {
      const key = r.patient + '|' + r.organism;
      if (seen.has(key)) { duplicates++; continue; }
      seen.add(key);
      kept.push(r);
    }
    rows = kept;
  }
  const counted = opt.countIwithS ? rows : rows.filter((r) => r.cat !== 1);
  const n = counted.length;
  const susceptible = counted.filter((r) => (opt.countIwithS ? r.cat !== 2 : r.cat === 0)).length;
  const percent = n ? Math.round((susceptible / n) * 1000) / 10 : 0;
  const reportable = n >= opt.minIsolates;
  const note = !reportable
    ? 'Fewer than ' + opt.minIsolates + ' isolates: publish no percentage, or extend the period until the count is reached.'
    : opt.countIwithS
      ? 'EUCAST practice: S and susceptible-increased-exposure are combined for %S.'
      : 'CLSI practice: only S counts; I and SDD are excluded from both numerator and denominator.';
  return { n, susceptible, percent, reportable, dropped: { duplicates, surveillance: surveillanceDropped }, note: note + ' (' + before + ' isolates before the rules)' };
}

/** Deterministic isolate stream for the antibiogram tool: same inputs, same table. */
export function isolateStream(seed: number, n: number, organism: string, trueSusceptible: number): Isolate[] {
  let s = Math.round(clamp(seed, 1, 99999));
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const out: Isolate[] = [];
  const count = Math.round(clamp(n, 1, 400));
  const pS = clamp(trueSusceptible, 0, 1);
  const specimens: Isolate['specimen'][] = ['urine', 'blood', 'wound', 'sputum'];
  for (let i = 0; i < count; i++) {
    // a few patients contribute repeat isolates, which is what deduplication removes
    const patient = 'P' + String(1 + Math.floor(rnd() * Math.max(1, count * 0.7)));
    const u = rnd();
    const cat: CatCode = u < pS ? 0 : u < pS + 0.08 ? 1 : 2;
    out.push({ patient, organism, day: 1 + Math.floor(rnd() * 364), specimen: specimens[Math.floor(rnd() * specimens.length)], cat, surveillance: rnd() < 0.1 });
  }
  return out;
}

/** Cascade simulation: how many broad-agent results reach the clinician under a given cascade. */
export function cascadeRun(isolates: Isolate[], narrowSusceptibleFraction: number): { released: number; held: number; percentHeld: number } {
  const f = clamp(narrowSusceptibleFraction, 0, 1);
  const total = isolates.length || 1;
  const held = Math.round(total * f);
  const released = total - held;
  return { released, held, percentHeld: Math.round((held / total) * 1000) / 10 };
}

/* ───────────────────────── self-tests ───────────────────────── */

export const TESTS: SelfTest[] = [
  ['Meropenem MIC 2 mg/L, Enterobacterales: S (EUCAST v16.1 S <=2, R >8)', micCategory(2, { s: 2, r: 8 }), 0, 0],
  ['Meropenem MIC 4 mg/L, Enterobacterales: I, susceptible increased exposure', micCategory(4, { s: 2, r: 8 }), 1, 0],
  ['Meropenem MIC 16 mg/L, Enterobacterales: R', micCategory(16, { s: 2, r: 8 }), 2, 0],
  ['Ciprofloxacin MIC 0.5 mg/L, P. aeruginosa: I, not S (the old app called it susceptible)', micCategory(0.5, { s: 0.001, r: 0.5 }), 1, 0],
  ['Vancomycin MIC 8 mg/L, Enterococcus: R, EUCAST has no intermediate band', micCategory(8, { s: 4, r: 4 }), 2, 0],
  ['Nitrofurantoin MIC 64 mg/L, E. coli uncomplicated UTI: S at the single cut-off', micCategory(64, { s: 64, r: 64 }), 0, 0],
  ['Ceftriaxone zone 26 mm, Enterobacterales: I (S >=27, R <24)', zoneCategory(26, { s: 27, r: 24 }), 1, 0],
  ['Ceftriaxone zone 23 mm, Enterobacterales: R', zoneCategory(23, { s: 27, r: 24 }), 2, 0],
  ['Gentamicin zone 17 mm, Enterobacterales: S at the single cut-off', zoneCategory(17, { s: 17, r: 17 }), 0, 0],
  ['Essential agreement: strip 0.38 rounds to 0.5 against reference 0.25 mg/L', essentialAgreement(nextDilutionUp(0.38), 0.25), 1, 0],
  ['Essential agreement fails at two dilutions: 2 mg/L against 0.5 mg/L', essentialAgreement(2, 0.5), 0, 0],
  ['Gradient strip reading of 0.38 mg/L is reported as the next dilution up', nextDilutionUp(0.38), 0.5, 0],
  ['Very major error: reference resistant reported susceptible', errorGrade(2, 0), 3, 0],
  ['Panel read: two wells of trailing growth read strictly give 16 mg/L, two dilutions high', readPanel(4, 6, 8, 0, 2).mic, 16, 0],
  ['Panel read: the 80% inhibition end point recovers the true 4 mg/L through the same trailing', readPanel(4, 6, 8, 0, 2).micTrailingRule, 4, 0],
  ['Panel read: inoculum ten times too heavy reads one dilution high (4 to 8 mg/L)', readPanel(4, 6, 8, 1, 0).mic, 8, 0],
  ['Carbapenemase screen: meropenem MIC 0.25 mg/L is screen positive though clinically susceptible', carbapenemaseScreenMic(0.25), 1, 0],
  ['mCIM zone 12 mm: carbapenemase positive (6 to 15 mm)', mcimResult(12), 2, 0],
  ['mCIM zone 17 mm: indeterminate (16 to 18 mm)', mcimResult(17), 1, 0],
  ['High-level gentamicin screen, zone 7 mm: positive, no aminoglycoside synergy', hlarGentamicin(7), 1, 0],
  ['Antibiogram: 40 isolates, 30 susceptible, no duplicates, EUCAST %S', antibiogram(Array.from({ length: 40 }, (_, i) => ({ patient: 'P' + i, organism: 'E. coli', day: i + 1, specimen: 'urine' as const, cat: (i < 30 ? 0 : 2) as CatCode })), { dedupe: true, excludeSurveillance: true, countIwithS: true, minIsolates: 30 }).percent, 75, 0],
  ['Antibiogram: 20 isolates is under the 30-isolate minimum, so not reportable', antibiogram(Array.from({ length: 20 }, (_, i) => ({ patient: 'P' + i, organism: 'E. coli', day: i + 1, specimen: 'urine' as const, cat: 0 as CatCode })), { dedupe: true, excludeSurveillance: true, countIwithS: true, minIsolates: 30 }).reportable ? 1 : 0, 0, 0],
  ['Deduplication: 3 isolates from one patient count once', antibiogram([{ patient: 'A', organism: 'E. coli', day: 1, specimen: 'urine', cat: 0 }, { patient: 'A', organism: 'E. coli', day: 40, specimen: 'urine', cat: 2 }, { patient: 'A', organism: 'E. coli', day: 80, specimen: 'urine', cat: 2 }], { dedupe: true, excludeSurveillance: true, countIwithS: true, minIsolates: 1 }).n, 1, 0],
  ['Time above MIC: peak 32 mg/L, half-life 1 h, 8 h interval, MIC 2 mg/L gives 50% of the interval', timeAboveMic(32, 1, 8, 2), 0.5, 0.001],
  ['AUC/MIC: AUC24 of 400 against an MIC of 1 mg/L', aucOverMic(400, 1), 400, 0],
  ['Verification: vancomycin-resistant S. aureus is impossible until confirmed', verifyResult('Staphylococcus aureus', 'vancomycin', 2), 2, 0],
  ['Verification: carbapenem-susceptible Stenotrophomonas contradicts the expected phenotype', verifyResult('Stenotrophomonas maltophilia', 'meropenem', 0), 2, 0],
];
