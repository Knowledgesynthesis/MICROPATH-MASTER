/**
 * Bench arithmetic for the `found` domain: calibrated-loop colony counts, sputum quality
 * grading, paediatric blood-culture volume, quadrant-streak dilution, turnaround timelines
 * and quality-control run rules. Pure functions, no React.
 *
 * Every number a tool shows traces to /mnt/project-files/micropath-work/verified-found.md.
 */
import type { SelfTest } from './types';

/* ═══════════════════════ calibrated loops and colony counts ═══════════════════════ */

export interface Loop { id: string; label: string; ml: number; short: string }

/** Loop volumes named in UK SMI B 41 issue 8.8 (2025), plus the 100 µL spread plate. */
export const LOOPS: Loop[] = [
  { id: 'l1', label: '1 µL calibrated loop (0.001 mL)', short: '1 µL', ml: 0.001 },
  { id: 'l2', label: '2 µL calibrated loop (0.002 mL)', short: '2 µL', ml: 0.002 },
  { id: 'l10', label: '10 µL calibrated loop (0.01 mL)', short: '10 µL', ml: 0.01 },
  { id: 'l100', label: '100 µL spread plate (0.1 mL)', short: '100 µL', ml: 0.1 },
];

/**
 * CFU/mL = colonies counted x dilution factor / volume plated (mL).
 * A 1 µL loop makes one colony worth 1000 CFU/mL.
 */
export function cfuPerMl(colonies: number, loopMl: number, dilution = 1): number {
  const c = Math.max(0, Math.floor(colonies || 0));
  const v = loopMl > 0 ? loopMl : 0.001;
  const d = Math.max(1, dilution || 1);
  return (c * d) / v;
}

/** How many colonies a given CFU/mL would put on the plate with this loop. */
export function coloniesFor(cfu: number, loopMl: number): number {
  const v = loopMl > 0 ? loopMl : 0.001;
  return Math.round(Math.max(0, cfu || 0) * v);
}

/** Power-of-ten band the laboratory reports, as a log10 integer (clamped 0-9). */
export function log10Band(cfu: number): number {
  if (!(cfu > 0)) return 0;
  return Math.min(9, Math.max(0, Math.floor(Math.log10(cfu))));
}

/** "1 x 10^5 CFU/mL" style text, rounded the way a report reads. */
export function cfuText(cfu: number): string {
  if (!(cfu > 0)) return 'no growth';
  if (cfu < 1000) return `${Math.round(cfu)} CFU/mL`;
  const e = log10Band(cfu);
  const m = cfu / 10 ** e;
  if (m >= 9.5) return `1 x 10^${e + 1} CFU/mL`;
  return `${Math.round(m)} x 10^${e} CFU/mL`;
}

export interface UrineBand { key: string; label: string; tone: 'ok' | 'warn' | 'stop' | 'info'; note: string }

/**
 * Where a urine count sits against the thresholds in use. Thresholds differ by collection
 * method and by guideline: see verified-found.md (`varies`). `clin` owns the interpretation.
 */
export function urineBand(cfu: number, route: 'clean' | 'catheter' | 'spa'): UrineBand {
  if (route === 'spa') {
    return cfu > 0
      ? { key: 'spa-pos', label: 'Any growth counts', tone: 'stop', note: 'Suprapubic aspirate: any colony count of a single uropathogen is significant, because the bladder urine it samples is sterile.' }
      : { key: 'spa-neg', label: 'No growth', tone: 'ok', note: 'Suprapubic aspirate with no growth excludes bacteriuria at the time of collection.' };
  }
  if (route === 'catheter') {
    if (cfu >= 5e4) return { key: 'cath-hi', label: '>= 5 x 10^4 CFU/mL', tone: 'stop', note: 'Catheter specimen at or above 5 x 10^4 CFU/mL of a single uropathogen: the paediatric diagnostic threshold.' };
    if (cfu >= 1e4) return { key: 'cath-mid', label: '10^4 to 5 x 10^4 CFU/mL', tone: 'warn', note: 'Possible urinary tract infection on the institutional pathway: report the count and the organism, and let pyuria and symptoms decide.' };
    return { key: 'cath-lo', label: '< 10^4 CFU/mL', tone: 'info', note: 'Below the catheter threshold. Report the count rather than calling it negative: a treated or very dilute urine can read low.' };
  }
  if (cfu >= 1e5) return { key: 'cc-hi', label: '>= 10^5 CFU/mL', tone: 'stop', note: 'Clean catch at or above 10^5 CFU/mL of a single uropathogen is the classic diagnostic count.' };
  if (cfu >= 1e4) return { key: 'cc-mid', label: '10^4 to 10^5 CFU/mL', tone: 'warn', note: 'Below the clean-catch threshold but not nothing: a single predominant uropathogen with pyuria and symptoms can still be infection.' };
  if (cfu >= 1e2) return { key: 'cc-lo', label: '10^2 to 10^4 CFU/mL', tone: 'info', note: 'In a symptomatic woman a single isolate as low as 10^2 CFU/mL in voided urine may be a urinary tract infection; in a screening urine this is not a report of infection.' };
  return { key: 'cc-neg', label: '< 10^2 CFU/mL', tone: 'ok', note: 'No significant growth.' };
}

/* ═══════════════════════ sputum and specimen quality ═══════════════════════ */

/** White cells per squamous epithelial cell, read on a Gram film at x100. Never divides by zero. */
export function sputumRatio(squamous: number, polymorphs: number): number {
  const s = Math.max(0, Math.floor(squamous || 0));
  const p = Math.max(0, Math.floor(polymorphs || 0));
  return p / Math.max(1, s);
}

/**
 * 2 = process, 1 = process with a comment, 0 = reject as salivary.
 * UK SMI B 57: a ratio below 2:1 white cells to squamous cells may be rejected as salivary.
 * Specimens from immunocompromised, neutropenic or intubated patients are never rejected on quality.
 */
export function sputumGrade(squamous: number, polymorphs: number, protectedHost = false): 0 | 1 | 2 {
  const s = Math.max(0, Math.floor(squamous || 0));
  const p = Math.max(0, Math.floor(polymorphs || 0));
  const r = sputumRatio(s, p);
  if (protectedHost) return r >= 2 && s < 10 ? 2 : 1;
  if (r < 2 && s >= 10) return 0;
  if (s < 10 && r >= 2 && p >= 25) return 2;
  if (r >= 2) return s < 10 ? 2 : 1;
  return 1;
}

export const SPUTUM_VERDICT: Record<number, { title: string; tone: 'ok' | 'warn' | 'stop'; report: string }> = {
  2: { title: 'Process: lower respiratory tract material', tone: 'ok', report: 'Culture reported with the organisms grown.' },
  1: { title: 'Process, but add a quality comment', tone: 'warn', report: 'Specimen quality limits interpretation. Report with a comment and read the culture against the Gram film.' },
  0: { title: 'Reject as salivary', tone: 'stop', report: 'Poor quality specimen/salivary specimen received. Please repeat if clinically indicated.' },
};

/* ═══════════════════════ blood culture volume ═══════════════════════ */

/** Total blood volume, mL/kg: about 100 mL/kg in neonates, 80 mL/kg in older infants and children. */
export function tbvPerKg(neonate: boolean): number { return neonate ? 100 : 80; }
export function totalBloodVolume(kg: number, neonate = false): number {
  return Math.max(0.3, kg || 0) * tbvPerKg(neonate);
}
/** Percentage of the child's circulating volume that a given culture volume costs. */
export function sharePct(mlDrawn: number, kg: number, neonate = false): number {
  const tbv = totalBloodVolume(kg, neonate);
  return tbv > 0 ? (Math.max(0, mlDrawn || 0) / tbv) * 100 : 0;
}

export interface VolBand { id: string; label: string; ml: number; maxSharePct: number; bottles: string }

/** Kellogg 2000 Table 1: total volume cultured per weight band and the share of blood volume it costs. */
export const KELLOGG_BANDS: VolBand[] = [
  { id: 'k1', label: '<= 1 kg', ml: 2.0, maxSharePct: 4.0, bottles: '1 paediatric aerobic bottle' },
  { id: 'k2', label: '1.1 to 2 kg', ml: 4.5, maxSharePct: 4.5, bottles: '1 to 2 paediatric bottles' },
  { id: 'k3', label: '2.1 to 12.7 kg', ml: 6.0, maxSharePct: 3.0, bottles: '2 paediatric bottles, or 1 per site' },
  { id: 'k4', label: '12.8 to 36.3 kg', ml: 23, maxSharePct: 2.9, bottles: '1 aerobic + 1 anaerobic per venipuncture' },
  { id: 'k5', label: '> 36.3 kg', ml: 60, maxSharePct: 2.8, bottles: '2 sets, 2 separate sites, 10 mL per bottle' },
];
export function kelloggBand(kg: number): VolBand {
  const w = Math.max(0, kg || 0);
  if (w <= 1) return KELLOGG_BANDS[0];
  if (w <= 2) return KELLOGG_BANDS[1];
  if (w <= 12.7) return KELLOGG_BANDS[2];
  if (w <= 36.3) return KELLOGG_BANDS[3];
  return KELLOGG_BANDS[4];
}

/**
 * Probability that at least one organism enters the bottle, from the Poisson model
 * P = 1 - e^(-C x V), with C the CFU/mL in blood and V the millilitres cultured.
 * Kellogg 2000 measured 60.3% of paediatric septic episodes at <= 10 CFU/mL and 23.1% at <= 1 CFU/mL.
 */
export function detectProb(cfuPerMlBlood: number, mlCultured: number): number {
  const c = Math.max(0, cfuPerMlBlood || 0);
  const v = Math.max(0, mlCultured || 0);
  return 1 - Math.exp(-c * v);
}

/* ═══════════════════════ quadrant streak ═══════════════════════ */

/**
 * Organisms left in each quadrant of a four-quadrant streak. A flamed (or fresh) loop
 * between quadrants carries roughly 1% of the previous quadrant forward; an unflamed loop
 * carries roughly 10%. Single colonies appear once a quadrant holds about 20-400 organisms.
 */
export function streakCounts(inoculumCfu: number, flames: number, quadrants = 4): number[] {
  const out: number[] = [Math.max(0, inoculumCfu || 0)];
  const f = Math.max(0, Math.min(quadrants - 1, Math.floor(flames || 0)));
  for (let q = 1; q < quadrants; q++) out.push(out[q - 1] / (q <= f ? 100 : 10));
  return out;
}
/** 2 = countable single colonies, 1 = thin but crowded, 0 = confluent lawn or nothing. */
export function streakQuality(count: number): 0 | 1 | 2 {
  if (count >= 20 && count <= 400) return 2;
  if (count > 400 && count <= 3000) return 1;
  return 0;
}

/* ═══════════════════════ turnaround ═══════════════════════ */

export interface TatStep { label: string; hours: number; kind: 'pre' | 'lab' | 'report'; note: string }
export interface TatRoute { id: string; name: string; sub: string; steps: TatStep[] }

export const TAT_ROUTES: TatRoute[] = [
  {
    id: 'bc-classic',
    name: 'Blood culture, classic route',
    sub: 'Bottles to plates to identification to susceptibility',
    steps: [
      { label: 'Collection to laboratory', hours: 2, kind: 'pre', note: 'Bottles go to the incubator as soon as they reach the laboratory; a bottle left on a ward bench delays detection by the hours it sits there.' },
      { label: 'Incubation to signal', hours: 15, kind: 'lab', note: 'Mean time to positivity for a pathogen in infants 0-90 days was 14.40 h against 23.18 h for contaminants.' },
      { label: 'Gram stain and telephone call', hours: 1, kind: 'report', note: 'Preliminary result: the Gram stain of a positive bottle is an alert value and is phoned.' },
      { label: 'Subculture to colonies', hours: 18, kind: 'lab', note: 'Plates are read at 18-24 h; a pure colony is needed before identification and susceptibility.' },
      { label: 'Identification', hours: 2, kind: 'lab', note: 'Organism named from the colony.' },
      { label: 'Susceptibility incubation', hours: 18, kind: 'lab', note: 'Disk or broth panel read after overnight incubation.' },
      { label: 'Verification and release', hours: 2, kind: 'report', note: 'Final report: organism, susceptibility, and any comment the laboratory adds.' },
    ],
  },
  {
    id: 'bc-rapid',
    name: 'Blood culture, rapid route',
    sub: 'Direct panel on the positive bottle',
    steps: [
      { label: 'Collection to laboratory', hours: 2, kind: 'pre', note: 'Unchanged: no instrument recovers the hours before the bottle reaches the incubator.' },
      { label: 'Incubation to signal', hours: 15, kind: 'lab', note: 'Unchanged: the bottle still has to flag.' },
      { label: 'Gram stain and telephone call', hours: 1, kind: 'report', note: 'Preliminary result, phoned as before.' },
      { label: 'Direct panel from the bottle', hours: 2, kind: 'lab', note: 'A multiplex panel run on broth from the positive bottle names common organisms and some resistance genes. Across 9 studies and 2005 blood cultures pooled specificity was above 97% for most targets and pooled sensitivity 98.2% for Enterobacterales and 96.0% for Staphylococcus aureus.' },
      { label: 'Second preliminary call', hours: 0.5, kind: 'report', note: 'Organism and resistance markers phoned: the panel reaches them up to 10 h before conventional testing would.' },
      { label: 'Subculture and susceptibility, in parallel', hours: 36, kind: 'lab', note: 'Phenotypic susceptibility still follows: the panel reports genes, not minimum inhibitory concentrations.' },
      { label: 'Verification and release', hours: 2, kind: 'report', note: 'Final report carries the confirmed identification and the measured susceptibility.' },
    ],
  },
  {
    id: 'urine',
    name: 'Urine culture',
    sub: 'Calibrated loop, overnight read',
    steps: [
      { label: 'Collection to laboratory', hours: 3, kind: 'pre', note: 'Within 4 h unless boric acid is used; boric acid raises the limit to 96 h, and refrigeration at 4 °C is essential if processing is delayed up to 48 h.' },
      { label: 'Accessioning and plating', hours: 1, kind: 'lab', note: 'Calibrated loop onto chromogenic or CLED agar; the loop volume sets the CFU/mL arithmetic.' },
      { label: 'Overnight incubation', hours: 18, kind: 'lab', note: '35-37 °C in air, 16-24 h, read from 16 h.' },
      { label: 'Count, identify, set up susceptibility', hours: 2, kind: 'lab', note: 'Colony count against the threshold for the collection method, then identification from a significant isolate.' },
      { label: 'Susceptibility incubation', hours: 18, kind: 'lab', note: 'Overnight.' },
      { label: 'Verification and release', hours: 1, kind: 'report', note: 'Final report: count, organism, susceptibility.' },
    ],
  },
  {
    id: 'csf',
    name: 'Cerebrospinal fluid',
    sub: 'Everything on this route is urgent',
    steps: [
      { label: 'Collection to laboratory', hours: 0.5, kind: 'pre', note: 'Maximum 2 h from collection to microscopy and culture; CSF is not refrigerated until after microscopy and bacterial culture.' },
      { label: 'Cell count and Gram film', hours: 1, kind: 'report', note: 'Alert value: the cell count and the Gram film are phoned at once, whatever the hour.' },
      { label: 'Plates to the incubator', hours: 0.5, kind: 'lab', note: 'Chocolate and blood agar, 35-37 °C in 5-10% CO2.' },
      { label: 'First read', hours: 18, kind: 'lab', note: 'Read daily; plates held 40-48 h, longer where fungi or anaerobes are sought.' },
      { label: 'Identification and susceptibility', hours: 20, kind: 'lab', note: 'From a pure colony.' },
      { label: 'Verification and release', hours: 1, kind: 'report', note: 'Final report; a negative culture is still reported at 48 h.' },
    ],
  },
];

export function routeHours(route: TatRoute): number {
  return route.steps.reduce((a, s) => a + s.hours, 0);
}
/** Cumulative hour at the end of each step, for a Gantt bar. */
export function routeCum(route: TatRoute): number[] {
  let t = 0;
  return route.steps.map((s) => { t += s.hours; return t; });
}
/** Hour at which the first result reaches the clinician. */
export function firstCallHour(route: TatRoute): number {
  const cum = routeCum(route);
  const i = route.steps.findIndex((s) => s.kind === 'report');
  return i < 0 ? routeHours(route) : cum[i];
}

/* ═══════════════════════ quality control ═══════════════════════ */

/** The 1-in-20 rule: how many out-of-range results a run of n tests may hold. */
export function maxOutOfRange(n: number): number {
  return Math.floor(Math.max(0, n || 0) / 20);
}

/** Deterministic pseudo-random series for the control chart. Same seed, same chart. */
export function qcSeries(seed: number, days: number, centre: number, biasPerDay: number, sd: number): number[] {
  let s = Math.abs(Math.floor(seed || 1)) % 233280 || 1;
  const next = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const out: number[] = [];
  for (let d = 0; d < Math.max(1, days); d++) {
    const u1 = Math.max(1e-6, next());
    const u2 = next();
    const z = Math.max(-3, Math.min(3, Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)));
    out.push(centre + biasPerDay * d + z * sd);
  }
  return out;
}

export interface QcVerdict { out: number; allowed: number; consecutive: number; shift: number; release: boolean; rule: string; action: string }

/**
 * The run rules taught for antimicrobial susceptibility QC: no more than 1 in 20 outside the
 * control limits; two or more of 20 requires investigation; two consecutive out-of-range
 * results are investigated before results are reported; a run of 10 on one side of the centre
 * is a shift even when every point is in range.
 */
export function qcVerdict(values: number[], lo: number, hi: number, centre: number): QcVerdict {
  const v = values.filter((x) => Number.isFinite(x));
  const bad = v.map((x) => x < lo || x > hi);
  const out = bad.filter(Boolean).length;
  const allowed = maxOutOfRange(v.length);
  let consecutive = 0; let run = 0;
  for (const b of bad) { run = b ? run + 1 : 0; if (run > consecutive) consecutive = run; }
  let shift = 0; let up = 0; let down = 0;
  for (const x of v) {
    if (x > centre) { up += 1; down = 0; } else if (x < centre) { down += 1; up = 0; } else { up = 0; down = 0; }
    shift = Math.max(shift, up, down);
  }
  if (consecutive >= 2) return { out, allowed, consecutive, shift, release: false, rule: 'Two consecutive results outside the control range', action: 'Hold patient results. Investigate before reporting: inoculum density, agar depth and lot, disk or panel lot and storage, incubator temperature and atmosphere, and the control strain itself. Repeat the control, then release only once it is back in range.' };
  if (out > allowed) return { out, allowed, consecutive, shift, release: false, rule: `${out} of ${v.length} outside the control range, more than the 1 in 20 allowed`, action: 'Investigate. Subculture a fresh control strain from the stock, check the media lot and the reading technique, and document the corrective action before the next run.' };
  if (shift >= 10) return { out, allowed, consecutive, shift, release: true, rule: `${shift} results in a row on one side of the centre: a shift`, action: 'Results may be released, but a shift points at a change in media lot, disk lot, reader or control strain. Find the cause now rather than at the next failure.' };
  if (out > 0) return { out, allowed, consecutive, shift, release: true, rule: `${out} of ${v.length} outside the control range, within the 1 in 20 allowed`, action: 'Report susceptibility results and investigate: one isolated out-of-range value is tolerated, but record it and watch the next runs.' };
  return { out, allowed, consecutive, shift, release: true, rule: 'All results within the control range', action: 'Release results. Keep the record: every control procedure performed must be documented.' };
}

/* ═══════════════════════ biological safety cabinet ═══════════════════════ */

export interface CabinetState { sashCm: number; workDepthCm: number; flame: boolean; grilleBlocked: boolean; sweeping: boolean; doorOpen: boolean }

/**
 * Face inflow velocity in linear feet per minute, modelled from the design point:
 * a class II type A cabinet holds at least 75 lfpm at its marked sash height (20 cm),
 * and inflow falls roughly in proportion as the opening grows.
 */
export function inflowLfpm(sashCm: number): number {
  const s = Math.max(5, Math.min(45, sashCm || 20));
  return (75 * 20) / s;
}

/**
 * Containment as a 0-100 score. 100 is an intact air curtain. Each known disruptor
 * subtracts: a low face velocity, a blocked front grille, an open flame's thermal
 * turbulence, rapid sweeping arm movements, room air movement, and work placed too
 * near the front opening (the rear third of the work surface is the protected zone).
 */
export function containment(c: CabinetState): number {
  let v = 100;
  const inflow = inflowLfpm(c.sashCm);
  if (inflow < 75) v -= Math.min(45, (75 - inflow) * 1.2);
  if (c.workDepthCm < 10) v -= (10 - Math.max(0, c.workDepthCm)) * 3;
  if (c.grilleBlocked) v -= 25;
  if (c.flame) v -= 20;
  if (c.sweeping) v -= 15;
  if (c.doorOpen) v -= 10;
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function containmentVerdict(score: number): { tone: 'ok' | 'warn' | 'stop'; title: string } {
  if (score >= 85) return { tone: 'ok', title: 'Air curtain intact' };
  if (score >= 60) return { tone: 'warn', title: 'Containment degraded' };
  return { tone: 'stop', title: 'Containment broken' };
}

/* ═══════════════════════ dilution arithmetic ═══════════════════════ */

/** Doubling dilutions between two concentrations (0.25 to 8 mg/L is 5 doublings). */
export function doublingSteps(from: number, to: number): number {
  if (!(from > 0) || !(to > 0)) return 0;
  return Math.round(Math.log2(to / from));
}
/** A reading is reported up to the next doubling dilution on the panel. */
export function nextDoubling(v: number): number {
  if (!(v > 0)) return 0;
  return 2 ** Math.ceil(Math.log2(v));
}

/* ═══════════════════════ self-tests ═══════════════════════ */

export const TESTS: SelfTest[] = [
  ['found: CFU/mL from 68 colonies with a 1 µL (0.001 mL) loop', cfuPerMl(68, 0.001), 68000, 1],
  ['found: CFU/mL from 68 colonies with a 10 µL (0.01 mL) loop', cfuPerMl(68, 0.01), 6800, 1],
  ['found: sputum white cell to squamous ratio, 30 polymorphs and 8 squamous per low-power field', sputumRatio(8, 30), 3.75, 0.01],
  ['found: sputum grade, 30 polymorphs and 8 squamous per low-power field', sputumGrade(8, 30, false), 2, 0],
  ['found: 6 mL cultured from a 10 kg child as a share of 80 mL/kg blood volume (%)', sharePct(6, 10, false), 0.75, 0.01],
  ['found: Kellogg band volume for a 10 kg child (mL)', kelloggBand(10).ml, 6, 0],
  ['found: Poisson chance of catching 1 CFU/mL in 4 mL of blood (%)', detectProb(1, 4) * 100, 98.17, 0.05],
  ['found: out-of-range control tests allowed in a run of 20', maxOutOfRange(20), 1, 0],
  ['found: quadrant streak, 10^6 organisms and 3 flamings, organisms in quadrant 4', streakCounts(1e6, 3)[3], 1, 0.001],
  ['found: doubling dilutions from 0.25 to 8 mg/L', doublingSteps(0.25, 8), 5, 0],
  ['found: 0.75 mg/L reported up to the next doubling dilution (mg/L)', nextDoubling(0.75), 1, 0],
  ['found: classic blood culture route, hours to the final report', routeHours(TAT_ROUTES[0]), 58, 0],
  ['found: cabinet face inflow at the marked 20 cm sash height (lfpm)', inflowLfpm(20), 75, 0.01],
  ['found: cabinet containment with the sash at 30 cm and an open flame (score)', containment({ sashCm: 30, workDepthCm: 15, flame: true, grilleBlocked: false, sweeping: false, doorOpen: false }), 50, 0],
];
