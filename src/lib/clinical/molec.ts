/**
 * Bench math for the molecular domain: quantitative amplification, melting analysis,
 * panel performance arithmetic, turnaround timelines and a diagnostic-stewardship simulation.
 * Pure functions only. Every curve is deterministic for a given input.
 */
import type { SelfTest } from './types';

export function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.min(hi, Math.max(lo, v));
}

/* ══════════════════ 1. standard-curve arithmetic ══════════════════ */

/** Slope of a perfectly efficient standard curve: -1/log10(2) = -3.3219 cycles per tenfold. */
export const IDEAL_SLOPE = -1 / Math.log10(2);

/** %E = 100 x (-1 + 10^(-1/slope)). MIQE 2.0. Slope must be negative. */
export function effFromSlope(slope: number): number {
  if (!Number.isFinite(slope) || slope > -0.05) return 0;
  return 100 * (-1 + Math.pow(10, -1 / slope));
}

/** The slope a stated efficiency implies. */
export function slopeFromEff(effPct: number): number {
  const e = clamp(effPct, 1, 300);
  return -1 / Math.log10(1 + e / 100);
}

/** Intercept of Cq = b + m*log10(copies) fixed through one known calibrator point. */
export function interceptFromAnchor(ctRef: number, copiesRef: number, slope: number): number {
  if (!(copiesRef > 0) || !Number.isFinite(ctRef)) return 0;
  return ctRef - slope * Math.log10(copiesRef);
}

/** copies = 10^((Ct - b)/m). Returns 0 for a non-crossing or malformed curve. */
export function ctToCopies(ct: number, slope: number, intercept: number): number {
  if (!Number.isFinite(ct) || slope > -0.05) return 0;
  const v = Math.pow(10, (ct - intercept) / slope);
  return Number.isFinite(v) ? v : 0;
}

/** Cq a given input would reach. Returns 999 (never crosses) when there is nothing to amplify. */
export function copiesToCt(copies: number, slope: number, intercept: number): number {
  if (!(copies > 0) || slope > -0.05) return 999;
  const v = intercept + slope * Math.log10(copies);
  return Number.isFinite(v) ? v : 999;
}

/** Copies delivered to one reaction: concentration x volume extracted x recovery x eluate fraction used. */
export function copiesPerReaction(copiesPerMl: number, inputMl: number, recovery = 1, eluateFraction = 1): number {
  const v = clamp(copiesPerMl, 0, 1e15) * clamp(inputMl, 0, 10) * clamp(recovery, 0, 1) * clamp(eluateFraction, 0, 1);
  return Number.isFinite(v) ? v : 0;
}

/** Probability that a reaction receives at least one copy when the mean is `mean` (Poisson). */
export function poissonDetect(mean: number): number {
  const m = clamp(mean, 0, 1e6);
  return 1 - Math.exp(-m);
}

/** Mean copies per reaction needed for a stated hit rate: the Poisson floor behind any limit of detection. */
export function copiesForHitRate(hitRate: number): number {
  const p = clamp(hitRate, 0.001, 0.9999);
  return -Math.log(1 - p);
}

/* ══════════════════ 2. predictive values and case counts ══════════════════ */

export function ppv(sens: number, spec: number, prevalence: number): number {
  const se = clamp(sens, 0, 1), sp = clamp(spec, 0, 1), p = clamp(prevalence, 0, 1);
  const num = p * se;
  const den = num + (1 - p) * (1 - sp);
  return den > 0 ? num / den : 0;
}

export function npv(sens: number, spec: number, prevalence: number): number {
  const se = clamp(sens, 0, 1), sp = clamp(spec, 0, 1), p = clamp(prevalence, 0, 1);
  const num = (1 - p) * sp;
  const den = num + p * (1 - se);
  return den > 0 ? num / den : 0;
}

export interface CaseCounts { tested: number; tp: number; fn: number; fp: number; tn: number; positives: number; ppvPct: number }

/** Whole-number 2x2 for a worked cohort: what a stated sensitivity and specificity do to N tests. */
export function caseCounts(tested: number, prevalence: number, sens: number, spec: number): CaseCounts {
  const n = Math.round(clamp(tested, 0, 1e7));
  const p = clamp(prevalence, 0, 1);
  const diseased = Math.round(n * p);
  const well = n - diseased;
  const tp = Math.round(diseased * clamp(sens, 0, 1));
  const fn = diseased - tp;
  const tn = Math.round(well * clamp(spec, 0, 1));
  const fp = well - tn;
  const positives = tp + fp;
  return { tested: n, tp, fn, fp, tn, positives, ppvPct: positives > 0 ? (100 * tp) / positives : 0 };
}

/* ══════════════════ 3. the amplification curve ══════════════════ */

export type Chemistry = 'probe' | 'dye';
export type PcrCall = 'detected' | 'detected-blq' | 'not-detected' | 'invalid' | 'dimer';

export interface PcrInput {
  /** log10 target copies delivered to the reaction */
  logCopies: number;
  /** amplification efficiency of the uninhibited assay, % */
  effPct: number;
  /** inhibition carried through extraction, 0-100 */
  inhibitionPct: number;
  chemistry: Chemistry;
  /** copies of the internal amplification control spiked into every reaction */
  icCopies: number;
  cycles: number;
}

export interface PcrResult {
  slope: number; intercept: number;
  effEffective: number;
  cq: number; icCq: number;
  crossed: boolean; icCrossed: boolean;
  threshold: number; plateau: number;
  curve: [number, number][];
  icCurve: [number, number][];
  copiesPerMl: number;
  call: PcrCall;
  headline: string;
  why: string[];
  nextStep: string;
}

const CURVE_K = 0.55;          // sigmoid steepness at full efficiency
const MID_OFFSET = 4.6;        // cycles between threshold crossing and curve midpoint
const ANCHOR_CT = 20;          // a well-behaved assay reads 10^6 copies at Ct 20.0
const ANCHOR_COPIES = 1e6;
const EXTRACT_ML = 0.2;        // 200 µL specimen into the extraction
const ELUATE_FRACTION = 0.25;  // a quarter of the eluate goes into the reaction

/** Sigmoid fluorescence, in arbitrary units, positioned so the curve crosses `threshold` exactly at `cq`. */
function sigmoid(cycle: number, cq: number, plateau: number, k: number): number {
  const mid = cq + MID_OFFSET;
  return plateau / (1 + Math.exp(-k * (cycle - mid)));
}

/**
 * One real-time reaction. Inhibition flattens the slope (lower effective efficiency) and
 * lowers the plateau; the internal control, spiked at a fixed copy number, feels the same inhibition.
 */
export function runPcr(input: PcrInput): PcrResult {
  const cycles = Math.round(clamp(input.cycles, 30, 50));
  const inh = clamp(input.inhibitionPct, 0, 100) / 100;
  const effBase = clamp(input.effPct, 40, 110);
  const effEffective = Math.max(5, effBase * (1 - 0.75 * inh));
  const slope = slopeFromEff(effEffective);
  const intercept = interceptFromAnchor(ANCHOR_CT, ANCHOR_COPIES, slope);

  const copies = Math.pow(10, clamp(input.logCopies, 0, 9));
  const targetCopies = clamp(input.logCopies, 0, 9) <= 0 ? 0 : copies;
  const cqRaw = copiesToCt(targetCopies, slope, intercept);
  const icCqRaw = copiesToCt(clamp(input.icCopies, 0, 1e7), slope, intercept);

  const crossed = cqRaw <= cycles;
  const icCrossed = icCqRaw <= cycles;
  const k = CURVE_K * clamp(effEffective / 100, 0.35, 1.2);
  const plateau = 1 - 0.45 * inh;
  const threshold = plateau / (1 + Math.exp(k * MID_OFFSET));
  const baseline = 0.012;

  const curve: [number, number][] = [];
  const icCurve: [number, number][] = [];
  for (let n = 1; n <= cycles; n++) {
    const f = targetCopies > 0 ? sigmoid(n, cqRaw, plateau, k) : 0;
    curve.push([n, baseline + f]);
    icCurve.push([n, baseline + sigmoid(n, icCqRaw, plateau * 0.8, k)]);
  }

  // Concentration reported back to the specimen, undoing the extraction arithmetic.
  const copiesPerMl = targetCopies > 0 ? targetCopies / (EXTRACT_ML * ELUATE_FRACTION) : 0;

  // Primer dimer: an intercalating dye reports any double-stranded product, and dimer
  // dominates when there is little or no target to compete for primers.
  const dimerDominant = input.chemistry === 'dye' && clamp(input.logCopies, 0, 9) < 1.5;

  let call: PcrCall;
  let headline: string;
  let nextStep: string;
  const why: string[] = [];

  if (!crossed && !icCrossed) {
    call = 'invalid';
    headline = 'Invalid: inhibited, not negative';
    why.push(`The internal control did not cross by cycle ${cycles}, so nothing was asked of this specimen.`);
    why.push('A target-negative, control-failed reaction says the chemistry stopped, not that the target is absent.');
    nextStep = 'Dilute the extract tenfold and repeat, or re-extract with a different chemistry; if the control still fails, ask for another specimen.';
  } else if (!crossed) {
    call = dimerDominant ? 'dimer' : 'not-detected';
    headline = dimerDominant ? 'No specific product: melt peak is primer dimer' : 'Not detected';
    why.push(`The internal control crossed at Cq ${icCqRaw.toFixed(1)}, so the reaction worked.`);
    why.push(dimerDominant
      ? 'With an intercalating dye the rise comes from short dimer, which melts well below the amplicon: read the melting curve before calling anything positive.'
      : `No target curve by cycle ${cycles}. Report not detected, with the assay's limit of detection on the report.`);
    nextStep = dimerDominant
      ? 'Confirm on the melting curve, then report not detected; a dimer that large needs the primer design reviewed.'
      : 'Report not detected for the targets this assay covers; a negative result does not exclude an off-panel organism.';
  } else if (cqRaw > cycles - 7) {
    call = 'detected-blq';
    headline = `Detected at Cq ${cqRaw.toFixed(1)}: below the limit of quantification`;
    why.push('Late crossing sits below the lowest concentration that meets the accuracy and precision criteria, where the Poisson floor makes replicates disagree.');
    why.push('Target is present and cannot be counted; that is not the same as not detected.');
    nextStep = 'Report "detected, below the limit of quantification" and repeat on a fresh specimen before calling a trend.';
  } else {
    call = 'detected';
    headline = `Detected at Cq ${cqRaw.toFixed(1)}`;
    why.push(`Read against this curve (slope ${slope.toFixed(2)}, intercept ${intercept.toFixed(1)}), Cq ${cqRaw.toFixed(1)} is ${targetCopies.toExponential(1)} copies per reaction.`);
    if (!icCrossed) why.push('The internal control failed while the target amplified: acceptable, because a high target competes for reagents and the target curve itself proves the reaction worked.');
    nextStep = 'Report the quantitative result in IU/mL or copies/mL with the platform named, because viral loads follow a patient on one platform, not across platforms.';
  }

  if (effEffective < effBase - 2) {
    why.push(`Inhibition pulled the efficiency from ${effBase.toFixed(0)}% to ${effEffective.toFixed(0)}%, flattening the slope to ${slope.toFixed(2)} and pushing every Cq later.`);
  } else if (effBase > 105) {
    why.push('Apparent efficiency above 105% is a warning, not a boast: it points to inhibition or pipetting error at one end of the dilution series.');
  }

  return {
    slope, intercept, effEffective,
    cq: crossed ? cqRaw : 999,
    icCq: icCrossed ? icCqRaw : 999,
    crossed, icCrossed, threshold, plateau, curve, icCurve, copiesPerMl, call, headline, why, nextStep,
  };
}

/* ══════════════════ 4. melting analysis ══════════════════ */

/** -dF/dT against temperature: a sharp specific peak, and a lower, broader dimer peak. */
export function meltCurve(specificAmp: number, dimerAmp: number, tmProduct = 82, tmDimer = 73): [number, number][] {
  const pts: [number, number][] = [];
  const a = clamp(specificAmp, 0, 1.5), d = clamp(dimerAmp, 0, 1.5);
  for (let t = 65; t <= 95; t += 0.5) {
    const peak = a * Math.exp(-Math.pow(t - tmProduct, 2) / (2 * 1.1 * 1.1));
    const dim = d * Math.exp(-Math.pow(t - tmDimer, 2) / (2 * 1.9 * 1.9));
    pts.push([t, peak + dim]);
  }
  return pts;
}

/** How much specific product and dimer a given reaction leaves behind, for the melting view. */
export function meltAmplitudes(input: PcrInput): { specific: number; dimer: number } {
  const log = clamp(input.logCopies, 0, 9);
  const inh = clamp(input.inhibitionPct, 0, 100) / 100;
  const specific = clamp((log / 9) * 1.0 + 0.08, 0, 1) * (1 - 0.5 * inh);
  const dimer = input.chemistry === 'dye' ? clamp(0.55 - 0.07 * log, 0, 0.6) : 0;
  return { specific, dimer };
}

/* ══════════════════ 5. syndromic panels ══════════════════ */

export type PanelKey = 'resp' | 'gi' | 'me' | 'bcid' | 'pneumo' | 'ji' | 'sti';

export interface PanelSpec {
  key: PanelKey;
  name: string;
  short: string;
  specimen: string;
  targets: string;
  groups: { label: string; items: string }[];
  /** time from loading the cartridge to a result, hours */
  runH: number;
  handsOnMin: number;
  /** what the panel cannot answer */
  misses: string[];
  perf: { target: string; value: string; comparator: string }[];
  cpt: string;
  cost: string;
  alternative: string;
  changesToday: string;
  src: string[];
}

export const PANELS: Record<PanelKey, PanelSpec> = {
  resp: {
    key: 'resp', name: 'Respiratory panel (BIOFIRE RP2.1)', short: 'Respiratory',
    specimen: 'Nasopharyngeal swab in transport medium or saline',
    targets: '22 targets: 18 viruses, 4 bacteria',
    groups: [
      { label: 'Viruses', items: 'Influenza A with subtypes, influenza B, SARS-CoV-2, respiratory syncytial virus, parainfluenza 1-4, human metapneumovirus, adenovirus, rhinovirus/enterovirus reported as one target, four seasonal coronaviruses' },
      { label: 'Bacteria', items: 'Bordetella pertussis, Bordetella parapertussis, Mycoplasma pneumoniae, Chlamydia pneumoniae' },
    ],
    runH: 0.75, handsOnMin: 2,
    misses: [
      'Rhinovirus and enterovirus are reported together, so an enterovirus D68 question is not answered.',
      'No susceptibility and no quantification: a bacterial target is a detection, not a burden.',
      'Carriage reads as a positive. About 28% of routine monthly nasopharyngeal specimens from healthy infants are virus-positive, rhinovirus most often.',
    ],
    perf: [
      { target: 'Antibiotic prescribing in children', value: '25% (115/452) with a rapid result against 19% (88/456) with usual care; adjusted risk ratio 1.1 (0.9-1.3)', comparator: 'randomised trial, 913 children in a paediatric emergency department' },
      { target: 'Asymptomatic detection, infants', value: '421/1487 (about 28%) of asymptomatic specimens virus-positive; 76% of 394 specimens taken during illness', comparator: 'monthly quantitative PCR in 362 healthy infants to 12 months' },
    ],
    cpt: '12-25 targets tier', cost: 'Highest respiratory tier; a single-target influenza NAAT answers the one question that changes antiviral treatment.',
    alternative: 'Influenza and SARS-CoV-2 single-target or duplex NAAT, with respiratory syncytial virus added in infants.',
    changesToday: 'Isolation and cohorting, and antiviral treatment for influenza. Detection of a rhinovirus rarely changes a management step.',
    src: ['mo-rp21', 'mo-rao-2021', 'mo-asx-infants'],
  },
  gi: {
    key: 'gi', name: 'Gastrointestinal panel (BIOFIRE GI)', short: 'Gastrointestinal',
    specimen: 'Unformed stool in Cary-Blair transport medium',
    targets: '22 targets: bacteria, diarrhoeagenic Escherichia coli pathotypes, parasites and viruses',
    groups: [
      { label: 'Bacteria', items: 'Campylobacter, Salmonella, Shigella/enteroinvasive E. coli, Yersinia enterocolitica, Vibrio including V. cholerae, Plesiomonas shigelloides, Clostridioides difficile toxin A/B genes' },
      { label: 'E. coli pathotypes', items: 'Enteropathogenic, enteroaggregative, enterotoxigenic, Shiga toxin-producing (stx1/stx2) with E. coli O157' },
      { label: 'Parasites', items: 'Giardia lamblia, Cryptosporidium, Entamoeba histolytica, Cyclospora cayetanensis' },
      { label: 'Viruses', items: 'Norovirus GI/GII, rotavirus A, adenovirus F40/41, astrovirus, sapovirus' },
    ],
    runH: 1, handsOnMin: 2,
    misses: [
      'The assay detects nucleic acid, not viable organisms, so it is not a test of cure.',
      'No isolate: a Shiga toxin-positive or Salmonella-positive stool must still be cultured, and the isolate or the broth forwarded to the public health laboratory for serotyping and outbreak comparison.',
      'Colonisation is common. In 93 Peruvian children aged 6-13 months, 330 of 774 non-diarrhoeal stools (42.6%) carried a diarrhoeagenic E. coli pathotype, and only enteropathogenic E. coli was commoner in diarrhoea.',
      'Clostridioides difficile toxin genes are detected in colonised children: carriage exceeds 40% under 12 months.',
    ],
    perf: [
      { target: 'Panel-wide', value: 'Sensitivity 100% for 12 of 22 targets and at least 94.5% for 7 more; specificity at least 97.1% for every target', comparator: '1556 prospectively collected stools against conventional culture and molecular comparators' },
      { target: 'Detection rate and turnaround', value: 'Positivity 32.8% (79/241) against 6.7% in historical controls; time to result 8.94 h against 54.75 h for stool culture', comparator: 'single-centre study, 241 tested patients and 594 historical controls' },
      { target: 'Laboratory cost per patient', value: '$178.24 against $61.17 for conventional testing, with an estimated net saving of $293.61 per patient from fewer repeat tests, less imaging and earlier discharge', comparator: 'same single-centre study; historical controls, personnel time not counted' },
    ],
    cpt: '11 or fewer targets, or 12 or more targets',
    cost: 'Medicare coverage splits at the target count: panels of 11 or fewer targets for outpatient diarrhoea meeting duration or severity criteria, panels of 12 or more only with an immunocompromising condition.',
    alternative: 'Targeted testing driven by the history: Clostridioides difficile for hospital-onset diarrhoea, Shiga toxin with culture after bloody diarrhoea, Giardia and Cryptosporidium antigen after travel or exposure.',
    changesToday: 'Isolation, stopping empirical antibiotics, public health notification, and avoiding antibiotics when Shiga toxin is detected.',
    src: ['mo-buss-2015', 'mo-gi-cost', 'mo-cdc-stec', 'mo-idsa-diarrhea', 'mo-ochoa-2016', 'mo-idsa-cdi', 'mo-lcd-gip'],
  },
  me: {
    key: 'me', name: 'Meningitis and encephalitis panel (BIOFIRE ME)', short: 'Meningitis',
    specimen: '0.2 mL cerebrospinal fluid collected by lumbar puncture',
    targets: '14 targets: 7 viruses, 6 bacteria, 1 yeast',
    groups: [
      { label: 'Bacteria', items: 'Streptococcus pneumoniae, Streptococcus agalactiae, Neisseria meningitidis, Haemophilus influenzae, Listeria monocytogenes, Escherichia coli K1' },
      { label: 'Viruses', items: 'Herpes simplex 1 and 2, varicella-zoster virus, cytomegalovirus, human herpesvirus 6, enterovirus, human parechovirus' },
      { label: 'Yeast', items: 'Cryptococcus neoformans/gattii' },
    ],
    runH: 1, handsOnMin: 2,
    misses: [
      'A negative herpes simplex 1 result does not exclude herpes encephalitis: pooled sensitivity is 84.3%, so repeat or alternative testing is needed when the clinical picture fits.',
      'Arboviruses, Mycobacterium tuberculosis, Treponema pallidum, Borrelia and most fungi other than Cryptococcus are off the panel.',
      'False positives are real: 11.4% of detections before adjudication and 4% after, Streptococcus pneumoniae most often.',
      'No susceptibility and no quantification; culture is still needed for the isolate.',
    ],
    perf: [
      { target: 'Panel-wide', value: 'Sensitivity 90% (95% CI 86-93), specificity 97% (94-99)', comparator: 'meta-analysis of 8 studies, 3059 patients with suspected community-acquired meningitis or encephalitis' },
      { target: 'All bacteria', value: 'Sensitivity 89.5% (81.1-94.4), specificity 97.4% (94-98.9) against culture; sensitivity for Listeria monocytogenes, Haemophilus influenzae and Escherichia coli suboptimal; certainty of evidence low', comparator: 'meta-analysis of 19 studies, 11 351 participants' },
      { target: 'Herpes simplex virus 1', value: 'Sensitivity 84.3% (95% credible interval 72.3-93.0), specificity 99.8%; industry-sponsored studies ran 10 percentage points higher', comparator: '31 studies, 9924 cerebrospinal fluid samples, against real-time PCR' },
    ],
    cpt: '12-25 targets tier', cost: 'A single-target herpes simplex PCR costs a fraction of the panel and is more sensitive for the target that most often changes treatment.',
    alternative: 'Cell count, glucose, protein, Gram stain and culture, with targeted herpes simplex and enterovirus PCR; cryptococcal antigen where risk factors fit.',
    changesToday: 'Stopping aciclovir, stopping or continuing antibiotics, and a lumbar-puncture-to-treatment decision in an infant.',
    src: ['mo-me-bmx', 'mo-tansarli-2020', 'mo-trujillo-2022', 'mo-vaugon-2022'],
  },
  bcid: {
    key: 'bcid', name: 'Blood culture identification panel (BIOFIRE BCID2)', short: 'Blood culture ID',
    specimen: 'An aliquot from a blood culture bottle that has already flagged positive',
    targets: '43 targets: Gram-positive and Gram-negative bacteria, yeasts and resistance genes',
    groups: [
      { label: 'Resistance markers', items: 'mecA/C with MREJ, vanA/vanB, blaCTX-M, blaKPC, blaNDM, blaVIM, blaIMP, blaOXA-48-like, mcr-1' },
      { label: 'Organisms', items: 'Staphylococcus species with S. aureus and S. epidermidis, Enterococcus faecalis and faecium, streptococci including S. pneumoniae and S. agalactiae, Enterobacterales to species, non-fermenters, anaerobes and Candida species including C. auris' },
    ],
    runH: 1, handsOnMin: 2,
    misses: [
      'It reports what is on the list. An off-panel organism in the bottle gives a negative panel with a positive Gram stain, which still needs subculture.',
      'A resistance gene is not a susceptibility result: the isolate still goes to phenotypic testing.',
      'No mortality benefit for yeast in the pooled analysis.',
    ],
    perf: [
      { target: 'Enterobacterales', value: 'Sensitivity 98.2% (96.3-99.1)', comparator: 'meta-analysis of 9 studies, 2005 blood cultures, against phenotypic or genotypic reference' },
      { target: 'Staphylococcus aureus', value: 'Sensitivity 96.0% (90.4-98.4); mecA/C with MREJ 93.9% (83.0-98.0)', comparator: 'same meta-analysis' },
      { target: 'Mortality', value: 'Odds ratio 0.66 (0.54-0.80), number needed to treat 20; with a stewardship programme 0.64 (0.51-0.79), without one 0.72 (0.46-1.12, not significant); time to effective therapy 5.03 h shorter, stay 2.48 days shorter', comparator: 'meta-analysis of 31 studies, 5920 patients with bloodstream infection' },
    ],
    cpt: 'Multiplex organism identification from a positive culture', cost: 'Justified where a stewardship team acts on the result in the same shift; without one the pooled mortality benefit disappears.',
    alternative: 'Gram stain now, then identification by mass spectrometry from a short-incubation subculture.',
    changesToday: 'De-escalation from vancomycin when a coagulase-negative staphylococcus is named, escalation when a carbapenemase gene is found, and antifungal choice when Candida is named.',
    src: ['mo-peri-2022', 'mo-timbrook-2017'],
  },
  pneumo: {
    key: 'pneumo', name: 'Pneumonia panel (BIOFIRE Pneumonia)', short: 'Pneumonia',
    specimen: 'Sputum-like (sputum, endotracheal aspirate) or bronchoalveolar lavage-like specimen',
    targets: '26 organism targets plus 7 antimicrobial resistance gene targets',
    groups: [
      { label: 'Semiquantitative bacteria', items: 'Reported in bins of approximately 10^4, 10^5, 10^6 or at least 10^7 genomic copies per millilitre' },
      { label: 'Qualitative targets', items: 'Atypical bacteria and respiratory viruses, reported detected or not detected' },
    ],
    runH: 1, handsOnMin: 2,
    misses: [
      'The bins are not colony counts. The FDA review states they are not equivalent to CFU/mL and do not consistently correlate with the quantity of bacterial analyte, so a bin must not be read as a quantitative culture threshold.',
      'A resistance gene is not matched to an organism when several are detected.',
      'Culture is still needed for susceptibility testing and for off-panel organisms.',
    ],
    perf: [
      { target: 'Semiquantitative reporting', value: 'Bacterial targets reported in approximately 10^4, 10^5, 10^6 or at least 10^7 genomic copies per millilitre, about one hour to result', comparator: 'FDA 510(k) decision summary K180966' },
    ],
    cpt: '12-25 targets tier', cost: 'Adds a panel charge to a specimen that will be cultured anyway; its value is the hour, not the organism list.',
    alternative: 'Gram stain and quantitative or semiquantitative culture, with a targeted test for Legionella and influenza.',
    changesToday: 'Narrowing empirical cover in a ventilated patient while culture runs.',
    src: ['mo-fda-pneumo'],
  },
  ji: {
    key: 'ji', name: 'Joint infection panel (BIOFIRE JI)', short: 'Joint',
    specimen: '0.2 mL synovial fluid',
    targets: '39 targets: 15 Gram-positive, 14 Gram-negative, 2 yeast, 8 resistance markers',
    groups: [
      { label: 'Organisms', items: 'Gram-positive and Gram-negative bacteria of native and prosthetic joint infection, with Candida species' },
      { label: 'Resistance markers', items: 'Methicillin resistance, vancomycin resistance, extended-spectrum beta-lactamase and carbapenemase genes' },
    ],
    runH: 1, handsOnMin: 2,
    misses: [
      'Off-panel organisms, including some of the slow-growing causes of prosthetic joint infection, are not covered; culture is still sent.',
      'A positive marker does not replace phenotypic susceptibility testing on the isolate.',
    ],
    perf: [
      { target: 'Panel outline', value: '39 targets on 0.2 mL synovial fluid, about one hour to result with two minutes of hands-on time', comparator: 'manufacturer product page for the de novo authorised panel' },
    ],
    cpt: '12-25 targets tier', cost: 'Adds a panel charge to fluid that is already going to crystal analysis, cell count and culture.',
    alternative: 'Cell count with differential, crystal examination, Gram stain and culture.',
    changesToday: 'Whether to start antibiotics before theatre, and which organism class to cover.',
    src: ['mo-ji-bmx'],
  },
  sti: {
    key: 'sti', name: 'Chlamydia and gonorrhoea assay (transcription-mediated amplification)', short: 'Chlamydia/GC',
    specimen: 'Vaginal, endocervical, urethral swab or first-catch urine',
    targets: '2 targets: Chlamydia trachomatis 23S rRNA, Neisseria gonorrhoeae 16S rRNA',
    groups: [
      { label: 'Chemistry', items: 'Capture oligomers with a deoxyadenosine tail pull the ribosomal RNA onto poly-deoxythymidine magnetic particles; reverse transcriptase and RNA polymerase amplify through a DNA intermediate; acridinium-ester probes are read as relative light units' },
    ],
    runH: 3.5, handsOnMin: 5,
    misses: [
      'A nucleic acid test on a treated patient stays positive for weeks: a test of cure before three weeks reads cleared infection as failure.',
      'No susceptibility. Gonococcal resistance still needs culture, which means a swab taken before treatment.',
    ],
    perf: [
      { target: 'Targets and chemistry', value: 'Amplifies a region of 23S rRNA from Chlamydia trachomatis and of 16S rRNA from Neisseria gonorrhoeae through DNA intermediates', comparator: 'FDA-cleared package insert' },
    ],
    cpt: 'Single-target amplified probe, one per organism', cost: 'Two single-target charges, far below any syndromic tier.',
    alternative: 'None needed: this is already the targeted test.',
    changesToday: 'Treatment, partner notification and reporting.',
    src: ['mo-aptima'],
  },
};

export type Syndrome = 'respiratory' | 'diarrhoea' | 'csf' | 'bloodstream' | 'joint' | 'genital';
export type Host = 'child' | 'adult' | 'immunocompromised';
export type Setting = 'outpatient' | 'ed' | 'inpatient' | 'icu';

export interface PanelAdvice {
  verdict: 'panel' | 'targeted' | 'both' | 'hold';
  panel?: PanelKey;
  title: string;
  reasons: string[];
  alternative: string;
  changesToday: string;
  src: string[];
}

/** Panel against targeted test, for a syndrome, host and setting. */
export function recommendPanel(syndrome: Syndrome, host: Host, setting: Setting, daysAdmitted = 0): PanelAdvice {
  if (syndrome === 'bloodstream') {
    const p = PANELS.bcid;
    return {
      verdict: 'panel', panel: 'bcid',
      title: 'Run the panel on the flagged bottle, and only where someone acts on it',
      reasons: [
        'The specimen is already positive, so prevalence in the tube is 100% and the panel is an identification step, not a screen.',
        'Pooled mortality benefit is confined to hospitals with a stewardship programme: odds ratio 0.64 with one, 0.72 and not significant without.',
        setting === 'icu' || setting === 'inpatient'
          ? 'A result in the same shift moves vancomycin, an antipseudomonal agent or an antifungal.'
          : 'If no one reads the result until the next round, the hour it saves is lost.',
      ],
      alternative: p.alternative, changesToday: p.changesToday, src: p.src,
    };
  }
  if (syndrome === 'csf') {
    const p = PANELS.me;
    return {
      verdict: host === 'child' && setting !== 'outpatient' ? 'both' : 'both',
      panel: 'me',
      title: 'Panel beside culture, never instead of it, and never alone for herpes encephalitis',
      reasons: [
        'Pooled sensitivity is 90% and specificity 97%, so a positive in a low-prevalence population needs the cell count and the clinical picture behind it.',
        'Herpes simplex 1 sensitivity is 84.3%: a negative panel in suspected herpes encephalitis calls for a single-target PCR or a repeat tap.',
        host === 'child'
          ? 'In infants the parechovirus and enterovirus targets are the ones that most often stop antibiotics early.'
          : 'In adults the panel most often answers the enterovirus question and shortens aciclovir.',
        'Cryptococcus false negatives cluster in treated or antigen-positive patients, so antigen testing stays in the algorithm.',
      ],
      alternative: p.alternative, changesToday: p.changesToday, src: p.src,
    };
  }
  if (syndrome === 'diarrhoea') {
    const p = PANELS.gi;
    if (setting === 'inpatient' && daysAdmitted >= 3) {
      return {
        verdict: 'targeted', panel: 'gi',
        title: 'Hospital-onset diarrhoea: Clostridioides difficile testing only',
        reasons: [
          'Diarrhoea starting after three days in hospital is almost never caused by a community enteric pathogen, so a panel finds colonisers and incidental viruses.',
          'Test for Clostridioides difficile when there is unexplained new-onset diarrhoea of three or more unformed stools in 24 h, and not on formed stool.',
          'Medicare coverage does not extend to repeat panel testing within seven days of the same episode.',
        ],
        alternative: 'Clostridioides difficile testing on unformed stool, with a laxative review first.',
        changesToday: 'Isolation and stopping the drug that is causing the diarrhoea.',
        src: ['mo-idsa-cdi', 'mo-lcd-gip', 'mo-shea-dxstew'],
      };
    }
    if (host === 'child' && setting === 'outpatient') {
      return {
        verdict: 'targeted', panel: 'gi',
        title: 'Most childhood diarrhoea needs no panel',
        reasons: [
          'Acute watery diarrhoea in a well child resolves without an organism name, and carriage is high: 42.6% of non-diarrhoeal stools in one infant cohort carried a diarrhoeagenic Escherichia coli pathotype.',
          'Under 12 months a Clostridioides difficile target reports carriage that exceeds 40%, and testing is not recommended.',
          'Bloody diarrhoea, severe or prolonged illness, immunocompromise or a public health question changes the answer.',
        ],
        alternative: 'Shiga toxin testing with culture after bloody diarrhoea; Giardia and Cryptosporidium after exposure.',
        changesToday: 'Little, in a well child who is drinking.',
        src: ['mo-ochoa-2016', 'mo-idsa-cdi', 'mo-idsa-diarrhea'],
      };
    }
    return {
      verdict: 'panel', panel: 'gi',
      title: host === 'immunocompromised' ? 'Panel, with the reflex culture rule attached' : 'Panel where the illness meets the criteria, with the reflex culture rule attached',
      reasons: [
        host === 'immunocompromised'
          ? 'An immunocompromising condition with acute or persistent diarrhoea is the situation Medicare covers for a panel of 12 or more targets.'
          : 'Coverage for the larger panels needs duration (7 days acute, or 14 to 30 days persistent) or signs of severe disease.',
        'Every bacterial target detected must be cultured, in this laboratory or the public health laboratory, so that an isolate exists for serotyping and outbreak comparison.',
        'Read enteroaggregative and enteropathogenic Escherichia coli with the clinical picture; both are carried without disease.',
      ],
      alternative: p.alternative, changesToday: p.changesToday, src: p.src,
    };
  }
  if (syndrome === 'respiratory') {
    const p = PANELS.resp;
    if (setting === 'outpatient' || (setting === 'ed' && host === 'child')) {
      return {
        verdict: 'targeted', panel: 'resp',
        title: 'Test for what changes treatment: influenza, SARS-CoV-2, and respiratory syncytial virus in infants',
        reasons: [
          'A randomised trial in 913 children in a paediatric emergency department found no fall in antibiotic prescribing with a rapid respiratory result: 25% against 19%, adjusted risk ratio 1.1 (0.9-1.3).',
          'About 28% of routine nasopharyngeal specimens from healthy infants are virus-positive, so a detection does not establish the cause.',
          'A single-target influenza NAAT answers the antiviral question at a fraction of the price.',
        ],
        alternative: p.alternative, changesToday: p.changesToday, src: p.src,
      };
    }
    return {
      verdict: 'panel', panel: 'resp',
      title: 'Panel where cohorting, isolation or immunosuppression turns on the organism',
      reasons: [
        host === 'immunocompromised'
          ? 'In immunocompromised patients the wider target list changes isolation, treatment and the decision to proceed with chemotherapy or transplant.'
          : 'In an admitted patient the panel supports bed placement and cohorting during a season with several viruses circulating.',
        'Pertussis targets matter in an infant with a coughing illness; the panel finds them in the same run.',
        'Even here, a positive is a detection: read it with the clinical picture and the season.',
      ],
      alternative: p.alternative, changesToday: p.changesToday, src: p.src,
    };
  }
  if (syndrome === 'joint') {
    const p = PANELS.ji;
    return {
      verdict: 'both', panel: 'ji',
      title: 'Panel with cell count, crystals, Gram stain and culture',
      reasons: [
        '0.2 mL of synovial fluid gives 39 targets in about an hour, which can start or hold antibiotics before theatre.',
        'Some slow-growing causes of prosthetic joint infection are off the panel, so culture is never dropped.',
        'Susceptibility still comes from the isolate.',
      ],
      alternative: p.alternative, changesToday: p.changesToday, src: p.src,
    };
  }
  const p = PANELS.sti;
  return {
    verdict: 'targeted', panel: 'sti',
    title: 'A two-target amplification assay is the test, not a panel',
    reasons: [
      'Chlamydia and gonorrhoea are detected on a swab or first-catch urine by transcription-mediated amplification against ribosomal RNA.',
      'Take a culture swab before treatment where gonococcal susceptibility will be needed.',
      'A test of cure inside three weeks reads residual nucleic acid as treatment failure.',
    ],
    alternative: p.alternative, changesToday: p.changesToday, src: p.src,
  };
}

/* ══════════════════ 6. the positive blood culture clock ══════════════════ */

/** Turnaround figures from the 400-blood-culture before-and-after study (hours). */
export const BCID_STUDY = {
  standardFlag: 16.0, standardProcessing: 67.1, standardTotal: 83.1,
  rapidFlag: 16.1, rapidProcessing: 45.3, rapidTotal: 61.4,
  gramNegStandard: 80.4, gramNegRapid: 56.7, gramPosStandard: 85.6, gramPosRapid: 65.9,
  reportsReadyAt48hStandardPct: 0, reportsReadyAt48hRapidPct: 26.5,
  reportsReadyAt72hStandardPct: 37.3, reportsReadyAt72hRapidPct: 74.6,
} as const;

export interface BcidRoute {
  key: string; label: string;
  /** hours after the bottle flags until this route names the organism */
  idAfterFlagH: number;
  /** hours after the bottle flags until a final report with susceptibility */
  finalAfterFlagH: number;
  gives: string;
  decision: string;
  src: string[];
}

/** The four routes out of a flagged bottle, on one clock. */
export function bcidRoutes(flagH: number): (BcidRoute & { idAtH: number; finalAtH: number })[] {
  const f = clamp(flagH, 6, 48);
  const routes: BcidRoute[] = [
    {
      key: 'gram', label: 'Gram stain from the bottle', idAfterFlagH: 0.5, finalAfterFlagH: BCID_STUDY.standardProcessing,
      gives: 'Organism class and arrangement only: Gram-positive cocci in clusters, Gram-negative bacilli, yeast.',
      decision: 'Cover the class. Clusters mean staphylococci, so vancomycin stays until a species and mecA result arrive.',
      src: ['mo-timbrook-2017'],
    },
    {
      key: 'panel', label: 'Blood culture identification panel', idAfterFlagH: 1.5, finalAfterFlagH: BCID_STUDY.standardProcessing,
      gives: 'Species and resistance markers from the bottle: 43 targets, about one hour of run time after the aliquot reaches the bench.',
      decision: 'De-escalate or escalate now: stop vancomycin for a named coagulase-negative staphylococcus, add cover for a carbapenemase gene, change to an echinocandin for Candida.',
      src: ['mo-peri-2022', 'mo-timbrook-2017'],
    },
    {
      key: 'maldi', label: 'Short-incubation subculture then mass spectrometry with direct susceptibility', idAfterFlagH: 4.5, finalAfterFlagH: BCID_STUDY.rapidProcessing,
      gives: 'Species from a 3 h subculture plate, with automated susceptibility set up from the same growth.',
      decision: 'A full identification and, by the next working period, a susceptibility report: total laboratory turnaround fell from 83.1 h to 61.4 h in 400 blood cultures.',
      src: ['mo-maldi-tat'],
    },
    {
      key: 'conventional', label: 'Overnight subculture, then identification and susceptibility', idAfterFlagH: 20, finalAfterFlagH: BCID_STUDY.standardProcessing,
      gives: 'Species the next morning, susceptibility the following day.',
      decision: 'Nothing changes today. Empirical cover continues through a second night.',
      src: ['mo-maldi-tat'],
    },
  ];
  return routes.map((r) => ({ ...r, idAtH: f + r.idAfterFlagH, finalAtH: f + r.finalAfterFlagH }));
}

/* ══════════════════ 7. diagnostic stewardship rules ══════════════════ */

export type RuleKey = 'restrictOrderer' | 'requireIndication' | 'rejectFormed' | 'noRepeat7d' | 'noInpatientDay3' | 'laxativeStop' | 'reflexCulture' | 'suppressCdiffInfant';

export interface RuleSpec { key: RuleKey; label: string; detail: string; src: string[] }

export const STEWARD_RULES: RuleSpec[] = [
  { key: 'restrictOrderer', label: 'Restrict who may order', detail: 'Infectious diseases, gastroenterology or intensive care approval for a panel of 12 or more targets.', src: ['mo-shea-dxstew', 'mo-lcd-gip'] },
  { key: 'requireIndication', label: 'Require an indication at ordering', detail: 'Duration of diarrhoea, immunocompromising condition or severity must be entered before the order goes through.', src: ['mo-shea-dxstew', 'mo-lcd-gip'] },
  { key: 'rejectFormed', label: 'Reject formed stool', detail: 'A specimen that takes the shape of the container is not tested; the collection standard is part of stewardship.', src: ['mo-shea-dxstew', 'mo-idsa-cdi'] },
  { key: 'noRepeat7d', label: 'Block a repeat within 7 days', detail: 'No repeat panel within seven days of the same diarrhoeal episode, and no second panel on the same day.', src: ['mo-lcd-gip', 'mo-idsa-cdi'] },
  { key: 'noInpatientDay3', label: 'No panel after hospital day 3', detail: 'Diarrhoea that starts after three days in hospital goes to Clostridioides difficile testing, not to a community enteric panel.', src: ['mo-shea-dxstew', 'mo-idsa-cdi'] },
  { key: 'laxativeStop', label: 'Hard stop on laxatives', detail: 'The SHEA guide\'s own example: block Clostridioides difficile orders for patients receiving laxatives.', src: ['mo-shea-dxstew'] },
  { key: 'reflexCulture', label: 'Reflex culture on a bacterial target', detail: 'Any Salmonella, Shigella, Campylobacter, Yersinia, Vibrio or Shiga toxin detection reflexes to culture, and the isolate or broth goes to the public health laboratory.', src: ['mo-cdc-stec', 'mo-idsa-diarrhea'] },
  { key: 'suppressCdiffInfant', label: 'Suppress the toxin-gene result under 12 months', detail: 'Report the rest of the panel with a comment that carriage exceeds 40% in this age group and that the result does not establish disease.', src: ['mo-idsa-cdi'] },
];

export interface StewardOrder {
  id: string;
  vignette: string;
  age: 'infant' | 'child' | 'adult';
  formed: boolean;
  dayOfStay: number;        // 0 = outpatient or emergency department
  indicationGiven: boolean;
  specialistOrdered: boolean;
  repeatWithin7d: boolean;
  onLaxatives: boolean;
  /** what the panel reported when it was run */
  result: string;
  /** did the result change a management step */
  actionable: boolean;
  /** where a blocked order is sent instead, when the rule has a destination */
  reroute?: string;
  why: string;
}

/** A fixed teaching cohort: twelve real-shaped orders, each with what the panel found. */
export const STEWARD_ORDERS: StewardOrder[] = [
  { id: 'o1', vignette: 'Outpatient adult, bloody diarrhoea for 4 days after a barbecue', age: 'adult', formed: false, dayOfStay: 0, indicationGiven: true, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Shiga toxin stx2 with E. coli O157', actionable: true, why: 'Antibiotics withheld, culture reflexed, public health notified.' },
  { id: 'o2', vignette: 'Child of 3, watery diarrhoea for 1 day, drinking well, outpatient', age: 'child', formed: false, dayOfStay: 0, indicationGiven: false, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Enteropathogenic E. coli', actionable: false, why: 'Carried in 9.2% of non-diarrhoeal infant stools; no step changed.' },
  { id: 'o3', vignette: 'Inpatient adult, day 6, three unformed stools since yesterday, on lactulose', age: 'adult', formed: false, dayOfStay: 6, indicationGiven: true, specialistOrdered: false, repeatWithin7d: false, onLaxatives: true, result: 'Clostridioides difficile toxin A/B genes', actionable: false, reroute: 'Stop the laxative, review in 24 h, test only if diarrhoea persists off it', why: 'Laxative-driven stool in a colonised patient: treating it treats the laxative.' },
  { id: 'o4', vignette: 'Formed stool sent from a ward round, no diarrhoea documented', age: 'adult', formed: true, dayOfStay: 2, indicationGiven: false, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Clostridioides difficile toxin A/B genes', actionable: false, reroute: 'Recollect only if three or more unformed stools in 24 h are documented', why: 'A formed stool cannot establish Clostridioides difficile infection at all.' },
  { id: 'o5', vignette: 'Infant of 4 months, diarrhoea and poor feeding, emergency department', age: 'infant', formed: false, dayOfStay: 0, indicationGiven: true, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Rotavirus A and Clostridioides difficile toxin genes', actionable: true, why: 'Rotavirus explains the illness; the toxin-gene result is carriage and is reported with a comment.' },
  { id: 'o6', vignette: 'Adult with acute leukaemia on chemotherapy, diarrhoea for 3 days', age: 'adult', formed: false, dayOfStay: 1, indicationGiven: true, specialistOrdered: true, repeatWithin7d: false, onLaxatives: false, result: 'Norovirus GII', actionable: true, why: 'Isolation and cohorting on a transplant unit, and empirical antibiotics stopped.' },
  { id: 'o7', vignette: 'Second panel on the same patient three days after a negative one, same episode', age: 'adult', formed: false, dayOfStay: 3, indicationGiven: true, specialistOrdered: false, repeatWithin7d: true, onLaxatives: false, result: 'Negative', actionable: false, why: 'A repeat inside seven days of the same episode changes nothing and is not covered.' },
  { id: 'o8', vignette: 'Returning traveller, diarrhoea for 3 weeks, outpatient', age: 'adult', formed: false, dayOfStay: 0, indicationGiven: true, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Giardia lamblia', actionable: true, why: 'Persistent diarrhoea of 14 to 30 days is a covered indication and the result is treated.' },
  { id: 'o9', vignette: 'Child of 7, bloody diarrhoea and abdominal pain, emergency department', age: 'child', formed: false, dayOfStay: 0, indicationGiven: true, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Campylobacter', actionable: true, why: 'Reflexed to culture for the isolate, and notified.' },
  { id: 'o10', vignette: 'Inpatient adult, day 9 of admission, loose stools after a course of ceftriaxone', age: 'adult', formed: false, dayOfStay: 9, indicationGiven: true, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Clostridioides difficile toxin A/B genes', actionable: true, reroute: 'Clostridioides difficile testing on unformed stool, which is the test this patient needed', why: 'Hospital-onset diarrhoea after antibiotics: the right test, reached by the right route.' },
  { id: 'o11', vignette: 'Well adult asking for a test of cure after treated salmonellosis', age: 'adult', formed: false, dayOfStay: 0, indicationGiven: false, specialistOrdered: false, repeatWithin7d: false, onLaxatives: false, result: 'Salmonella', actionable: false, why: 'Nucleic acid persists after clearance; this is not a test of cure.' },
  { id: 'o12', vignette: 'Adult in intensive care, day 2, profuse diarrhoea on enteral feed', age: 'adult', formed: false, dayOfStay: 2, indicationGiven: true, specialistOrdered: true, repeatWithin7d: false, onLaxatives: false, result: 'Negative', actionable: true, why: 'A negative panel with the feed as the explanation stopped empirical metronidazole.' },
];

export interface StewardOutcome {
  sent: number; blocked: number;
  positives: number; actionablePositives: number;
  nonActionablePositives: number; actionableBlocked: number; rerouted: number;
  isolatesForPublicHealth: number;
  commentsAdded: number;
  perOrder: { id: string; blocked: boolean; by: RuleKey | null; reflexed: boolean; commented: boolean }[];
}

/** Apply a set of rules to the teaching cohort and count what reaches the bench. */
export function applyRules(flags: Partial<Record<RuleKey, boolean>>, orders: StewardOrder[] = STEWARD_ORDERS): StewardOutcome {
  const perOrder: StewardOutcome['perOrder'] = [];
  let sent = 0, blocked = 0, positives = 0, actionablePositives = 0, nonActionablePositives = 0, actionableBlocked = 0, isolates = 0, comments = 0, rerouted = 0;
  const bacterial = /Shiga|Salmonella|Shigella|Campylobacter|Yersinia|Vibrio/i;
  for (const o of orders) {
    let by: RuleKey | null = null;
    if (flags.rejectFormed && o.formed) by = 'rejectFormed';
    else if (flags.noRepeat7d && o.repeatWithin7d) by = 'noRepeat7d';
    else if (flags.laxativeStop && o.onLaxatives) by = 'laxativeStop';
    else if (flags.noInpatientDay3 && o.dayOfStay >= 3) by = 'noInpatientDay3';
    else if (flags.requireIndication && !o.indicationGiven) by = 'requireIndication';
    else if (flags.restrictOrderer && !o.specialistOrdered && o.dayOfStay > 0) by = 'restrictOrderer';
    const isBlocked = by !== null;
    const reflexed = !isBlocked && !!flags.reflexCulture && bacterial.test(o.result);
    const commented = !isBlocked && !!flags.suppressCdiffInfant && o.age === 'infant' && /difficile/i.test(o.result);
    if (isBlocked) {
      blocked++;
      if (o.reroute) rerouted++;
      else if (o.actionable) actionableBlocked++;
    } else {
      sent++;
      if (o.result !== 'Negative') {
        positives++;
        if (o.actionable) actionablePositives++; else nonActionablePositives++;
      } else if (o.actionable) {
        actionablePositives++;  // a negative that changed a step still counts as a useful test
      }
      if (reflexed) isolates++;
      if (commented) comments++;
    }
    perOrder.push({ id: o.id, blocked: isBlocked, by, reflexed, commented });
  }
  return { sent, blocked, positives, actionablePositives, nonActionablePositives, actionableBlocked, rerouted, isolatesForPublicHealth: isolates, commentsAdded: comments, perOrder };
}

/* ══════════════════ 8. method selection ══════════════════ */

export type MethodNeed = 'dna' | 'rna';
export type Urgency = 'bedside' | 'sameday' | 'days';

export interface MethodAdvice { method: string; turnaround: string; lod: string; regulatory: string; why: string[]; caveat: string; src: string[] }

export function pickMethod(target: MethodNeed, urgency: Urgency, quantify: boolean, unknownOrganism: boolean): MethodAdvice {
  if (unknownOrganism) {
    return {
      method: urgency === 'days' ? 'Sequencing: 16S rRNA or ITS on an isolate first, metagenomics only when the question stays open' : 'Culture and a targeted assay now; sequencing in parallel',
      turnaround: 'Sanger of an isolate 1-2 days; metagenomic sequencing of cerebrospinal fluid or plasma 1-7 days',
      lod: 'Sequencing depth sets the floor; metagenomics misses low-titre targets that a single-target PCR finds',
      regulatory: 'Laboratory-developed test in nearly every laboratory, so performance specifications must be established locally',
      why: [
        'An unknown organism is the one question amplification cannot answer: a primer pair only finds what it was designed for.',
        'Metagenomics of cerebrospinal fluid found 13 of 58 nervous-system infections that routine testing missed, and still missed 26.',
        'Plasma microbial cell-free DNA reported organisms in 62 of 166 patients with no adjudicated cause.',
      ],
      caveat: 'Read every sequencing result against the commensal background and the clinical picture; a hit is not a diagnosis.',
      src: ['mo-janda-2007', 'mo-wilson-2019', 'mo-karius-2019'],
    };
  }
  if (quantify) {
    return {
      method: target === 'rna' ? 'Real-time reverse-transcription PCR against a traceable calibrator' : 'Real-time PCR against a traceable calibrator',
      turnaround: 'Batched: 4-8 h in the laboratory, usually reported the same day',
      lod: 'Stated as copies/mL or IU/mL with the extraction volume behind it; the lower limit of quantification sits above the limit of detection',
      regulatory: 'Cleared assays exist for the common viral loads; any change of matrix or volume makes it a modified test',
      why: [
        'Only a comparative assay with a standard curve, or digital PCR, returns a number.',
        'Report in International Units per millilitre against a WHO international standard, and name the platform: a change of platform resets the patient\'s baseline.',
        'Digital PCR counts partitions instead of comparing curves, which helps at very low targets and where inhibitors are unavoidable.',
      ],
      caveat: '"Detected, below the limit of quantification" means present and uncountable, not absent.',
      src: ['mo-nibsc-cmv', 'mo-miqe2'],
    };
  }
  if (urgency === 'bedside') {
    return {
      method: 'Cartridge or isothermal point-of-care NAAT',
      turnaround: '15-60 min at the point of care',
      lod: 'Higher than a laboratory assay for some targets; check the cleared claim for the specimen type',
      regulatory: 'Cleared, often waived; using it on an uncleared specimen type makes it a modified test',
      why: [
        'Isothermal chemistries need no thermal cycler, which is what puts them in a cartridge.',
        'In 201 children against a reference influenza PCR, a nicking-enzyme device reached 93.2% sensitivity for influenza A and 97.2% for B, with invalid rates of 0.5-5.5% across platforms.',
        'The result has to arrive while the patient is still there, or the speed buys nothing.',
      ],
      caveat: 'A negative point-of-care result in a high-prevalence season does not exclude influenza; confirm when it changes treatment.',
      src: ['mo-kanwar-2020'],
    };
  }
  return {
    method: target === 'rna' ? 'Real-time reverse-transcription PCR, or transcription-mediated amplification' : 'Real-time PCR with a hydrolysis probe',
    turnaround: 'Batched: a few hours in the laboratory, reported the same day in most laboratories',
    lod: 'Typically tens of copies per millilitre for a cleared single-target assay; state it on the report',
    regulatory: 'Cleared assays used as cleared are verified against the manufacturer\'s claims',
    why: [
      'A probe reports only the specific product, so several targets can be read in one tube.',
      'Transcription-mediated amplification goes straight from RNA and is the chemistry behind the cleared chlamydia and gonorrhoea assays.',
      'A single-target assay answers one question well and is far cheaper than a panel.',
    ],
    caveat: 'A negative single-target test says nothing about any other organism.',
    src: ['mo-aptima', 'mo-miqe2'],
  };
}

/* ══════════════════ 9. self-tests ══════════════════ */

const curve100 = { slope: IDEAL_SLOPE, intercept: interceptFromAnchor(30, 1000, IDEAL_SLOPE) };
const meCounts = caseCounts(500, 0.06, 0.843, 0.998);
const routes18 = bcidRoutes(18);
const panelRoute = routes18.find((r) => r.key === 'panel');
const allRules = applyRules({ rejectFormed: true, noRepeat7d: true, laxativeStop: true, noInpatientDay3: true, requireIndication: true, reflexCulture: true, suppressCdiffInfant: true });

export const TESTS: SelfTest[] = [
  ['efficiency from a -3.32 standard-curve slope is 100% (MIQE 2.0)', effFromSlope(IDEAL_SLOPE), 100, 0.5],
  ['Ct 23.4 on a 100% curve anchored at Ct 30.0 = 1000 copies gives log10 4.99 copies', Math.log10(ctToCopies(23.4, curve100.slope, curve100.intercept)), 4.99, 0.02],
  ['a hundredfold rise in input moves the Cq by 6.64 cycles', copiesToCt(1e3, curve100.slope, curve100.intercept) - copiesToCt(1e5, curve100.slope, curve100.intercept), 6.64, 0.02],
  ['limit of detection 100 copies/mL into a 0.2 mL extraction delivers 20 copies', copiesPerReaction(100, 0.2), 20, 0.001],
  ['Poisson: 3 copies per reaction are detected 95% of the time', poissonDetect(3), 0.9502, 0.002],
  ['vanB rectal swab: PPV 1.42% at 0.27% prevalence, 85.4% sensitivity, 83.9% specificity', 100 * ppv(0.854, 0.839, 0.0027), 1.42, 0.1],
  ['meningitis panel: 5 of 30 herpes simplex 1 infections missed in 500 tests at 6% prevalence', meCounts.fn, 5, 0],
  ['mass spectrometry with direct susceptibility saved 21.7 h of laboratory turnaround', BCID_STUDY.standardTotal - BCID_STUDY.rapidTotal, 21.7, 0.05],
  ['an 18 h flag plus 1.5 h names the organism at 19.5 h by panel', panelRoute ? panelRoute.idAtH : 0, 19.5, 0.01],
  ['the full rule set blocks 6 of the 12 teaching orders', allRules.blocked, 6, 0],
  ['no actionable order is lost: every blocked order that mattered has a destination', allRules.actionableBlocked, 0, 0],
];
