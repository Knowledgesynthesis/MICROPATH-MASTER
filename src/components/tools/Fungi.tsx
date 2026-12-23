/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_FUNGI alongside the tool components. */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { cn } from '@/lib/utils';
import * as F from '@/lib/clinical/fungi';
import { Frame, Stat } from './Frame';

const INK = 'hsl(215 25% 25%)';
const GREEN = 'hsl(145 55% 38%)';
const BLUE = 'hsl(210 70% 45%)';
const PINK = 'hsl(330 70% 55%)';
const VIOLET = 'hsl(280 55% 45%)';
const AMBER = 'hsl(38 85% 45%)';
const ROSE = 'hsl(350 70% 50%)';
const TEAL = 'hsl(180 45% 38%)';

/** A labelled scale bar so every drawn field can be measured. */
function ScaleBar({ x, y, um, pxPerUm, label }: { x: number; y: number; um: number; pxPerUm: number; label?: string }) {
  const w = F.umToPx(um, pxPerUm);
  return (
    <g className="text-muted-foreground">
      <line x1={x} x2={x + w} y1={y} y2={y} stroke="currentColor" strokeWidth={1.6} />
      <line x1={x} x2={x} y1={y - 3} y2={y + 3} stroke="currentColor" strokeWidth={1.6} />
      <line x1={x + w} x2={x + w} y1={y - 3} y2={y + 3} stroke="currentColor" strokeWidth={1.6} />
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fontSize={8} fill="currentColor">{label ?? `${um} µm`}</text>
    </g>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-1 last:border-0">
      <span className="text-xs text-muted-foreground">{k}</span>
      <span className="text-right text-sm font-medium">{v}</span>
    </div>
  );
}

/* ═══════════════════════════ 1. yeast-id ═══════════════════════════ */

type YKey = 'albicans' | 'dubliniensis' | 'glabratus' | 'parapsilosis' | 'tropicalis' | 'krusei' | 'auris' | 'neoformans';
type Morph = 'bud' | 'pseudo' | 'chlamy' | 'capsule' | 'budonly';

interface Yeast {
  name: string; also?: string; morph: Morph; chrom: string; gt: boolean; corn: string; urease: boolean;
  t45: boolean; maldi: string; resist: string; report: string;
}

const YEASTS: Record<YKey, Yeast> = {
  albicans: {
    name: 'Candida albicans', morph: 'chlamy', chrom: 'Green', gt: true, corn: 'Blastoconidia, pseudohyphae, true hyphae and terminal chlamydospores', urease: false, t45: true,
    maldi: 'Identified reliably by every current library', resist: 'Usually susceptible to fluconazole (EUCAST v12.1 S ≤ 2, R > 4 mg/L) and to echinocandins',
    report: 'Candida albicans. Azole susceptibility testing on every bloodstream isolate.',
  },
  dubliniensis: {
    name: 'Candida dubliniensis', morph: 'chlamy', chrom: 'Green (indistinguishable from C. albicans)', gt: true, corn: 'Pseudohyphae with abundant, often paired chlamydospores', urease: false, t45: false,
    maldi: 'Separated by MALDI-TOF; phenotypically a C. albicans mimic', resist: 'Azole resistance reported after long azole exposure in oral disease',
    report: 'Candida dubliniensis. Say in the report that growth at 45 °C, not the germ tube, made the separation.',
  },
  glabratus: {
    name: 'Nakaseomyces glabratus', also: 'formerly Candida glabrata', morph: 'budonly', chrom: 'Dark violet, small convex', gt: false, corn: 'Budding cells only: no pseudohyphae, no chlamydospores', urease: false, t45: true,
    maldi: 'Reliable; distinguish from other small budding yeasts', resist: 'The whole wild-type population sits in EUCAST category I for azoles; fluconazole MIC above 16 mg/L is resistant. 6.2% of US invasive isolates were non-wild-type to an echinocandin and 79.0% of those carried an FKS hot-spot change',
    report: 'Nakaseomyces glabratus (Candida glabrata). Echinocandin testing after prior echinocandin exposure; FKS sequencing if non-wild-type.',
  },
  parapsilosis: {
    name: 'Candida parapsilosis', morph: 'pseudo', chrom: 'Ivory to pink to lavender (most variable)', gt: false, corn: 'Delicately curved pseudohyphae with blastoconidia at the septa', urease: false, t45: false,
    maldi: 'Reliable, but a C. auris misidentification by RapID Yeast Plus and MicroScan carries this name', resist: 'Natural P660A polymorphism in Fks1 hot-spot 1 lifts echinocandin MICs for the whole species; tenacious biofilms on lines',
    report: 'Candida parapsilosis. Note that echinocandin MICs are naturally higher in this species, and review the line.',
  },
  tropicalis: {
    name: 'Candida tropicalis', morph: 'pseudo', chrom: 'Steel blue with purple diffusion into the agar', gt: false, corn: 'Blastoconidia formed at and between the septa', urease: false, t45: true,
    maldi: 'Reliable', resist: 'Azole resistance is acquired and is rising in some regions',
    report: 'Candida tropicalis. A germ tube read past 3 h may have shown a pseudohypha: say which read time was used.',
  },
  krusei: {
    name: 'Pichia kudriavzevii', also: 'formerly Candida krusei', morph: 'pseudo', chrom: 'Pink with pale borders', gt: false, corn: 'Very elongated, rarely branched pseudohyphae with few blastoconidia', urease: false, t45: true,
    maldi: 'Reliable', resist: 'Intrinsically fluconazole resistant: EUCAST prints a dash, meaning testing is not recommended. Micafungin is marked IE because its MICs run about three doubling dilutions above C. albicans',
    report: 'Pichia kudriavzevii (Candida krusei). Report fluconazole as intrinsically resistant rather than as an MIC category.',
  },
  auris: {
    name: 'Candidozyma auris', also: 'formerly Candida auris', morph: 'budonly', chrom: 'White or pink on ordinary chromogenic agar; pale cream with a diffusing blue halo on CHROMagar Candida Plus', gt: false, corn: 'No hyphae and no pseudohyphae', urease: false, t45: true,
    maldi: 'Only with an updated library (Bruker CA System Claim 4, VITEK MS IVD v3.2); older systems call it C. haemulonii, C. famata, C. lusitaniae, C. parapsilosis or pigmentless Rhodotorula glutinis', resist: 'About 90% fluconazole resistant, 30% amphotericin B resistant, under 2% echinocandin resistant in US isolates; CDC tentative resistant values fluconazole ≥32, amphotericin B ≥2, micafungin ≥4 µg/mL',
    report: 'Candidozyma auris (Candida auris). Telephone infection prevention: single room, Contact Precautions for the whole stay, EPA List P disinfectant.',
  },
  neoformans: {
    name: 'Cryptococcus neoformans', morph: 'capsule', chrom: 'Not a Candida medium: no diagnostic colour', gt: false, corn: 'Budding cells with narrow necks, no pseudohyphae', urease: true, t45: false,
    maldi: 'Reliable; CGB agar separates C. gattii', resist: 'EUCAST prints a dash for the echinocandins, so no echinocandin category is reported; the laboratory work here is the antigen, the culture and CGB agar',
    report: 'Cryptococcus neoformans. Send cryptococcal antigen on CSF and serum; CGB agar to exclude C. gattii.',
  },
};

const Y_TESTS = [
  { k: 'chrom', l: 'Chromogenic agar', sub: '48 h at 37 °C' },
  { k: 'gt', l: 'Germ tube', sub: 'rabbit serum, 37 °C, 2 h' },
  { k: 'corn', l: 'Cornmeal-Tween', sub: '25 °C, 3 d, coverslip' },
  { k: 'urease', l: 'Urease', sub: 'and birdseed agar' },
  { k: 't45', l: 'Growth at 45 °C', sub: 'Sabouraud glucose agar' },
  { k: 'maldi', l: 'MALDI-TOF', sub: 'library version matters' },
] as const;
type TKey = typeof Y_TESTS[number]['k'];

const PRESETS: { v: YKey; l: string; note: string }[] = [
  { v: 'albicans', l: 'Blood, neutropenia', note: 'Blood culture at 32 h from a woman on induction chemotherapy.' },
  { v: 'dubliniensis', l: 'Oral plaque, HIV', note: 'Oral swab from a man with advanced HIV on long-term fluconazole.' },
  { v: 'auris', l: 'Urine, transferred patient', note: 'Urine from a patient moved between three long-term acute care facilities.' },
  { v: 'parapsilosis', l: 'Line blood, neonate', note: 'Paired line and peripheral cultures from a preterm infant on lipid.' },
  { v: 'glabratus', l: 'Blood, prior echinocandin', note: 'Blood culture after 14 days of micafungin for intra-abdominal candidiasis.' },
  { v: 'neoformans', l: 'CSF, CD4 40', note: 'CSF from a man with untreated HIV and two weeks of headache.' },
];

function MicroField({ morph, pxPerUm = 3.4 }: { morph: Morph; pxPerUm?: number }) {
  const dots = F.scatter(morph === 'capsule' ? 6 : 9, 300, 120, morph.length * 97 + 11, 26);
  const cell = F.umToPx(morph === 'capsule' ? 8 : 3, pxPerUm);
  return (
    <svg viewBox="0 0 310 130" className="h-auto w-full" role="img" aria-label={`Drawn microscopic field: ${morph}`}>
      <rect x={0} y={0} width={310} height={130} rx={10} fill="hsl(0 0% 50% / .06)" />
      {dots.map((d, i) => (
        <g key={i} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.a.toFixed(0)})`}>
          {morph === 'capsule' && <circle r={cell * 1.9} fill="none" stroke={INK} strokeOpacity={0.35} strokeDasharray="3 2" />}
          <ellipse rx={cell} ry={cell * 0.82} fill={morph === 'capsule' ? TEAL : VIOLET} fillOpacity={0.75} />
          {morph === 'capsule' && <ellipse cx={cell * 1.5} cy={-cell * 0.7} rx={cell * 0.45} ry={cell * 0.4} fill={TEAL} fillOpacity={0.75} />}
          {(morph === 'bud' || morph === 'budonly') && <ellipse cx={cell * 1.3} cy={-cell * 0.8} rx={cell * 0.6} ry={cell * 0.5} fill={VIOLET} fillOpacity={0.75} />}
          {(morph === 'pseudo' || morph === 'chlamy') && (
            <g>
              {[1, 2, 3].map((k) => (
                <g key={k}>
                  <ellipse cx={cell * (1.1 + 2.2 * k)} rx={cell * 1.05} ry={cell * 0.6} fill={VIOLET} fillOpacity={0.6} />
                  <line x1={cell * (0.1 + 2.2 * k)} x2={cell * (0.1 + 2.2 * k)} y1={-cell * 0.45} y2={cell * 0.45} stroke={INK} strokeWidth={0.8} />
                </g>
              ))}
              {morph === 'chlamy' && <circle cx={cell * 9} r={cell * 1.25} fill="none" stroke={AMBER} strokeWidth={2.2} />}
            </g>
          )}
        </g>
      ))}
      <ScaleBar x={236} y={120} um={10} pxPerUm={pxPerUm} />
    </svg>
  );
}

function YeastId(): ReactElement {
  const [sp, setSp] = useState<YKey>('albicans');
  const [done, setDone] = useState<TKey[]>([]);
  const y = YEASTS[sp];
  const preset = PRESETS.find((p) => p.v === sp);

  const result = (k: TKey): string => {
    if (k === 'chrom') return y.chrom;
    if (k === 'gt') return y.gt ? 'Positive: true tubes, no constriction at the origin' : 'Negative at 2 h';
    if (k === 'corn') return y.corn;
    if (k === 'urease') return y.urease ? 'Urease positive, brown on birdseed agar (phenol oxidase)' : 'Urease negative';
    if (k === 't45') return y.t45 ? 'Growth at 45 °C' : 'No growth at 45 °C';
    return y.maldi;
  };

  /** Candidates still compatible with every test already run. */
  const candidates = useMemo(() => {
    const keys = Object.keys(YEASTS) as YKey[];
    return keys.filter((k) => done.every((t) => {
      const o = YEASTS[k];
      if (t === 'gt') return o.gt === y.gt;
      if (t === 'urease') return o.urease === y.urease;
      if (t === 't45') return o.t45 === y.t45;
      if (t === 'chrom') return o.chrom === y.chrom;
      if (t === 'corn') return o.corn === y.corn;
      return k === sp;
    }));
  }, [done, sp, y]);

  const run = (k: TKey) => setDone((d) => (d.includes(k) ? d : [...d, k]));
  const settled = candidates.length === 1;

  return (
    <Frame id="yeast-id" title="Yeast identification bench" sub="Pick a specimen, run tests in any order, and watch the candidate list narrow" src={['fu-chromagar-cac', 'fu-gt-sop', 'fu-cornmeal', 'fu-pinjon', 'fu-cdc-auris-id', 'fu-mo-crypto']}>
      <Segmented label="Specimen" value={sp} options={PRESETS.map((p) => ({ v: p.v, l: p.l }))} onChange={(v) => { setSp(v); setDone([]); }} />
      {preset && <p className="mt-2 text-sm text-muted-foreground">{preset.note}</p>}

      <div className="mt-3 rounded-xl border p-2">
        <div className="mb-1 text-xs font-medium text-muted-foreground">Direct field from the positive bottle or specimen</div>
        <MicroField morph={y.morph} />
        <p className="mt-1 text-xs text-muted-foreground">
          {y.morph === 'capsule' ? 'Narrow-necked budding cells 5-20 µm with a clear capsular halo and no hyphae.'
            : y.morph === 'budonly' ? 'Small budding cells only: no pseudohyphae in the field.'
              : y.morph === 'chlamy' ? 'Budding cells with pseudohyphae constricted at each septum and a thick-walled terminal chlamydospore (amber outline).'
                : 'Budding cells 2-3 µm with pseudohyphae constricted at each septum.'}
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {Y_TESTS.map((t) => (
          <button key={t.k} type="button" onClick={() => run(t.k)} disabled={done.includes(t.k)}
            className={cn('rounded-xl border p-2 text-left text-sm transition', done.includes(t.k) ? 'bg-muted' : 'hover:border-primary hover:bg-primary/5')}>
            <span className="font-semibold">{t.l}</span>
            <span className="block text-xs text-muted-foreground">{t.sub}</span>
          </button>
        ))}
      </div>

      {done.length > 0 && (
        <div className="mt-3 rounded-xl bg-muted/60 p-3" aria-live="polite">
          {done.map((k) => (
            <Row key={k} k={Y_TESTS.find((t) => t.k === k)!.l} v={result(k)} />
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {candidates.map((k) => (
          <span key={k} className={cn('rounded-full px-2 py-0.5 text-xs font-medium', k === sp && settled ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-muted')}>
            {YEASTS[k].name}
          </span>
        ))}
      </div>

      {settled ? (
        <div className="mt-3">
          <Verdict tone="ok" title={y.name + (y.also ? ` (${y.also})` : '')}>
            <p><b>What the identification predicts.</b> {y.resist}</p>
            <p className="mt-1"><b>Report.</b> {y.report}</p>
          </Verdict>
        </div>
      ) : (
        <div className="mt-3">
          <Verdict tone="info" title={`${candidates.length} candidates left`}>
            {done.includes('gt') && y.gt && !done.includes('t45') && <p>A positive germ tube leaves Candida albicans and C. dubliniensis together. Growth at 45 °C is what separates them.</p>}
            {done.includes('chrom') && !done.includes('maldi') && y.name === 'Candidozyma auris' && <p>Colony appearance "cannot be used as the only identification method for C. auris": an isolate with no hyphae on cornmeal agar goes for MALDI-TOF or sequencing.</p>}
            {!done.length && <p>Run any test. Each result filters the list; none of them alone names a species.</p>}
            {done.length > 0 && !(done.includes('gt') && y.gt) && <p>Keep going: the list narrows as the shared features drop out.</p>}
          </Verdict>
        </div>
      )}

      <div className="mt-3 flex justify-end">
        <Button variant="outline" onClick={() => setDone([])}><RotateCcw className="h-4 w-4" /> Clear results</Button>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 2. germ-tube ═══════════════════════════ */

const GT_SPECIES = [
  { v: 'albicans' as const, l: 'C. albicans' },
  { v: 'dubliniensis' as const, l: 'C. dubliniensis' },
  { v: 'tropicalis' as const, l: 'C. tropicalis' },
  { v: 'glabratus' as const, l: 'N. glabratus' },
];
type GtKey = typeof GT_SPECIES[number]['v'];

function GermTube(): ReactElement {
  const [hours, setHours] = useState(2);
  const [temp, setTemp] = useState(37);
  const [heavy, setHeavy] = useState(false);
  const [sp, setSp] = useState<GtKey>('albicans');

  const pxPerUm = 11;
  const cellUm = 4;
  const makesTube = sp === 'albicans' || sp === 'dubliniensis';
  const warm = temp >= 35;
  const tubeUm = makesTube && warm && !heavy ? Math.min(cellUm * 4, cellUm * 1.6 * hours) : 0;
  const pseudoUm = sp === 'tropicalis' && hours > 3 ? cellUm * 2.4 : 0;
  const positive = tubeUm >= cellUm * 1.5;
  const falsePositiveRisk = hours > 3;

  const verdict = (): { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; body: ReactNode } => {
    if (heavy && makesTube) return { tone: 'warn', title: 'False negative: the inoculum is too heavy', body: <p>Two to three isolated colonies go into about 0.5 mL of serum. A heavy suspension suppresses tube formation and a true Candida albicans reads negative.</p> };
    if (!warm) return { tone: 'warn', title: `No tubes at ${temp} °C`, body: <p>The test is incubated at 37 °C. Below about 35 °C the cells bud instead of germinating, whatever the species.</p> };
    if (positive && !falsePositiveRisk) return { tone: 'ok', title: 'Germ tube positive', body: <p>Tubes are about half the width of the cell and three to four times its length, with <b>no constriction</b> where they leave the cell. At least five are needed. This places the isolate with C. albicans, C. africana and C. dubliniensis, and nothing further.</p> };
    if (pseudoUm > 0) return { tone: 'stop', title: `False positive at ${hours} h: this is a pseudohypha`, body: <p>Candida tropicalis grows a filament after 3 h with a clear <b>constriction at its origin</b>. The standard operating procedure stops the test at 3 h for exactly this reason.</p> };
    if (positive && falsePositiveRisk) return { tone: 'warn', title: 'Positive, but read past the limit', body: <p>Tubes are present, yet a read after 3 h cannot be trusted to be specific; repeat within the 1-2 h window before reporting.</p> };
    return { tone: 'info', title: `Negative at ${hours} h`, body: <p>{makesTube ? 'Too early: give the tube its full 1-2 h at 37 °C.' : 'This species makes no germ tube. A negative result excludes nothing on its own, because not every C. albicans isolate is germ tube positive.'}</p> };
  };
  const v = verdict();
  const cellPx = F.umToPx(cellUm, pxPerUm);

  return (
    <Frame id="germ-tube" title="Germ tube, drawn to scale" sub="Serum at 37 °C: watch the tube grow, and compare it with the pseudohypha that mimics it" src={['fu-gt-sop']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Isolate" value={sp} options={GT_SPECIES} onChange={setSp} />
        <Slider label="Incubation" value={hours} min={0} max={5} step={0.5} unit=" h" onChange={setHours} hint="Procedure: 1-2 h, never beyond 3 h" accent={AMBER} />
        <Slider label="Temperature" value={temp} min={25} max={42} step={1} unit=" °C" onChange={setTemp} accent={ROSE} />
        <Toggle label="Heavy inoculum" on={heavy} onChange={setHeavy} hint="A thick suspension instead of 2-3 colonies" />
      </div>

      <svg viewBox="0 0 310 150" className="mt-3 h-auto w-full" role="img" aria-label={`Germ tube field at ${hours} hours and ${temp} degrees: tube ${tubeUm.toFixed(1)} micrometres long`}>
        <rect x={0} y={0} width={310} height={150} rx={10} fill="hsl(0 0% 50% / .06)" />
        <text x={10} y={16} fontSize={9} className="text-muted-foreground" fill="currentColor">Test cell</text>
        <g transform="translate(60 52)">
          <ellipse rx={cellPx} ry={cellPx * 0.85} fill={VIOLET} fillOpacity={0.8} />
          {tubeUm > 0 && (
            <g>
              <rect x={cellPx * 0.75} y={-cellPx * 0.25} width={F.umToPx(tubeUm, pxPerUm)} height={cellPx * 0.5} fill={VIOLET} fillOpacity={0.6} stroke={VIOLET} />
              <text x={cellPx * 0.75 + F.umToPx(tubeUm, pxPerUm) / 2} y={-cellPx * 0.6} fontSize={8} textAnchor="middle" fill={GREEN}>{tubeUm.toFixed(1)} µm, no constriction</text>
            </g>
          )}
          {tubeUm === 0 && <ellipse cx={cellPx * 1.2} cy={-cellPx * 0.8} rx={cellPx * 0.5} ry={cellPx * 0.45} fill={VIOLET} fillOpacity={0.8} />}
        </g>
        <text x={10} y={96} fontSize={9} className="text-muted-foreground" fill="currentColor">Pseudohypha for comparison</text>
        <g transform="translate(60 120)">
          <ellipse rx={cellPx} ry={cellPx * 0.85} fill={PINK} fillOpacity={0.5} />
          <path d={`M${cellPx * 0.8} ${-cellPx * 0.3} q ${cellPx * 0.5} ${cellPx * 0.3} 0 ${cellPx * 0.6} l ${F.umToPx(cellUm * 2.2, pxPerUm)} 0 q ${cellPx * 0.4} ${-cellPx * 0.3} 0 ${-cellPx * 0.6} z`} fill={PINK} fillOpacity={0.4} stroke={PINK} />
          <line x1={cellPx * 0.95} x2={cellPx * 0.95} y1={-cellPx * 0.75} y2={cellPx * 0.75} stroke={ROSE} strokeWidth={1.4} />
          <text x={cellPx * 2.6} y={-cellPx * 0.8} fontSize={8} fill={ROSE}>constriction at the origin</text>
        </g>
        <ScaleBar x={236} y={142} um={10} pxPerUm={pxPerUm / 2} label="20 µm" />
      </svg>

      <div className="mt-3"><Verdict tone={v.tone} title={v.title}>{v.body}</Verdict></div>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <Stat label="Tube length" value={`${tubeUm.toFixed(1)} µm`} />
        <Stat label="Cell width" value={`${cellUm} µm`} />
        <Stat label="Tube : cell width" value={tubeUm > 0 ? '1 : 2' : '—'} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">A positive germ tube never names a species by itself: separate Candida albicans from C. dubliniensis by growth at 45 °C.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 3. crypto-panel ═══════════════════════════ */

function CryptoPanel(): ReactElement {
  const [spec, setSpec] = useState<'serum' | 'csf'>('csf');
  const [steps, setSteps] = useState(7);
  const [prev, setPrev] = useState(20);
  const [stain, setStain] = useState<'ink' | 'mucicarmine'>('ink');

  const t = F.titre(5, steps);
  const sens = spec === 'csf' ? 0.995 : 0.979;
  const spec2 = spec === 'csf' ? 0.995 : 0.895;
  const post = F.ppv(sens, spec2, prev / 100);
  const postNeg = 1 - F.npv(sens, spec2, prev / 100);
  const inkPost = F.ppv(0.86, spec2, prev / 100);
  const pxPerUm = 4.2;

  return (
    <Frame id="crypto-panel" title="Cryptococcus: capsule, antigen and the specimen choice" sub="The drawn capsule, the titre ladder and what each test adds at your pre-test probability" src={['fu-temfack', 'fu-mayo-crag', 'fu-mo-crypto']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Specimen for the antigen" value={spec} options={[{ v: 'csf', l: 'CSF' }, { v: 'serum', l: 'Serum' }]} onChange={setSpec} />
        <Segmented label="Capsule drawing" value={stain} options={[{ v: 'ink', l: 'India ink' }, { v: 'mucicarmine', l: 'Mucicarmine' }]} onChange={setStain} />
        <Slider label="Two-fold dilutions beyond 1:5" value={steps} min={0} max={11} step={1} onChange={setSteps} accent={BLUE} hint={`End-point titre 1:${t}`} />
        <Slider label="Pre-test probability" value={prev} min={1} max={90} step={1} unit=" %" onChange={setPrev} accent={VIOLET} />
      </div>

      <svg viewBox="0 0 310 120" className="mt-3 h-auto w-full" role="img" aria-label={`Capsule drawn as it appears with ${stain === 'ink' ? 'India ink' : 'mucicarmine'}`}>
        <rect x={0} y={0} width={310} height={120} rx={10} fill={stain === 'ink' ? 'hsl(215 25% 25% / .85)' : 'hsl(0 0% 50% / .06)'} />
        {F.scatter(5, 300, 110, 41, 34).map((d, i) => {
          const body = F.umToPx(6, pxPerUm);
          const cap = F.umToPx(6 + 5 * (0.6 + d.r * 0.8), pxPerUm);
          return (
            <g key={i} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)})`}>
              <circle r={cap} fill={stain === 'ink' ? 'hsl(0 0% 100% / .92)' : 'none'} stroke={stain === 'ink' ? 'none' : PINK} strokeWidth={stain === 'ink' ? 0 : 2.4} />
              <circle r={body} fill={stain === 'ink' ? TEAL : 'hsl(330 60% 70% / .55)'} stroke={stain === 'ink' ? 'none' : PINK} />
              <circle cx={body * 1.15} cy={-body * 0.8} r={body * 0.42} fill={stain === 'ink' ? TEAL : 'hsl(330 60% 70% / .55)'} stroke={stain === 'ink' ? 'none' : PINK} />
            </g>
          );
        })}
        <ScaleBar x={236} y={112} um={10} pxPerUm={pxPerUm} />
      </svg>
      <p className="mt-1 text-xs text-muted-foreground">
        {stain === 'ink'
          ? 'India ink is a negative stain: the particles are excluded by the capsule, so the halo is a clear zone and not a stained structure. Capsule width varies with the medium and some strains show none from culture.'
          : 'Mucicarmine stains the capsular polysaccharide itself pink-red in tissue, which is why it is used on histology rather than on fluid.'}
      </p>

      <div className="mt-3 rounded-xl border p-3">
        <div className="mb-1 text-xs font-medium text-muted-foreground">Lateral flow titre ladder (reciprocal end-point titre)</div>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: steps + 1 }, (_, i) => F.titre(5, i)).map((v, i) => (
            <span key={v} className={cn('rounded-md px-1.5 py-0.5 text-xs tabular-nums', i === steps ? 'bg-primary text-primary-foreground font-semibold' : 'bg-muted')}>1:{v}</span>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{steps} two-fold steps from 1:5 gives 1:{t}. Follow a patient on one assay only: lateral flow end-point titres ran at least two-fold higher than latex agglutination in 15 of 17 paired samples.</p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Stat label={`CrAg sensitivity (${spec === 'csf' ? 'CSF' : 'serum'})`} value={`${(sens * 100).toFixed(1)}%`} tone={GREEN} />
        <Stat label="Specificity" value={`${(spec2 * 100).toFixed(1)}%`} />
        <Stat label="After a positive" value={`${(post * 100).toFixed(0)}%`} tone={ROSE} />
      </div>

      <div className="mt-3">
        <Verdict tone={spec === 'csf' ? 'ok' : 'info'} title={spec === 'csf' ? 'CSF antigen: 99.5% sensitive, 99.5% specific against CSF culture' : 'Serum antigen: 97.9% sensitive, 89.5% specific'}>
          <p>At a {prev}% pre-test probability, a positive result leaves {(post * 100).toFixed(0)}% probability of disease and a negative result leaves {(postNeg * 100).toFixed(1)}%. India ink at the same specificity but 86% sensitivity would give {(inkPost * 100).toFixed(0)}% after a positive and cannot exclude disease when negative.</p>
          <p className="mt-1"><b>Specimen decision.</b> {spec === 'csf' ? 'A positive CSF antigen at diagnosis also goes for fungal culture, which yields the isolate and allows CGB agar to separate C. gattii. Monitoring specimens do not need culture.' : 'Serum antigen is the fastest way in, but a lumbar puncture still follows: opening pressure and CSF antigen both change management, and a traumatic tap or serum contamination of CSF causes false-positive CSF results.'}</p>
          <p className="mt-1"><b>Not a test of cure.</b> Low titres persist after cure, and the assay "should not be used as a test of cure or to guide treatment decisions".</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 4. antifungal-call ═══════════════════════════ */

const AF_SPECIES = [
  { v: 'calbicans', l: 'C. albicans' },
  { v: 'nglabratus', l: 'N. glabratus' },
  { v: 'pkudriavzevii', l: 'P. kudriavzevii' },
  { v: 'cauris', l: 'Candidozyma auris' },
  { v: 'afumigatus', l: 'A. fumigatus' },
] as const;
const AF_DRUGS = [
  { v: 'fluconazole', l: 'Fluconazole' },
  { v: 'voriconazole', l: 'Voriconazole' },
  { v: 'posaconazole', l: 'Posaconazole' },
  { v: 'itraconazole', l: 'Itraconazole' },
  { v: 'isavuconazole', l: 'Isavuconazole' },
  { v: 'anidulafungin', l: 'Anidulafungin' },
  { v: 'micafungin', l: 'Micafungin' },
  { v: 'caspofungin', l: 'Caspofungin' },
  { v: 'rezafungin', l: 'Rezafungin' },
  { v: 'amphotericinB', l: 'Amphotericin B' },
] as const;

const CAT_TONE: Record<string, 'ok' | 'warn' | 'stop' | 'info'> = { S: 'ok', I: 'warn', R: 'stop', IE: 'info', none: 'info', wt: 'warn' };

function AntifungalCall(): ReactElement {
  const [species, setSpecies] = useState<string>('calbicans');
  const [drug, setDrug] = useState<string>('fluconazole');
  const [idx, setIdx] = useState(10);

  const mic = F.DOUBLING[Math.max(0, Math.min(F.DOUBLING.length - 1, idx))];
  const cat = F.micCategory(species, drug, mic);
  const bp = species === 'cauris' ? undefined : (F.EUCAST[species]?.[drug]);
  const aurisR = species === 'cauris' ? F.AURIS_R[drug] : undefined;
  const isYeast = species !== 'afumigatus';

  const rule = (): ReactNode => {
    if (species === 'cauris') {
      return aurisR === undefined
        ? <p>CDC gives no tentative value for this drug, and CLSI has no <i>C. auris</i> breakpoints except one for rezafungin. Report the MIC with no category.</p>
        : <p>CDC tentative breakpoint: resistant at <b>{aurisR} µg/mL or above</b>. These are tentative values built on expert opinion and are not CLSI breakpoints. For fluconazole the whole wild-type population sits in EUCAST category I and EUCAST states there are insufficient data to support fluconazole therapy even at low MICs.</p>;
    }
    if (bp === undefined) return <p>Not in the confirmed part of the EUCAST v12.1 table for this species. Report the MIC with no category rather than borrowing another species&apos; value.</p>;
    if (bp === 'none') return <p>EUCAST prints a dash: <b>susceptibility testing is not recommended</b> for this species and agent. {species === 'pkudriavzevii' ? 'For fluconazole this is intrinsic resistance, which belongs in the report as a statement rather than as a category.' : species === 'afumigatus' && drug === 'fluconazole' ? 'Fluconazole has no activity worth testing against Aspergillus, and the table prints a dash in every species column.' : 'Caspofungin has no breakpoint for any yeast or Aspergillus species because of inter-laboratory MIC variation.'}</p>;
    if (bp === 'IE') return <p><b>IE: insufficient evidence</b> that the species is a good target for this drug. Micafungin MICs for <i>P. kudriavzevii</i> run about three doubling dilutions above <i>C. albicans</i>, which is why no breakpoint is set.</p>;
    if (typeof bp === 'object' && bp.note) return <p>EUCAST footnote: the <b>whole wild-type population sits in category I</b>. The S value of {bp.s} mg/L exists only so that wild-type isolates are not reported as susceptible; a fluconazole MIC above {bp.r} mg/L is resistant.</p>;
    if (typeof bp === 'object') return <p>EUCAST v12.1: <b>S ≤ {bp.s} mg/L, R &gt; {bp.r} mg/L</b>{bp.s === bp.r ? ' — there is no intermediate band, so one doubling dilution decides the category.' : '.'} Report the MIC to the next doubling dilution of the panel.</p>;
    return null;
  };

  const testAdvice = species === 'afumigatus'
    ? 'Test an Aspergillus isolate when the patient has had azole therapy or prophylaxis, when therapy is failing, or in a centre with environmental resistance: an estimated 19% of A. fumigatus infections are azole resistant in some parts of the world, and up to 7% of Aspergillus specimens were resistant in a large US transplant study.'
    : species === 'cauris'
      ? 'Every C. auris isolate is tested, and the result is read against the CDC tentative values with the species-level resistance pattern in mind: about 90% fluconazole resistant, about 30% amphotericin B resistant, under 2% echinocandin resistant.'
      : species === 'nglabratus'
        ? 'Azole testing on every bloodstream isolate; echinocandin testing because the species is one of the two IDSA names, and FKS hot-spot sequencing if the result is non-wild-type after echinocandin exposure.'
        : 'Azole testing is recommended on all bloodstream and other clinically relevant Candida isolates; echinocandin testing after prior echinocandin therapy or for C. glabrata and C. parapsilosis.';

  return (
    <Frame id="antifungal-call" title="Antifungal call: MIC to category" sub="EUCAST v12.1 for the confirmed columns, CDC tentative values for Candidozyma auris, and the rule when no breakpoint exists" src={['fu-eucast-bp', 'fu-cdc-auris-ast', 'fu-idsa-cand', 'fu-fda-stic', 'fu-cdc-asper']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Organism" value={species} options={AF_SPECIES.map((s) => ({ v: s.v as string, l: s.l }))} onChange={setSpecies} />
        <Segmented label="Agent" value={drug} options={AF_DRUGS.map((d) => ({ v: d.v as string, l: d.l }))} onChange={setDrug} />
      </div>
      <div className="mt-3">
        <Slider label="MIC from the panel" value={idx} min={0} max={F.DOUBLING.length - 1} step={1} onChange={setIdx} hint={`${mic} ${isYeast ? 'mg/L' : 'mg/L'} — the panel moves in doubling dilutions`} accent={BLUE} />
      </div>

      <svg viewBox="0 0 310 86" className="mt-2 h-auto w-full" role="img" aria-label={`Broth microdilution row: MIC ${mic} milligrams per litre`}>
        {F.DOUBLING.map((c, i) => {
          const x = 6 + i * 16.8;
          const grown = c < mic;
          const atBp = typeof bp === 'object' && bp !== null && 's' in bp && c === bp.s;
          return (
            <g key={c}>
              <rect x={x} y={20} width={14} height={22} rx={3} fill={grown ? VIOLET : 'hsl(0 0% 50% / .12)'} fillOpacity={grown ? 0.65 : 1} stroke={i === idx ? INK : 'hsl(0 0% 50% / .3)'} strokeWidth={i === idx ? 1.8 : 0.8} />
              {!grown && <circle cx={x + 7} cy={31} r={2} fill="hsl(0 0% 50% / .35)" />}
              {atBp && <line x1={x + 15} x2={x + 15} y1={14} y2={48} stroke={GREEN} strokeWidth={2} />}
              {i % 3 === 0 && <text x={x + 7} y={54} fontSize={6.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{c}</text>}
            </g>
          );
        })}
        <text x={6} y={14} fontSize={8} className="text-muted-foreground" fill="currentColor">growth</text>
        <text x={6} y={68} fontSize={8} className="text-muted-foreground" fill="currentColor">
          First clear well = MIC {mic} mg/L{typeof bp === 'object' && bp !== null && 's' in bp ? `; green line = EUCAST S breakpoint ${bp.s} mg/L` : ''}
        </text>
      </svg>

      <div className="mt-3">
        <Verdict tone={CAT_TONE[cat]} title={
          cat === 'S' ? `Susceptible at ${mic} mg/L` : cat === 'I' ? `Intermediate (susceptible, increased exposure) at ${mic} mg/L`
            : cat === 'R' ? `Resistant at ${mic} ${species === 'cauris' ? 'µg/mL' : 'mg/L'}` : cat === 'wt' ? `Below the CDC tentative resistant value at ${mic} µg/mL`
              : cat === 'IE' ? 'No category: insufficient evidence' : 'No category: testing not recommended or no breakpoint'}>
          {rule()}
          <p className="mt-1"><b>When the laboratory tests.</b> {testAdvice}</p>
          {drug === 'caspofungin' && <p className="mt-1"><b>Caspofungin.</b> EUCAST sets no caspofungin breakpoint for any yeast or Aspergillus species because of inter-laboratory MIC variation; let the anidulafungin or micafungin result carry the echinocandin message.</p>}
          {drug === 'amphotericinB' && <p className="mt-1"><b>FDA.</b> There is no FDA-recognised interpretive criterion for amphotericin B, so a US report that gives a category for it is using EUCAST or CLSI, and should say which.</p>}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Where no breakpoint exists, an epidemiological cut-off value may still exist: it separates wild type from acquired resistance for surveillance and answers no therapy question.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 5. mold-micro ═══════════════════════════ */

type MKey = 'fumigatus' | 'flavus' | 'niger' | 'rhizopus' | 'fusarium' | 'scedosporium' | 'lomentospora' | 'alternaria' | 'exophiala' | 'mcanis' | 'trubrum';
type MGroupKey = 'aspergillus' | 'mucorales' | 'fusarium' | 'dematiaceous' | 'dermatophyte';

interface Mold {
  name: string; group: MGroupKey; widthUm: number; angle: number; septate: boolean;
  head: string; tissue: string; colony: string;
}

const MOLDS: Record<MKey, Mold> = {
  fumigatus: { name: 'Aspergillus fumigatus', group: 'aspergillus', widthUm: 4, angle: 45, septate: true, head: 'Columnar head up to 400 x 50 µm on a short smooth stipe; conical vesicle with uniseriate phialides over its upper two-thirds; conidia 2.5-3.0 µm, finely roughened', tissue: 'Regularly septate hyphae 3-5 µm wide, dichotomous acute-angle branching, angioinvasive', colony: 'Blue-green suede surface, white to tan reverse; grows over 20-50 °C' },
  flavus: { name: 'Aspergillus flavus', group: 'aspergillus', widthUm: 4, angle: 45, septate: true, head: 'Radiate head mostly 300-400 µm across; phialides over the whole vesicle, mostly biseriate; coarsely roughened stipe; conidia 3-6 µm, conspicuously echinulate', tissue: 'Same hyphal appearance as A. fumigatus: tissue cannot separate the species', colony: 'Yellow becoming bright to dark yellow-green, granular and flat with radial grooves' },
  niger: { name: 'Aspergillus niger', group: 'aspergillus', widthUm: 4, angle: 45, septate: true, head: 'Globose dark-brown head becoming radiate; biseriate phialides on brown septate metulae about twice as long as the phialides; conidia 3.5-5 µm, rough-walled', tissue: 'Septate acute-angle hyphae; in otomycosis, masses of conidial heads in the canal', colony: 'White or yellow basal felt under dense black heads' },
  rhizopus: { name: 'Rhizopus (Mucorales)', group: 'mucorales', widthUm: 10, angle: 90, septate: false, head: 'Sporangiophore bearing a closed round sporangium with a columella, full of sporangiospores; nodal rhizoids at the base (Mucor has none, Lichtheimia internodal)', tissue: 'Broad ribbon-like pauciseptate hyphae 5-15 µm with irregular wide-angle branching', colony: 'Rapid and diffuse, visible within 48 h; aerial hyphae lift a poorly sealed lid' },
  fusarium: { name: 'Fusarium solani complex', group: 'fusarium', widthUm: 4, angle: 45, septate: true, head: 'Hyaline sickle-shaped (fusiform) macroconidia 28-42 x 4-6 µm, usually 3-septate, with one- to two-celled microconidia 8-16 x 2-4.5 µm on long lateral phialides and globose chlamydospores 6-10 µm', tissue: 'Septate acute-angle hyphae indistinguishable from Aspergillus; blood cultures positive in 82% of disseminated cases', colony: 'Rapid, white to cream, bluish-brown where sporodochia form' },
  scedosporium: { name: 'Scedosporium apiospermum', group: 'aspergillus', widthUm: 4, angle: 45, septate: true, head: 'Single-celled pale-brown broadly clavate to ovoid conidia 4-9 x 6-10 µm, rounded above with truncate bases, singly or in small groups; annellations extremely difficult to see', tissue: 'Septate hyphae like Aspergillus; the species matters because of its resistance', colony: 'Fast growing, greyish-white suede to downy, greyish-black reverse; optimum 30-37 °C' },
  lomentospora: { name: 'Lomentospora prolificans', group: 'aspergillus', widthUm: 4, angle: 45, septate: true, head: 'Conidiogenous cells with distinctly swollen flask-shaped bases; conidia 3-7 x 2-5 µm, ovoid to pyriform, aggregated in slimy heads', tissue: 'Septate hyphae; grows at 45 °C, and MIC90 is above 16 µg/mL for every licensed agent tested', colony: 'Rapid, flat, olive-grey to black, suede-like to downy' },
  alternaria: { name: 'Alternaria', group: 'dematiaceous', widthUm: 5, angle: 70, septate: true, head: 'Branched acropetal chains of darkly pigmented obclavate dictyoconidia with a short conical beak, smooth or verrucose', tissue: 'Pigmented hyphae and yeast-like swellings; subcutaneous phaeohyphomycosis and mycotic keratitis', colony: 'Fast growing, black to olivaceous-black, suede-like to floccose' },
  exophiala: { name: 'Exophiala', group: 'dematiaceous', widthUm: 4, angle: 70, septate: true, head: 'Annellides, flask-shaped to cylindrical in E. dermatitidis, with one-celled conidia 2-4 x 2.5-6 µm in slimy balls at or along the annellide', tissue: 'Pigmented hyphae with budding cells; mycetoma, subcutaneous cysts, endocarditis and cerebral infection', colony: 'Slow, black, yeast-like at first, later raised and filamentous; E. dermatitidis grows at 42 °C' },
  mcanis: { name: 'Microsporum canis', group: 'dermatophyte', widthUm: 3, angle: 60, septate: true, head: 'Spindle-shaped macroconidia with 5-15 cells, verrucose and thick-walled, 35-110 x 12-25 µm, often with a terminal knob; a few pyriform microconidia', tissue: 'Ectothrix hair invasion; hairs fluoresce bright greenish-yellow under Wood\'s light', colony: 'White to cream cottony surface with a bright golden-yellow reverse' },
  trubrum: { name: 'Trichophyton rubrum', group: 'dermatophyte', widthUm: 3, angle: 60, septate: true, head: 'Macroconidia usually absent; scanty to moderate slender clavate to pyriform microconidia along the hyphae (genus microconidia 2-3 x 2-4 µm)', tissue: 'Hyphae and arthroconidia in skin and nail; no hair perforation at 28 days', colony: 'Flat white to cream, suede-like to downy, yellow-brown to wine-red reverse' },
};

const M_GROUPS: { v: MGroupKey; l: string }[] = [
  { v: 'aspergillus', l: 'Hyaline septate mould' },
  { v: 'mucorales', l: 'Mucorales' },
  { v: 'fusarium', l: 'Fusarium' },
  { v: 'dematiaceous', l: 'Dematiaceous mould' },
  { v: 'dermatophyte', l: 'Dermatophyte' },
];

function MoldArt({ k, pxPerUm }: { k: MKey; pxPerUm: number }): ReactElement {
  const u = (v: number) => F.umToPx(v, pxPerUm);
  const conidChain = (x: number, y: number, n: number, r: number, fill: string, spiky = false) => (
    <g>
      {Array.from({ length: n }, (_, i) => (
        spiky
          ? <circle key={i} cx={x} cy={y - i * r * 2.1} r={r} fill={fill} stroke={fill} strokeWidth={0.6} strokeDasharray="1 1" />
          : <circle key={i} cx={x} cy={y - i * r * 2.1} r={r} fill={fill} fillOpacity={0.8} />
      ))}
    </g>
  );

  if (k === 'rhizopus') {
    const sporR = u(11);
    return (
      <g>
        <line x1={150} y1={118} x2={150} y2={62} stroke={INK} strokeWidth={u(1.6)} />
        <circle cx={150} cy={62 - sporR * 0.2} r={sporR} fill={INK} fillOpacity={0.18} stroke={INK} strokeWidth={1.4} />
        <path d={`M${150 - sporR * 0.5} ${62 + sporR * 0.1} a ${sporR * 0.5} ${sporR * 0.45} 0 0 1 ${sporR} 0`} fill="none" stroke={INK} strokeWidth={1.4} />
        {F.scatter(16, sporR * 1.4, sporR * 1.4, 7, 2).map((d, i) => (
          <circle key={i} cx={150 - sporR * 0.7 + d.x} cy={62 - sporR * 0.95 + d.y * 0.8} r={u(2.4)} fill={INK} fillOpacity={0.55} />
        ))}
        <line x1={96} y1={118} x2={214} y2={118} stroke={INK} strokeWidth={u(2.4)} />
        {[0, 1].map((s) => (
          <g key={s}>
            {[0, 1, 2].map((i) => <line key={i} x1={150} y1={118} x2={150 + (s ? 1 : -1) * (14 + i * 7)} y2={132 + i * 2} stroke={INK} strokeWidth={1.1} />)}
          </g>
        ))}
        <text x={150} y={146} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">nodal rhizoids under the sporangiophore</text>
      </g>
    );
  }
  if (k === 'fusarium') {
    return (
      <g>
        <path d={`M60 74 q 45 -34 96 -6 q -40 30 -96 6 z`} fill={TEAL} fillOpacity={0.3} stroke={TEAL} strokeWidth={1.4} />
        {[1, 2, 3].map((i) => <line key={i} x1={60 + i * 24} y1={60 + i * 2} x2={60 + i * 24} y2={76 - i * 1.5} stroke={TEAL} strokeWidth={1} />)}
        <text x={108} y={92} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">macroconidium {u(35) > 0 ? '28-42 x 4-6 µm, 3 septa' : ''}</text>
        <line x1={196} y1={120} x2={196} y2={72} stroke={INK} strokeWidth={u(1.2)} />
        <line x1={196} y1={92} x2={228} y2={80} stroke={INK} strokeWidth={u(0.9)} />
        {conidChain(236, 76, 3, u(2.4), TEAL)}
        <text x={232} y={112} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">microconidia on a long phialide</text>
      </g>
    );
  }
  if (k === 'mcanis' || k === 'trubrum') {
    if (k === 'mcanis') {
      const L = u(80), W = u(18);
      return (
        <g>
          <g transform="translate(70 70)">
            <path d={`M0 0 q ${L * 0.2} ${-W / 2} ${L * 0.5} ${-W / 2} q ${L * 0.3} 0 ${L * 0.5} ${W / 2} q ${-L * 0.2} ${W / 2} ${-L * 0.5} ${W / 2} q ${-L * 0.3} 0 ${-L * 0.5} ${-W / 2} z`} fill={AMBER} fillOpacity={0.25} stroke={AMBER} strokeWidth={1.4} />
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={L * ((i + 1) / 9)} y1={-W * 0.42} x2={L * ((i + 1) / 9)} y2={W * 0.42} stroke={AMBER} strokeWidth={1} />)}
            <circle cx={L + u(3)} r={u(3.2)} fill={AMBER} fillOpacity={0.5} />
            <text x={L / 2} y={W + 14} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">9 cells, verrucose wall, terminal knob</text>
          </g>
          <ScaleBar x={70} y={124} um={80} pxPerUm={pxPerUm} />
        </g>
      );
    }
    return (
      <g>
        <line x1={40} y1={70} x2={270} y2={70} stroke={INK} strokeWidth={u(2)} />
        {[70, 110, 150, 190, 230].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={70} x2={x + 6} y2={70 + (i % 2 ? 16 : -16)} stroke={INK} strokeWidth={1} />
            <ellipse cx={x + 10} cy={70 + (i % 2 ? 22 : -22)} rx={u(3.2)} ry={u(2)} fill={VIOLET} fillOpacity={0.7} />
          </g>
        ))}
        <text x={150} y={116} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">slender clavate microconidia along the hypha, no macroconidia</text>
      </g>
    );
  }
  if (k === 'alternaria') {
    return (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${70 + i * 46} ${64 + i * 10})`}>
            <path d="M0 0 q 14 -12 30 -5 q 8 3 14 10 q -16 12 -32 5 q -8 -3 -12 -10 z" fill="hsl(28 45% 30%)" fillOpacity={0.55} stroke="hsl(28 45% 25%)" strokeWidth={1.1} />
            <line x1={10} y1={-6} x2={10} y2={9} stroke="hsl(28 45% 20%)" strokeWidth={0.9} />
            <line x1={24} y1={-7} x2={24} y2={10} stroke="hsl(28 45% 20%)" strokeWidth={0.9} />
            <line x1={2} y1={1} x2={34} y2={2} stroke="hsl(28 45% 20%)" strokeWidth={0.7} />
            <path d="M44 5 l 10 6" stroke="hsl(28 45% 25%)" strokeWidth={1.4} fill="none" />
          </g>
        ))}
        <text x={150} y={124} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">acropetal chain of beaked dictyoconidia, transverse and longitudinal septa</text>
      </g>
    );
  }
  if (k === 'exophiala') {
    return (
      <g>
        {F.scatter(5, 120, 70, 19, 18).map((d, i) => (
          <g key={i} transform={`translate(${30 + d.x * 0.7} ${48 + d.y * 0.7})`}>
            <ellipse rx={u(4)} ry={u(3.2)} fill="hsl(215 25% 25%)" fillOpacity={0.75} />
            <ellipse cx={u(5)} cy={-u(3)} rx={u(2)} ry={u(1.6)} fill="hsl(215 25% 25%)" fillOpacity={0.6} />
          </g>
        ))}
        <text x={74} y={122} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">black yeast-like phase</text>
        <line x1={200} y1={118} x2={200} y2={70} stroke="hsl(215 25% 25%)" strokeWidth={u(1.6)} />
        <path d={`M${200 - u(3)} 70 l ${u(3)} ${-u(10)} l ${u(3)} ${u(10)} z`} fill="hsl(215 25% 25%)" fillOpacity={0.6} />
        <circle cx={200} cy={52} r={u(6)} fill={TEAL} fillOpacity={0.35} stroke={TEAL} />
        {F.scatter(7, 16, 16, 23, 3).map((d, i) => <circle key={i} cx={192 + d.x} cy={44 + d.y} r={u(1.6)} fill={TEAL} fillOpacity={0.8} />)}
        <text x={212} y={122} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">annellide with a slimy ball of conidia</text>
      </g>
    );
  }
  if (k === 'scedosporium' || k === 'lomentospora') {
    const swollen = k === 'lomentospora';
    return (
      <g>
        <line x1={60} y1={124} x2={250} y2={124} stroke={INK} strokeWidth={u(1.4)} />
        {[100, 160, 220].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={124} x2={x} y2={92 - i * 4} stroke={INK} strokeWidth={u(1.1)} />
            {swollen
              ? <path d={`M${x - u(4)} ${96 - i * 4} q ${u(4)} ${-u(9)} ${u(8)} 0 z`} fill={INK} fillOpacity={0.3} stroke={INK} strokeWidth={1.2} />
              : null}
            {swollen
              ? <g>{F.scatter(6, 18, 14, x, 3).map((d, j) => <ellipse key={j} cx={x - 9 + d.x} cy={80 - i * 4 + d.y} rx={u(2.4)} ry={u(1.9)} fill={TEAL} fillOpacity={0.75} />)}</g>
              : <g>{[0, 1, 2].map((j) => <ellipse key={j} cx={x - u(6) + j * u(6)} cy={84 - i * 4} rx={u(4)} ry={u(3.2)} fill="hsl(28 40% 45%)" fillOpacity={0.6} stroke="hsl(28 40% 35%)" strokeWidth={0.8} />)}</g>}
          </g>
        ))}
        <text x={155} y={142} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">
          {swollen ? 'swollen flask-shaped bases, conidia 3-7 x 2-5 µm in slimy heads' : 'broadly clavate conidia 4-9 x 6-10 µm with truncate bases'}
        </text>
      </g>
    );
  }
  // Aspergillus heads
  const vesR = u(k === 'flavus' ? 18 : k === 'niger' ? 20 : 14);
  const biseriate = k !== 'fumigatus';
  const whole = k !== 'fumigatus';
  const conidR = u(k === 'niger' ? 4 : k === 'flavus' ? 4.5 : 2.8);
  const fill = k === 'niger' ? 'hsl(215 25% 25%)' : k === 'flavus' ? 'hsl(70 45% 40%)' : GREEN;
  const arcs = whole ? [-150, -120, -90, -60, -30, 0, 30, 150, 180, 210] : [-140, -115, -90, -65, -40];
  return (
    <g>
      <line x1={150} y1={130} x2={150} y2={92} stroke={INK} strokeWidth={u(k === 'flavus' ? 2.4 : 2)} strokeDasharray={k === 'flavus' ? '3 2' : undefined} />
      <circle cx={150} cy={92 - vesR * 0.4} r={vesR} fill={INK} fillOpacity={0.14} stroke={INK} strokeWidth={1.3} />
      {arcs.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = 150 + Math.cos(rad) * vesR;
        const cy = 92 - vesR * 0.4 + Math.sin(rad) * vesR;
        const ex = 150 + Math.cos(rad) * (vesR + u(biseriate ? 14 : 8));
        const ey = 92 - vesR * 0.4 + Math.sin(rad) * (vesR + u(biseriate ? 14 : 8));
        const mx = 150 + Math.cos(rad) * (vesR + u(7));
        const my = 92 - vesR * 0.4 + Math.sin(rad) * (vesR + u(7));
        return (
          <g key={deg}>
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={INK} strokeWidth={1.3} />
            {biseriate && <circle cx={mx} cy={my} r={1.6} fill={INK} fillOpacity={0.5} />}
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={ex + Math.cos(rad) * (i + 1) * conidR * 2} cy={ey + Math.sin(rad) * (i + 1) * conidR * 2} r={conidR} fill={fill} fillOpacity={0.8} stroke={k === 'flavus' ? fill : 'none'} strokeDasharray={k === 'flavus' ? '1 1' : undefined} />
            ))}
          </g>
        );
      })}
      <text x={150} y={146} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">
        {k === 'fumigatus' ? 'uniseriate phialides on the upper two-thirds, columnar head' : biseriate ? 'metulae then phialides over the whole vesicle, radiate head' : ''}
      </text>
    </g>
  );
}

function MoldMicro(): ReactElement {
  const [k, setK] = useState<MKey>('fumigatus');
  const [zoom, setZoom] = useState(2.2);
  const [quiz, setQuiz] = useState(false);
  const [pick, setPick] = useState<MGroupKey | null>(null);
  const [score, setScore] = useState({ right: 0, asked: 0 });
  const m = MOLDS[k];
  const tips = F.branchTips(m.angle, F.umToPx(14, zoom));

  const answer = (g: MGroupKey) => {
    if (pick) return;
    setPick(g);
    setScore((s) => ({ right: s.right + (g === m.group ? 1 : 0), asked: s.asked + 1 }));
  };
  const nextField = () => {
    const keys = Object.keys(MOLDS) as MKey[];
    setK(keys[(keys.indexOf(k) + 3) % keys.length]);
    setPick(null);
  };

  return (
    <Frame id="mold-micro" title="Microscopic mount, drawn to scale" sub="Hyphal width, septation, measured branch angle and the fruiting structure for each group" src={['fu-mo-asp', 'fu-po-mucor', 'fu-mo-fus', 'fu-mo-sced', 'fu-mo-lom', 'fu-mo-alternaria', 'fu-mo-exophiala', 'fu-mo-micro', 'fu-mo-tricho']}>
      <div className="grid gap-3 sm:grid-cols-2">
        {!quiz && (
          <Segmented label="Organism" value={k} options={(Object.keys(MOLDS) as MKey[]).map((x) => ({ v: x, l: MOLDS[x].name.replace('Aspergillus', 'A.').replace('Trichophyton', 'T.').replace('Microsporum', 'M.').replace(' (Mucorales)', '') }))} onChange={(v) => { setK(v); setPick(null); }} />
        )}
        <Slider label="Scale" value={zoom} min={1.2} max={4} step={0.1} unit=" px/µm" onChange={setZoom} hint="Every structure is drawn at this scale" accent={BLUE} />
        <Toggle label="Quiz mode" on={quiz} onChange={(v) => { setQuiz(v); setPick(null); }} hint="Hide the name and call the group" />
      </div>

      <svg viewBox="0 0 310 230" className="mt-3 h-auto w-full" role="img" aria-label={`Drawn mount of ${quiz && !pick ? 'an unknown mould' : m.name}`}>
        <rect x={0} y={0} width={310} height={230} rx={10} fill="hsl(0 0% 50% / .06)" />
        {/* hypha with a measured branch angle */}
        <g transform="translate(60 196)">
          <line x1={-44} y1={0} x2={0} y2={0} stroke={INK} strokeWidth={F.umToPx(m.widthUm, zoom)} strokeOpacity={0.75} />
          {m.septate
            ? [-34, -20, -6].map((x) => <line key={x} x1={x} y1={-F.umToPx(m.widthUm, zoom) / 2} x2={x} y2={F.umToPx(m.widthUm, zoom) / 2} stroke="hsl(0 0% 100% / .8)" strokeWidth={1.2} />)
            : <line x1={-24} y1={-F.umToPx(m.widthUm, zoom) / 2} x2={-24} y2={F.umToPx(m.widthUm, zoom) / 2} stroke="hsl(0 0% 100% / .8)" strokeWidth={1.2} />}
          {tips.map((t, i) => <line key={i} x1={0} y1={0} x2={t.x} y2={t.y} stroke={INK} strokeWidth={F.umToPx(m.widthUm, zoom)} strokeOpacity={0.75} />)}
          <path d={`M ${tips[0].x * 0.42} ${tips[0].y * 0.42} A ${Math.hypot(tips[0].x, tips[0].y) * 0.42} ${Math.hypot(tips[0].x, tips[0].y) * 0.42} 0 0 1 ${tips[1].x * 0.42} ${tips[1].y * 0.42}`} fill="none" stroke={ROSE} strokeWidth={1.3} />
          <text x={4} y={-F.umToPx(14, zoom) * 0.55} fontSize={9} fill={ROSE}>{m.angle}°</text>
          <text x={-44} y={16} fontSize={8} className="text-muted-foreground" fill="currentColor">{m.widthUm} µm wide, {m.septate ? 'regularly septate' : 'pauciseptate'}</text>
        </g>
        <MoldArt k={k} pxPerUm={zoom} />
        <ScaleBar x={236} y={222} um={20} pxPerUm={zoom} />
      </svg>

      {quiz ? (
        <div className="mt-3">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Name the group from the field</span><span>{score.right} / {score.asked} right</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {M_GROUPS.map((g) => (
              <button key={g.v} type="button" disabled={!!pick} onClick={() => answer(g.v)}
                className={cn('rounded-xl border p-2 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5', pick && g.v === m.group && 'ring-2 ring-emerald-500', pick === g.v && g.v !== m.group && 'ring-2 ring-rose-500')}>
                {g.l}
              </button>
            ))}
          </div>
          {pick && (
            <div className="mt-3">
              <Verdict tone={pick === m.group ? 'ok' : 'warn'} title={pick === m.group ? `Right: ${m.name}` : `It is ${m.name}`}>
                <p><b>Mount.</b> {m.head}</p>
                <p className="mt-1"><b>In tissue.</b> {m.tissue}</p>
              </Verdict>
              <div className="mt-2 flex justify-end"><Button onClick={nextField}><RotateCcw className="h-4 w-4" /> Next field</Button></div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3">
          <Verdict tone="info" title={m.name}>
            <p><b>Mount.</b> {m.head}</p>
            <p className="mt-1"><b>Colony.</b> {m.colony}</p>
            <p className="mt-1"><b>In tissue.</b> {m.tissue}</p>
          </Verdict>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 6. hyphae-vs ═══════════════════════════ */

const VS = [
  { k: 'aspergillus', l: 'Aspergillus', width: 4, angle: 45, septate: true, colour: GREEN, tissue: 'Regularly septate, uniform width, dichotomous acute-angle branching, angioinvasive', consequence: 'Azole therapy is the usual choice, and azole resistance is now tested for after prophylaxis or treatment failure' },
  { k: 'mucorales', l: 'Mucorales', width: 10, angle: 90, septate: false, colour: AMBER, tissue: 'Broad ribbon-like pauciseptate hyphae 5-15 µm, irregular branching including points near 90 degrees, folded and collapsed in section', consequence: 'Not covered by voriconazole, not detected by galactomannan and not detected by 1,3-beta-D-glucan: the tissue is the diagnosis' },
  { k: 'fusarium', l: 'Fusarium', width: 4, angle: 45, septate: true, colour: TEAL, tissue: 'Septate acute-angle hyphae that cannot be told from Aspergillus in tissue', consequence: 'Grows from blood culture in 82% of disseminated cases, so blood cultures are the separator rather than the histology' },
  { k: 'candida', l: 'Candida pseudohypha', width: 2.5, angle: 0, septate: true, colour: VIOLET, tissue: 'Budding yeasts 2-3 µm with pseudohyphae constricted at each septum, often with true hyphae in the same field', consequence: 'A yeast-and-pseudohypha picture moves the work-up to blood cultures and species identification, not to a mould protocol' },
] as const;

function HyphaeVs(): ReactElement {
  const [zoom, setZoom] = useState(3);
  const [show, setShow] = useState<'draw' | 'table'>('draw');
  return (
    <Frame id="hyphae-vs" title="Four hyphae at one scale" sub="The same magnification for all four, so the width difference is the point" src={['fu-kradin', 'fu-po-mucor', 'fu-nucci-fus', 'fu-ats']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Scale" value={zoom} min={1.5} max={5} step={0.1} unit=" px/µm" onChange={setZoom} accent={BLUE} />
        <Segmented label="View" value={show} options={[{ v: 'draw', l: 'Drawing' }, { v: 'table', l: 'Feature table' }]} onChange={setShow} />
      </div>

      {show === 'draw' ? (
        <svg viewBox="0 0 310 240" className="mt-3 h-auto w-full" role="img" aria-label="Aspergillus, Mucorales, Fusarium and Candida pseudohyphae drawn at the same scale">
          <rect x={0} y={0} width={310} height={240} rx={10} fill="hsl(0 0% 50% / .06)" />
          {VS.map((v, row) => {
            const y = 36 + row * 52;
            const w = F.umToPx(v.width, zoom);
            const tips = F.branchTips(v.angle || 30, F.umToPx(12, zoom), -20);
            return (
              <g key={v.k}>
                <text x={10} y={y - w / 2 - 8} fontSize={9} fill={v.colour}>{v.l} — {v.width} µm, {v.septate ? 'septate' : 'pauciseptate'}{v.angle ? `, ${v.angle}°` : ', constricted septa'}</text>
                <line x1={14} y1={y} x2={150} y2={y} stroke={v.colour} strokeWidth={w} strokeOpacity={0.6} strokeLinecap="butt" />
                {v.k === 'candida'
                  ? [40, 66, 92, 118].map((x) => <g key={x}><line x1={x} y1={y - w} x2={x} y2={y + w} stroke="hsl(0 0% 100% / .85)" strokeWidth={1.4} /><circle cx={x + 13} cy={y - w * 1.5} r={w * 0.7} fill={v.colour} fillOpacity={0.6} /></g>)
                  : v.septate
                    ? [48, 80, 112].map((x) => <line key={x} x1={x} y1={y - w / 2} x2={x} y2={y + w / 2} stroke="hsl(0 0% 100% / .85)" strokeWidth={1.3} />)
                    : <line x1={70} y1={y - w / 2} x2={70} y2={y + w / 2} stroke="hsl(0 0% 100% / .85)" strokeWidth={1.3} />}
                {v.angle > 0 && tips.map((t, i) => <line key={i} x1={150} y1={y} x2={150 + t.x} y2={y + t.y} stroke={v.colour} strokeWidth={w} strokeOpacity={0.6} />)}
              </g>
            );
          })}
          <ScaleBar x={230} y={232} um={10} pxPerUm={zoom} />
        </svg>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-0 text-left text-sm">
            <thead><tr className="border-b"><th className="py-1 pr-2 font-semibold">Feature</th>{VS.map((v) => <th key={v.k} className="py-1 pr-2 font-semibold">{v.l}</th>)}</tr></thead>
            <tbody>
              <tr className="border-b"><td className="py-1 pr-2 text-muted-foreground">Width</td>{VS.map((v) => <td key={v.k} className="py-1 pr-2 tabular-nums">{v.width} µm</td>)}</tr>
              <tr className="border-b"><td className="py-1 pr-2 text-muted-foreground">Septa</td>{VS.map((v) => <td key={v.k} className="py-1 pr-2">{v.k === 'candida' ? 'constricted' : v.septate ? 'regular' : 'few'}</td>)}</tr>
              <tr className="border-b"><td className="py-1 pr-2 text-muted-foreground">Branch angle</td>{VS.map((v) => <td key={v.k} className="py-1 pr-2">{v.angle ? `${v.angle}°` : 'n/a'}</td>)}</tr>
              <tr><td className="py-1 pr-2 text-muted-foreground">Marker seen by</td>{VS.map((v) => <td key={v.k} className="py-1 pr-2">{v.k === 'aspergillus' ? 'galactomannan, BDG' : v.k === 'mucorales' ? 'neither' : v.k === 'fusarium' ? 'blood culture (82%)' : 'BDG, blood culture'}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 grid gap-2">
        {VS.map((v) => (
          <div key={v.k} className="rounded-xl border p-2 text-sm" style={{ borderColor: `${v.colour}55` }}>
            <span className="font-semibold" style={{ color: v.colour }}>{v.l}.</span> <span className="text-muted-foreground">{v.tissue}</span>
            <div className="mt-0.5"><b>Consequence.</b> {v.consequence}</div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 7. mold-growth ═══════════════════════════ */

const GROWTH = [
  { v: 'mucorales' as const, l: 'Mucorales', rate: 28, front: 'hsl(0 0% 60%)', reverse: 'hsl(0 0% 75%)', note: 'Rapid and diffuse, visible within 48 h; aerial hyphae lift a poorly sealed lid.', t37: true },
  { v: 'fusarium' as const, l: 'Fusarium oxysporum', rate: 11.25, front: 'hsl(320 35% 80%)', reverse: 'hsl(285 45% 45%)', note: '4.5 cm in 4 days; white becoming purple with a hyaline to dark blue or purple reverse.', t37: true },
  { v: 'fumigatus' as const, l: 'Aspergillus fumigatus', rate: 9, front: 'hsl(160 35% 45%)', reverse: 'hsl(35 30% 72%)', note: 'Moderately rapid blue-green suede colony with a white to tan reverse; grows over 20-50 °C.', t37: true },
  { v: 'exophiala' as const, l: 'Exophiala', rate: 2.5, front: 'hsl(215 25% 25%)', reverse: 'hsl(100 20% 22%)', note: 'Slow and black, yeast-like at first, later raised and filamentous with an olivaceous-black reverse.', t37: true },
  { v: 'trubrum' as const, l: 'Trichophyton rubrum', rate: 2, front: 'hsl(0 0% 95%)', reverse: 'hsl(350 55% 38%)', note: 'Slow, flat, white and downy with a yellow-brown to wine-red reverse.', t37: false },
];

function MoldGrowth(): ReactElement {
  const [org, setOrg] = useState<typeof GROWTH[number]['v']>('mucorales');
  const [days, setDays] = useState(4);
  const [temp, setTemp] = useState<'27' | '37'>('27');
  const [side, setSide] = useState<'front' | 'reverse'>('front');
  const g = GROWTH.find((x) => x.v === org)!;
  const factor = temp === '37' ? (g.t37 ? 1 : 0.15) : 1;
  const d = F.colonyMm(g.rate * factor, days);
  const full = d >= 89.5;
  const pxPerMm = 1.45;

  return (
    <Frame id="mold-growth" title="Colony growth, front and reverse" sub="A 90 mm plate drawn to scale: the rate alone narrows the field before any mount" src={['fu-po-mucor', 'fu-mo-fus', 'fu-mo-asp', 'fu-mo-exophiala', 'fu-mo-tricho']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Isolate" value={org} options={GROWTH.map((x) => ({ v: x.v, l: x.l }))} onChange={setOrg} />
        <Segmented label="Incubation" value={temp} options={[{ v: '27', l: '25-30 °C' }, { v: '37', l: '37 °C' }]} onChange={setTemp} />
        <Slider label="Days" value={days} min={1} max={14} step={1} unit=" d" onChange={setDays} accent={AMBER} />
        <Segmented label="Side" value={side} options={[{ v: 'front', l: 'Front' }, { v: 'reverse', l: 'Reverse' }]} onChange={setSide} />
      </div>

      <svg viewBox="0 0 310 160" className="mt-3 h-auto w-full" role="img" aria-label={`Plate at day ${days}: colony ${d.toFixed(0)} millimetres across`}>
        <rect x={0} y={0} width={310} height={160} rx={10} fill="hsl(0 0% 50% / .06)" />
        <circle cx={100} cy={80} r={90 * pxPerMm / 2 + 4} fill="none" stroke="hsl(0 0% 50% / .4)" strokeWidth={2} />
        <circle cx={100} cy={80} r={90 * pxPerMm / 2} fill="hsl(45 40% 88%)" fillOpacity={0.45} />
        <circle cx={100} cy={80} r={Math.max(2, (d * pxPerMm) / 2)} fill={side === 'front' ? g.front : g.reverse} fillOpacity={side === 'front' ? 0.75 : 0.85} />
        {side === 'front' && org === 'mucorales' && F.scatter(26, d * pxPerMm, d * pxPerMm, days * 13 + 5, 2).map((p, i) => (
          <line key={i} x1={100 - (d * pxPerMm) / 2 + p.x} y1={80 - (d * pxPerMm) / 2 + p.y} x2={100 - (d * pxPerMm) / 2 + p.x + 4} y2={80 - (d * pxPerMm) / 2 + p.y - 6} stroke="hsl(0 0% 45%)" strokeWidth={0.8} />
        ))}
        {side === 'front' && org === 'fumigatus' && F.scatter(30, d * pxPerMm * 0.9, d * pxPerMm * 0.9, 77, 2).map((p, i) => (
          <circle key={i} cx={100 - (d * pxPerMm) * 0.45 + p.x} cy={80 - (d * pxPerMm) * 0.45 + p.y} r={1.4} fill="hsl(160 40% 30%)" />
        ))}
        <line x1={100 - (d * pxPerMm) / 2} x2={100 + (d * pxPerMm) / 2} y1={80} y2={80} stroke={INK} strokeWidth={1} strokeDasharray="3 2" />
        <text x={100} y={74} fontSize={9} textAnchor="middle" fill={INK}>{d.toFixed(0)} mm</text>
        <g transform="translate(200 30)" className="text-muted-foreground">
          <text fontSize={9} fill="currentColor">Plate 90 mm</text>
          <text y={14} fontSize={9} fill="currentColor">Rate {(g.rate * factor).toFixed(1)} mm/day</text>
          <text y={28} fontSize={9} fill="currentColor">Day {days}</text>
          <text y={42} fontSize={9} fill="currentColor">{side === 'front' ? 'Surface' : 'Reverse pigment'}</text>
        </g>
      </svg>

      <div className="mt-3">
        <Verdict tone={full ? 'warn' : 'info'} title={full ? `Plate full at day ${days}` : `${d.toFixed(0)} mm at day ${days}`}>
          <p>{g.note}</p>
          {temp === '37' && !g.t37 && <p className="mt-1">At 37 °C this dermatophyte barely grows: dermatophyte cultures are held at 25-30 °C.</p>}
          <p className="mt-1"><b>What the rate alone says.</b> {g.rate >= 20 ? 'A plate filled within 48 h with coarse aerial growth is a Mucorales until the mount says otherwise, and the plate is kept sealed.' : g.rate >= 8 ? 'Moderate to rapid growth with a coloured surface or reverse fits Aspergillus, Fusarium or Scedosporium; the mount separates them.' : 'Slow growth rules out the Mucorales and points to a dematiaceous mould or a dermatophyte.'}</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 8. contaminant-call ═══════════════════════════ */

function ContaminantCall(): ReactElement {
  const [sterile, setSterile] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [direct, setDirect] = useState(false);
  const [host, setHost] = useState(false);
  const [clinical, setClinical] = useState(false);

  const proven = sterile && direct;
  const myco = direct || repeat;
  const klass = F.ifdClass(proven, host, clinical, myco);
  const tone = klass === 'proven' ? 'stop' : klass === 'probable' ? 'warn' : klass === 'possible' ? 'info' : 'ok';
  const label = sterile
    ? (proven ? 'Pathogen: tissue or sterile-site evidence' : 'Significant isolate from a sterile site')
    : host && clinical && myco ? 'Pathogen in this host' : host && clinical ? 'Unresolved: no mycological evidence yet' : direct ? 'Coloniser or pathogen: direct examination positive but host criteria absent' : 'Probable contaminant';

  const next = sterile && !direct ? 'Ask for histopathology on the same tissue: hyphae of the width the culture predicts turn the isolate into proven disease.'
    : !sterile && !direct ? 'Repeat the specimen and ask for a direct preparation on it. A positive culture with a negative direct examination from a non-sterile site is weak evidence.'
      : !host ? 'No host factor is present, so neither probable nor possible disease can be classified however many plates grow the mould. Report the isolate with the specimen context.'
        : !clinical ? 'A host factor without a clinical feature leaves nothing to classify: imaging or an examination finding is what completes it.'
          : 'Classification is complete. Tell the treating team which category the laboratory evidence supports.';

  return (
    <Frame id="contaminant-call" title="Contaminant, coloniser or pathogen" sub="The four questions that settle a mould isolate, mapped onto the consensus definitions" src={['fu-eortc']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="Sterile specimen" on={sterile} onChange={setSterile} hint="Tissue, aspirate, vitreous or a normally sterile fluid" />
        <Toggle label="Same mould on repeat specimens" on={repeat} onChange={setRepeat} hint="Or heavy growth on several plates of one specimen" />
        <Toggle label="Hyphae seen on direct examination" on={direct} onChange={setDirect} hint="Of the width the culture predicts" />
        <Toggle label="Host factor present" on={host} onChange={setHost} hint="Neutropenia under 0.5 x 10^9/L for more than 10 days, allogeneic transplant, prolonged corticosteroids, T-cell or B-cell immunosuppressants" />
        <Toggle label="Clinical feature present" on={clinical} onChange={setClinical} hint="Nodule with halo, air-crescent, cavity, sinus findings or the syndrome the definitions list" />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Stat label="Specimen weight" value={sterile ? 'High' : 'Low'} tone={sterile ? GREEN : AMBER} />
        <Stat label="Mycological evidence" value={myco ? 'Present' : 'Absent'} />
        <Stat label="Consensus class" value={klass === 'none' ? 'Not classifiable' : klass} tone={klass === 'proven' || klass === 'probable' ? ROSE : undefined} />
      </div>

      <div className="mt-3">
        <Verdict tone={tone} title={label}>
          <p><b>Why.</b> Probable invasive fungal disease "requires the presence of a host factor, a clinical feature, and mycological evidence" and is for immunocompromised patients only, apart from the endemic mycoses; proven disease rests on tissue or a sterile-site culture and applies to any patient; a host factor plus a clinical feature without mycology is possible disease.</p>
          <p className="mt-1"><b>Next step.</b> {next}</p>
          {!sterile && !host && !clinical && <p className="mt-1">A ubiquitous environmental mould from one plate of a non-sterile specimen, with nothing seen on direct examination and no host factor, is reported with that context rather than as a pathogen.</p>}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The genus is not one of the four questions. A common air mould from a sterile site still counts, and a feared genus from sputum in a well host still does not.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 9. dimorphic-forms ═══════════════════════════ */

type DKey = 'histoplasma' | 'blastomyces' | 'coccidioides' | 'paracoccidioides' | 'talaromyces' | 'sporothrix';

interface Dimorphic {
  name: string; scale: number; mouldText: string; tissueText: string; exposure: string; tests: string;
}

const DIMORPHIC: Record<DKey, Dimorphic> = {
  histoplasma: { name: 'Histoplasma', scale: 3.6, mouldText: 'Tuberculate macroconidia 8-14 µm with knobby projections, plus microconidia 2-4 µm', tissueText: 'Narrow-necked budding yeasts 2-5 µm (3-4 x 2-3 µm) inside macrophages', exposure: 'Soil enriched with bird or bat droppings; barn, loft and cave clearance', tests: 'Urine and serum antigen together (about 93% in acute pulmonary disease); antigen cross-reacts in the Aspergillus galactomannan assay' },
  blastomyces: { name: 'Blastomyces', scale: 2.6, mouldText: 'Conidia 2-10 µm on short lateral conidiophores, with no diagnostic shape', tissueText: 'Thick-walled yeasts 8-15 µm (some to 30 µm) with a single broad-based bud', exposure: 'Moist soil and decaying wood near water; northern Minnesota, Wisconsin and western Ontario hotspots', tests: 'Urine antigen (92.9% sensitive, 79.3% specific in confirmed cases), with strong cross-reaction with histoplasmosis, paracoccidioidomycosis and talaromycosis' },
  coccidioides: { name: 'Coccidioides', scale: 0.9, mouldText: 'Alternate barrel-shaped arthroconidia 2.5-4 x 3-6 µm separated by empty disjunctor cells', tissueText: 'Endosporulating spherules 20-200 µm packed with endospores; no budding', exposure: 'Dry soil disturbed by dust, construction or earthworks in the south-west; C. immitis mainly California and Washington, C. posadasii Arizona, New Mexico, Nevada, Utah, Texas and parts of southern California', tests: 'Enzyme immunoassay (100% sensitive, 96% specific in 47 proven cases) with immunodiffusion (100% specific); EIA sensitivity 67% in the immunosuppressed, rising to 92% with serial samples in transplant recipients; urine antigen 70.8%' },
  paracoccidioides: { name: 'Paracoccidioides', scale: 1.6, mouldText: 'Slow-growing mould with small conidia; identification belongs to a reference laboratory', tissueText: 'Mother cells 20-60 µm with multiple narrow-based buds around the rim: the thick-walled pilot wheel', exposure: 'Rural Central and South America', tests: 'Histology and serology; its antigen cross-reacts with the Blastomyces assay' },
  talaromyces: { name: 'Talaromyces marneffei', scale: 4.2, mouldText: 'Mycelial phase at 25 °C with a diffusible red pigment in the agar', tissueText: 'Small intracellular cells dividing by binary fission, not by budding, often with a central septum', exposure: 'Living in or visiting Southeast Asia, southern China or north-eastern India, in HIV, cancer, transplant or adult-onset immunodeficiency', tests: 'Culture conversion on brain-heart infusion agar at 37 °C by the reference laboratory; its antigen cross-reacts with the Blastomyces assay' },
  sporothrix: { name: 'Sporothrix schenckii complex', scale: 4.6, mouldText: 'Conidiophores arising at right angles from thin septate hyphae with sympodial conidia 3-6 x 2-3 µm on tiny denticles, clustered "often suggestive of a flower"', tissueText: 'Spherical to oval budding cells; the yeast form grows on brain-heart infusion agar with blood at 37 °C', exposure: 'Rose thorns, sphagnum moss, hay and timber; also cat-transmitted in parts of South America', tests: 'Culture of tissue or aspirate at 25 °C and conversion at 37 °C; serology is not used routinely' },
};

function DimorphicArt({ k, tissue, scale }: { k: DKey; tissue: boolean; scale: number }): ReactElement {
  const u = (v: number) => F.umToPx(v, scale);
  if (tissue) {
    if (k === 'histoplasma') {
      return (
        <g>
          <circle cx={150} cy={70} r={u(16)} fill={PINK} fillOpacity={0.1} stroke={PINK} strokeOpacity={0.5} />
          <path d={`M${150 - u(6)} ${70 - u(4)} a ${u(5)} ${u(4)} 0 1 1 ${u(11)} 0`} fill="none" stroke={PINK} strokeOpacity={0.6} strokeWidth={1.4} />
          {F.scatter(8, u(22), u(20), 13, 4).map((d, i) => (
            <g key={i} transform={`translate(${150 - u(11) + d.x} ${70 - u(10) + d.y})`}>
              <ellipse rx={u(1.8)} ry={u(1.4)} fill={VIOLET} fillOpacity={0.85} />
              <circle cx={u(2)} cy={-u(1.2)} r={u(0.7)} fill={VIOLET} fillOpacity={0.85} />
            </g>
          ))}
          <text x={150} y={70 + u(22)} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">2-5 µm yeasts filling a macrophage</text>
        </g>
      );
    }
    if (k === 'blastomyces') {
      return (
        <g>
          {[[110, 62], [180, 80], [238, 54]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={u(11)} fill={TEAL} fillOpacity={0.3} stroke={TEAL} strokeWidth={2.6} />
              <path d={`M${-u(7)} ${-u(8)} a ${u(9)} ${u(9)} 0 0 1 ${u(14)} 0`} fill="none" stroke="hsl(0 0% 100% / .5)" strokeWidth={1.4} />
              <path d={`M${-u(7)} ${-u(8)} l 0 ${-u(9)} a ${u(7)} ${u(7)} 0 0 1 ${u(14)} 0 l 0 ${u(9)} z`} fill={TEAL} fillOpacity={0.3} stroke={TEAL} strokeWidth={2.6} />
            </g>
          ))}
          <text x={160} y={118} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">8-15 µm with a single broad-based bud</text>
        </g>
      );
    }
    if (k === 'coccidioides') {
      return (
        <g>
          <circle cx={150} cy={66} r={u(60)} fill={AMBER} fillOpacity={0.12} stroke={AMBER} strokeWidth={2.4} />
          {F.scatter(34, u(100), u(100), 29, u(8)).map((d, i) => {
            const dx = d.x - u(50), dy = d.y - u(50);
            return Math.hypot(dx, dy) < u(52) ? <circle key={i} cx={150 + dx} cy={66 + dy} r={u(4)} fill={AMBER} fillOpacity={0.75} /> : null;
          })}
          <text x={150} y={66 + u(70)} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">spherule 20-200 µm packed with endospores</text>
        </g>
      );
    }
    if (k === 'paracoccidioides') {
      return (
        <g>
          <circle cx={150} cy={66} r={u(22)} fill={VIOLET} fillOpacity={0.2} stroke={VIOLET} strokeWidth={2.6} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return <circle key={i} cx={150 + Math.cos(a) * u(27)} cy={66 + Math.sin(a) * u(27)} r={u(5)} fill={VIOLET} fillOpacity={0.6} stroke={VIOLET} strokeWidth={1.4} />;
          })}
          <text x={150} y={66 + u(40)} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">pilot wheel: 20-60 µm with narrow-based buds all round</text>
        </g>
      );
    }
    if (k === 'talaromyces') {
      return (
        <g>
          {F.scatter(10, 150, 60, 31, 20).map((d, i) => (
            <g key={i} transform={`translate(${80 + d.x} ${50 + d.y})`}>
              <rect x={-u(1.8)} y={-u(1.2)} width={u(3.6)} height={u(2.4)} rx={u(1.1)} fill={ROSE} fillOpacity={0.75} />
              <line x1={0} y1={-u(1.2)} x2={0} y2={u(1.2)} stroke="hsl(0 0% 100% / .9)" strokeWidth={1.1} />
            </g>
          ))}
          <text x={150} y={118} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">binary fission with a central septum, not budding</text>
        </g>
      );
    }
    return (
      <g>
        {F.scatter(7, 150, 56, 37, 20).map((d, i) => (
          <g key={i} transform={`translate(${80 + d.x} ${52 + d.y})`}>
            <ellipse rx={u(2.6)} ry={u(1.9)} fill={TEAL} fillOpacity={0.8} />
            <circle cx={u(3)} cy={-u(1.6)} r={u(1.1)} fill={TEAL} fillOpacity={0.8} />
          </g>
        ))}
        <text x={150} y={118} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">spherical to oval budding cells at 37 °C</text>
      </g>
    );
  }
  // mould phase
  if (k === 'histoplasma') {
    return (
      <g>
        <line x1={40} y1={70} x2={270} y2={70} stroke={INK} strokeWidth={u(2)} strokeOpacity={0.7} />
        {[80, 150, 220].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={70} x2={x} y2={70 - u(10) * (i === 1 ? 1.4 : 1)} stroke={INK} strokeWidth={u(1.4)} />
            <circle cx={x} cy={70 - u(10) * (i === 1 ? 1.4 : 1) - u(6)} r={u(6)} fill={GREEN} fillOpacity={0.35} stroke={GREEN} strokeWidth={1.4} />
            {Array.from({ length: 10 }, (_, j) => {
              const a = (j / 10) * Math.PI * 2;
              return <circle key={j} cx={x + Math.cos(a) * u(6)} cy={70 - u(10) * (i === 1 ? 1.4 : 1) - u(6) + Math.sin(a) * u(6)} r={u(1.2)} fill={GREEN} />;
            })}
          </g>
        ))}
        {[110, 185, 250].map((x) => <circle key={x} cx={x} cy={70 + u(5)} r={u(1.5)} fill={GREEN} fillOpacity={0.8} />)}
        <text x={150} y={118} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">tuberculate macroconidia 8-14 µm and microconidia 2-4 µm</text>
      </g>
    );
  }
  if (k === 'coccidioides') {
    return (
      <g>
        {[0, 1, 2].map((row) => (
          <g key={row} transform={`translate(30 ${44 + row * 26})`}>
            {Array.from({ length: 9 }, (_, i) => (
              i % 2 === 0
                ? <rect key={i} x={i * u(7)} y={-u(2)} width={u(6)} height={u(4)} rx={u(0.8)} fill={AMBER} fillOpacity={0.75} />
                : <rect key={i} x={i * u(7)} y={-u(1.2)} width={u(6)} height={u(2.4)} rx={u(0.8)} fill="none" stroke={AMBER} strokeOpacity={0.5} strokeDasharray="2 2" />
            ))}
          </g>
        ))}
        <text x={150} y={124} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">alternate barrel arthroconidia with empty disjunctor cells between them</text>
      </g>
    );
  }
  if (k === 'sporothrix') {
    return (
      <g>
        <line x1={40} y1={92} x2={270} y2={92} stroke={INK} strokeWidth={u(1.4)} strokeOpacity={0.7} />
        {[90, 160, 230].map((x) => (
          <g key={x}>
            <line x1={x} y1={92} x2={x} y2={62} stroke={INK} strokeWidth={u(1)} />
            {Array.from({ length: 7 }, (_, i) => {
              const a = -Math.PI / 2 + (i - 3) * 0.42;
              return <ellipse key={i} cx={x + Math.cos(a) * u(5)} cy={62 + Math.sin(a) * u(5)} rx={u(2.2)} ry={u(1.4)} transform={`rotate(${(a * 180) / Math.PI + 90} ${x + Math.cos(a) * u(5)} ${62 + Math.sin(a) * u(5)})`} fill={TEAL} fillOpacity={0.8} />;
            })}
          </g>
        ))}
        <text x={150} y={118} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">conidiophores at right angles, conidia on denticles in a flower-like cluster</text>
      </g>
    );
  }
  if (k === 'talaromyces') {
    return (
      <g>
        <rect x={40} y={34} width={230} height={62} rx={8} fill={ROSE} fillOpacity={0.18} />
        <line x1={60} y1={92} x2={250} y2={92} stroke={INK} strokeWidth={u(1.2)} strokeOpacity={0.7} />
        {[100, 160, 220].map((x) => (
          <g key={x}>
            <line x1={x} y1={92} x2={x} y2={66} stroke={INK} strokeWidth={u(0.9)} />
            {[-1, 0, 1].map((o) => <line key={o} x1={x} y1={66} x2={x + o * u(4)} y2={58} stroke={INK} strokeWidth={u(0.7)} />)}
            {[-1, 0, 1].map((o) => <g key={o}>{[0, 1, 2].map((j) => <circle key={j} cx={x + o * u(4)} cy={54 - j * u(2.4)} r={u(1.1)} fill={INK} fillOpacity={0.6} />)}</g>)}
          </g>
        ))}
        <text x={150} y={116} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">mycelial phase at 25 °C with a diffusible red pigment in the agar</text>
      </g>
    );
  }
  return (
    <g>
      <line x1={40} y1={78} x2={270} y2={78} stroke={INK} strokeWidth={u(2)} strokeOpacity={0.7} />
      {[70, 120, 170, 220].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={78} x2={x + u(4)} y2={78 - u(8)} stroke={INK} strokeWidth={u(1.2)} />
          <circle cx={x + u(5)} cy={78 - u(11)} r={u(3 + i * 0.6)} fill={TEAL} fillOpacity={0.7} />
        </g>
      ))}
      <text x={150} y={118} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">conidia 2-10 µm on short lateral conidiophores: no diagnostic shape</text>
    </g>
  );
}

function DimorphicForms(): ReactElement {
  const [k, setK] = useState<DKey>('histoplasma');
  const [temp, setTemp] = useState(25);
  const [quiz, setQuiz] = useState(false);
  const [pick, setPick] = useState<DKey | null>(null);
  const d = DIMORPHIC[k];
  const tissue = F.phaseAt(temp) === 'tissue';

  return (
    <Frame id="dimorphic-forms" title="Thermal dimorphism, both phases drawn" sub="Move the temperature across 35 °C and the organism changes form" src={['fu-mo-dimorphic', 'fu-kradin', 'fu-cdc-tm', 'fu-mo-sporothrix', 'fu-ats']}>
      <div className="grid gap-3 sm:grid-cols-2">
        {!quiz && <Segmented label="Organism" value={k} options={(Object.keys(DIMORPHIC) as DKey[]).map((x) => ({ v: x, l: DIMORPHIC[x].name.replace(' schenckii complex', '').replace(' marneffei', '') }))} onChange={(v) => { setK(v); setPick(null); }} />}
        <Slider label="Temperature" value={temp} min={20} max={40} step={1} unit=" °C" onChange={setTemp} hint={`${F.cToF(temp).toFixed(1)} °F — the switch sits at 35 °C`} accent={ROSE} />
        <Toggle label="Quiz mode" on={quiz} onChange={(v) => { setQuiz(v); setPick(null); setTemp(37); }} hint="Name the organism from the tissue form" />
      </div>

      <div className="mt-2 flex items-center gap-2 text-sm">
        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', !tissue ? 'bg-primary text-primary-foreground' : 'bg-muted')}>Mould phase</span>
        <span className="text-muted-foreground">↔</span>
        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', tissue ? 'bg-primary text-primary-foreground' : 'bg-muted')}>Tissue phase</span>
      </div>

      <svg viewBox="0 0 310 140" className="mt-2 h-auto w-full" role="img" aria-label={`${quiz && !pick ? 'Unknown organism' : d.name} drawn in its ${tissue ? 'tissue' : 'mould'} phase at ${temp} degrees`}>
        <rect x={0} y={0} width={310} height={140} rx={10} fill="hsl(0 0% 50% / .06)" />
        <DimorphicArt k={k} tissue={tissue} scale={d.scale} />
        <ScaleBar x={240} y={134} um={tissue && k === 'coccidioides' ? 50 : 10} pxPerUm={d.scale} />
      </svg>

      {quiz ? (
        <div className="mt-3">
          <div className="mb-2 text-xs text-muted-foreground">Name the organism from this tissue form</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(DIMORPHIC) as DKey[]).map((x) => (
              <button key={x} type="button" disabled={!!pick} onClick={() => setPick(x)}
                className={cn('rounded-xl border p-2 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5', pick && x === k && 'ring-2 ring-emerald-500', pick === x && x !== k && 'ring-2 ring-rose-500')}>
                {DIMORPHIC[x].name}
              </button>
            ))}
          </div>
          {pick && (
            <div className="mt-3">
              <Verdict tone={pick === k ? 'ok' : 'warn'} title={pick === k ? `Right: ${d.name}` : `It is ${d.name}`}>
                <p><b>Tissue.</b> {d.tissueText}</p>
                <p className="mt-1"><b>Mould.</b> {d.mouldText}</p>
              </Verdict>
              <div className="mt-2 flex justify-end">
                <Button onClick={() => { const keys = Object.keys(DIMORPHIC) as DKey[]; setK(keys[(keys.indexOf(k) + 2) % keys.length]); setPick(null); }}><RotateCcw className="h-4 w-4" /> Next form</Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3">
          <Verdict tone="info" title={`${d.name} at ${temp} °C: ${tissue ? 'tissue phase' : 'mould phase'}`}>
            <p><b>{tissue ? 'Tissue' : 'Mould'}.</b> {tissue ? d.tissueText : d.mouldText}</p>
            <p className="mt-1"><b>Exposure.</b> {d.exposure}</p>
            <p className="mt-1"><b>Tests.</b> {d.tests}</p>
          </Verdict>
        </div>
      )}
      <div className="mt-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-2 text-sm">
        <b>Laboratory rule.</b> A culture suspected of being a dimorphic fungus is sealed and referred to a reference laboratory, and is not examined further locally.
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 10. endemic-map ═══════════════════════════ */

const EXPOSURES = [
  { v: 'barn', l: 'Barn, loft or cave', orgs: ['histoplasma'] as DKey[] },
  { v: 'dust', l: 'South-west dust or earthworks', orgs: ['coccidioides'] as DKey[] },
  { v: 'water', l: 'Wooded riverbank or beaver dam', orgs: ['blastomyces'] as DKey[] },
  { v: 'thorn', l: 'Rose thorn, moss, hay or timber', orgs: ['sporothrix'] as DKey[] },
  { v: 'seasia', l: 'Travel to Southeast Asia', orgs: ['talaromyces'] as DKey[] },
  { v: 'samerica', l: 'Rural Central or South America', orgs: ['paracoccidioides', 'histoplasma'] as DKey[] },
] as const;
const SYNDROMES = [
  { v: 'acute', l: 'Acute pulmonary' },
  { v: 'cavity', l: 'Chronic cavity' },
  { v: 'dissem', l: 'Disseminated in advanced HIV' },
  { v: 'skin', l: 'Nodular lymphocutaneous lesion' },
] as const;

const REGIONS: { id: string; org: DKey; label: string; d: string; hue: string }[] = [
  { id: 'histo', org: 'histoplasma', label: 'Histoplasma: reported from nearly every state', d: 'M96 52 L186 46 L206 86 L176 124 L112 118 L86 86 Z', hue: 'hsl(105 55% 40%)' },
  { id: 'blasto', org: 'blastomyces', label: 'Blastomyces hotspots: northern Minnesota, Wisconsin, western Ontario', d: 'M120 36 L162 32 L168 54 L124 58 Z', hue: 'hsl(205 65% 45%)' },
  { id: 'immitis', org: 'coccidioides', label: 'Coccidioides immitis: mainly California and Washington State', d: 'M44 40 L60 38 L70 92 L52 102 Z', hue: 'hsl(38 85% 45%)' },
  { id: 'posadasii', org: 'coccidioides', label: 'C. posadasii: Arizona, New Mexico, Nevada, Utah, Texas, parts of southern California', d: 'M60 76 L104 72 L124 118 L70 112 Z', hue: 'hsl(20 80% 48%)' },
  { id: 'para', org: 'paracoccidioides', label: 'Paracoccidioides: rural Central and South America', d: 'M150 168 L196 160 L206 214 L160 226 L142 196 Z', hue: 'hsl(280 55% 50%)' },
];

function EndemicMap(): ReactElement {
  const [exp, setExp] = useState<typeof EXPOSURES[number]['v']>('barn');
  const [syn, setSyn] = useState<typeof SYNDROMES[number]['v']>('acute');
  const e = EXPOSURES.find((x) => x.v === exp)!;
  const orgs = e.orgs;

  const specimen = syn === 'acute' ? 'Urine and serum antigen together, plus serology where the organism is Coccidioides; sputum or lavage for culture and direct examination.'
    : syn === 'cavity' ? 'Sputum or lavage for direct examination and culture, antigen on urine and serum, and serology; in a well host no consensus category can be assigned however the markers read.'
      : syn === 'dissem' ? 'Blood cultures held 4 weeks (lysis-centrifugation needs 10 mL per tube), bone marrow, urine and serum antigen, and tissue for histology: the tissue form is often the fastest answer.'
        : 'Aspirate or biopsy of the lesion for culture at 25 °C with conversion at 37 °C by the laboratory that holds it; serology has no routine role.';

  return (
    <Frame id="endemic-map" title="Where they are, and what to send" sub="Schematic ranges, not a geographic map: pick an exposure and a syndrome" src={['fu-cdc-maps', 'fu-mazi', 'fu-ats', 'fu-mo-blood']}>
      <svg viewBox="0 0 250 240" className="mt-1 h-auto w-full max-w-sm" role="img" aria-label="Schematic map of the Americas with endemic ranges shaded by organism">
        <rect x={0} y={0} width={250} height={240} rx={10} fill="hsl(210 40% 50% / .07)" />
        <path d="M40 28 L196 20 L214 70 L186 128 L150 140 L142 196 L176 230 L138 232 L120 190 L112 134 L74 112 L44 70 Z" fill="hsl(0 0% 50% / .12)" stroke="hsl(0 0% 50% / .4)" strokeWidth={1.2} />
        {REGIONS.map((r) => (
          <path key={r.id} d={r.d} fill={r.hue} fillOpacity={orgs.includes(r.org) ? 0.55 : 0.14} stroke={r.hue} strokeOpacity={orgs.includes(r.org) ? 0.9 : 0.3} strokeWidth={1.4}>
            <title>{r.label}</title>
          </path>
        ))}
        <text x={125} y={14} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">Schematic, not to geographic scale</text>
        {orgs.includes('talaromyces') && <text x={125} y={236} fontSize={8} textAnchor="middle" fill={ROSE}>Talaromyces marneffei: Southeast Asia, southern China, north-eastern India — off this map</text>}
      </svg>

      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        {REGIONS.map((r) => (
          <span key={r.id} className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
            <span className="h-2 w-2 rounded-full" style={{ background: r.hue }} />{r.label.split(':')[0]}
          </span>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Segmented label="Exposure" value={exp} options={EXPOSURES.map((x) => ({ v: x.v, l: x.l }))} onChange={setExp} />
        <Segmented label="Syndrome" value={syn} options={SYNDROMES.map((x) => ({ v: x.v, l: x.l }))} onChange={setSyn} />
      </div>

      <div className="mt-3">
        <Verdict tone="info" title={`In range: ${orgs.map((o) => DIMORPHIC[o].name).join(', ')}`}>
          {orgs.map((o) => <p key={o} className="mt-1"><b>{DIMORPHIC[o].name}.</b> {DIMORPHIC[o].tests}</p>)}
          <p className="mt-1"><b>Specimens.</b> {specimen}</p>
          <p className="mt-1"><b>Range caveat.</b> At least one county was above the clinically relevant threshold in 94% (48/51) of states plus the District of Columbia for histoplasmosis, 69% (35/51) for coccidioidomycosis and 78% (40/51) for blastomycosis, so an exposure outside a shaded area does not exclude the organism. The CDC maps rest on skin testing from 1956 and 1969 for Histoplasma and on 1939-1970 data for Blastomyces.</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 11. marker-lab ═══════════════════════════ */

const HOSTS = [
  { v: 'neutropenic' as const, l: 'Neutropenic haematology', prev: 12, note: 'Serum galactomannan is recommended for the severely immunocompromised, including neutropenia.' },
  { v: 'transplant' as const, l: 'Solid-organ transplant', prev: 6, note: 'Fewer data in solid-organ recipients; serology for the endemic fungi is less sensitive, so antigen carries more weight.' },
  { v: 'icu' as const, l: 'Critically ill, no classic risk', prev: 4, note: 'In 10 ICU studies 1,3-beta-D-glucan pooled at 0.81 sensitivity and 0.60 specificity: a weak rule-in test in this population.' },
  { v: 'well' as const, l: 'Immunocompetent with a cavity', prev: 2, note: 'No host factor, so neither probable nor possible invasive fungal disease can be classified however the markers read.' },
];

function MarkerLab(): ReactElement {
  const [host, setHost] = useState<typeof HOSTS[number]['v']>('neutropenic');
  const [gm, setGm] = useState(0.6);
  const [gmSource, setGmSource] = useState<F.GmSource>('serum');
  const [second, setSecond] = useState(false);
  const [bdg, setBdg] = useState(95);
  const [gluconate, setGluconate] = useState(false);
  const [antifungal, setAntifungal] = useState(false);
  const [prev, setPrev] = useState(12);

  const h = HOSTS.find((x) => x.v === host)!;
  const gmState = F.gmCall(gm, gmSource, second);
  const bdgState = F.bdgCall(bdg);
  const sens = gmSource === 'serum' ? 0.74 : 0.90;
  const spec = gmSource === 'serum' ? 0.85 : 0.94;
  const post = F.postTest(sens, spec, prev / 100, gmState === 2);
  const bdgPost = F.postTest(0.81, 0.60, prev / 100, bdgState === 2);

  const falsePos: string[] = [];
  if (gluconate) falsePos.push('Plasma-Lyte intravenously or used for the lavage, and sodium gluconate in ice pops, are named causes of a false-positive galactomannan — though contamination varies by provider, so it is not assumed');
  if (bdgState > 0) falsePos.push('1,3-beta-D-glucan false positives: certain antibiotics, blood transfusion, intravenous immunoglobulin and environmental contamination of the sample');
  if (gmState > 0) falsePos.push('Cross-reacting fungal antigens, Histoplasma among them, and antigen translocation across a mucositic gut raise the galactomannan index');

  return (
    <Frame id="marker-lab" title="Fungal marker laboratory" sub="Set the host, the specimen and the numbers: the tool applies the rule, the performance figures and the blind spots" src={['fu-fda-gm', 'fu-ats', 'fu-fungitell', 'fu-eortc']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Host" value={host} options={HOSTS.map((x) => ({ v: x.v, l: x.l }))} onChange={(v) => { setHost(v); setPrev(HOSTS.find((x) => x.v === v)!.prev); }} />
        <Segmented label="Galactomannan specimen" value={gmSource} options={[{ v: 'serum', l: 'Serum' }, { v: 'bal', l: 'Lavage' }]} onChange={setGmSource} />
        <Slider label="Galactomannan index" value={gm} min={0} max={4} step={0.1} onChange={setGm} accent={GREEN} hint={gmSource === 'serum' ? 'Positive at ≥ 0.5 on two samples or ≥ 1.0 once' : 'Positive at ≥ 1.0 on two aliquots'} />
        <Toggle label={gmSource === 'serum' ? 'Second separate serum sample also ≥ 0.5' : 'Duplicate aliquot also ≥ 1.0'} on={second} onChange={setSecond} />
        <Slider label="Serum 1,3-beta-D-glucan" value={bdg} min={0} max={500} step={5} unit=" pg/mL" onChange={setBdg} accent={BLUE} hint="Negative < 60, indeterminate 60-79, positive ≥ 80" />
        <Slider label="Pre-test probability" value={prev} min={1} max={60} step={1} unit=" %" onChange={setPrev} accent={VIOLET} />
        <Toggle label="Gluconate-containing fluid given" on={gluconate} onChange={setGluconate} hint="Plasma-Lyte intravenously or in the lavage" />
        <Toggle label="On mould-active antifungal therapy" on={antifungal} onChange={setAntifungal} hint="A named cause of a false-negative galactomannan" />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Stat label="Galactomannan" value={gmState === 2 ? 'Positive' : gmState === 1 ? 'Repeat needed' : 'Negative'} tone={gmState === 2 ? ROSE : undefined} />
        <Stat label="Beta-D-glucan" value={F.BDG_WORDS[bdgState]} tone={bdgState === 2 ? ROSE : undefined} />
        <Stat label="After the galactomannan" value={`${(post * 100).toFixed(0)}%`} />
      </div>

      <div className="mt-3">
        <Verdict tone={gmState === 2 ? 'warn' : gmState === 1 ? 'info' : 'ok'} title={
          gmState === 2 ? `Galactomannan positive by the rule (${gmSource === 'serum' ? 'serum' : 'lavage'})`
            : gmState === 1 ? 'Index above the threshold but the rule is not yet met'
              : 'Galactomannan negative'}>
          <p><b>The rule.</b> Serum is positive at an index of 0.5 or above on two separate samples, or a single value of 1.0 or above; lavage is positive at 1.0 or above on two aliquots of one sample.</p>
          <p className="mt-1"><b>Performance.</b> {gmSource === 'serum' ? 'Serum at a 0.5 cut-off: sensitivity 74% (64-82), specificity 85% (77-90) over 29 studies.' : 'Lavage at a 1.0 cut-off: sensitivity 90% (77-96), specificity 94% (88-97) over 5 studies and 1,568 patients.'} At a {prev}% pre-test probability a {gmState === 2 ? 'positive' : 'negative'} result leaves {(post * 100).toFixed(0)}% probability of disease.</p>
          <p className="mt-1"><b>Glucan.</b> {bdg} pg/mL is {F.BDG_WORDS[bdgState]} ({bdgState === 2 ? 'at or above 80' : bdgState === 1 ? 'in the 60-79 band' : 'below 60'} pg/mL). In critically ill patients the pooled figures were 0.81 sensitivity and 0.60 specificity, which puts a positive result at {(bdgPost * 100).toFixed(0)}% here.</p>
          <p className="mt-1"><b>Blind spots.</b> Glucan is not produced by the Mucorales or Cryptococcus and Blastomyces is usually not detected; galactomannan does not detect the Mucorales either. The consensus definitions do not accept glucan as mycological evidence of any invasive mould disease.</p>
          {antifungal && <p className="mt-1"><b>False negative.</b> Concomitant antifungal therapy is the named cause of a falsely low galactomannan; if aspergillosis is still suspected, the next steps are biopsy, a repeat lavage galactomannan or another test.</p>}
          {falsePos.length > 0 && <ul className="mt-1 list-disc pl-5">{falsePos.map((f) => <li key={f}>{f}</li>)}</ul>}
          <p className="mt-1"><b>This host.</b> {h.note}</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 12. ifd-definitions ═══════════════════════════ */

const HOST_FACTORS = [
  'Neutropenia under 0.5 x 10^9/L for more than 10 days',
  'Haematological malignancy',
  'Allogeneic stem-cell transplant',
  'Solid-organ transplant',
  'Corticosteroids ≥ 0.3 mg/kg prednisone equivalent for ≥ 3 weeks in the past 60 days',
  'Other T-cell immunosuppressants in the past 90 days',
  'B-cell immunosuppressants such as a Bruton tyrosine kinase inhibitor',
  'Inherited severe immunodeficiency',
  'Acute graft-versus-host disease grade III-IV of gut, lung or liver, refractory to steroids',
];
const CLINICAL_FEATURES = [
  'Pulmonary nodule with a halo sign',
  'Air-crescent sign or a cavity',
  'Wedge-shaped or segmental consolidation',
  'Sinusitis with bone erosion or orbital extension',
  'Central nervous system lesion with a compatible image',
];
const MYCO_EVIDENCE = [
  'Mould recovered from a normally sterile site, or hyphae in tissue (proven)',
  'Serum galactomannan ≥ 0.5 on two samples, or a single value ≥ 1.0',
  'Lavage galactomannan ≥ 1.0 on two aliquots',
  'Two or more consecutive positive Aspergillus PCR on blood, or two duplicate positives on lavage, or one blood plus one lavage',
  'Mould seen by direct microscopy in sputum, lavage or sinus aspirate',
];

function IfdDefinitions(): ReactElement {
  const [host, setHost] = useState<number[]>([]);
  const [clin, setClin] = useState<number[]>([]);
  const [myco, setMyco] = useState<number[]>([]);
  const toggle = (arr: number[], set: (v: number[]) => void, i: number) => set(arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i]);

  const proven = myco.includes(0);
  const klass = F.ifdClass(proven, host.length > 0, clin.length > 0, myco.length > 0);
  const missing = proven ? null : !host.length ? 'a host factor' : !clin.length ? 'a clinical feature' : !myco.length ? 'mycological evidence' : null;

  const list = (title: string, items: string[], sel: number[], set: (v: number[]) => void) => (
    <div>
      <div className="mb-1 text-sm font-medium">{title}</div>
      <div className="grid gap-1">
        {items.map((it, i) => (
          <button key={it} type="button" aria-pressed={sel.includes(i)} onClick={() => toggle(sel, set, i)}
            className={cn('rounded-lg border px-2 py-1.5 text-left text-xs transition', sel.includes(i) ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-muted')}>
            {it}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Frame id="ifd-definitions" title="Proven, probable, possible" sub="The 2020 EORTC/MSGERC consensus definitions, built from the items you select" src={['fu-eortc']}>
      <div className="grid gap-3 sm:grid-cols-3">
        {list('Host factor', HOST_FACTORS, host, setHost)}
        {list('Clinical feature', CLINICAL_FEATURES, clin, setClin)}
        {list('Mycological evidence', MYCO_EVIDENCE, myco, setMyco)}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <Stat label="Host factors" value={host.length} />
        <Stat label="Clinical features" value={clin.length} />
        <Stat label="Mycological items" value={myco.length} />
        <Stat label="Class" value={klass === 'none' ? 'Not classifiable' : klass} tone={klass === 'proven' ? ROSE : klass === 'probable' ? AMBER : undefined} />
      </div>

      <div className="mt-3">
        <Verdict tone={klass === 'proven' ? 'stop' : klass === 'probable' ? 'warn' : klass === 'possible' ? 'info' : 'ok'}
          title={klass === 'proven' ? 'Proven invasive fungal disease' : klass === 'probable' ? 'Probable invasive fungal disease' : klass === 'possible' ? 'Possible invasive fungal disease' : 'Not classifiable'}>
          {klass === 'proven' && <p>Tissue or a normally sterile site carries the diagnosis, and proven disease applies to any patient regardless of immune state: no host factor is needed.</p>}
          {klass === 'probable' && <p>Probable "requires the presence of a host factor, a clinical feature, and mycological evidence", and is reserved for immunocompromised patients apart from the endemic mycoses. All three are present.</p>}
          {klass === 'possible' && <p>A host factor and a clinical feature are present with no mycological evidence. Adding galactomannan on lavage, a repeat serum sample or two consecutive PCR results is what would move this to probable.</p>}
          {klass === 'none' && <p>Select the items the case actually has. Without a host factor, neither probable nor possible disease can be classified, however the markers read.</p>}
          {missing && <p className="mt-1"><b>Missing.</b> {missing}.</p>}
          <p className="mt-1"><b>Not evidence.</b> 1,3-beta-D-glucan "was not considered to provide mycological evidence of any invasive mold disease"; it serves for candidiasis and pneumocystosis at 80 pg/mL or above on serum. A single positive blood PCR is not enough on its own.</p>
        </Verdict>
      </div>
      <div className="mt-2 flex justify-end">
        <Button variant="outline" onClick={() => { setHost([]); setClin([]); setMyco([]); }}><RotateCcw className="h-4 w-4" /> Clear</Button>
      </div>
    </Frame>
  );
}

export const TOOLS_FUNGI: Record<string, () => ReactElement> = {
  'yeast-id': () => <YeastId />,
  'germ-tube': () => <GermTube />,
  'crypto-panel': () => <CryptoPanel />,
  'antifungal-call': () => <AntifungalCall />,
  'mold-micro': () => <MoldMicro />,
  'hyphae-vs': () => <HyphaeVs />,
  'mold-growth': () => <MoldGrowth />,
  'contaminant-call': () => <ContaminantCall />,
  'dimorphic-forms': () => <DimorphicForms />,
  'endemic-map': () => <EndemicMap />,
  'marker-lab': () => <MarkerLab />,
  'ifd-definitions': () => <IfdDefinitions />,
};
