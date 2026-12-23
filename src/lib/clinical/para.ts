import type { SelfTest } from './types';

/* ═══════════════════ drawing helpers ═══════════════════ */

/** Deterministic 0-1 generator (mulberry32). Same seed, same field, every render. */
export function rand(seed: number) {
  let t = Math.floor(Math.abs(seed)) + 0x6d2b79f5;
  return () => {
    t |= 0; t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Micrometres to SVG pixels at a given magnification. Never negative. */
export function umToPx(um: number, pxPerUm: number): number {
  return Math.max(0, um) * Math.max(0.01, pxPerUm);
}

/** SVG pixels back to micrometres, rounded to 0.1 µm — what the on-screen micrometer reads. */
export function pxToUm(px: number, pxPerUm: number): number {
  const v = Math.max(0, px) / Math.max(0.01, pxPerUm);
  return Math.round(v * 10) / 10;
}

export const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/* ═══════════════════ 1. Thick and thin film parasite density ═══════════════════

   CDC DPDx, microscopic examination: parasites/µL = (parasites counted ÷ WBCs counted)
   × WBC count per µL, with 8,000/µL assumed when the real count is unknown.          */

/** Reference white cell count used when the patient's own count is not available. */
export const ASSUMED_WBC = 8000;
/** Reference red cell count for converting a percentage to parasites/µL (less desirable than a measured count). */
export const ASSUMED_RBC = 4_000_000;

/** Thick film: parasites per µL from a tally against white cells. */
export function thickFilmPerUl(parasites: number, wbcCounted: number, wbcPerUl: number = ASSUMED_WBC): number {
  const w = Math.max(1, Math.floor(wbcCounted));
  const c = Math.max(0, parasites);
  return (c / w) * Math.max(0, wbcPerUl);
}

/** Thin film: percentage of red cells carrying asexual parasites. */
export function thinFilmPercent(infectedRbc: number, rbcCounted: number): number {
  const t = Math.max(1, Math.floor(rbcCounted));
  return (Math.max(0, infectedRbc) / t) * 100;
}

/** Percentage parasitemia to parasites/µL at a known or assumed red cell count. */
export function percentToPerUl(percent: number, rbcPerUl: number = ASSUMED_RBC): number {
  return (Math.max(0, percent) / 100) * Math.max(0, rbcPerUl);
}

/** Parasites/µL back to a percentage of red cells. */
export function perUlToPercent(perUl: number, rbcPerUl: number = ASSUMED_RBC): number {
  const r = Math.max(1, rbcPerUl);
  return (Math.max(0, perUl) / r) * 100;
}

/** How many red cells to count on a thin film: 500 when parasitemia is high, 2,000+ when it is low. */
export function thinFilmRbcTarget(expectedPercent: number): number {
  if (expectedPercent > 10) return 500;
  if (expectedPercent < 1) return 2000;
  return 1000;
}

/** The thick-film tally stops at 500 parasites or 1,000 white cells, whichever comes first. */
export function tallyComplete(parasites: number, wbcCounted: number): boolean {
  return parasites >= 500 || wbcCounted >= 1000;
}

/**
 * Lowest density a thick film can detect: one parasite in all the white cells examined.
 * WHO minimum 100 fields of about 20 WBC = 2,000 WBC, about 4 parasites/µL at 8,000 WBC/µL.
 */
export function thickFilmLod(fields: number, wbcPerUl: number = ASSUMED_WBC, wbcPerField = 20): number {
  const cells = Math.max(1, fields * wbcPerField);
  return Math.max(0, wbcPerUl) / cells;
}

/** 0 none, 1 low (<1%), 2 moderate (1-5%), 3 high (>=5%, a severe-malaria criterion in the United States). */
export function parasitemiaBand(percent: number): number {
  if (!Number.isFinite(percent) || percent <= 0) return 0;
  if (percent < 1) return 1;
  if (percent < 5) return 2;
  return 3;
}
export const BAND_WORDS = ['no parasites seen', 'low parasitemia', 'moderate parasitemia', 'high parasitemia (5% or more)'] as const;

/** United States severe-malaria laboratory criteria met by the film and the haemoglobin. */
export function severeMalaria(percent: number, hbGdl: number): boolean {
  return percent >= 5 || (Number.isFinite(hbGdl) && hbGdl < 7);
}
export function severeMalariaCode(percent: number, hbGdl: number): number {
  return severeMalaria(percent, hbGdl) ? 1 : 0;
}

/** Babesiosis smear follow-up: 0 daily smears (4% or more), 1 at least weekly (under 4%), 2 exchange-transfusion range (over 10%). */
export function babesiaMonitorCode(percent: number): number {
  if (!Number.isFinite(percent) || percent < 0) return 1;
  if (percent > 10) return 2;
  return percent >= 4 ? 0 : 1;
}
export const BABESIA_WORDS = ['daily smears until under 4%', 'smears at least weekly', 'high-grade: exchange transfusion is considered'] as const;

/* ═══════════════════ 2. The drawn Giemsa film ═══════════════════ */

export type Species = 'falciparum' | 'vivax' | 'ovale' | 'malariae' | 'knowlesi' | 'babesia';
export type Stage = 'ring' | 'troph' | 'schizont' | 'gametocyte' | 'tetrad';

export interface SpeciesLook {
  name: string;
  also?: string;
  /** host red cell diameter as a multiple of the 7.5 µm normal cell */
  rbcScale: [number, number];
  /** ring diameter as a fraction of the host cell diameter */
  ringFrac: number;
  stipple: 'none' | 'schuffner' | 'maurer' | 'sinton' | 'ziemann';
  /** chance a parasitized cell carries more than one ring */
  multi: number;
  /** chance an infected cell shows a ring pushed to the rim (appliqué / accolé) */
  applique: number;
  merozoites: [number, number];
  gametocyte: 'crescent' | 'round' | 'oval' | 'none';
  cycleH: number;
  relapse: boolean;
  pigment: boolean;
  key: string[];
}

export const SPECIES: Record<Species, SpeciesLook> = {
  falciparum: {
    name: 'Plasmodium falciparum',
    rbcScale: [1, 1], ringFrac: 0.2, stipple: 'maurer', multi: 0.35, applique: 0.2,
    merozoites: [8, 24], gametocyte: 'crescent', cycleH: 48, relapse: false, pigment: true,
    key: ['Host red cell not enlarged', 'Thin delicate rings about one fifth of the red cell diameter', 'Multiply-infected red cells are common', 'Appliqué (accolé) forms at the cell margin', 'Maurer clefts', 'Crescent or sausage-shaped gametocyte', 'Schizonts seldom in peripheral blood except in severe disease'],
  },
  vivax: {
    name: 'Plasmodium vivax',
    rbcScale: [1.5, 2], ringFrac: 0.33, stipple: 'schuffner', multi: 0.08, applique: 0.02,
    merozoites: [12, 24], gametocyte: 'round', cycleH: 48, relapse: true, pigment: true,
    key: ['Host red cell enlarged 1.5 to 2 times', 'Thick ring with one large chromatin dot', 'Schüffner dots as the trophozoite matures', 'Amoeboid trophozoite filling the enlarged cell', 'Mature schizont 12 to 24 merozoites', 'Hypnozoites relapse, so the species call changes treatment'],
  },
  ovale: {
    name: 'Plasmodium ovale',
    rbcScale: [1.1, 1.3], ringFrac: 0.3, stipple: 'schuffner', multi: 0.05, applique: 0.02,
    merozoites: [6, 14], gametocyte: 'oval', cycleH: 48, relapse: true, pigment: true,
    key: ['Red cell enlarged, but less than in vivax', 'Oval cells with a ragged fimbriated edge', 'Schüffner dots, often prominent', 'Mature schizont 6 to 14 merozoites', 'Hypnozoites relapse'],
  },
  malariae: {
    name: 'Plasmodium malariae',
    rbcScale: [1, 1], ringFrac: 0.3, stipple: 'ziemann', multi: 0.03, applique: 0.02,
    merozoites: [6, 12], gametocyte: 'round', cycleH: 72, relapse: false, pigment: true,
    key: ['No red cell enlargement', 'Thick compact ring, then the band-form trophozoite stretched across the cell', 'Mature schizont 6 to 12 merozoites, usually 8 to 10, as a rosette', 'Coarse dark pigment', '72 h cycle (quartan fever)'],
  },
  knowlesi: {
    name: 'Plasmodium knowlesi',
    rbcScale: [0.75, 1], ringFrac: 0.25, stipple: 'sinton', multi: 0.25, applique: 0.15,
    merozoites: [10, 16], gametocyte: 'round', cycleH: 24, relapse: false, pigment: true,
    key: ['Early forms mimic falciparum: double chromatin dots, appliqué forms', 'Later band forms mimic malariae', 'Up to 16 merozoites', 'Stippling is Sinton and Mulligan type, not Schüffner', '24 h cycle: fever every day', 'Confirmed by PCR, not by the film'],
  },
  babesia: {
    name: 'Babesia microti',
    also: 'and B. divergens',
    rbcScale: [1, 1], ringFrac: 0.25, stipple: 'none', multi: 0.45, applique: 0.3,
    merozoites: [4, 4], gametocyte: 'none', cycleH: 0, relapse: false, pigment: false,
    key: ['No pigment at all: the most useful single difference from Plasmodium', 'Pleomorphic vacuolated rings, often several in one cell', 'Clumped forms lying outside red cells', 'The tetrad (Maltese cross) is characteristic but seen infrequently', 'No gametocytes and no schizonts', 'Tick-borne, and transmitted by transfusion'],
  },
};

/** Normal red cell diameter used to scale every drawing, in µm. */
export const RBC_UM = 7.5;

export interface FilmCell {
  x: number; y: number;
  /** host cell diameter in µm */
  d: number;
  stage: Stage | null;
  /** rings in this cell */
  rings: number;
  applique: boolean;
  stippled: boolean;
  /** merozoites when the stage is a schizont or a tetrad */
  mero: number;
  /** jitter used for amoeboid and band outlines */
  wob: number;
}

/**
 * A thin film drawn to scale: cells on a jittered grid, a share of them infected.
 * Deterministic for a given species, parasitemia, seed and field size.
 */
export function generateFilm(species: Species, percent: number, seed: number, widthUm: number, heightUm: number): FilmCell[] {
  const look = SPECIES[species];
  const pct = clamp(percent, 0, 60);
  const rnd = rand(seed * 7919 + Math.round(pct * 100));
  const step = RBC_UM * 1.18;
  const cols = Math.max(1, Math.floor(widthUm / step));
  const rows = Math.max(1, Math.floor(heightUm / step));
  const cells: FilmCell[] = [];
  const total = cols * rows;
  const want = pct > 0 ? Math.max(1, Math.round((total * pct) / 100)) : 0;
  const infected = new Set<number>();
  let guard = 0;
  while (infected.size < Math.min(want, total) && guard++ < total * 40) infected.add(Math.floor(rnd() * total));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const inf = infected.has(i);
      const scale = look.rbcScale[0] + rnd() * (look.rbcScale[1] - look.rbcScale[0]);
      // only parasitized cells show the species' size change; uninfected cells stay normal
      const d = (inf ? RBC_UM * scale : RBC_UM) * (0.94 + rnd() * 0.12);
      let stage: Stage | null = null;
      let mero = 0;
      if (inf) {
        const roll = rnd();
        if (species === 'babesia') stage = roll < 0.12 ? 'tetrad' : 'ring';
        else if (species === 'falciparum') stage = roll < 0.08 ? 'gametocyte' : 'ring';
        else if (roll < 0.1) stage = 'gametocyte';
        else if (roll < 0.3) stage = 'schizont';
        else if (roll < 0.62) stage = 'troph';
        else stage = 'ring';
        if (stage === 'schizont') mero = look.merozoites[0] + Math.floor(rnd() * (look.merozoites[1] - look.merozoites[0] + 1));
        if (stage === 'tetrad') mero = 4;
      }
      cells.push({
        x: step * (c + 0.5) + (rnd() - 0.5) * step * 0.22,
        y: step * (r + 0.5) + (rnd() - 0.5) * step * 0.22,
        d,
        stage,
        rings: inf && (stage === 'ring' || stage === 'troph') ? (rnd() < look.multi ? 2 + (rnd() < 0.25 ? 1 : 0) : 1) : stage ? 1 : 0,
        applique: inf && stage === 'ring' && rnd() < look.applique,
        stippled: inf && look.stipple !== 'none' && (stage === 'troph' || stage === 'schizont' || rnd() < 0.4),
        mero,
        wob: rnd(),
      });
    }
  }
  return cells;
}

/** The share of drawn cells that carry a parasite — what a learner counting this field would report. */
export function filmPercent(cells: FilmCell[]): number {
  if (!cells.length) return 0;
  return (cells.filter((c) => c.stage).length / cells.length) * 100;
}

/* ═══════════════════ 3. Eggs, larvae, cysts and oocysts ═══════════════════ */

export type EggFeature =
  | 'plugs' | 'mammillated' | 'decorticate' | 'thin-smooth' | 'flattened' | 'striated'
  | 'lateral-spine' | 'terminal-spine' | 'small-spine'
  | 'operculum-shoulders' | 'operculum-knob' | 'operculum-plain' | 'filaments' | 'larva';

export interface EggSpec {
  key: string;
  name: string;
  /** length range in µm */
  len: [number, number];
  /** width range in µm */
  wid: [number, number];
  feature: EggFeature;
  shape: 'oval' | 'barrel' | 'round' | 'ellipse' | 'larva';
  specimen: string;
  tell: string;
  src: string[];
}

/** Every drawn egg and larva, to scale, with the feature that names it. */
export const EGGS: EggSpec[] = [
  { key: 'clonorchis', name: 'Clonorchis sinensis', len: [27, 35], wid: [11, 20], feature: 'operculum-shoulders', shape: 'oval', specimen: 'Stool, concentrate', tell: 'Convex operculum sitting on visible shoulders, small knob at the opposite pole.', src: ['pa-dpdx-clonorchis'] },
  { key: 'taenia', name: 'Taenia species', len: [30, 35], wid: [30, 35], feature: 'striated', shape: 'round', specimen: 'Stool or perianal tape', tell: 'Round, thick radially striated shell, six-hooked oncosphere. No species call from the egg.', src: ['pa-dpdx-taenia'] },
  { key: 'hnana', name: 'Hymenolepis nana', len: [30, 50], wid: [30, 50], feature: 'filaments', shape: 'round', specimen: 'Stool, concentrate', tell: '4 to 8 polar filaments run between the oncosphere and the outer membrane.', src: ['pa-dpdx-hymenolepis'] },
  { key: 'ascaris-f', name: 'Ascaris lumbricoides, fertile egg', len: [45, 75], wid: [35, 50], feature: 'mammillated', shape: 'oval', specimen: 'Stool, concentrate', tell: 'Thick shell under a coarse brown mammillated albuminoid coat.', src: ['pa-dpdx-ascaris'] },
  { key: 'trichuris', name: 'Trichuris trichiura', len: [50, 55], wid: [20, 25], feature: 'plugs', shape: 'barrel', specimen: 'Stool, concentrate', tell: 'Barrel-shaped with a clear polar plug at each end.', src: ['pa-dpdx-trichuris'] },
  { key: 'enterobius', name: 'Enterobius vermicularis', len: [50, 60], wid: [20, 30], feature: 'flattened', shape: 'oval', specimen: 'Perianal cellulose tape or paddle, not stool', tell: 'Elongate oval, flattened on one side, often with a folded larva inside.', src: ['pa-dpdx-enterobius'] },
  { key: 'diphyllo', name: 'Dibothriocephalus latus (Diphyllobothrium latum)', len: [55, 75], wid: [40, 50], feature: 'operculum-plain', shape: 'ellipse', specimen: 'Stool, concentrate', tell: 'Inconspicuous operculum at one end, a barely visible knob at the other. Family level only; species needs PCR.', src: ['pa-dpdx-diphyllo'] },
  { key: 'hookworm', name: 'Hookworm (Ancylostoma or Necator)', len: [60, 75], wid: [35, 40], feature: 'thin-smooth', shape: 'oval', specimen: 'Stool, concentrate', tell: 'Thin colourless shell around a 4 to 8 cell morula; the two genera cannot be separated.', src: ['pa-dpdx-hookworm'] },
  { key: 'japonicum', name: 'Schistosoma japonicum', len: [70, 100], wid: [55, 64], feature: 'small-spine', shape: 'oval', specimen: 'Stool, concentrate', tell: 'Rounder, with a small inconspicuous lateral spine that is easy to miss.', src: ['pa-dpdx-schisto'] },
  { key: 'hdiminuta', name: 'Hymenolepis diminuta', len: [70, 85], wid: [60, 80], feature: 'striated', shape: 'round', specimen: 'Stool, concentrate', tell: 'Bigger than H. nana and with NO polar filaments.', src: ['pa-dpdx-hymenolepis'] },
  { key: 'ascaris-u', name: 'Ascaris lumbricoides, unfertilized egg', len: [75, 90], wid: [40, 50], feature: 'decorticate', shape: 'ellipse', specimen: 'Stool, concentrate', tell: 'Longer than the fertile egg, thinner shell, disorganised internal granules.', src: ['pa-dpdx-ascaris'] },
  { key: 'haematobium', name: 'Schistosoma haematobium', len: [110, 170], wid: [40, 70], feature: 'terminal-spine', shape: 'ellipse', specimen: 'Urine, collected between noon and 3 PM', tell: 'Conspicuous TERMINAL spine.', src: ['pa-dpdx-schisto'] },
  { key: 'mansoni', name: 'Schistosoma mansoni', len: [114, 180], wid: [45, 70], feature: 'lateral-spine', shape: 'ellipse', specimen: 'Stool, concentrate', tell: 'Prominent LATERAL spine.', src: ['pa-dpdx-schisto'] },
  { key: 'fasciola', name: 'Fasciola hepatica or Fasciolopsis buski', len: [130, 150], wid: [60, 90], feature: 'operculum-knob', shape: 'ellipse', specimen: 'Stool, concentrate', tell: 'Very large, operculated, unembryonated. The two are reported together.', src: ['pa-dpdx-fasciola'] },
  { key: 'strongy', name: 'Strongyloides stercoralis rhabditiform larva', len: [180, 380], wid: [14, 20], feature: 'larva', shape: 'larva', specimen: 'Stool (larvae, not eggs), agar plate culture', tell: 'SHORT buccal canal, prominent genital primordium.', src: ['pa-dpdx-strongy'] },
  { key: 'hookworm-l', name: 'Hookworm rhabditiform larva', len: [250, 300], wid: [15, 20], feature: 'larva', shape: 'larva', specimen: 'Stool held too long before processing', tell: 'LONG buccal canal, inconspicuous genital primordium: the mirror image of Strongyloides.', src: ['pa-dpdx-hookworm'] },
];

/** Does a measurement fall inside this egg's range, allowing the measuring slack given? */
export function eggFits(e: EggSpec, lengthUm: number, widthUm: number, slack = 0): boolean {
  return lengthUm >= e.len[0] - slack && lengthUm <= e.len[1] + slack && widthUm >= e.wid[0] - slack && widthUm <= e.wid[1] + slack;
}

/** Everything a length, a width and a shell feature could be, best fit first. */
export function eggCandidates(lengthUm: number, widthUm: number, feature?: EggFeature): EggSpec[] {
  const hits = EGGS.filter((e) => eggFits(e, lengthUm, widthUm, 3) && (!feature || e.feature === feature));
  const mid = (e: EggSpec) => (e.len[0] + e.len[1]) / 2;
  return hits.slice().sort((a, b) => Math.abs(mid(a) - lengthUm) - Math.abs(mid(b) - lengthUm));
}

/** Index into EGGS for the single best fit, or -1. Used by the self-tests. */
export function eggIdCode(lengthUm: number, widthUm: number, feature?: EggFeature): number {
  const c = eggCandidates(lengthUm, widthUm, feature);
  return c.length ? EGGS.indexOf(c[0]) : -1;
}

export interface CystSpec {
  key: string; name: string; stage: 'cyst' | 'oocyst' | 'troph' | 'spore';
  /** the band used for identification, narrowed where two organisms overlap */
  len: [number, number];
  /** the published size as the source states it, when that is wider than the band above */
  sizeText?: string;
  nuclei: [number, number];
  chromatin: 'fine-even' | 'coarse-irregular' | 'none' | 'na';
  karyosome: string; stain: string; note: string; src: string[];
}

/** Protozoan cysts, trophozoites, oocysts and spores, to scale, smallest first. */
export const CYSTS: CystSpec[] = [
  { key: 'microsporidia', name: 'Microsporidian spore', stage: 'spore', len: [0.8, 4], sizeText: '0.8 to 1.4 µm (E. bieneusi) or 1.5 to 4 µm (Encephalitozoon)', nuclei: [1, 1], chromatin: 'na', karyosome: 'Not applicable', stain: 'Modified (chromotrope) trichrome: pinkish red with an equatorial band', note: 'Enterocytozoon bieneusi 0.8 to 1.4 µm, Encephalitozoon 1.5 to 4 µm. Species by electron microscopy or PCR.', src: ['pa-dpdx-microsporidia'] },
  { key: 'crypto', name: 'Cryptosporidium oocyst', stage: 'oocyst', len: [4.2, 5.4], nuclei: [4, 4], chromatin: 'na', karyosome: 'Not applicable', stain: 'Modified acid-fast: bright red on blue-green', note: 'Already sporulated with 4 sporozoites when shed, so it is infectious in the specimen.', src: ['pa-dpdx-crypto'] },
  { key: 'enana-cyst', name: 'Endolimax nana cyst', stage: 'cyst', len: [5, 10], nuclei: [4, 4], chromatin: 'none', karyosome: 'Large, blot-like, central', stain: 'Trichrome', note: 'No peripheral chromatin at all. Non-pathogenic.', src: ['pa-dpdx-intameba'] },
  { key: 'ehart-cyst', name: 'Entamoeba hartmanni cyst', stage: 'cyst', len: [5.1, 10], sizeText: '5 to 10 µm', nuclei: [1, 4], chromatin: 'fine-even', karyosome: 'Small and central', stain: 'Trichrome', note: 'A small E. histolytica look-alike: the measurement is the whole answer. Non-pathogenic.', src: ['pa-dpdx-intameba'] },
  { key: 'dientamoeba', name: 'Dientamoeba fragilis trophozoite', stage: 'troph', len: [5, 15], nuclei: [1, 2], chromatin: 'none', karyosome: 'Fragmented into discrete granules', stain: 'Trichrome (permanent stain only)', note: 'Usually binucleate. Survives concentration poorly and stains pale, so only the permanent stain finds it.', src: ['pa-dpdx-dientamoeba'] },
  { key: 'cyclospora', name: 'Cyclospora cayetanensis oocyst', stage: 'oocyst', len: [7.5, 10], nuclei: [0, 0], chromatin: 'na', karyosome: 'Not applicable', stain: 'Modified acid-fast (variable); autofluoresces under UV', note: 'Unsporulated when passed, so it is not immediately infectious. Roughly twice the diameter of Cryptosporidium.', src: ['pa-dpdx-cyclospora'] },
  { key: 'blastocystis', name: 'Blastocystis sp. central-body form', stage: 'cyst', len: [8, 10], sizeText: '5 to 40 µm, usually 8 to 10', nuclei: [1, 6], chromatin: 'na', karyosome: 'Not applicable', stain: 'Trichrome', note: 'Reported range 5 to 40 µm. A large central vacuole with a thin rim of cytoplasm. Pathogenic role still debated.', src: ['pa-dpdx-blastocystis'] },
  { key: 'giardia-cyst', name: 'Giardia duodenalis cyst', stage: 'cyst', len: [10.1, 19], sizeText: '8 to 19 µm, average 10 to 14', nuclei: [2, 4], chromatin: 'na', karyosome: 'Not applicable', stain: 'Trichrome or iodine', note: 'Range 8 to 19 µm, average 10 to 14 µm, oval; 4 nuclei when mature, 2 when immature. Stool antigen beats microscopy.', src: ['pa-dpdx-giardia'] },
  { key: 'eh-cyst', name: 'Entamoeba histolytica / E. dispar cyst', stage: 'cyst', len: [12, 15], nuclei: [1, 4], chromatin: 'fine-even', karyosome: 'Small and central', stain: 'Trichrome', note: 'Mature cyst has 4 nuclei; chromatoid bodies have rounded ends. Morphology cannot separate histolytica from dispar or moshkovskii.', src: ['pa-dpdx-ameba'] },
  { key: 'giardia-troph', name: 'Giardia duodenalis trophozoite', stage: 'troph', len: [15, 20], nuclei: [2, 2], chromatin: 'na', karyosome: 'Not applicable', stain: 'Trichrome', note: 'Pear-shaped with two nuclei, a ventral sucking disc, and falling-leaf motility on a fresh wet mount.', src: ['pa-dpdx-giardia'] },
  { key: 'eh-troph', name: 'Entamoeba histolytica / E. dispar trophozoite', stage: 'troph', len: [15.1, 20], sizeText: '15 to 20 µm usual, range 10 to 60', nuclei: [1, 1], chromatin: 'fine-even', karyosome: 'Small and central', stain: 'Trichrome', note: 'Usually 15 to 20 µm, range 10 to 60 µm. Ingested red cells are suggestive, not proof.', src: ['pa-dpdx-ameba'] },
  { key: 'iodamoeba', name: 'Iodamoeba buetschlii cyst', stage: 'cyst', len: [5, 20], nuclei: [1, 1], chromatin: 'none', karyosome: 'Large and eccentric', stain: 'Trichrome or iodine', note: 'Large glycogen vacuole staining reddish brown with iodine. Non-pathogenic.', src: ['pa-dpdx-intameba'] },
  { key: 'cystoisospora', name: 'Cystoisospora belli oocyst', stage: 'oocyst', len: [25, 30], nuclei: [1, 2], chromatin: 'na', karyosome: 'Not applicable', stain: 'Modified acid-fast; autofluoresces', note: 'Large ellipsoid; immature with one sporoblast when passed. Shedding is intermittent.', src: ['pa-dpdx-cystoisospora'] },
  { key: 'ec-cyst', name: 'Entamoeba coli cyst', stage: 'cyst', len: [15.1, 35], sizeText: '10 to 35 µm', nuclei: [8, 16], chromatin: 'coarse-irregular', karyosome: 'Large and eccentric', stain: 'Trichrome', note: 'Range 10 to 35 µm, 8 up to 16 or more nuclei; chromatoid bodies have pointed or splintered ends. Non-pathogenic.', src: ['pa-dpdx-intameba'] },
];

/** Cysts, oocysts, trophozoites and spores whose size range contains this measurement. */
export function cystCandidates(lengthUm: number, nuclei?: number, stage?: CystSpec['stage']): CystSpec[] {
  return CYSTS.filter(
    (c) =>
      lengthUm >= c.len[0] - 0.3 &&
      lengthUm <= c.len[1] + 0.3 &&
      (nuclei === undefined || (nuclei >= c.nuclei[0] && nuclei <= c.nuclei[1])) &&
      (stage === undefined || c.stage === stage),
  );
}
export function cystIdCode(lengthUm: number, nuclei?: number, stage?: CystSpec['stage']): number {
  const c = cystCandidates(lengthUm, nuclei, stage);
  return c.length ? CYSTS.indexOf(c[0]) : -1;
}

/* ═══════════════════ 4. Toxoplasma serology ═══════════════════ */

export type Avidity = 'low' | 'borderline' | 'high' | 'none';

/** Commercial avidity index bands: low 50% or less, borderline 50 to 60%, high 60% or more. */
export function avidityBand(index: number): Avidity {
  if (!Number.isFinite(index) || index < 0) return 'none';
  if (index <= 50) return 'low';
  if (index < 60) return 'borderline';
  return 'high';
}

/**
 * Interpretation codes for an IgG and IgM pair:
 * 0 both negative, 1 IgG+ IgM- (past infection), 2 IgG- IgM+ (very early or a false IgM),
 * 3 IgG+ IgM+ high avidity within the first 16 weeks (infection before this pregnancy),
 * 4 IgG+ IgM+ low avidity (recent infection not excluded),
 * 5 IgG+ IgM+ borderline avidity or none done (undetermined),
 * 6 IgG+ IgM+ high avidity after 16 weeks (over three months old, but not datable against conception).
 */
export function toxoCode(igg: boolean, igm: boolean, avidityIndex: number | null, gestWeeks: number): number {
  if (!igg && !igm) return 0;
  if (igg && !igm) return 1;
  if (!igg && igm) return 2;
  const band = avidityIndex === null ? 'none' : avidityBand(avidityIndex);
  if (band === 'high') return gestWeeks <= 16 ? 3 : 6;
  if (band === 'low') return 4;
  return 5;
}

export const TOXO_WORDS = [
  'No serological evidence of infection: susceptible',
  'Infection at some time in the past',
  'Possible very early infection, or a false-positive IgM',
  'Infection acquired before this pregnancy',
  'Recent infection not excluded',
  'Timing undetermined',
  'Infection more than three months before the sample',
] as const;

/* ═══════════════════ 5. Eosinophilia and timed collections ═══════════════════ */

/** Absolute eosinophil count per µL from a white cell count and a differential percentage. */
export function eosAbsolute(wbcPerUl: number, eosPercent: number): number {
  return (Math.max(0, wbcPerUl) * clamp(eosPercent, 0, 100)) / 100;
}
/** CDC refugee screening guidance defines eosinophilia as more than 450 eosinophils/µL. */
export const EOS_THRESHOLD = 450;
export function eosinophilia(wbcPerUl: number, eosPercent: number): boolean {
  return eosAbsolute(wbcPerUl, eosPercent) > EOS_THRESHOLD;
}
export function eosinophiliaCode(wbcPerUl: number, eosPercent: number): number {
  return eosinophilia(wbcPerUl, eosPercent) ? 1 : 0;
}

export type Timing = 'night' | 'midday' | 'any' | 'morning' | 'fresh' | 'noon3';
export const TIMING_WORDS: Record<Timing, string> = {
  night: 'Draw between 10 PM and 2 AM (nocturnal periodicity)',
  midday: 'Draw between 10 AM and 2 PM (diurnal periodicity)',
  any: 'No periodicity: collect at any hour',
  morning: 'Collect in the morning, before defecation or washing',
  fresh: 'Examine within 30 min: motility is the finding',
  noon3: 'Collect urine between noon and 3 PM, when egg excretion peaks',
};

/* ═══════════════════ 6. Specimen arithmetic for the O&P ═══════════════════ */

/**
 * Cumulative yield of serial stool specimens at a given single-specimen sensitivity,
 * assuming independent shedding: 1 - (1 - p)^n. This is why one specimen is not enough.
 */
export function cumulativeYield(singleSens: number, specimens: number): number {
  const p = clamp(singleSens, 0, 1);
  const n = Math.max(0, Math.floor(specimens));
  return 1 - Math.pow(1 - p, n);
}

/** Specimens needed to reach a target cumulative yield at a given single-specimen sensitivity. */
export function specimensFor(singleSens: number, target: number): number {
  const p = clamp(singleSens, 0.01, 0.99);
  const t = clamp(target, 0.01, 0.999);
  return Math.ceil(Math.log(1 - t) / Math.log(1 - p));
}

/* ═══════════════════ self-tests ═══════════════════ */

export const TESTS: SelfTest[] = [
  ['Thick film: 80 parasites against 250 WBC at 6,000 WBC/µL', thickFilmPerUl(80, 250, 6000), 1920, 0.5],
  ['Thick film: 36 parasites against 200 WBC with the assumed 8,000 WBC/µL', thickFilmPerUl(36, 200), 1440, 0.5],
  ['Thin film: 42 infected cells in 1,000 red cells', thinFilmPercent(42, 1000), 4.2, 0.01],
  ['Thin film 6.5% at 4,000,000 RBC/µL is 260,000 parasites/µL', percentToPerUl(6.5), 260000, 1],
  ['WHO minimum 100 thick-film fields of 20 WBC detects about 4 parasites/µL', thickFilmLod(100), 4, 0.01],
  ['6.5% parasitemia is the high band', parasitemiaBand(6.5), 3, 0],
  ['0.4% parasitemia is the low band', parasitemiaBand(0.4), 1, 0],
  ['5% parasitemia meets the United States severe-malaria criterion', severeMalariaCode(5, 11), 1, 0],
  ['2% parasitemia with haemoglobin 6.1 g/dL is still severe', severeMalariaCode(2, 6.1), 1, 0],
  ['2% parasitemia with haemoglobin 11 g/dL is not severe on these two criteria', severeMalariaCode(2, 11), 0, 0],
  ['Babesia 12% parasitemia reaches the exchange-transfusion range', babesiaMonitorCode(12), 2, 0],
  ['Babesia 2% parasitemia moves smears to weekly', babesiaMonitorCode(2), 1, 0],
  ['A 140 by 60 µm egg with a lateral spine is Schistosoma mansoni', eggIdCode(140, 60, 'lateral-spine'), EGGS.findIndex((e) => e.key === 'mansoni'), 0],
  ['A 52 by 22 µm barrel egg with polar plugs is Trichuris trichiura', eggIdCode(52, 22, 'plugs'), EGGS.findIndex((e) => e.key === 'trichuris'), 0],
  ['A 200 µm larva is too short for hookworm: Strongyloides', eggIdCode(200, 17, 'larva'), EGGS.findIndex((e) => e.key === 'strongy'), 0],
  ['A 4.8 µm acid-fast oocyst is Cryptosporidium', cystIdCode(4.8, undefined, 'oocyst'), CYSTS.findIndex((c) => c.key === 'crypto'), 0],
  ['A 9 µm autofluorescent oocyst is Cyclospora', cystIdCode(9, undefined, 'oocyst'), CYSTS.findIndex((c) => c.key === 'cyclospora'), 0],
  ['A 13 µm four-nucleate cyst fits exactly two things: Giardia and the E. histolytica/dispar complex', cystCandidates(13, 4, 'cyst').length, 2, 0],
  ['Avidity index 72% reads as high', avidityBand(72) === 'high' ? 1 : 0, 1, 0],
  ['IgG+ IgM+ with avidity 72% at 10 weeks: infection before this pregnancy', toxoCode(true, true, 72, 10), 3, 0],
  ['IgG+ IgM+ with avidity 72% at 24 weeks: over three months old, not datable against conception', toxoCode(true, true, 72, 24), 6, 0],
  ['IgG+ IgM+ with avidity 32% at 10 weeks: recent infection not excluded', toxoCode(true, true, 32, 10), 4, 0],
  ['IgG- IgM+ is early infection or a false-positive IgM', toxoCode(false, true, null, 12), 2, 0],
  ['WBC 9,000/µL with 8% eosinophils is 720/µL, above the 450/µL threshold', eosAbsolute(9000, 8), 720, 0.5],
  ['WBC 6,000/µL with 5% eosinophils is not eosinophilia', eosinophiliaCode(6000, 5), 0, 0],
  ['Three stool specimens at 60% single-specimen yield reach 93.6%', cumulativeYield(0.6, 3), 0.936, 0.001],
  ['Reaching 95% at 50% per specimen takes 5 specimens', specimensFor(0.5, 0.95), 5, 0],
  ['A film asked for 1% parasitemia is drawn at about 1%', filmPercent(generateFilm('falciparum', 1, 11, 150, 100)), 1.1, 1.2],
];
