import type { SelfTest } from './types';

/* Domain `gneg`: Enterobacterales, non-fermenters, fastidious and curved Gram negatives, anaerobes.
   Checked facts: /mnt/project-files/micropath-work/verified-gneg.md
   Every breakpoint number here comes from EUCAST v16.1 (valid from 2026-06-24). No CLSI table is reproduced. */

/* ─────────────────────────── seeded randomness (plates and fields must be reproducible) */

/** Deterministic 0..1 generator. Same seed, same plate, every render. */
export function rng(seed: number) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface Colony { x: number; y: number; r: number }

/** Colonies scattered inside a circular plate of radius `rad` centred on (cx, cy), never overlapping the rim. */
export function scatterColonies(seed: number, n: number, cx: number, cy: number, rad: number, rMin = 1.2, rMax = 2.6): Colony[] {
  const next = rng(seed);
  const out: Colony[] = [];
  const count = Math.max(0, Math.min(400, Math.floor(n)));
  for (let i = 0; i < count; i++) {
    const a = next() * Math.PI * 2;
    const d = Math.sqrt(next()) * Math.max(0, rad - rMax - 2);
    out.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: rMin + next() * Math.max(0, rMax - rMin) });
  }
  return out;
}

/* ─────────────────────────── susceptibility arithmetic */

export type Cat = 'S' | 'I' | 'R';
/** S=0, I=1, R=2. Used by the self-tests. */
export const catCode = (c: Cat): number => (c === 'S' ? 0 : c === 'I' ? 1 : 2);

/** EUCAST zone reading: S when zone >= S breakpoint, R when zone < R breakpoint, otherwise I. */
export function zoneCategory(zoneMm: number, sZone: number, rZone: number): Cat {
  const z = Number.isFinite(zoneMm) ? zoneMm : 0;
  if (z >= sZone) return 'S';
  if (z < rZone) return 'R';
  return 'I';
}

/** EUCAST MIC reading: S when MIC <= S breakpoint, R when MIC > R breakpoint, otherwise I. */
export function micCategory(mic: number, sMic: number, rMic: number): Cat {
  const m = Number.isFinite(mic) ? mic : 0;
  if (m <= sMic) return 'S';
  if (m > rMic) return 'R';
  return 'I';
}

/** EUCAST v16.1, Enterobacterales, ciprofloxacin, 5 µg disk (indications other than meningitis). */
export const CIP_ENTERO = { agent: 'Ciprofloxacin', organism: 'Enterobacterales', disk: 5, sMic: 0.25, rMic: 0.5, sZone: 25, rZone: 22 } as const;

/** The doubling (two-fold) dilution series a broth panel uses, from `lowest` upward. */
export function dilutionSeries(lowest: number, steps: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.min(20, Math.floor(steps)));
  for (let i = 0; i < n; i++) out.push(lowest * Math.pow(2, i));
  return out;
}

/**
 * MIC read from a broth microdilution row: the lowest concentration with NO growth.
 * `growth[i]` is true when well i (concentration lowest * 2^i) is turbid.
 * When every well grows, returns the top concentration doubled, which the bench reports as "greater than the top well".
 */
export function micFromSeries(growth: boolean[], lowest: number): number {
  const series = dilutionSeries(lowest, growth.length || 1);
  for (let i = 0; i < growth.length; i++) if (!growth[i]) return series[i];
  return series[series.length - 1] * 2;
}

/* ─────────────────────────── colony counting */

/**
 * CFU/mL from a calibrated loop. A 1 µL loop plates 1/1000 mL, so each colony counts 1000 CFU/mL.
 * `dilution` is the fold dilution of the specimen before plating (1 = neat).
 */
export function cfuPerMl(colonies: number, loopVolumeUl: number, dilution = 1): number {
  const v = loopVolumeUl > 0 ? loopVolumeUl : 1;
  const c = Math.max(0, colonies);
  return (c * 1000 * Math.max(1, dilution)) / v;
}

/**
 * CFU/g of tissue from a quantitative culture:
 * colonies divided by the mL plated, times the fold dilution, times the mL of homogenate made from each gram.
 */
export function cfuPerGram(colonies: number, mlPlated: number, dilution: number, mlPerGram: number): number {
  const v = mlPlated > 0 ? mlPlated : 0.1;
  return (Math.max(0, colonies) / v) * Math.max(1, dilution) * Math.max(1, mlPerGram);
}

/** Significant growth in a quantitative tissue culture is conventionally 1e5 CFU/g or more. */
export const TISSUE_SIGNIFICANT = 1e5;

/* ─────────────────────────── Haemophilus growth factors */

export interface FactorResult { code: number; name: string; note: string }
/**
 * Factor-disk and satellitism reading.
 * code 1 = X and V both needed, 2 = V only, 3 = X only, 4 = not factor dependent, 0 = uninterpretable.
 */
export function haemophilusFactors(growthX: boolean, growthV: boolean, growthXV: boolean, satellite: boolean): FactorResult {
  if (!growthX && !growthV && growthXV) {
    return {
      code: 1,
      name: 'X and V dependent: Haemophilus influenzae pattern',
      note: satellite
        ? 'Needs both hemin (X) and NAD (V). Growth appears only around the XV disk, and as satellite colonies beside a Staphylococcus aureus streak, which leaks NAD.'
        : 'Needs both hemin (X) and NAD (V), but no satellitism was seen. Repeat the Staphylococcus streak on fresh blood agar: this pattern should satellite.',
    };
  }
  if (growthV && !growthX) {
    return { code: 2, name: 'V dependent only: Haemophilus parainfluenzae pattern', note: 'Needs NAD (V) alone. Growth around the V and XV disks and satellitism beside Staphylococcus; X is already in the base medium.' };
  }
  if (growthX && !growthV) {
    return { code: 3, name: 'X dependent only', note: 'Growth around X and XV, none around V, and no satellitism, because NAD is not the limiting factor. Confirm by porphyrin test or MALDI-TOF.' };
  }
  if (growthX && growthV && growthXV) {
    return { code: 4, name: 'Not factor dependent', note: 'Growth everywhere on the nutrient base, so this is not a Haemophilus species. Re-read the Gram field and the primary plates.' };
  }
  return { code: 0, name: 'Uninterpretable', note: 'No growth around any disk. Check the base medium is factor-free, the inoculum, and the 5% CO2 atmosphere, then repeat.' };
}

/* ─────────────────────────── anaerobe special-potency disks */

export interface AnaerobeResult { code: number; group: string; note: string }
/**
 * Special-potency disks (vancomycin 5 µg, kanamycin 1000 µg, colistin 10 µg) plus bile growth, pigment and the Gram reaction.
 * `true` means SUSCEPTIBLE (a zone round the disk). code: 1 B. fragilis group, 2 pigmented Prevotella or Porphyromonas,
 * 3 Fusobacterium, 4 Veillonella, 5 Gram-positive anaerobe, 0 pattern not matched.
 */
export function anaerobeGroup(vanc: boolean, kana: boolean, coli: boolean, bileGrowth: boolean, pigment: boolean, gramPositive: boolean): AnaerobeResult {
  if (gramPositive || vanc) {
    return { code: 5, group: 'Gram-positive anaerobe', note: 'A vancomycin zone marks a Gram-positive cell wall. Re-read the Gram field: Clostridium, Cutibacterium, Actinomyces, Peptostreptococcus.' };
  }
  if (!kana && !coli && bileGrowth) {
    return { code: 1, group: 'Bacteroides fragilis group', note: 'Resistant to all three disks and grows in 20% bile, brown to black on Bacteroides bile esculin agar. Expect the CepA cephalosporinase.' };
  }
  if (!kana && coli && pigment) {
    return { code: 2, group: 'Pigmented Prevotella or Porphyromonas', note: 'Kanamycin resistant, colistin susceptible, brick-red fluorescence under a Wood lamp before the colony blackens. Usual source: mouth, sinus, bite wound.' };
  }
  if (kana && coli) {
    return { code: 3, group: 'Fusobacterium', note: 'Kanamycin and colistin susceptible, spot indole positive, no growth on Bacteroides bile esculin agar. F. necrophorum sits behind the Lemierre picture.' };
  }
  if (kana && !coli) {
    return { code: 4, group: 'Veillonella, an anaerobic Gram-negative coccus', note: 'Kanamycin susceptible with a Gram field of tiny cocci, usually part of a mixed oral or abdominal flora.' };
  }
  return { code: 0, group: 'Pattern not matched', note: 'Repeat the disks on a pure subculture, confirm the Gram reaction, then identify by MALDI-TOF or 16S sequencing.' };
}

/* ─────────────────────────── Clostridioides difficile algorithm */

export interface CdiffInput {
  formed: boolean;
  stoolsPerDay: number;
  ageMonths: number;
  laxative48h: boolean;
  testedWithin7Days: boolean;
  gdh?: boolean | null;
  toxin?: boolean | null;
  naat?: boolean | null;
}
export interface CdiffResult { code: number; verdict: string; detail: string; tone: 'ok' | 'warn' | 'stop' | 'info' }
/**
 * code 0 reject formed stool, 1 reject repeat within 7 days, 2 do not test routinely for age,
 * 3 hold for laxatives, 4 too few stools, 5 both negative, 6 both positive, 7 needs NAAT arbitration,
 * 8 arbitrated positive, 9 arbitrated negative, 10 specimen qualifies, 11 technical discrepancy.
 */
export function cdiffDecision(i: CdiffInput): CdiffResult {
  if (i.formed) return { code: 0, verdict: 'Reject: formed stool', tone: 'stop', detail: 'A formed stool cannot establish C. difficile infection. Toxigenic organism in a formed stool is colonization, and a positive result will be read as disease and treated. Reject, and ask again if unformed stool follows.' };
  if (i.testedWithin7Days) return { code: 1, verdict: 'Reject: already tested within 7 days', tone: 'stop', detail: 'Do not repeat testing within 7 days during the same episode of diarrhoea. The second test adds false positives, not information.' };
  if (i.ageMonths <= 12) return { code: 2, verdict: 'Do not test: infant 12 months or under', tone: 'stop', detail: 'Testing is never routinely recommended for neonates or infants of 12 months and under. Carriage of toxigenic strains is common at this age, so a positive result does not mean disease. Look for another cause.' };
  if (i.ageMonths <= 24) return { code: 2, verdict: 'Do not test routinely: child of 1 to 2 years', tone: 'warn', detail: 'Testing should not be routinely performed in children of 1 to 2 years with diarrhoea; it may be appropriate once other causes are excluded.' };
  if (i.laxative48h) return { code: 3, verdict: 'Hold: laxatives in the last 48 h', tone: 'warn', detail: 'Laxative stools are not unexplained diarrhoea. Stop the laxative, wait, and test only if the diarrhoea persists.' };
  if (i.stoolsPerDay < 3) return { code: 4, verdict: 'Hold: fewer than 3 unformed stools in 24 h', tone: 'warn', detail: 'The population to test is patients with unexplained, new-onset 3 or more unformed stools in 24 hours. Below that the pre-test probability is too low for any assay to be useful.' };
  const gdh = i.gdh ?? null;
  const toxin = i.toxin ?? null;
  if (gdh === null || toxin === null) return { code: 10, verdict: 'Specimen qualifies: run the algorithm', tone: 'info', detail: 'Run glutamate dehydrogenase and the toxin immunoassay together, with a toxin-gene NAAT held in reserve to arbitrate a split result.' };
  if (!gdh && !toxin) return { code: 5, verdict: 'Not C. difficile infection', tone: 'ok', detail: 'Glutamate dehydrogenase negative and toxin negative: the organism is not present in quantity. Report negative and look for another cause of the diarrhoea.' };
  if (gdh && toxin) return { code: 6, verdict: 'C. difficile infection', tone: 'stop', detail: 'Glutamate dehydrogenase and free toxin both detected: toxigenic organism present and producing toxin. Report, start contact precautions, and review which antibiotic can be stopped.' };
  if (gdh && !toxin) {
    if (i.naat === null || i.naat === undefined) return { code: 7, verdict: 'Split result: arbitrate with NAAT', tone: 'warn', detail: 'Glutamate dehydrogenase positive with no free toxin means organism present, no toxin found by immunoassay. Arbitrate with a toxin-gene NAAT before anything is reported.' };
    return i.naat
      ? { code: 8, verdict: 'Toxigenic C. difficile detected, free toxin not detected', tone: 'warn', detail: 'Report both halves. This pattern covers early disease and asymptomatic carriage alike, so the clinical picture decides. Add that comment rather than a bare positive.' }
      : { code: 9, verdict: 'Negative after arbitration', tone: 'ok', detail: 'Glutamate dehydrogenase is made by non-toxigenic strains too. With no toxin gene, report negative.' };
  }
  return { code: 11, verdict: 'Toxin positive with glutamate dehydrogenase negative', tone: 'warn', detail: 'A rare and usually technical pattern. Repeat both assays on the same specimen before reporting anything.' };
}

/* ─────────────────────────── anaerobic incubation arithmetic */

/** The first safe read of an anaerobic jar, in hours from set-up: never before 48 h. */
export function firstReadHours(minHours = 48): number {
  return Math.max(24, minHours);
}
/** Clock hour at which a jar set up at `setupHour` may first be opened, with the day offset. */
export function readClock(setupHour: number, hours = 48): { hour: number; dayOffset: number } {
  const h = ((Math.round(setupHour) % 24) + 24) % 24;
  const total = h + Math.max(0, hours);
  return { hour: total % 24, dayOffset: Math.floor(total / 24) };
}

/* ─────────────────────────── Proteus swarming */

/** Swarm front radius in mm: a lag, then a near-linear advance, clamped at the rim of a 90 mm plate. */
export function swarmRadius(hours: number, lagH = 2, mmPerHour = 2.4): number {
  const t = Math.max(0, hours - lagH);
  return Math.min(42, t * mmPerHour);
}
/** The concentric terraces a swarming Proteus leaves: one every `periodH` hours. */
export function swarmWaves(hours: number, periodH = 4, lagH = 2, mmPerHour = 2.4): number[] {
  const out: number[] = [];
  for (let t = lagH + periodH; t <= hours; t += periodH) out.push(swarmRadius(t, lagH, mmPerHour));
  return out;
}

/* ─────────────────────────── lactose fermentation on MacConkey */

export type Lac = 'strong' | 'late' | 'none';
/**
 * How pink a colony reads on MacConkey at hour `h`: 0 colourless, 1 fully pink.
 * Strong fermenters pass the neutral-red change point early; late fermenters creep up over 48 to 72 h.
 */
export function lactosePink(h: number, kind: Lac): number {
  const t = Math.max(0, h);
  if (kind === 'none') return 0;
  const half = kind === 'strong' ? 10 : 40;
  return Math.min(1, 1 / (1 + Math.exp(-(t - half) / (kind === 'strong' ? 3 : 9))));
}
/** The bile-salt precipitate halo (mm) that only strong fermenters raise, as the local pH falls. */
export function bileHalo(h: number, kind: Lac): number {
  return kind === 'strong' ? Math.min(3.2, Math.max(0, (h - 12) * 0.18)) : 0;
}

/* ─────────────────────────── self-tests (hand worked) */

export const TESTS: SelfTest[] = [
  ['gneg: ciprofloxacin zone 23 mm on Enterobacterales is I (EUCAST v16.1 S>=25, R<22)', catCode(zoneCategory(23, CIP_ENTERO.sZone, CIP_ENTERO.rZone)), 1, 0],
  ['gneg: ciprofloxacin zone 25 mm on Enterobacterales is S', catCode(zoneCategory(25, CIP_ENTERO.sZone, CIP_ENTERO.rZone)), 0, 0],
  ['gneg: ciprofloxacin MIC 0.5 mg/L on Enterobacterales is I (S<=0.25, R>0.5)', catCode(micCategory(0.5, CIP_ENTERO.sMic, CIP_ENTERO.rMic)), 1, 0],
  ['gneg: MIC read, growth in the first 3 wells of a series from 0.25 mg/L, MIC = 2 mg/L', micFromSeries([true, true, true, false, false, false], 0.25), 2, 0.001],
  ['gneg: 1 uL calibrated loop, 85 colonies = 85 000 CFU/mL', cfuPerMl(85, 1), 85000, 1],
  ['gneg: 10 uL loop, 64 colonies = 6400 CFU/mL', cfuPerMl(64, 10), 6400, 1],
  ['gneg: 64 colonies from 0.1 mL of a 1:1000 dilution of a 1 g in 10 mL homogenate = 6.4e6 CFU/g', cfuPerGram(64, 0.1, 1000, 10), 6.4e6, 1000],
  ['gneg: growth only around the XV disk = X plus V dependence (code 1)', haemophilusFactors(false, false, true, true).code, 1, 0],
  ['gneg: growth around V and XV only = V dependence (code 2)', haemophilusFactors(false, true, true, true).code, 2, 0],
  ['gneg: vancomycin R, kanamycin R, colistin R with growth in bile = B. fragilis group (code 1)', anaerobeGroup(false, false, false, true, false, false).code, 1, 0],
  ['gneg: kanamycin S and colistin S = Fusobacterium (code 3)', anaerobeGroup(false, true, true, false, false, false).code, 3, 0],
  ['gneg: formed stool is rejected for C. difficile testing (code 0)', cdiffDecision({ formed: true, stoolsPerDay: 5, ageMonths: 480, laxative48h: false, testedWithin7Days: false }).code, 0, 0],
  ['gneg: GDH positive with toxin negative needs NAAT arbitration (code 7)', cdiffDecision({ formed: false, stoolsPerDay: 4, ageMonths: 480, laxative48h: false, testedWithin7Days: false, gdh: true, toxin: false, naat: null }).code, 7, 0],
  ['gneg: an 8-month-old infant is not tested for C. difficile (code 2)', cdiffDecision({ formed: false, stoolsPerDay: 6, ageMonths: 8, laxative48h: false, testedWithin7Days: false, gdh: true, toxin: true }).code, 2, 0],
  ['gneg: a jar set up at 15:00 is first opened 48 h later, two calendar days on', readClock(15, 48).dayOffset, 2, 0],
  ['gneg: first safe read of an anaerobic jar is 48 h', firstReadHours(48), 48, 0],
  ['gneg: Proteus swarm front at 12 h, 2 h lag, 2.4 mm/h = 24 mm', swarmRadius(12), 24, 0.01],
  ['gneg: a non-fermenter never turns MacConkey pink, even at 48 h', lactosePink(48, 'none'), 0, 0],
];
