import type { SelfTest } from './types';

/* ═══════════════ Colony counts from a calibrated loop ═══════════════ */

/** CFU/mL from the colonies on a plate inoculated with a calibrated loop of `loopUl` microlitres. */
export function cfuPerMl(colonies: number, loopUl: number): number {
  const c = Math.max(0, Math.round(colonies));
  const u = loopUl > 0 ? loopUl : 1;
  return (c * 1000) / u;
}

/** Powers-of-ten label a laboratory reports, e.g. 42000 -> "4.2 x 10^4". */
export function sciLabel(v: number): string {
  if (!Number.isFinite(v) || v <= 0) return 'no growth';
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  return `${(Math.round(m * 10) / 10).toFixed(1)} x 10^${e}`;
}

export type UrineMethod = 'spa' | 'cath' | 'clean' | 'bag';

/**
 * Significance threshold in CFU/mL by collection method.
 * 0 = any growth counts (suprapubic aspirate); -1 = the method cannot establish infection (bag).
 * Paediatric numbers: Canadian Paediatric Society 2026. Adult voided: >=10^5 classical criterion.
 */
export function urineThresholdCfu(method: UrineMethod): number {
  if (method === 'spa') return 0;
  if (method === 'cath') return 5e4;
  if (method === 'clean') return 1e5;
  return -1;
}

/** The lower "possible" band an institutional pathway reports below the definite threshold. */
export function urinePossibleCfu(method: UrineMethod): number {
  if (method === 'cath') return 1e4;
  if (method === 'clean') return 5e4;
  return urineThresholdCfu(method);
}

export type UrineBand = 'significant' | 'possible' | 'below' | 'not-diagnostic' | 'mixed';

/**
 * Band a urine count falls in. `species` is the number of organisms isolated:
 * three or more with no predominant organism is heavy mixed growth (probable contamination).
 */
export function urineBand(cfu: number, method: UrineMethod, species: number, symptomatic: boolean): UrineBand {
  if (species >= 3) return 'mixed';
  if (method === 'bag') return cfu <= 0 ? 'below' : 'not-diagnostic';
  const t = urineThresholdCfu(method);
  if (method === 'spa') return cfu > 0 ? 'significant' : 'below';
  if (cfu >= t) return 'significant';
  // symptomatic low-count cystitis: 10^2 CFU/mL voided, 10^3 single species in children
  if (symptomatic && cfu >= (method === 'clean' ? 1e2 : 1e3)) return 'possible';
  if (!symptomatic && cfu >= urinePossibleCfu(method)) return 'possible';
  return 'below';
}

/* ═══════════════ Respiratory quantitation and specimen quality ═══════════════ */

export type RespSpecimen = 'bal' | 'psb' | 'eta' | 'bronch' | 'sputum';

/** Quantitative culture threshold in CFU/mL (UK SMI B 57; ATS/IDSA 2016 give the same cut-offs). */
export function respThresholdCfu(s: RespSpecimen): number {
  if (s === 'bal') return 1e4;
  if (s === 'psb') return 1e3;
  if (s === 'eta') return 1e5;
  if (s === 'bronch') return 1e5;
  return -1;
}

/** Leucocytes per squamous epithelial cell on the low-power Gram stain screen. */
export function sputumRatio(wbc: number, sec: number): number {
  const w = Math.max(0, wbc);
  const s = Math.max(0, sec);
  if (s === 0) return w > 0 ? 99 : 0;
  return Math.round((w / s) * 100) / 100;
}

/** A ratio under 2 leucocytes per squamous cell marks a salivary specimen the laboratory may reject. */
export function sputumAcceptable(wbc: number, sec: number): boolean {
  return sputumRatio(wbc, sec) >= 2;
}

/* ═══════════════ Blood culture: volume, yield and time to positivity ═══════════════ */

/** Estimated total blood volume: about 100 mL/kg in a neonate, about 80 mL/kg thereafter. */
export function totalBloodVolumeMl(weightKg: number, neonate: boolean): number {
  const w = Math.max(0, weightKg);
  return w * (neonate ? 100 : 80);
}

/** Share of the child's total blood volume taken by the draw, as a percentage. */
export function shareOfBloodVolume(drawnMl: number, weightKg: number, neonate: boolean): number {
  const tbv = totalBloodVolumeMl(weightKg, neonate);
  if (tbv <= 0) return 0;
  return Math.round((Math.max(0, drawnMl) / tbv) * 1000) / 10;
}

export interface KelloggBand { label: string; totalMl: number; maxPct: number; bottles: string }
const KELLOGG: KelloggBand[] = [
  { label: '<=1 kg', totalMl: 2, maxPct: 4, bottles: '1 paediatric bottle, 2 mL' },
  { label: '1.1-2 kg', totalMl: 4.5, maxPct: 4.5, bottles: '2 mL then 2.5 mL' },
  { label: '2.1-12.7 kg', totalMl: 6, maxPct: 3, bottles: '2 x 3 mL' },
  { label: '12.8-36.3 kg', totalMl: 23, maxPct: 2.9, bottles: '2 sets, 10 mL + 10 mL and 3 mL' },
  { label: '>36.3 kg', totalMl: 60, maxPct: 2.8, bottles: '2-3 sets, 20 mL each' },
];

/** The weight band of the derivation table, with the volume it recommends. */
export function kelloggBand(weightKg: number): KelloggBand {
  const w = Math.max(0, weightKg);
  if (w <= 1) return KELLOGG[0];
  if (w <= 2) return KELLOGG[1];
  if (w <= 12.7) return KELLOGG[2];
  if (w <= 36.3) return KELLOGG[3];
  return KELLOGG[4];
}
export const KELLOGG_BANDS = KELLOGG;

/**
 * Probability that at least one organism enters the bottle, from the Poisson model
 * P = 1 - e^(-load x volume). A teaching model of why volume drives yield, not a measured curve.
 */
export function detectionProbability(loadCfuPerMl: number, volumeMl: number): number {
  const lambda = Math.max(0, loadCfuPerMl) * Math.max(0, volumeMl);
  if (lambda <= 0) return 0;
  return 1 - Math.exp(-Math.min(60, lambda));
}

export interface TtpInput {
  /** organisms per mL of the patient's blood */
  loadCfuPerMl: number;
  /** mL of blood put into the bottle */
  volumeMl: number;
  /** generation time in minutes */
  doublingMin: number;
  /** lag before exponential growth, minutes */
  lagMin?: number;
  /** broth volume in the bottle, mL */
  brothMl?: number;
  /** prior antibiotics: a fraction of the inoculum stays viable and the lag lengthens */
  priorAntibiotics?: boolean;
}

/** Hours from loading the bottle until the detector flags it, capped at the 120 h protocol. */
export function ttpHours(i: TtpInput): number {
  const broth = i.brothMl && i.brothMl > 0 ? i.brothMl : 40;
  const vol = Math.max(0, i.volumeMl);
  const load = Math.max(0, i.loadCfuPerMl) * (i.priorAntibiotics ? 0.1 : 1);
  const organisms = load * vol;
  if (organisms < 1 || vol <= 0) return 120;
  const n0 = organisms / (broth + vol);
  const g = i.doublingMin > 0 ? i.doublingMin : 20;
  const lag = (i.lagMin ?? 0) + (i.priorAntibiotics ? 120 : 0);
  const minutes = lag + g * Math.log2(1e8 / n0);
  return Math.min(120, Math.round((minutes / 60) * 1000) / 1000);
}

/** Whole hours at which the instrument would flag, for drawing the growth curve. */
export function flagHour(i: TtpInput): number {
  return Math.ceil(ttpHours(i));
}

/* ═══════════════ Differential time to positivity ═══════════════ */

/** Minutes by which the catheter bottle flags before the peripheral bottle. */
export function dtpMinutes(catheterH: number, peripheralH: number): number {
  return Math.round((peripheralH - catheterH) * 60);
}

/** The 2-hour rule: >=120 min supports a catheter-related bloodstream infection. */
export function dtpSupportsCrbsi(minutes: number): boolean {
  return minutes >= 120;
}

/* ═══════════════ Contaminant versus true bacteraemia ═══════════════ */

export type BloodOrganism =
  | 'spneumo' | 'ecoli' | 'enteric' | 'paeruginosa' | 'candida' | 'saureus'
  | 'enterococcus' | 'viridans' | 'cons' | 'bacillus' | 'corynebacterium' | 'cutibacterium';

/** Share of isolates of this organism that were true pathogens, as a percentage (Weinstein series). */
export const PATHOGEN_SHARE: Record<BloodOrganism, number> = {
  spneumo: 100, ecoli: 99.3, enteric: 96.3, paeruginosa: 96.4, candida: 93.3, saureus: 87.2,
  enterococcus: 69.9, viridans: 38, cons: 12.4, bacillus: 8.3, corynebacterium: 1.9, cutibacterium: 1.9,
};

export interface ContamInput {
  organism: BloodOrganism;
  setsDrawn: number;
  setsPositive: number;
  ttpHours: number;
  line: boolean;
  prosthesis: boolean;
  host: 'adult' | 'neutropenic' | 'neonate';
  unwell: boolean;
}
export interface ScoreItem { label: string; detail: string; points: number }
export interface ContamResult { items: ScoreItem[]; score: number; verdict: 'true' | 'indeterminate' | 'contaminant' }

/**
 * A tally of the published criteria that separate a contaminant from true bacteraemia.
 * It is a teaching aid that shows its working, not a validated score.
 */
export function contamTally(i: ContamInput): ContamResult {
  const items: ScoreItem[] = [];
  const share = PATHOGEN_SHARE[i.organism];
  const orgPts = share >= 90 ? 4 : share >= 60 ? 2 : share >= 30 ? 0 : -3;
  items.push({ label: 'Organism', detail: `${share}% of isolates of this organism were true pathogens`, points: orgPts });

  const drawn = Math.max(1, Math.round(i.setsDrawn));
  const pos = Math.min(drawn, Math.max(0, Math.round(i.setsPositive)));
  let setPts = 0;
  let setDetail = '';
  if (drawn === 1) { setPts = 0; setDetail = 'only one set drawn: a single set cannot separate the two'; }
  else if (pos === drawn) { setPts = 3; setDetail = `${pos} of ${drawn} sets positive from separate venipunctures`; }
  else if (pos >= 2) { setPts = 2; setDetail = `${pos} of ${drawn} sets positive`; }
  else { setPts = -2; setDetail = `${pos} of ${drawn} sets positive: usually only one set grows in contamination`; }
  items.push({ label: 'Sets positive', detail: setDetail, points: setPts });

  const ttp = Math.max(0, i.ttpHours);
  const ttpPts = ttp < 16 ? 2 : ttp <= 24 ? 1 : -1;
  items.push({ label: 'Time to positivity', detail: `${ttp.toFixed(1)} h (contaminants average about 23 h, pathogens about 14 h in infants)`, points: ttpPts });

  const matPts = (i.line ? 1 : 0) + (i.prosthesis ? 1 : 0);
  items.push({
    label: 'Foreign material',
    detail: i.line || i.prosthesis ? `${[i.line ? 'central line' : '', i.prosthesis ? 'prosthesis' : ''].filter(Boolean).join(' and ')} present: a skin commensal can be the pathogen` : 'no line, no prosthesis',
    points: matPts,
  });

  const hostPts = i.host === 'adult' ? 0 : 1;
  items.push({ label: 'Host', detail: i.host === 'neutropenic' ? 'neutropenic' : i.host === 'neonate' ? 'newborn, often a single small-volume set' : 'immunocompetent adult', points: hostPts });

  const clinPts = i.unwell ? 1 : -1;
  items.push({ label: 'Clinical picture', detail: i.unwell ? 'fever, chills or hypotension' : 'no fever, chills or hypotension', points: clinPts });

  const score = items.reduce((s, it) => s + it.points, 0);
  const verdict: ContamResult['verdict'] = score >= 5 ? 'true' : score >= 1 ? 'indeterminate' : 'contaminant';
  return { items, score, verdict };
}

/** Contamination rate as a percentage of eligible sets (CDC primary measure). */
export function contaminationRate(contaminatedSets: number, eligibleSets: number): number {
  if (eligibleSets <= 0) return 0;
  return Math.round((Math.max(0, contaminatedSets) / eligibleSets) * 1000) / 10;
}

/* ═══════════════ Prosthetic joint specimens ═══════════════ */

export interface PjiInput {
  samples: number;
  concordant: number;
  virulent: boolean;
  synovialWbcPerUl: number;
  sonicateCfuPerMl: number;
  sonicateDone: boolean;
}
/** 2 = infection, 1 = indeterminate, 0 = probable contamination. */
export function pjiVerdictCode(i: PjiInput): number {
  const n = Math.max(0, Math.round(i.samples));
  const c = Math.min(n, Math.max(0, Math.round(i.concordant)));
  if (c >= 2) return 2;
  if (c === 1 && i.virulent) return 2;
  if (c === 1 && (i.synovialWbcPerUl > 3000 || (i.sonicateDone && i.sonicateCfuPerMl > 50))) return 1;
  if (c === 1) return 0;
  if (i.synovialWbcPerUl > 3000 || (i.sonicateDone && i.sonicateCfuPerMl > 50)) return 1;
  return 0;
}
export function pjiVerdictLabel(code: number): string {
  return code === 2 ? 'Infection' : code === 1 ? 'Indeterminate' : 'Probable contamination';
}

/* ═══════════════ Self-tests ═══════════════ */

export const TESTS: SelfTest[] = [
  ['clin: 42 colonies with a 1 uL loop = 42000 CFU/mL', cfuPerMl(42, 1), 42000, 0],
  ['clin: 42 colonies with a 10 uL loop = 4200 CFU/mL', cfuPerMl(42, 10), 4200, 0],
  ['clin: 55 colonies, 1 uL loop, stays below the 10^5 clean-catch threshold', cfuPerMl(55, 1) >= urineThresholdCfu('clean') ? 1 : 0, 0, 0],
  ['clin: 120 colonies, 1 uL loop, catheter crosses 5 x 10^4', cfuPerMl(120, 1) >= urineThresholdCfu('cath') ? 1 : 0, 1, 0],
  ['clin: DTP of 4.2 h against 7.1 h = 174 min', dtpMinutes(4.2, 7.1), 174, 0],
  ['clin: 174 min meets the 2 h rule', dtpSupportsCrbsi(dtpMinutes(4.2, 7.1)) ? 1 : 0, 1, 0],
  ['clin: 3 mL from a 6 kg infant = 0.6% of blood volume', shareOfBloodVolume(3, 6, false), 0.6, 0.05],
  ['clin: 20 kg child band culture volume 23 mL', kelloggBand(20).totalMl, 23, 0],
  ['clin: detection at 1 CFU/mL in 1 mL = 0.632', detectionProbability(1, 1), 0.6321, 0.001],
  ['clin: detection at 1 CFU/mL in 4 mL = 0.982', detectionProbability(1, 4), 0.9817, 0.001],
  ['clin: TTP 10 CFU/mL, 10 mL, 20 min doubling = 8.5 h', ttpHours({ loadCfuPerMl: 10, volumeMl: 10, doublingMin: 20 }), 8.525, 0.05],
  ['clin: sputum 25 WBC to 10 squamous cells = ratio 2.5', sputumRatio(25, 10), 2.5, 0],
  ['clin: 2 of 5 concordant samples = infection (code 2)', pjiVerdictCode({ samples: 5, concordant: 2, virulent: false, synovialWbcPerUl: 1200, sonicateCfuPerMl: 0, sonicateDone: false }), 2, 0],
  ['clin: 1 of 5 concordant, low virulence, normal cell count = contamination (code 0)', pjiVerdictCode({ samples: 5, concordant: 1, virulent: false, synovialWbcPerUl: 900, sonicateCfuPerMl: 0, sonicateDone: false }), 0, 0],
  ['clin: 4 contaminated sets of 200 = 2.0%', contaminationRate(4, 200), 2, 0],
  ['clin: catheter urine possible band starts at 10^4 CFU/mL', urinePossibleCfu('cath'), 1e4, 0],
];
