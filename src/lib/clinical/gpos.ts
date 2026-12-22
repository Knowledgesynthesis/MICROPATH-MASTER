/**
 * Bench mathematics and rules for the Gram-positive cocci and rods domain.
 * Pure functions, no React. Every threshold is sourced in verified-gpos.md.
 */
import type { SelfTest } from './types';

const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/* ───────────────────────── staphylococci ───────────────────────── */

export type StaphSpecies = 'aureus' | 'lugdunensis' | 'epidermidis' | 'saprophyticus' | 'other-cons' | 'cons-unspeciated';

export const STAPH_LABEL: Record<StaphSpecies, string> = {
  aureus: 'S. aureus',
  lugdunensis: 'S. lugdunensis',
  epidermidis: 'S. epidermidis',
  saprophyticus: 'S. saprophyticus',
  'other-cons': 'other coagulase-negative species',
  'cons-unspeciated': 'CoNS, species not identified',
};

/** EUCAST 2026 cefoxitin 30 µg screen cut-off in mm (susceptible at or above). */
export function cefoxitinCutoff(sp: StaphSpecies): number {
  if (sp === 'epidermidis' || sp === 'lugdunensis') return 27;
  if (sp === 'cons-unspeciated') return 25;
  return 22; // S. aureus and other coagulase-negative species
}

/** 1 when the cefoxitin zone calls methicillin resistance, 0 when it does not. */
export function cefoxitinResistant(sp: StaphSpecies, zoneMm: number): number {
  return clamp(zoneMm, 0, 60) < cefoxitinCutoff(sp) ? 1 : 0;
}

/** CDC/CLSI cefoxitin MIC call for S. aureus: S <= 4, R >= 8 mg/L. 1 = resistant. */
export function cefoxitinMicResistant(mic: number): number {
  return clamp(mic, 0.015, 256) >= 8 ? 1 : 0;
}

/** FDA oxacillin MIC call. S. aureus complex and S. lugdunensis R >= 4; other staphylococci R >= 1 mg/L. */
export function oxacillinMicResistant(sp: StaphSpecies, mic: number): number {
  const m = clamp(mic, 0.015, 256);
  const aureusLike = sp === 'aureus' || sp === 'lugdunensis';
  return m >= (aureusLike ? 4 : 1) ? 1 : 0;
}

export interface MrsaInput {
  species: StaphSpecies;
  cefoxitinZone?: number;
  cefoxitinMic?: number;
  oxacillinMic?: number;
  pbp2a?: 'pos' | 'neg' | 'nd';
  mecPcr?: 'mecA' | 'mecC' | 'neg' | 'nd';
}
export interface MrsaVerdict {
  resistant: boolean;
  /** which rule decided */
  rule: string;
  cutoff: number;
  /** agents that must go out resistant */
  suppress: string[];
  keep: string[];
}

/** Combines the inputs a bench would have; any one positive marker makes the isolate methicillin resistant. */
export function mrsaCall(i: MrsaInput): MrsaVerdict {
  const cutoff = cefoxitinCutoff(i.species);
  const reasons: string[] = [];
  if (i.mecPcr === 'mecA') reasons.push('mecA detected by PCR');
  if (i.mecPcr === 'mecC') reasons.push('mecC detected by PCR');
  if (i.pbp2a === 'pos') reasons.push('PBP2a detected by agglutination');
  if (typeof i.cefoxitinZone === 'number' && cefoxitinResistant(i.species, i.cefoxitinZone))
    reasons.push(`cefoxitin zone ${i.cefoxitinZone} mm is below the ${cutoff} mm screen cut-off for ${STAPH_LABEL[i.species]}`);
  if (typeof i.cefoxitinMic === 'number' && i.species === 'aureus' && cefoxitinMicResistant(i.cefoxitinMic))
    reasons.push(`cefoxitin MIC ${i.cefoxitinMic} mg/L is at or above 8 mg/L`);
  if (typeof i.oxacillinMic === 'number' && oxacillinMicResistant(i.species, i.oxacillinMic))
    reasons.push(`oxacillin MIC ${i.oxacillinMic} mg/L is at or above the FDA resistant value`);
  const resistant = reasons.length > 0;
  return {
    resistant,
    rule: resistant ? reasons.join('; ') : `no marker of methicillin resistance: the cefoxitin screen cut-off for ${STAPH_LABEL[i.species]} is ${cutoff} mm`,
    cutoff,
    suppress: resistant
      ? ['benzylpenicillin', 'oxacillin and flucloxacillin', 'amoxicillin-clavulanate', 'cefazolin and ceftriaxone', 'piperacillin-tazobactam', 'meropenem and imipenem']
      : [],
    keep: resistant ? ['ceftaroline', 'ceftobiprole'] : ['all beta-lactams as tested'],
  };
}

/** Vancomycin band for S. aureus. 0 = susceptible, 1 = VISA (4-8 mg/L), 2 = VRSA (>= 16 mg/L). */
export function vancomycinBand(mic: number): number {
  const m = clamp(mic, 0.06, 256);
  if (m >= 16) return 2;
  if (m >= 4) return 1;
  return 0;
}

/**
 * Tube coagulase read rule. Returns the hour at which the result may be reported final:
 * a positive is final when seen (within 4 h), a negative is not final until the 24 h re-read.
 */
export function coagulaseFinalHour(clotSeenHour: number | null): number {
  if (clotSeenHour === null) return 24;
  return clamp(clotSeenHour, 1, 24);
}

/** Novobiocin 5 µg: 1 = resistant (S. saprophyticus), 0 = sensitive. Cut-off 16 mm. */
export function novobiocinResistant(zoneMm: number): number {
  return clamp(zoneMm, 0, 50) < 16 ? 1 : 0;
}

export interface ConsInput {
  setsDrawn: number;
  setsPositive: number;
  /** hours to the first positive bottle */
  ttpHours: number;
  /** differential time to positivity in minutes, catheter minus peripheral; 0 when not paired */
  dtpMinutes: number;
  species: 'epidermidis' | 'lugdunensis' | 'haemolyticus' | 'other';
  device: 'none' | 'line' | 'prosthesis';
  host: 'immunocompetent' | 'neutropenic' | 'neonate';
}

/** Weighted significance score for a coagulase-negative staphylococcus in blood, 0 to 10. */
export function consScore(i: ConsInput): number {
  const sets = clamp(Math.round(i.setsDrawn), 1, 4);
  const pos = clamp(Math.round(i.setsPositive), 0, sets);
  let s = 0;
  if (pos >= 2) s += 4;
  else if (pos === 1 && sets === 1) s += 1;
  const ttp = clamp(i.ttpHours, 1, 120);
  if (pos >= 1) {
    if (ttp <= 16) s += 2;
    else if (ttp <= 24) s += 1;
  }
  if (clamp(i.dtpMinutes, -600, 600) >= 120) s += 2;
  if (i.species === 'lugdunensis') s += 2;
  if (i.device === 'prosthesis' || i.device === 'line') s += 1;
  if (i.host !== 'immunocompetent') s += 1;
  return clamp(s, 0, 10);
}

/** 0 = likely contaminant, 1 = possible pathogen, 2 = pathogen. */
export function consBand(score: number): number {
  if (score >= 6) return 2;
  if (score >= 3) return 1;
  return 0;
}

/* ───────────────────────── streptococci and enterococci ───────────────────────── */

/** Optochin 5 µg: 1 = sensitive, so S. pneumoniae presumptive. Cut-off 14 mm (UK SMI TP 25). */
export function optochinPneumococcus(zoneMm: number): number {
  return clamp(zoneMm, 0, 50) >= 14 ? 1 : 0;
}

/**
 * EUCAST pneumococcal beta-lactam screen with an oxacillin 1 µg disk.
 * 2 = no mechanism detected (20 mm or more), 1 = partial (9-19 mm), 0 = test every beta-lactam (under 9 mm).
 */
export function pneumoScreenBand(oxZoneMm: number): number {
  const z = clamp(oxZoneMm, 0, 50);
  if (z >= 20) return 2;
  if (z >= 9) return 1;
  return 0;
}

export interface PneumoReport { band: number; meningitis: string; systemic: string; oral: string; note: string }

export function pneumoReport(oxZoneMm: number, penicillinDiskMm?: number): PneumoReport {
  const band = pneumoScreenBand(oxZoneMm);
  if (band === 2)
    return {
      band,
      meningitis: 'benzylpenicillin susceptible',
      systemic: 'beta-lactams with clinical breakpoints susceptible, no further testing',
      oral: 'phenoxymethylpenicillin susceptible (cefaclor reported I)',
      note: 'Zone 20 mm or more: no beta-lactam resistance mechanism detected.',
    };
  const pen = typeof penicillinDiskMm === 'number' ? clamp(penicillinDiskMm, 0, 50) : undefined;
  const systemicPen = pen === undefined ? 'read the benzylpenicillin 1 unit disk' : pen >= 14 ? 'benzylpenicillin I (increased exposure)' : 'benzylpenicillin resistant';
  if (band === 1)
    return {
      band,
      meningitis: 'benzylpenicillin, IV ampicillin and IV amoxicillin resistant',
      systemic: `cefotaxime, ceftriaxone, cefepime, ceftaroline, ceftobiprole, imipenem and meropenem susceptible; ${systemicPen}`,
      oral: 'phenoxymethylpenicillin resistant for all indications',
      note: 'Zone 9-19 mm: a resistance mechanism is present, so the report splits by indication.',
    };
  return {
    band,
    meningitis: 'benzylpenicillin, IV ampicillin and IV amoxicillin resistant',
    systemic: `every beta-lactam other than benzylpenicillin must be tested and interpreted against its breakpoint; ${systemicPen}`,
    oral: 'phenoxymethylpenicillin resistant for all indications',
    note: 'Zone under 9 mm: nothing may be inferred, so test each agent.',
  };
}

/**
 * Lancefield-style logic for a catalase-negative Gram-positive coccus.
 * Code: 1 group A, 2 group B, 3 pneumococcus, 4 enterococcus,
 * 5 group D streptococcus (S. gallolyticus complex), 6 viridans, 0 undecided.
 */
export function strepCode(f: {
  haemolysis: 'beta' | 'alpha' | 'gamma';
  bacitracin?: 'S' | 'R';
  pyr?: 'pos' | 'neg';
  camp?: 'pos' | 'neg';
  optochinZone?: number;
  bileAesculin?: 'pos' | 'neg';
  saltGrowth?: 'pos' | 'neg';
}): number {
  if (f.haemolysis === 'beta') {
    if (f.camp === 'pos') return 2;
    if (f.pyr === 'pos' || f.bacitracin === 'S') return 1;
    return 0;
  }
  if (f.bileAesculin === 'pos') {
    if (f.saltGrowth === 'pos' || f.pyr === 'pos') return 4;
    return 5;
  }
  if (typeof f.optochinZone === 'number') return optochinPneumococcus(f.optochinZone) ? 3 : 6;
  return 0;
}

/** EUCAST 2026 high-level aminoglycoside screens. 1 = high-level resistance, so synergy is lost. */
export function hlarGentamicin(zoneMm: number): number {
  return clamp(zoneMm, 0, 50) < 8 ? 1 : 0;
}
export function hlarStreptomycin(zoneMm: number): number {
  return clamp(zoneMm, 0, 50) < 14 ? 1 : 0;
}

export type EnteroSpecies = 'faecalis' | 'faecium' | 'gallinarum' | 'casseliflavus' | 'other';

/** EUCAST 2026 vancomycin 5 µg zone cut-off in mm for enterococci. */
export function enteroVancomycinCutoff(sp: EnteroSpecies): number {
  return sp === 'faecalis' || sp === 'faecium' ? 12 : 15;
}
/** 1 = vancomycin resistant by disk. */
export function enteroVancomycinResistant(sp: EnteroSpecies, zoneMm: number): number {
  return clamp(zoneMm, 0, 50) < enteroVancomycinCutoff(sp) ? 1 : 0;
}
/** EUCAST ampicillin 2 µg zone cut-off is 10 mm; 1 = resistant (confirm E. faecalis by MIC). */
export function enteroAmpicillinResistant(zoneMm: number): number {
  return clamp(zoneMm, 0, 50) < 10 ? 1 : 0;
}

/**
 * Infection-control action for an enterococcus. 0 = none, 1 = identify the species before isolating
 * (a vanC look-alike), 2 = isolate and notify as VRE.
 */
export function vreAction(sp: EnteroSpecies, vanGene: 'vanA' | 'vanB' | 'vanC' | 'none', vancZone: number): number {
  const resistant = enteroVancomycinResistant(sp, vancZone) === 1;
  if (vanGene === 'vanC' || sp === 'gallinarum' || sp === 'casseliflavus') return 1;
  if (vanGene === 'vanA' || vanGene === 'vanB') return 2;
  return resistant ? 1 : 0;
}

/* ───────────────────────── Gram-positive rods ───────────────────────── */

/**
 * Significance of a Gram-positive rod isolate.
 * 0 = report as skin flora, 1 = work up, 2 = urgent call.
 */
export function gprSignificance(i: {
  site: 'blood' | 'csf' | 'tissue' | 'superficial' | 'urine';
  pure: boolean;
  repeated: boolean;
  device: boolean;
  host: 'immunocompetent' | 'immunosuppressed' | 'neonate' | 'pregnant';
  branching: boolean;
}): number {
  let s = 0;
  if (i.site === 'csf') s += 3;
  else if (i.site === 'blood') s += 2;
  else if (i.site === 'tissue' || i.site === 'urine') s += 1;
  if (i.pure) s += 1;
  if (i.repeated) s += 2;
  if (i.device) s += 1;
  if (i.host !== 'immunocompetent') s += 1;
  if (i.branching) s += 1;
  if (s >= 5) return 2;
  if (s >= 3) return 1;
  return 0;
}

/** Listeria motility: 1 = motile (tumbling in a wet mount, umbrella in semisolid) at this temperature. */
export function listeriaMotile(tempC: number): number {
  const t = clamp(tempC, 0, 45);
  return t >= 20 && t <= 30 ? 1 : 0;
}

/** Days a culture must be held to recover the named slow grower. */
export function holdDays(organism: 'cutibacterium-pji' | 'actinomyces' | 'nocardia-selective' | 'routine'): number {
  switch (organism) {
    case 'cutibacterium-pji': return 13;
    case 'actinomyces': return 14;
    case 'nocardia-selective': return 21;
    default: return 2;
  }
}

/* ───────────────────────── shared bench arithmetic ───────────────────────── */

/** Doubling dilution series used on an MIC panel, from a starting concentration in mg/L. */
export function doublingSeries(startMgL: number, steps: number): number[] {
  const s = clamp(startMgL, 0.002, 1024);
  const n = clamp(Math.round(steps), 1, 20);
  return Array.from({ length: n }, (_, k) => Number((s * 2 ** k).toPrecision(6)));
}

/** MIC read from a panel: the lowest well with no growth, reported to that doubling dilution. */
export function micFromPanel(series: number[], firstClearIndex: number): number {
  if (!series.length) return 0;
  const i = clamp(Math.round(firstClearIndex), 0, series.length);
  if (i >= series.length) return series[series.length - 1] * 2; // greater than the highest tested
  return series[i];
}

/** Colony count to CFU/mL from a calibrated loop (loop volume in µL). */
export function cfuPerMl(colonies: number, loopUl: number): number {
  const l = clamp(loopUl, 0.1, 100);
  return Math.round(clamp(colonies, 0, 1e6) * (1000 / l));
}

/* ───────────────────────── self-tests ───────────────────────── */

export const TESTS: SelfTest[] = [
  ['Cefoxitin 20 mm, S. aureus: resistant, EUCAST cut-off 22 mm', cefoxitinResistant('aureus', 20), 1, 0],
  ['Cefoxitin 24 mm, S. epidermidis: resistant, cut-off 27 mm', cefoxitinResistant('epidermidis', 24), 1, 0],
  ['Cefoxitin 24 mm, CoNS not identified to species: resistant, cut-off 25 mm', cefoxitinResistant('cons-unspeciated', 24), 1, 0],
  ['Cefoxitin 26 mm, CoNS not identified to species: susceptible', cefoxitinResistant('cons-unspeciated', 26), 0, 0],
  ['Oxacillin MIC 2 mg/L, S. aureus: susceptible by FDA criteria', oxacillinMicResistant('aureus', 2), 0, 0],
  ['Oxacillin MIC 2 mg/L, S. epidermidis: resistant by FDA criteria', oxacillinMicResistant('epidermidis', 2), 1, 0],
  ['Vancomycin MIC 8 mg/L in S. aureus: VISA band', vancomycinBand(8), 1, 0],
  ['Vancomycin MIC 16 mg/L in S. aureus: VRSA band', vancomycinBand(16), 2, 0],
  ['Tube coagulase with no clot at 4 h: final only at the 24 h re-read', coagulaseFinalHour(null), 24, 0],
  ['Novobiocin 11 mm: resistant, so S. saprophyticus', novobiocinResistant(11), 1, 0],
  ['Optochin 13 mm: not pneumococcus, cut-off 14 mm', optochinPneumococcus(13), 0, 0],
  ['Optochin 14 mm: pneumococcus presumptive', optochinPneumococcus(14), 1, 0],
  ['Pneumococcal oxacillin screen 22 mm: band 2, beta-lactams reported susceptible', pneumoScreenBand(22), 2, 0],
  ['Pneumococcal oxacillin screen 11 mm: band 1, report splits by indication', pneumoScreenBand(11), 1, 0],
  ['Lancefield logic: beta-haemolytic, bacitracin S, PYR positive gives group A', strepCode({ haemolysis: 'beta', bacitracin: 'S', pyr: 'pos' }), 1, 0],
  ['Lancefield logic: beta-haemolytic and CAMP positive gives group B', strepCode({ haemolysis: 'beta', camp: 'pos' }), 2, 0],
  ['Lancefield logic: alpha, bile aesculin positive, no salt growth gives a group D streptococcus', strepCode({ haemolysis: 'alpha', bileAesculin: 'pos', saltGrowth: 'neg', pyr: 'neg' }), 5, 0],
  ['High-level gentamicin screen, 6 mm zone: synergy lost', hlarGentamicin(6), 1, 0],
  ['High-level streptomycin screen, 15 mm zone: synergy retained', hlarStreptomycin(15), 0, 0],
  ['Enterococcus faecium vancomycin zone 10 mm: resistant, cut-off 12 mm', enteroVancomycinResistant('faecium', 10), 1, 0],
  ['CoNS score: 2 of 2 sets, 14 h, differential 150 min, line, neutropenic', consScore({ setsDrawn: 2, setsPositive: 2, ttpHours: 14, dtpMinutes: 150, species: 'epidermidis', device: 'line', host: 'neutropenic' }), 10, 0],
  ['CoNS band for that score: pathogen', consBand(consScore({ setsDrawn: 2, setsPositive: 2, ttpHours: 14, dtpMinutes: 150, species: 'epidermidis', device: 'line', host: 'neutropenic' })), 2, 0],
  ['CoNS score: 1 of 2 sets, 36 h, no differential, no device, immunocompetent', consScore({ setsDrawn: 2, setsPositive: 1, ttpHours: 36, dtpMinutes: 0, species: 'epidermidis', device: 'none', host: 'immunocompetent' }), 0, 0],
  ['Listeria is motile at 25 degrees C', listeriaMotile(25), 1, 0],
  ['Listeria is not motile at 37 degrees C', listeriaMotile(37), 0, 0],
  ['Periprosthetic cultures held 13 days for Cutibacterium acnes', holdDays('cutibacterium-pji'), 13, 0],
  ['Doubling series from 0.5 mg/L, fifth value is 8 mg/L', doublingSeries(0.5, 5)[4], 8, 0],
  ['MIC read: first clear well at index 3 of a series starting 0.5 mg/L', micFromPanel(doublingSeries(0.5, 6), 3), 4, 0],
  ['CFU/mL from 85 colonies with a 1 µL calibrated loop', cfuPerMl(85, 1), 85000, 0],
  ['Enterococcus gallinarum with vanC: identify the species before isolating', vreAction('gallinarum', 'vanC', 9), 1, 0],
];
