import type { Pillar, Topic } from './types';
import { DOMAINS } from './all';

export const PILLARS: Record<Pillar, { name: string; blurb: string; hue: number }> = {
  bench: { name: 'Bench and specimens', blurb: 'Collection, transport and rejection, the workflow from specimen to report, quality control and bench safety', hue: 205 },
  stains: { name: 'Stains and microscopy', blurb: 'Gram stain, acid-fast and fungal stains, and what a direct smear tells you', hue: 275 },
  plates: { name: 'Plates and identification', blurb: 'Media, colony reading, biochemicals, MALDI-TOF and sequencing', hue: 150 },
  gpos: { name: 'Gram-positive bacteria', blurb: 'Staphylococci, streptococci and enterococci, and the Gram-positive rods', hue: 230 },
  gneg: { name: 'Gram-negative bacteria', blurb: 'Enterobacterales, non-fermenters, fastidious organisms and anaerobes', hue: 15 },
  myco: { name: 'Mycobacteria', blurb: 'AFB processing and culture, the tuberculosis complex, and nontuberculous mycobacteria', hue: 40 },
  fungi: { name: 'Fungi', blurb: 'Yeasts, molds, dimorphic fungi and the fungal markers', hue: 95 },
  para: { name: 'Parasites', blurb: 'Stool, blood and tissue parasites, and the tests that find them', hue: 325 },
  virus: { name: 'Viruses and molecular tests', blurb: 'Viral diagnosis, syndromic panels, viral loads and genotypic resistance', hue: 190 },
  resistance: { name: 'Susceptibility and resistance', blurb: 'MIC and zone testing, breakpoints, resistance mechanisms and reporting rules', hue: 350 },
  clinical: { name: 'Reporting and infection control', blurb: 'Contaminant, colonizer or pathogen by specimen; precautions, outbreaks and stewardship', hue: 120 },
};

export const PILLAR_ORDER: Pillar[] = ['bench', 'stains', 'plates', 'gpos', 'gneg', 'myco', 'fungi', 'para', 'virus', 'resistance', 'clinical'];

/** Topics in teaching order: grouped by pillar, domain order within a pillar. */
export const TOPICS: Topic[] = PILLAR_ORDER.flatMap((p) => DOMAINS.flatMap((d) => d.topics).filter((t) => t.pillar === p));
export const TOPIC: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
