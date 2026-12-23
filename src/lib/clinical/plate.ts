import type { SelfTest } from './types';

/* ──────────────────────────── helpers ──────────────────────────── */

export const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/** Deterministic 32-bit hash -> generator in [0,1). Same seed, same plate, every time. */
export function rng(seed: number) {
  let s = (Math.floor(seed) % 2147483647) || 1;
  if (s < 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ──────────────────────── colony counting ──────────────────────── */

/** CFU/mL from a calibrated-loop plate count. 1 microlitre loop = 0.001 mL (x1000), 10 microlitre = 0.01 mL (x100). */
export function cfuPerMl(colonies: number, loopVolumeMl: number): number {
  const n = clamp(colonies, 0, 100000);
  const v = loopVolumeMl > 0 ? loopVolumeMl : 0.001;
  return Math.round(n / v);
}

/** CFU/mL from a spread plate: colonies / volume plated, times the dilution factor. */
export function plateCount(colonies: number, volumePlatedMl: number, dilutionFactor: number): number {
  const n = clamp(colonies, 0, 100000);
  const v = volumePlatedMl > 0 ? volumePlatedMl : 1;
  const d = dilutionFactor > 0 ? dilutionFactor : 1;
  return Math.round((n / v) * d);
}

export type Specimen = 'void' | 'cath' | 'spa' | 'nhsn' | 'peds';

export interface CountVerdict { tone: 'ok' | 'warn' | 'stop' | 'info'; label: string; rule: string }

/** Reads a urine colony count against the published threshold for that specimen or purpose. */
export function urineVerdict(cfu: number, specimen: Specimen, species = 1, pyuria = true): CountVerdict {
  const c = clamp(cfu, 0, 1e9);
  if (specimen === 'peds') {
    if (!pyuria) return { tone: 'warn', label: 'Count alone is not enough', rule: 'AAP needs pyuria AND at least 50,000 CFU/mL of a single uropathogen in a catheter or suprapubic specimen.' };
    if (species > 1) return { tone: 'warn', label: 'Not a single uropathogen', rule: 'AAP requires a single uropathogenic organism; more than one type means repeat the specimen.' };
    return c >= 50000
      ? { tone: 'stop', label: 'Meets the AAP threshold', rule: 'Pyuria plus at least 50,000 CFU/mL of a single uropathogen, appropriately collected (catheter or suprapubic).' }
      : { tone: 'ok', label: 'Below 50,000 CFU/mL', rule: 'AAP threshold is 50,000 CFU/mL of a single uropathogen with pyuria.' };
  }
  if (specimen === 'nhsn') {
    if (species > 2) return { tone: 'ok', label: 'Not a UTI event', rule: 'NHSN allows no more than two species of organisms; a third disqualifies the specimen whatever the counts.' };
    return c >= 100000
      ? { tone: 'stop', label: 'Meets the NHSN urine criterion', rule: 'No more than two species, at least one a bacterium at 100,000 CFU/mL or more. Mixed flora is never a pathogen for the event.' }
      : { tone: 'ok', label: 'Below 100,000 CFU/mL', rule: 'NHSN surveillance threshold is 100,000 CFU/mL for at least one bacterium.' };
  }
  if (species >= 3 && c < 100000) return { tone: 'warn', label: 'Report as mixed bacterial flora', rule: 'Three or more types with none above 100,000 CFU/mL is mixed flora; suggest a repeat specimen.' };
  if (c >= 100000) return { tone: 'stop', label: 'Identify and report', rule: 'A predominant organism at 100,000 CFU/mL or more is identified and reported whatever the collection method.' };
  if (c >= 10000) return { tone: 'warn', label: 'Usually identified and reported', rule: 'Organisms at 10,000 CFU/mL or more are usually identified to species and reported.' };
  if (c > 0) {
    return specimen === 'void'
      ? { tone: 'ok', label: 'Low count from a voided specimen', rule: 'Voided urine cannot be kept free of contamination, so low counts are reported in less detail.' }
      : { tone: 'warn', label: 'Low count, but a guarded specimen', rule: 'Low counts are worked up more fully from a catheter or suprapubic specimen, which limit contamination.' };
  }
  return { tone: 'ok', label: 'No growth', rule: 'Report no growth at the stated incubation; hold or repeat if the clinical suspicion stays high.' };
}

/* ──────────────────────────── MALDI-TOF ──────────────────────────── */

/** 2 = species, 1 = genus, 0 = no identification (Bruker score value thresholds). */
export function maldiLevel(score: number): 0 | 1 | 2 {
  const s = Number.isFinite(score) ? score : 0;
  if (s >= 2.0) return 2;
  if (s >= 1.7) return 1;
  return 0;
}

export const MALDI_LABEL: Record<0 | 1 | 2, string> = {
  2: 'Species-level identification',
  1: 'Genus-level identification only',
  0: 'No reliable identification',
};

export interface MaldiInput {
  /** 'direct' smear, 'formic' on-target formic acid, 'full' ethanol-formic extraction */
  prep: 'direct' | 'formic' | 'full';
  /** colony age in hours */
  ageH: number;
  /** 0 = pure, 1 = heavily mixed smear */
  mixed: number;
  /** is the organism represented in the library at all */
  inLibrary: boolean;
  /** organism needs an extraction step (yeast, tough-walled Gram positive) */
  toughWall: boolean;
}

/** A teaching model of the score value: best case 2.45, degraded by prep, colony age, mixing and library gaps. */
export function maldiScore(i: MaldiInput): number {
  if (!i.inLibrary) return Math.round(clamp(1.35 - 0.3 * clamp(i.mixed, 0, 1), 0, 1.69) * 100) / 100;
  const prepGain = i.prep === 'full' ? 0.3 : i.prep === 'formic' ? 0.15 : 0;
  const wallPenalty = i.toughWall ? (i.prep === 'full' ? 0 : i.prep === 'formic' ? 0.25 : 0.65) : 0;
  const age = clamp(i.ageH, 4, 96);
  const agePenalty = age <= 24 ? 0 : ((age - 24) / 72) * 0.45;
  const mixPenalty = clamp(i.mixed, 0, 1) * 0.6;
  const raw = 2.25 + prepGain - wallPenalty - agePenalty - mixPenalty;
  return Math.round(clamp(raw, 0, 2.6) * 100) / 100;
}

/* ──────────────────── triple sugar iron / Kligler ──────────────────── */

export interface TsiInput { glucose: boolean; lactose: boolean; sucrose: boolean; gas: boolean; h2s: boolean }

/** Bit code for a TSI reaction set: glucose 1, lactose 2, sucrose 4, gas 8, H2S 16. */
export function tsiCode(r: TsiInput): number {
  return (r.glucose ? 1 : 0) + (r.lactose ? 2 : 0) + (r.sucrose ? 4 : 0) + (r.gas ? 8 : 0) + (r.h2s ? 16 : 0);
}

export interface TsiPattern { slant: 'K' | 'A'; butt: 'K' | 'A'; notation: string; reading: string }

/** Slant-over-butt reading. Read at 18-24 h: a later read alkalinises the slant and then the butt. */
export function tsiPattern(r: TsiInput, hours = 20, capTight = false): TsiPattern {
  const anySugar = r.glucose || r.lactose || r.sucrose;
  const bulkSugar = r.lactose || r.sucrose;
  let slant: 'K' | 'A' = bulkSugar ? 'A' : 'K';
  let butt: 'K' | 'A' = anySugar ? 'A' : 'K';
  let reading = '';
  if (!anySugar) reading = 'No sugar fermented: a non-fermenter.';
  else if (bulkSugar) reading = 'Lactose or sucrose fermented as well as glucose, so the slant stays acid.';
  else reading = 'Glucose only: the 1 g/L glucose is exhausted, then peptone use returns the aerobic slant to alkaline.';
  if (capTight) {
    slant = 'A';
    reading += ' The cap was tight, so the oxygen-starved slant reads acid whatever the organism does.';
  } else if (hours > 24 && slant === 'A') {
    slant = 'K';
    reading += ' Read after 24 h, continued peptone use has already turned the slant alkaline, so A/A reads as K/A.';
  } else if (hours > 36 && butt === 'A' && !r.h2s) {
    butt = 'K';
    reading += ' Read this late, even the butt has alkalinised.';
  }
  if (r.h2s) {
    butt = 'A';
    reading += ' Black precipitate: hydrogen sulfide from thiosulfate and the iron salt, so the butt is recorded as acid.';
  }
  return { slant, butt, notation: `${slant}/${butt}${r.gas ? ' with gas' : ''}${r.h2s ? ' with H2S' : ''}`, reading };
}

/* ─────────────────────────── hemolysis ─────────────────────────── */

/** Radius of cleared agar around a colony, in mm: (zone diameter - colony diameter) / 2. */
export function clearingRadiusMm(zoneDiameterMm: number, colonyDiameterMm: number): number {
  const z = clamp(zoneDiameterMm, 0, 90);
  const c = clamp(colonyDiameterMm, 0, 90);
  return Math.max(0, (z - c) / 2);
}

/** Ratio of hemolytic zone to colony: the number that makes a pinpoint group A colony striking. */
export function zoneRatio(zoneDiameterMm: number, colonyDiameterMm: number): number {
  const c = clamp(colonyDiameterMm, 0.1, 90);
  return Math.round((clamp(zoneDiameterMm, 0, 90) / c) * 100) / 100;
}

export type Hemolysis = 'alpha' | 'beta' | 'gamma' | 'double';

/** Which hemolysis the plate shows, given an oxygen-labile and an oxygen-stable lysin and the oxygen level. */
export function hemolysisOf(labile: number, stable: number, oxygen: number): { surface: Hemolysis; stab: Hemolysis; note: string } {
  const lab = clamp(labile, 0, 1);
  const sta = clamp(stable, 0, 1);
  const ox = clamp(oxygen, 0, 1);
  const surfaceActivity = sta + lab * (1 - ox);
  const stabActivity = sta + lab;
  const call = (a: number): Hemolysis => (a >= 0.55 ? 'beta' : a >= 0.2 ? 'alpha' : 'gamma');
  const surface = call(surfaceActivity);
  const stab = call(stabActivity);
  let note = '';
  if (surface === 'gamma' && stab !== 'gamma') note = 'Surface reads non-hemolytic, stab track is clear: the lysin is oxygen-labile, which is why the plate is stabbed.';
  else if (lab > 0.45 && sta > 0.65 && ox > 0.5) note = 'Two lysins at once: an inner clear ring from the oxygen-stable lysin with a wider hazy outer ring, the double zone.';
  else if (surface === 'beta') note = 'Complete lysis at the surface: a clear colourless zone you can read print through.';
  else if (surface === 'alpha') note = 'Partial lysis: hemoglobin is oxidised to a green-brown product under and around the colony.';
  else note = 'No change in the agar: gamma. On its own this is not a species clue.';
  const double = lab > 0.45 && sta > 0.65 && ox > 0.5;
  return { surface: double ? 'double' : surface, stab, note };
}

/* ──────────────────────── growth arithmetic ──────────────────────── */

/** Number of doublings needed to get from n0 cells to n cells. */
export function generationsTo(n0: number, n: number): number {
  const a = clamp(n0, 1, 1e15);
  const b = clamp(n, 1, 1e15);
  return b <= a ? 0 : Math.log2(b / a);
}

/** Hours for one founding cell to reach a countable colony at a given generation time in minutes. */
export function timeToVisibleH(n0: number, cellsPerColony: number, generationMin: number): number {
  const g = clamp(generationMin, 1, 1440);
  return Math.round((generationsTo(n0, cellsPerColony) * g) / 60 * 1000) / 1000;
}

/** Cells present after a given number of hours, from n0, at a generation time in minutes. */
export function cellsAfterH(n0: number, hours: number, generationMin: number): number {
  const g = clamp(generationMin, 1, 1440);
  const h = clamp(hours, 0, 240);
  // a plate holds about 1e12 cells, so cap the result rather than letting the power overflow
  return Math.min(1e15, clamp(n0, 1, 1e15) * Math.pow(2, Math.min(50, (h * 60) / g)));
}

/* ─────────────────────── plate drawing geometry ─────────────────────── */

export interface DrawnColony { x: number; y: number; r: number; quadrant: number }

/**
 * Deterministic colony field inside a circular plate of radius rPlate (drawing units),
 * laid out along a four-quadrant streak so later quadrants carry fewer colonies.
 * countTotal colonies, each of radius rColony, never overlapping the rim.
 */
export function colonyField(seed: number, countTotal: number, rPlate: number, rColony: number): DrawnColony[] {
  const n = Math.round(clamp(countTotal, 0, 400));
  const rand = rng(seed * 7919 + n);
  const out: DrawnColony[] = [];
  const usable = Math.max(1, rPlate - rColony - 2);
  for (let i = 0; i < n; i++) {
    const quadrant = Math.min(3, Math.floor((i / n) * 4));
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 24; tries++) {
      const a = rand() * Math.PI * 2;
      const rad = Math.sqrt(rand()) * usable;
      x = Math.cos(a) * rad;
      y = Math.sin(a) * rad;
      const clash = out.some((c) => (c.x - x) ** 2 + (c.y - y) ** 2 < (rColony * 2.1) ** 2);
      if (!clash) break;
    }
    out.push({ x, y, r: rColony, quadrant });
  }
  return out;
}

/** Points of a four-quadrant streak path inside a plate of radius r, for the drawn plate. */
export function streakPath(r: number, quadrant: number, seed = 3): [number, number][] {
  const rand = rng(seed + quadrant * 31);
  const pts: [number, number][] = [];
  const a0 = (quadrant * Math.PI) / 2 + 0.25;
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    const a = a0 + t * 1.1;
    const rad = (0.35 + 0.5 * t) * r * (0.9 + rand() * 0.18);
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  return pts;
}

/* ───────────────────────────── self tests ───────────────────────────── */

export const TESTS: SelfTest[] = [
  ['plate: 65 colonies, 1 microlitre loop -> CFU/mL', cfuPerMl(65, 0.001), 65000, 1],
  ['plate: 48 colonies, 10 microlitre loop -> CFU/mL', cfuPerMl(48, 0.01), 4800, 1],
  ['plate: 72 colonies, 0.1 mL of a 1:1000 dilution -> CFU/mL', plateCount(72, 0.1, 1000), 720000, 1],
  ['plate: MALDI score 2.14 -> species (2)', maldiLevel(2.14), 2, 0],
  ['plate: MALDI score 1.85 -> genus (1)', maldiLevel(1.85), 1, 0],
  ['plate: MALDI score 1.62 -> no identification (0)', maldiLevel(1.62), 0, 0],
  ['plate: TSI code, glucose only with gas and H2S', tsiCode({ glucose: true, lactose: false, sucrose: false, gas: true, h2s: true }), 25, 0],
  ['plate: TSI code, lactose and sucrose fermented, no gas, no H2S', tsiCode({ glucose: true, lactose: true, sucrose: true, gas: false, h2s: false }), 7, 0],
  ['plate: clearing radius, 14 mm zone round a 2 mm colony (mm)', clearingRadiusMm(14, 2), 6, 0.01],
  ['plate: zone-to-colony ratio, 12 mm zone round a 0.6 mm colony', zoneRatio(12, 0.6), 20, 0.01],
  ['plate: 1 cell to 1e8 at 20 min per generation (h)', timeToVisibleH(1, 1e8, 20), 8.858, 0.01],
  ['plate: 1 cell to 1e8 at 30 min per generation (h)', timeToVisibleH(1, 1e8, 30), 13.288, 0.01],
  ['plate: doublings from 1 cell to 1,048,576 cells', generationsTo(1, 1048576), 20, 0.001],
];
