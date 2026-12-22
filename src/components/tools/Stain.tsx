/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_STAIN alongside the tool components. */
import { useMemo, useState, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as S from '@/lib/clinical/stain';
import { Frame, Stat } from './Frame';
import { Sorter, Tree } from './Kit';

const PURPLE = 'hsl(275 60% 45%)';
const PINK = 'hsl(340 70% 52%)';
const RED = 'hsl(2 75% 48%)';
const BLUE = 'hsl(215 65% 48%)';
const GREEN = 'hsl(145 50% 40%)';

const dyeFill = (c: 'purple' | 'pink' | 'clear') => (c === 'purple' ? PURPLE : c === 'pink' ? PINK : 'none');

/* ═══════════════════════════ 1. gram-bench ═══════════════════════════ */

const STEP_NAMES = ['Fixed smear', 'Crystal violet', 'Gram iodine', 'Decolorizer', 'Safranin'];
const STEP_ROLE = ['Air dried, heat or methanol fixed', 'Primary stain', 'Mordant', 'Differentiating step', 'Counterstain'];

function WallPanel({ kind, dye, label }: { kind: 'pos' | 'neg'; dye: 'purple' | 'pink' | 'clear'; label: string }) {
  const pos = kind === 'pos';
  const fill = dyeFill(dye);
  return (
    <g>
      <text x={0} y={10} fontSize={9} fill="currentColor" className="font-semibold">{label}</text>
      {/* cytoplasm */}
      <rect x={0} y={16} width={120} height={46} rx={3} fill={fill === 'none' ? 'hsl(0 0% 50% / .10)' : fill} fillOpacity={fill === 'none' ? 1 : 0.18} stroke="currentColor" strokeOpacity={0.3} />
      {/* dye complex marks inside the cell */}
      {fill !== 'none' && [0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={16 + (i % 3) * 38} cy={30 + Math.floor(i / 3) * 18} r={3.4} fill={fill} />
      ))}
      {/* plasma membrane */}
      <rect x={0} y={62} width={120} height={4} fill="hsl(200 50% 45%)" />
      {/* peptidoglycan */}
      <rect x={0} y={66} width={120} height={pos ? 22 : 5} fill="hsl(40 70% 45%)" fillOpacity={0.75} />
      <text x={124} y={pos ? 80 : 72} fontSize={8} fill="currentColor" className="text-muted-foreground">{pos ? 'peptidoglycan 20-80 nm' : 'peptidoglycan, thin'}</text>
      {/* outer membrane for Gram negative */}
      {!pos && <rect x={0} y={73} width={120} height={5} fill="hsl(280 40% 50%)" />}
      {!pos && <text x={124} y={79} fontSize={8} fill="currentColor" className="text-muted-foreground">outer membrane + LPS</text>}
      {pos && <text x={124} y={94} fontSize={8} fill="currentColor" className="text-muted-foreground">teichoic acid, no outer membrane</text>}
    </g>
  );
}

function GramBench(): ReactElement {
  const [step, setStep] = useState<S.GramStep>(0);
  const [sec, setSec] = useState(8);
  const [thick, setThick] = useState<S.SmearThickness>('medium');
  const out = S.gramOutcome(step, sec, thick);
  const [lo, hi] = S.decolorizeWindow(thick);
  const cocci = useMemo(() => S.scatter(7, 150, 86, 11, 18), []);
  const rods = useMemo(() => S.scatter(9, 150, 86, 29, 14), []);
  const tone = out.state === 'ok' ? (step === 4 ? 'ok' : 'info') : out.state === 'over' ? 'stop' : 'warn';

  return (
    <Frame id="gram-bench" title="Gram stain bench" sub="Run the four reagents on a mixed smear and watch the cells and both cell walls" src={['st-beveridge2001', 'st-wslh-gram2021', 'st-bionum-pg']}>
      <div className="mb-3 flex flex-wrap gap-1" role="group" aria-label="Reagent step">
        {STEP_NAMES.map((n, i) => (
          <button
            key={n}
            type="button"
            aria-pressed={step === i}
            onClick={() => setStep(i as S.GramStep)}
            className={cn('min-w-0 flex-1 rounded-xl border px-2 py-1.5 text-xs font-medium transition', step === i ? 'border-primary bg-primary/10' : 'hover:bg-muted')}
          >
            <span className="block">{i}. {n}</span>
            <span className="block text-[10px] font-normal text-muted-foreground">{STEP_ROLE[i]}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Decolorizer" value={sec} min={0} max={30} step={1} unit=" s" onChange={setSec} hint={`Window for a ${thick} smear: ${lo}-${hi} s`} accent={PURPLE} />
        <Segmented label="Smear thickness" value={thick} options={[{ v: 'thin' as const, l: 'Thin' }, { v: 'medium' as const, l: 'Medium' }, { v: 'thick' as const, l: 'Thick' }]} onChange={setThick} />
      </div>

      <svg viewBox="0 0 340 210" className="mt-3 h-auto w-full" role="img" aria-label={`Smear field and cell-wall cross-sections after step ${step}`}>
        <title>{out.headline}</title>
        {/* field */}
        <g className="text-muted-foreground">
          <rect x={4} y={16} width={150} height={86} rx={8} fill="hsl(0 0% 50% / .06)" stroke="currentColor" strokeOpacity={0.25} />
          <text x={4} y={11} fontSize={9} fill="currentColor" className="font-semibold">Oil field, mixed smear</text>
          {/* Gram-positive cocci in clusters */}
          {cocci.map((d, i) => (
            <g key={`c${i}`}>
              {[0, 1, 2, 3].map((k) => (
                <circle key={k} cx={8 + d.x + (k % 2) * 4.2} cy={16 + d.y + Math.floor(k / 2) * 4.2} r={2.1}
                  fill={dyeFill(out.gramPositive)} stroke={out.gramPositive === 'clear' ? 'currentColor' : 'none'} strokeOpacity={0.5} strokeDasharray="1 1" />
              ))}
            </g>
          ))}
          {/* Gram-negative rods */}
          {rods.map((d, i) => (
            <rect key={`r${i}`} x={8 + d.x} y={18 + d.y} width={8} height={2.8} rx={1.4}
              transform={`rotate(${d.a.toFixed(0)} ${8 + d.x} ${18 + d.y})`}
              fill={dyeFill(out.gramNegative)} stroke={out.gramNegative === 'clear' ? 'currentColor' : 'none'} strokeOpacity={0.5} strokeDasharray="1 1" />
          ))}
          <text x={8} y={116} fontSize={8.5} fill="currentColor">Cocci in clusters: {out.gramPositive === 'clear' ? 'unstained' : out.gramPositive}</text>
          <text x={8} y={127} fontSize={8.5} fill="currentColor">Rods: {out.gramNegative === 'clear' ? 'unstained (colourless)' : out.gramNegative}</text>
        </g>
        {/* cross-sections */}
        <g transform="translate(172 8)" className="text-muted-foreground">
          <WallPanel kind="pos" dye={out.gramPositive} label="Gram-positive wall" />
        </g>
        <g transform="translate(172 112)" className="text-muted-foreground">
          <WallPanel kind="neg" dye={out.gramNegative} label="Gram-negative wall" />
        </g>
      </svg>

      <div className="mt-3">
        <Verdict tone={tone} title={out.headline}>{out.why}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        The window is not a published clock time: the laboratory decolorizes &quot;until the run off is clear&quot;, and how long that takes depends on smear thickness and on the decolorizer in use. The seconds here make that dependence visible.
      </p>
    </Frame>
  );
}

/* ═══════════════════════════ 2. gram-field ═══════════════════════════ */

type MixKey = 'gpc-cluster' | 'gpc-chain' | 'gnr' | 'gnc' | 'yeast' | 'mixed';
const MIX: Record<MixKey, { label: string; reaction: 'positive' | 'negative' | 'fungal'; arrangement: string; differential: string; next: string }> = {
  'gpc-cluster': { label: 'Cocci in clusters', reaction: 'positive', arrangement: 'clusters', differential: 'Staphylococci: S. aureus and the coagulase-negative staphylococci.', next: 'Catalase, then coagulase or a rapid S. aureus test.' },
  'gpc-chain': { label: 'Cocci in chains', reaction: 'positive', arrangement: 'chains', differential: 'Streptococci and enterococci; in a neonate group B streptococcus leads.', next: 'Hemolysis on blood agar, then bile-esculin, PYR or Lancefield grouping.' },
  gnr: { label: 'Rods, Gram negative', reaction: 'negative', arrangement: 'single rods', differential: 'Enterobacterales and the non-fermenters.', next: 'MacConkey for lactose and an oxidase test.' },
  gnc: { label: 'Diplococci, Gram negative', reaction: 'negative', arrangement: 'diplococci with flattened sides', differential: 'Neisseria and Moraxella catarrhalis; intracellular in a urethral smear from a symptomatic man this is diagnostic of gonorrhoea.', next: 'Chocolate agar and a nucleic acid test for the genital sites where the stain is not recommended.' },
  yeast: { label: 'Budding yeast', reaction: 'fungal', arrangement: 'budding cells, some pseudohyphae', differential: 'Candida and related yeasts. Yeasts are fungi: the contrast is yeast, pseudohyphae and true hyphae.', next: 'Chromogenic agar, germ tube or mass spectrometry.' },
  mixed: { label: 'Mixed: cocci and rods', reaction: 'positive', arrangement: 'two morphotypes', differential: 'Polymicrobial specimen, or a contaminated one. The host cells decide which.', next: 'Report both morphotypes with quantities; read the squamous-cell count before culturing.' },
};

function GramField(): ReactElement {
  const [mix, setMix] = useState<MixKey>('gpc-cluster');
  const [density, setDensity] = useState(18);
  const [neut, setNeut] = useState(14);
  const [squam, setSquam] = useState(2);
  const [precip, setPrecip] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, asked: 0 });

  const m = MIX[mix];
  const seed = useMemo(() => density * 31 + neut * 7 + squam * 13 + mix.length * 101, [density, neut, squam, mix]);
  const orgs = useMemo(() => S.scatter(density, 300, 150, seed, 12), [density, seed]);
  const neuts = useMemo(() => S.scatter(neut, 300, 150, seed + 5, 16), [neut, seed]);
  const squams = useMemo(() => S.scatter(squam, 300, 150, seed + 9, 26), [squam, seed]);
  const junk = useMemo(() => (precip ? S.scatter(22, 300, 150, seed + 17, 8) : []), [precip, seed]);

  const answer = (k: MixKey) => {
    if (pick) return;
    setPick(k);
    setScore((s) => ({ right: s.right + (k === mix ? 1 : 0), asked: s.asked + 1 }));
  };
  const nextCase = () => {
    const keys = Object.keys(MIX) as MixKey[];
    setMix(keys[(keys.indexOf(mix) + 1 + (density % 3)) % keys.length]);
    setDensity(6 + ((density * 7 + 11) % 45));
    setNeut((neut * 3 + 17) % 40);
    setSquam((squam * 5 + 3) % 18);
    setPick(null);
  };

  const orgColour = m.reaction === 'negative' ? PINK : PURPLE;

  return (
    <Frame id="gram-field" title="Generated oil-immersion field" sub="Set the mix, the load, the host cells and the artefact, then read it" src={['st-wslh-gram2021', 'st-cdc-gc']}>
      <div className="grid gap-3 sm:grid-cols-2">
        {!quiz && (
          <Segmented
            label="Organism mix"
            value={mix}
            options={(Object.keys(MIX) as MixKey[]).map((k) => ({ v: k, l: MIX[k].label }))}
            onChange={(v) => { setMix(v); setPick(null); }}
          />
        )}
        <Slider label="Organisms per field" value={density} min={0} max={50} step={1} onChange={setDensity} accent={orgColour} />
        <Slider label="Neutrophils per field" value={neut} min={0} max={40} step={1} onChange={setNeut} accent={BLUE} />
        <Slider label="Squamous cells per low-power field" value={squam} min={0} max={18} step={1} onChange={setSquam} accent={GREEN} />
        <Toggle label="Crystal violet precipitate" on={precip} onChange={setPrecip} hint="Debris at varying focal depths, never the same size twice" />
        <Toggle label="Quiz mode" on={quiz} onChange={(v) => { setQuiz(v); setPick(null); }} hint="Hide the answer and score the call" />
      </div>

      <svg viewBox="0 0 310 160" className="mt-3 h-auto w-full" role="img" aria-label={`Generated field: ${quiz && !pick ? 'unknown mix' : m.label}, ${density} organisms, ${neut} neutrophils per field`}>
        <rect x={0} y={0} width={310} height={160} rx={10} fill="hsl(0 0% 50% / .06)" />
        {/* squamous epithelial cells: large pale polygons */}
        {squams.map((d, i) => (
          <polygon key={`sq${i}`} points="-16,-9 2,-13 16,-5 13,10 -6,12 -16,3" transform={`translate(${d.x} ${d.y}) rotate(${d.a.toFixed(0)})`} fill={GREEN} fillOpacity={0.14} stroke={GREEN} strokeOpacity={0.5} />
        ))}
        {/* neutrophils: lobed nuclei */}
        {neuts.map((d, i) => (
          <g key={`n${i}`} transform={`translate(${d.x} ${d.y})`}>
            <circle r={6.2} fill={PINK} fillOpacity={0.1} stroke={PINK} strokeOpacity={0.35} />
            {[0, 1, 2].map((k) => <circle key={k} cx={Math.cos((k * 2.1) + d.a) * 2.6} cy={Math.sin((k * 2.1) + d.a) * 2.6} r={2.1} fill={PINK} fillOpacity={0.65} />)}
          </g>
        ))}
        {/* precipitate */}
        {junk.map((d, i) => <circle key={`j${i}`} cx={d.x} cy={d.y} r={1.1 + d.r} fill={PURPLE} fillOpacity={0.35} />)}
        {/* organisms */}
        {orgs.map((d, i) => {
          if (mix === 'gnr' || (mix === 'mixed' && i % 2 === 1)) {
            return <rect key={`o${i}`} x={d.x} y={d.y} width={7.5} height={2.6} rx={1.3} transform={`rotate(${d.a.toFixed(0)} ${d.x} ${d.y})`} fill={mix === 'mixed' ? PINK : PINK} />;
          }
          if (mix === 'gnc') {
            return <g key={`o${i}`} transform={`translate(${d.x} ${d.y}) rotate(${d.a.toFixed(0)})`}><circle cx={-1.9} r={2} fill={PINK} /><circle cx={1.9} r={2} fill={PINK} /></g>;
          }
          if (mix === 'yeast') {
            return <g key={`o${i}`} transform={`translate(${d.x} ${d.y})`}><ellipse rx={4.2} ry={3.4} fill={PURPLE} fillOpacity={0.75} /><circle cx={4.6} cy={-2.6} r={2.2} fill={PURPLE} fillOpacity={0.75} /></g>;
          }
          if (mix === 'gpc-chain') {
            return <g key={`o${i}`} transform={`translate(${d.x} ${d.y}) rotate(${d.a.toFixed(0)})`}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={k * 3.6} r={1.9} fill={PURPLE} />)}</g>;
          }
          return <g key={`o${i}`} transform={`translate(${d.x} ${d.y})`}>{[0, 1, 2, 3].map((k) => <circle key={k} cx={(k % 2) * 3.8} cy={Math.floor(k / 2) * 3.8} r={1.9} fill={PURPLE} />)}</g>;
        })}
      </svg>

      {quiz ? (
        <div className="mt-3">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Name the Gram reaction and arrangement</span>
            <span>{score.right} / {score.asked} right</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(MIX) as MixKey[]).map((k) => (
              <button key={k} type="button" disabled={!!pick} onClick={() => answer(k)}
                className={cn('rounded-xl border p-2 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5', pick && k === mix && 'ring-2 ring-emerald-500', pick === k && k !== mix && 'ring-2 ring-rose-500')}>
                {MIX[k].label}
              </button>
            ))}
          </div>
          {pick && (
            <div className="mt-3">
              <Verdict tone={pick === mix ? 'ok' : 'warn'} title={pick === mix ? `Right: ${m.label}` : `It is ${m.label}`}>
                <p>{m.differential}</p>
                <p className="mt-1"><b>Next bench step.</b> {m.next}</p>
              </Verdict>
              <div className="mt-2 flex justify-end"><Button onClick={nextCase}><RotateCcw className="h-4 w-4" /> Next field</Button></div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3">
          <Verdict tone="info" title={`${m.reaction === 'fungal' ? 'Fungal elements' : `Gram ${m.reaction}`}, ${m.arrangement}`}>
            <p>{m.differential}</p>
            <p className="mt-1"><b>Next bench step.</b> {m.next}</p>
            <p className="mt-1">
              <b>Host cells.</b> {neut >= 10 ? `${neut} neutrophils per field: an inflammatory response at the site.` : `Only ${neut} neutrophils per field: little evidence of inflammation.`}{' '}
              {squam >= 10 ? `${squam} squamous cells per low-power field says the specimen crossed a colonised surface.` : `${squam} squamous cells per low-power field is acceptable.`}
            </p>
            {precip && <p className="mt-1"><b>Artefact.</b> Crystal violet precipitate is present: purple debris of varying size at varying focal depth. Do not count it as cocci.</p>}
          </Verdict>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 3. gram-report ═══════════════════════════ */

const SPECIMENS = [
  { v: 'sputum' as const, l: 'Sputum' },
  { v: 'wound' as const, l: 'Wound' },
  { v: 'csf' as const, l: 'CSF' },
  { v: 'urine' as const, l: 'Urine' },
];
type SpecKey = typeof SPECIMENS[number]['v'];

/** An example laboratory scale: the cut-offs are laboratory-defined, not national. */
function exampleQuant(perField: number): string {
  if (perField < 0.1) return 'no organisms seen';
  if (perField < 1) return 'rare (1+)';
  if (perField < 5) return 'few (2+)';
  if (perField < 25) return 'moderate (3+)';
  return 'many (4+)';
}

function GramReport(): ReactElement {
  const [spec, setSpec] = useState<SpecKey>('sputum');
  const [neut, setNeut] = useState(30);
  const [squam, setSquam] = useState(6);
  const [org, setOrg] = useState(8);
  const [morph, setMorph] = useState('Gram-positive cocci in chains');

  const q = S.qScore(neut, squam);
  const v = S.qVerdict(q);
  const quant = exampleQuant(org);
  const sputum = spec === 'sputum';

  const comment =
    spec === 'csf'
      ? 'Critical result: telephoned. Cytospin preparation. A negative smear does not exclude meningitis; sensitivity is 25% at or below 10^3 CFU/mL.'
      : spec === 'urine'
        ? `At least 2 organisms per oil field of uncentrifuged urine predicts significant bacteriuria (sensitivity 96.0%, specificity 99.2%). Observed: ${org} per field.`
        : sputum
          ? `Specimen quality: ${neut} neutrophils and ${squam} squamous cells per low-power field, Q score ${q}. ${v.label}.`
          : `Host cells: ${neut} neutrophils per field, ${squam} squamous cells per low-power field.`;

  return (
    <Frame id="gram-report" title="From counts to the report line" sub="Cells and organisms per field, turned into the wording the laboratory releases" src={['st-wslh-gram2021', 'st-nair2002', 'st-cardoso1998', 'st-lascolea1984']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Specimen" value={spec} options={SPECIMENS} onChange={setSpec} />
        <Segmented label="Morphotype seen" value={morph} options={[{ v: 'Gram-positive cocci in chains', l: 'GPC chains' }, { v: 'Gram-positive cocci in clusters', l: 'GPC clusters' }, { v: 'Gram-negative rods', l: 'GNR' }, { v: 'Gram-negative diplococci', l: 'GN diplococci' }]} onChange={setMorph} />
        <Slider label="Neutrophils per low-power field" value={neut} min={0} max={100} step={1} onChange={setNeut} accent={BLUE} />
        <Slider label="Squamous cells per low-power field" value={squam} min={0} max={100} step={1} onChange={setSquam} accent={GREEN} />
        <Slider label="Organisms per oil-immersion field" value={org} min={0} max={60} step={1} onChange={setOrg} accent={PURPLE} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Neutrophil points" value={S.neutrophilPoints(neut)} />
        <Stat label="Squamous points" value={S.squamousPoints(squam)} />
        <Stat label="Q score" value={q} tone={q >= 1 ? 'hsl(145 60% 35%)' : 'hsl(2 70% 48%)'} />
        <Stat label="Quantity wording" value={quant} />
      </div>

      <div className="mt-3 rounded-xl border bg-muted/50 p-3 font-mono text-xs leading-relaxed" aria-live="polite">
        <div className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Preliminary report</div>
        <div>GRAM STAIN, {spec.toUpperCase()}</div>
        <div>Organisms: {quant === 'no organisms seen' ? 'NO ORGANISMS SEEN' : `${quant.toUpperCase()} ${morph.toUpperCase()}`}</div>
        <div>Cells: {neut} WBC/LPF, {squam} SQUAMOUS EPITHELIAL CELLS/LPF</div>
        <div className="whitespace-pre-wrap">Comment: {comment}</div>
      </div>

      <div className="mt-3">
        <Verdict tone={sputum && !v.accept ? 'stop' : 'info'} title={sputum ? v.label : 'Quantity is semiquantitative and laboratory-defined'}>
          {sputum
            ? 'Neutrophils score 0 to +3 and squamous cells -3 to 0 per low-power field, and a Q score of at least 1 is the standard acceptance cut-off for culture. Below it, the culture would describe the mouth.'
            : 'Gram stain quantitation is "at best a semi-quantitative estimation". The rare / few / moderate / many wording above is an example scale: your laboratory defines and prints its own, and no per-field count converts to organisms per millilitre.'}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The report never names a genus. Reaction, shape, arrangement and quantity are what a smear supports.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 4. morph-tree ═══════════════════════════ */

function MorphTree(): ReactElement {
  return (
    <Tree
      id="morph-tree"
      title="From morphology to the organism group"
      sub="Gram reaction, then shape, then arrangement, then one extra test"
      src={['st-wslh-gram2021', 'st-kinyoun-afb', 'st-cdc-gc']}
      start="reaction"
      nodes={{
        reaction: {
          q: 'Gram reaction',
          help: 'Read from cells with intact morphology, not from the thin edge or the thick centre.',
          options: [
            { label: 'Purple (Gram positive)', next: 'pos-shape' },
            { label: 'Pink (Gram negative)', next: 'neg-shape' },
            { label: 'Purple, large budding cells', result: { tone: 'info', title: 'Fungal elements', body: 'Budding yeast cells, with or without pseudohyphae (elongated budding cells constricted at the septa) or true hyphae with parallel walls. Yeasts are fungi, so "yeast versus fungi" is not a distinction. Next: chromogenic agar, germ tube or mass spectrometry; a mould needs a lactophenol-mounted slide culture for morphology.', src: ['st-wslh-gram2021'] } },
            { label: 'Purple and pink cells of one morphotype', result: { tone: 'warn', title: 'Gram variable: check the method before the organism', body: 'An old culture, a thick smear or a decolorization error gives a mixed reaction. Repeat from an 18-24 h plate with a thin smear decolorized until the runoff is clear. Only if the mixture persists is it a property of the organism.', src: ['st-beveridge2001', 'st-wslh-gram2021'] } },
          ],
        },
        'pos-shape': {
          q: 'Shape',
          options: [
            { label: 'Cocci', next: 'pos-cocci' },
            { label: 'Rods', next: 'pos-rods' },
            { label: 'Branching, beaded filaments', result: { tone: 'warn', title: 'Aerobic actinomycete or Actinomyces', body: 'Ask for a modified acid-fast stain with 1% sulfuric acid for 2-3 min, not the mycobacterial 3% HCl. Partially acid fast (often only the beads are red): Nocardia, Gordonia, Rhodococcus, Tsukamurella. Not acid fast: Actinomyces and Streptomyces. The stain alone cannot go to species: culture or a molecular test does.', src: ['st-kinyoun-afb'] } },
          ],
        },
        'pos-cocci': {
          q: 'Arrangement',
          options: [
            { label: 'Clusters', next: 'catalase' },
            { label: 'Chains or pairs and short chains', next: 'hemolysis' },
            { label: 'Lancet-shaped pairs, clear halo', result: { tone: 'info', title: 'Capsulate Gram-positive diplococci', body: 'Pneumococcus is the first thought, but viridans streptococci look the same on a smear. Optochin susceptibility and bile solubility separate them, and the stain must not name either. This is the point where a stain alone cannot decide.', src: ['st-wslh-gram2021'] } },
            { label: 'Tetrads', result: { tone: 'info', title: 'Micrococcus or Aerococcus', body: 'Usually from skin or air. Catalase separates Micrococcus (positive) from Aerococcus (negative); significance depends on the specimen and whether the same morphotype is in more than one bottle or set.', src: ['st-wslh-gram2021'] } },
          ],
        },
        catalase: {
          q: 'Catalase',
          help: 'Never from a blood agar colony alone: carry-over red cells give a false positive.',
          options: [
            { label: 'Positive', result: { tone: 'ok', title: 'Staphylococci', body: 'Coagulase or a rapid S. aureus test next. Coagulase positive: S. aureus. Coagulase negative: the coagulase-negative staphylococci, whose significance depends on specimen type, number of positive blood culture sets and the presence of a device.', src: ['st-wslh-gram2021'] } },
            { label: 'Negative', result: { tone: 'info', title: 'Streptococci, enterococci or related genera', body: 'Hemolysis on blood agar next, then bile-esculin and salt tolerance for enterococci, PYR, and Lancefield grouping for the beta-hemolytic streptococci.', src: ['st-wslh-gram2021'] } },
          ],
        },
        hemolysis: {
          q: 'Hemolysis on blood agar',
          options: [
            { label: 'Beta (clear)', result: { tone: 'ok', title: 'Beta-hemolytic streptococcus', body: 'Lancefield grouping next. In a neonate with cocci in chains from blood, group B streptococcus leads the differential, but the smear reports only the morphology and arrangement.', src: ['st-wslh-gram2021'] } },
            { label: 'Alpha (green)', result: { tone: 'info', title: 'Pneumococcus or viridans group', body: 'Optochin and bile solubility separate them. From blood in a patient with a murmur, the viridans group matters; from sputum or CSF, pneumococcus does.', src: ['st-wslh-gram2021'] } },
            { label: 'None (gamma)', result: { tone: 'info', title: 'Enterococcus or non-hemolytic streptococcus', body: 'Bile-esculin and 6.5% salt tolerance next; PYR supports Enterococcus. Relevant in urine, intra-abdominal specimens and device infection.', src: ['st-wslh-gram2021'] } },
          ],
        },
        'pos-rods': {
          q: 'What else is on the slide?',
          options: [
            { label: 'Unstained oval spores inside the rods', result: { tone: 'warn', title: 'Spore-forming Gram-positive rods', body: 'Bacillus species (aerobic or facultative) and Clostridium species (anaerobic): the atmosphere of growth separates them. An isolate the laboratory cannot place, particularly from blood or an eschar, goes to a reference laboratory rather than being worked up on an open bench.', src: ['st-wslh-gram2021'] } },
            { label: 'Small pleomorphic rods in palisades and Chinese letters', result: { tone: 'info', title: 'Diphtheroid morphotypes', body: 'Corynebacterium species and Cutibacterium acnes (formerly Propionibacterium acnes). Common skin flora, and genuine pathogens on prosthetic material or in repeated blood cultures. The host-cell picture and the specimen type decide.', src: ['st-wslh-gram2021'] } },
            { label: 'Short regular rods, tumbling in a wet mount', result: { tone: 'warn', title: 'Listeria monocytogenes morphotype', body: 'Matters in neonates, pregnancy and immunosuppression, and is the organism whose CSF Gram stain is positive in only about one third of cases, so a negative smear argues very little.', src: ['st-tunkel2004'] } },
          ],
        },
        'neg-shape': {
          q: 'Shape',
          options: [
            { label: 'Straight plump rods', next: 'lactose' },
            { label: 'Diplococci with flattened sides', next: 'gnc-site' },
            { label: 'Curved or gull-wing rods', result: { tone: 'info', title: 'Curved Gram-negative rods', body: 'Campylobacter, Vibrio and Helicobacter morphotypes. Atmosphere and temperature decide: Campylobacter needs microaerophilic conditions at 42 C, Vibrio grows on selective bile salt media. The stain is often the only clue, because routine aerobic plates recover none of them.', src: ['st-wslh-gram2021'] } },
            { label: 'Tiny coccobacilli, faintly staining', result: { tone: 'warn', title: 'Fastidious Gram-negative coccobacilli', body: 'Haemophilus and Bordetella morphotypes, easily lost against a proteinaceous background. Chocolate agar and prolonged incubation. A slow-growing small coccobacillus from blood that will not identify belongs with a reference laboratory. Acinetobacter also sits here and frequently reads falsely Gram positive.', src: ['st-wslh-gram2021'] } },
          ],
        },
        lactose: {
          q: 'Lactose on MacConkey and oxidase',
          options: [
            { label: 'Lactose positive, oxidase negative', result: { tone: 'ok', title: 'Lactose-fermenting Enterobacterales', body: 'Formerly Enterobacteriaceae. Escherichia, Klebsiella and Enterobacter lead. Identification and susceptibility follow; the resistance question (extended-spectrum beta-lactamase, carbapenemase) is answered on the susceptibility panel, not the smear.', src: ['st-wslh-gram2021'] } },
            { label: 'Lactose negative, oxidase negative', result: { tone: 'info', title: 'Non-lactose-fermenting Enterobacterales', body: 'Proteus, Salmonella, Shigella, Serratia and others. Urease, motility and biochemical or mass-spectrometry identification next; stool pathogens need selective media and are not found on a routine plate.', src: ['st-wslh-gram2021'] } },
            { label: 'Oxidase positive', result: { tone: 'warn', title: 'Non-fermenter, oxidase positive', body: 'Pseudomonas aeruginosa leads: slender faintly staining rods, pigment and a grape-like odour on the plate. Susceptibility matters early because intrinsic resistance narrows the options.', src: ['st-wslh-gram2021'] } },
          ],
        },
        'gnc-site': {
          q: 'Which specimen?',
          options: [
            { label: 'Urethral smear, symptomatic man, organisms inside neutrophils', result: { tone: 'ok', title: 'Diagnostic for gonococcal infection', body: 'Specificity above 99% and sensitivity above 95% for intracellular Gram-negative diplococci in this setting. A negative stain still does not rule out infection in an asymptomatic man.', src: ['st-cdc-gc'] } },
            { label: 'Endocervical, pharyngeal or rectal swab', result: { tone: 'stop', title: 'Not recommended at these sites', body: 'Gram stain of endocervical, pharyngeal and rectal specimens is insensitive and is not recommended; commensal Neisseria confound it. Use a nucleic acid amplification test instead.', src: ['st-cdc-gc'] } },
            { label: 'Respiratory specimen', result: { tone: 'info', title: 'Moraxella catarrhalis morphotype', body: 'Indistinguishable from Neisseria on the smear. Culture and identification separate them; in sputum the host-cell picture decides whether it is worth pursuing at all.', src: ['st-wslh-gram2021'] } },
          ],
        },
      }}
    />
  );
}

/* ═══════════════════════════ 5. afb-reader ═══════════════════════════ */

function AfbFields({ perField250, perField1000, seed }: { perField250: number; perField1000: number; seed: number }) {
  const nF = Math.min(60, Math.round(perField250));
  const nZ = Math.min(60, Math.round(perField1000 * 10) / 10 >= 1 ? perField1000 : 0);
  const fluo = S.scatter(nF, 140, 110, seed, 10);
  const zn = S.scatter(Math.round(nZ), 140, 110, seed + 3, 10);
  return (
    <svg viewBox="0 0 310 136" className="h-auto w-full" role="img" aria-label={`Fluorochrome field at 250x with about ${nF} bacilli and carbol fuchsin field at 1000x with about ${nZ.toFixed(1)} bacilli`}>
      <g className="text-muted-foreground">
        <text x={2} y={9} fontSize={9} fill="currentColor" className="font-semibold">Auramine-O, 250x</text>
        <rect x={2} y={14} width={140} height={110} rx={8} fill="hsl(230 25% 12%)" />
        {fluo.map((d, i) => (
          <rect key={i} x={2 + d.x} y={14 + d.y} width={7} height={1.8} rx={0.9} transform={`rotate(${d.a.toFixed(0)} ${2 + d.x} ${14 + d.y})`} fill="hsl(55 95% 60%)" />
        ))}
        <text x={6} y={132} fontSize={8} fill="currentColor">Bright bacilli on a dark field, 30 fields minimum</text>
        <text x={166} y={9} fontSize={9} fill="currentColor" className="font-semibold">Carbol fuchsin, 1000x</text>
        <rect x={166} y={14} width={140} height={110} rx={8} fill="hsl(215 45% 82%)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <circle key={`bg${k}`} cx={176 + ((k * 37) % 120)} cy={26 + ((k * 53) % 90)} r={3.2} fill={BLUE} fillOpacity={0.45} />
        ))}
        {zn.map((d, i) => (
          <rect key={i} x={166 + d.x} y={14 + d.y} width={8.5} height={2.4} rx={1.2} transform={`rotate(${d.a.toFixed(0)} ${166 + d.x} ${14 + d.y})`} fill={RED} />
        ))}
        <text x={170} y={132} fontSize={8} fill="currentColor">Red bacilli, methylene blue background</text>
        {nZ < 1 && <text x={200} y={70} fontSize={9} fill="hsl(215 25% 30%)">no AFB in this field</text>}
        {nF < 1 && <text x={36} y={70} fontSize={9} fill="hsl(0 0% 80%)">no AFB in this field</text>}
      </g>
    </svg>
  );
}

function AfbReader(): ReactElement {
  const [logLoad, setLogLoad] = useState(5);
  const load = Math.pow(10, logLoad);
  const pf1000 = S.bacilliPerField(load, 1000);
  const pf250 = S.bacilliPerField(load, 250);
  const cdc = S.afbGradeCarbol(pf1000);
  const who = S.afbGradeWho(pf1000, 1000);
  const whoF = S.afbGradeWho(pf250, 250);
  const belowSmear = load < S.DETECTION.smearLow;

  return (
    <Frame id="afb-reader" title="Acid-fast smear reader" sub="One slide, two stains, two magnifications, two grading scales" src={['st-cmpt-afb', 'st-msf-tb', 'st-steingart2006', 'st-cdc-tbdx']}>
      <Slider label="Bacillary load" value={logLoad} min={2} max={8} step={0.1} unit=" log10/mL" onChange={setLogLoad} hint={`${load.toExponential(1)} bacilli per mL. Smear threshold 10^4-10^5/mL.`} accent={RED} />
      <div className="mt-3"><AfbFields perField250={pf250} perField1000={pf1000} seed={Math.round(logLoad * 10)} /></div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Per field, 1000x" value={pf1000 < 1 ? pf1000.toFixed(3) : pf1000.toFixed(1)} />
        <Stat label="Per field, 250x" value={pf250 < 1 ? pf250.toFixed(2) : pf250.toFixed(1)} />
        <Stat label="CDC scale (1000x)" value={cdc.grade} tone={cdc.grade === 'negative' ? undefined : RED} />
        <Stat label="WHO scale (1000x)" value={who.grade} tone={who.grade === 'negative' ? undefined : RED} />
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-0 text-left text-xs">
          <caption className="sr-only">Grade on each scale at the chosen load</caption>
          <thead className="text-muted-foreground"><tr><th className="py-1 pr-2 font-medium">Scale</th><th className="py-1 pr-2 font-medium">Grade</th><th className="py-1 font-medium">Basis</th></tr></thead>
          <tbody>
            <tr className="border-t"><td className="py-1 pr-2">CDC carbol fuchsin, 1000x</td><td className="py-1 pr-2 font-semibold">{cdc.grade}</td><td className="py-1">{cdc.basis}</td></tr>
            <tr className="border-t"><td className="py-1 pr-2">WHO/IUATLD Ziehl-Neelsen, 1000x</td><td className="py-1 pr-2 font-semibold">{who.grade}</td><td className="py-1">{who.basis}</td></tr>
            <tr className="border-t"><td className="py-1 pr-2">WHO/IUATLD fluorescence, 250x</td><td className="py-1 pr-2 font-semibold">{whoF.grade}</td><td className="py-1">{whoF.basis}{whoF.bridged ? ' (between published bands)' : ''}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="mt-3">
        <Verdict tone={belowSmear ? 'warn' : cdc.grade === 'scanty' ? 'info' : 'stop'} title={belowSmear ? 'Below the smear threshold' : `Report: acid-fast bacilli seen, ${cdc.grade} on the laboratory scale`}>
          {belowSmear ? (
            <p>At {load.toExponential(1)} bacilli/mL the load sits under the 10^4-10^5/mL smear threshold, so a negative or scanty smear is expected. Negative smears do not exclude tuberculosis disease: a molecular assay detecting about 15.6 CFU/mL is the next test, and culture continues.</p>
          ) : (
            <p>The report says acid-fast bacilli, not a species: &quot;the AFB in a smear may be organisms other than M. tuberculosis&quot;. Grade tracks infectiousness, so it goes to the clinical team with the species-level test that follows: a nucleic acid amplification assay now, culture with growth-based susceptibility and genotyping behind it.</p>
          )}
          {cdc.grade === 'scanty' && <p className="mt-1">One to two bacilli per 300 fields is the doubtful band: report the number seen and repeat the smear rather than issuing a positive.</p>}
          <p className="mt-1">A fluorochrome positive is confirmed on a carbol fuchsin stain before species work-up. Fluorescence microscopy is more sensitive than conventional microscopy with similar specificity, which is why it screens at 250x over at least 30 fields.</p>
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Counts per field are modelled from a 0.01 mL smear spread over 200 mm&sup2;; they show how load maps onto each grading band, not a measured calibration of your laboratory&apos;s smears.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 6. smear-limit ═══════════════════════════ */

function SmearLimit(): ReactElement {
  const [logLoad, setLogLoad] = useState(3.2);
  const load = Math.pow(10, logLoad);
  const marks = [
    { x: Math.log10(S.DETECTION.ultra), label: 'Xpert Ultra 15.6 CFU/mL', colour: GREEN },
    { x: Math.log10(S.DETECTION.xpert), label: 'Xpert 112.6 CFU/mL', colour: BLUE },
    { x: 4, label: 'Smear threshold 10^4', colour: RED },
    { x: 5, label: 'Smear threshold 10^5', colour: RED },
  ];
  const detected = {
    ultra: load >= S.DETECTION.ultra,
    xpert: load >= S.DETECTION.xpert,
    smear: load >= S.DETECTION.smearLow,
  };
  const curve: [number, number][] = [];
  for (let l = 1; l <= 8; l += 0.1) {
    const v = Math.pow(10, l);
    const p = v < S.DETECTION.smearLow ? 0.02 : v < S.DETECTION.smearHigh ? 0.02 + 0.58 * ((Math.log10(v) - 4) / 1) : Math.min(0.95, 0.6 + 0.12 * (Math.log10(v) - 5));
    curve.push([l, p]);
  }

  return (
    <Frame id="smear-limit" title="Detection limits on one axis" sub="Why a smear-negative, molecular-positive, culture-positive patient is not a contradiction" src={['st-uddin2013', 'st-chakravorty2017', 'st-cdc-tbdx']}>
      <Slider label="Bacillary load in the specimen" value={logLoad} min={1} max={8} step={0.1} unit=" log10/mL" onChange={setLogLoad} hint={`${load.toExponential(1)} organisms per mL`} accent={RED} />

      <div className="mt-3">
        <Plot w={360} h={210} x={[1, 8]} y={[0, 1]} xLabel="log10 organisms per mL" yLabel="probability of a positive smear" xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 0.25, 0.5, 0.75, 1]} title="Smear positivity against bacillary load, with assay limits of detection">
          {(sx, sy) => (
            <g>
              <rect x={sx(4)} y={sy(1)} width={sx(5) - sx(4)} height={sy(0) - sy(1)} fill={RED} fillOpacity={0.08} />
              {marks.map((m) => (
                <g key={m.label}>
                  <line x1={sx(m.x)} x2={sx(m.x)} y1={sy(0)} y2={sy(1)} stroke={m.colour} strokeDasharray="4 3" strokeWidth={1.4} />
                  <text x={sx(m.x) + 3} y={sy(1) + 10} fontSize={8} fill={m.colour}>{m.label}</text>
                </g>
              ))}
              <path d={pathOf(curve, sx, sy)} fill="none" stroke="currentColor" strokeWidth={2} />
              <line x1={sx(logLoad)} x2={sx(logLoad)} y1={sy(0)} y2={sy(1)} stroke="currentColor" strokeWidth={1.6} />
              <circle cx={sx(logLoad)} cy={sy(curve.find((p) => p[0] >= logLoad)?.[1] ?? 0)} r={4} fill="currentColor" />
            </g>
          )}
        </Plot>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Acid-fast smear" value={detected.smear ? 'may be positive' : 'expected negative'} tone={detected.smear ? GREEN : RED} />
        <Stat label="Xpert MTB/RIF" value={detected.xpert ? 'above LOD' : 'below LOD'} tone={detected.xpert ? GREEN : RED} />
        <Stat label="Xpert Ultra" value={detected.ultra ? 'above LOD' : 'below LOD'} tone={detected.ultra ? GREEN : RED} />
        <Stat label="Smear to Ultra gap" value={`${S.smearToUltraLogGap().toFixed(2)} log10`} />
      </div>

      <div className="mt-3">
        <Verdict tone={detected.smear ? 'ok' : detected.ultra ? 'warn' : 'stop'} title={detected.smear ? 'Load is in smear-detectable range' : detected.ultra ? 'Smear-negative, molecular-detectable' : 'Below every listed limit of detection'}>
          <p><b>Worked case.</b> A 28-year-old with 6 weeks of cough has three negative acid-fast smears and a positive molecular assay; culture grows M. tuberculosis complex at 3 weeks. Nothing disagreed: the load sat between the Ultra limit of detection of 15.6 CFU/mL and the 10^4-10^5 bacilli/mL a smear needs, which is a gap of {S.smearToUltraLogGap().toFixed(2)} log10.</p>
          <p className="mt-1">A single smear is 22-43% sensitive against culture, up to about 60% at best; concentration raises it (70.5% direct against 82.9% concentrated in one series). Molecular testing is fast but &quot;does not replace the need for AFB smear, culture, growth-based drug susceptibility testing, and genotyping&quot;.</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 7. stain-picker ═══════════════════════════ */

type PickKey = 'mycobacteria' | 'nocardia' | 'cryptococcus' | 'pneumocystis' | 'coccidia' | 'microsporidia' | 'protozoa' | 'mould' | 'gonococcus' | 'bv';
const PICKS: Record<PickKey, { label: string; specimen: string; stain: string; shows: string; cannot: string; turnaround: string; cost: string; src: string[] }> = {
  mycobacteria: {
    label: 'Mycobacteria suspected', specimen: 'Sputum, gastric aspirate, tissue, fluid',
    stain: 'Auramine-O fluorochrome at 250x, at least 30 fields; a positive confirmed on carbol fuchsin (Ziehl-Neelsen hot, or Kinyoun cold), decolorized with 3% HCl',
    shows: 'Acid-fast bacilli, graded 1+ to 4+, with the grade tracking infectiousness.',
    cannot: 'Cannot name the species: the bacilli may be organisms other than M. tuberculosis, and a negative smear does not exclude disease.',
    turnaround: 'Same shift, usually within hours of receipt.',
    cost: 'Needs 10^4-10^5 bacilli/mL. A molecular assay detects about 15.6 CFU/mL, roughly 3.3 log10 lower.',
    src: ['st-cmpt-afb', 'st-cdc-tbdx', 'st-uddin2013', 'st-chakravorty2017'],
  },
  nocardia: {
    label: 'Branching filaments, Nocardia suspected', specimen: 'Abscess aspirate, respiratory specimen, brain tissue',
    stain: 'Modified Kinyoun with a 1% aqueous sulfuric acid decolorizer for 2-3 min, carbol fuchsin and methylene blue',
    shows: 'Partial acid fastness: red beads along otherwise blue branching filaments.',
    cannot: 'Cannot separate Nocardia from Gordonia, Rhodococcus or Tsukamurella, and cannot go to species.',
    turnaround: 'Same day.',
    cost: 'The 3% HCl mycobacterial stain gives a false negative here, so the stain must be requested by name.',
    src: ['st-kinyoun-afb'],
  },
  cryptococcus: {
    label: 'Cryptococcal meningitis suspected', specimen: 'Cerebrospinal fluid, serum or plasma',
    stain: 'Cryptococcal antigen lateral flow assay first; India ink is the historical negative stain and mucicarmine shows the capsule in tissue',
    shows: 'Antigen: capsular polysaccharide. India ink: a clear capsular halo around a budding yeast. Mucicarmine: capsule in tissue sections.',
    cannot: 'India ink cannot exclude cryptococcal meningitis at low burden; antigen does not give a species or a susceptibility.',
    turnaround: 'Antigen within the hour at the bench.',
    cost: 'CSF antigen pools at 99.5% sensitivity and 99.5% specificity; India ink has been reported as low as 86%.',
    src: ['st-temfack2020', 'st-leica-stains'],
  },
  pneumocystis: {
    label: 'Pneumocystis suspected', specimen: 'Induced sputum, bronchoalveolar lavage, lung tissue',
    stain: 'Gomori methenamine silver on tissue or cytospin; calcofluor white as a fluorescent screen; direct fluorescent antibody where available',
    shows: 'Silver: the cyst wall stained black against a light green counterstain. Calcofluor: brilliant blue-white fluorescence on a black background.',
    cannot: 'Calcofluor is explicitly a screening tool, not a species identification, and silver does not distinguish trophic forms.',
    turnaround: 'Hours for calcofluor, a working day for silver on processed tissue.',
    cost: 'Induced sputum carries lower organism burden than lavage; a negative stain on sputum does not exclude the diagnosis.',
    src: ['st-leica-stains', 'st-dpdx-stain'],
  },
  coccidia: {
    label: 'Cryptosporidium, Cyclospora or Cystoisospora', specimen: 'Stool',
    stain: 'Modified acid-fast with acid alcohol of 10 mL sulfuric acid in 90 mL absolute ethanol, no heating; or modified safranin, hot method, decolorized with 3 mL HCl in 97 mL methanol',
    shows: 'Cryptosporidium oocysts pinkish-red on a green background at 4-6 micrometres; Cyclospora at 8-10 micrometres, variably acid fast, autofluorescent at 330-365 or 450-490 nm.',
    cannot: 'Does not exclude the diagnosis on one specimen, and does not distinguish Cryptosporidium species.',
    turnaround: 'Same day once the stool is concentrated.',
    cost: 'Microscopy is less sensitive than a molecular stool panel and depends heavily on reader experience.',
    src: ['st-dpdx-stain', 'st-cdc-cyclo'],
  },
  microsporidia: {
    label: 'Microsporidia suspected', specimen: 'Stool, duodenal aspirate, urine, tissue',
    stain: 'Chromotrope (modified trichrome); quick-hot Gram-chromotrope for tissue; calcofluor white as a screen',
    shows: 'Spore walls pinkish-red at about 1 micrometre on chromotrope; dark violet ovoids on pale green with the quick-hot variant.',
    cannot: 'Cannot identify the genus or species; cannot distinguish spores from similarly sized yeasts with certainty.',
    turnaround: 'Same day.',
    cost: 'At about 1 micrometre the spores are at the limit of light microscopy, so a negative stain is weak evidence.',
    src: ['st-dpdx-stain'],
  },
  protozoa: {
    label: 'Intestinal protozoa', specimen: 'Stool, preserved',
    stain: 'Wheatley trichrome as the permanent stain, with a saline and iodine wet mount',
    shows: 'Trophozoite cytoplasm blue-green, cysts more purple, nuclei and chromatoid bodies red, Charcot-Leyden crystals red, background green.',
    cannot: 'Does not detect coccidia reliably (they need a modified acid-fast method) nor microsporidia (chromotrope).',
    turnaround: 'A working day with concentration and permanent staining.',
    cost: 'Three specimens on separate days are conventional because shedding is intermittent.',
    src: ['st-dpdx-stain'],
  },
  mould: {
    label: 'Mould identification from culture', specimen: 'Growth on a fungal plate or slide culture',
    stain: 'Lactophenol cotton blue mount for morphology; calcofluor white on the direct specimen',
    shows: 'Hyphal septation, branching angle, conidiophore and spore-head architecture.',
    cannot: 'Does not establish invasion, which needs tissue with a silver or periodic acid-Schiff stain, and does not give species for many genera.',
    turnaround: 'Minutes once there is growth; the growth itself takes days.',
    cost: 'Morphology alone is often genus-level; sequencing or mass spectrometry is needed for species.',
    src: ['st-dpdx-stain', 'st-leica-stains'],
  },
  gonococcus: {
    label: 'Gonococcal infection suspected', specimen: 'Urethral discharge, or endocervical, pharyngeal, rectal swab',
    stain: 'Gram stain, or a methylene blue or gentian violet smear as a point-of-care alternative',
    shows: 'Polymorphonuclear leukocytes with intracellular Gram-negative diplococci: diagnostic in a symptomatic man, specificity above 99% and sensitivity above 95%.',
    cannot: 'A negative stain does not rule out infection in an asymptomatic man, and the stain is insensitive and not recommended for endocervical, pharyngeal or rectal specimens.',
    turnaround: 'Minutes, at the point of care.',
    cost: 'At non-urethral sites the sensitivity cost is unacceptable; nucleic acid amplification is used instead.',
    src: ['st-cdc-gc'],
  },
  bv: {
    label: 'Bacterial vaginosis', specimen: 'Vaginal smear',
    stain: 'Gram stain scored by the Nugent method, with a wet mount for clue cells and pH alongside',
    shows: 'A 0-10 morphotype score: 0-3 Lactobacillus-predominant, 4-6 intermediate, 7-10 bacterial vaginosis.',
    cannot: 'Does not identify a pathogen, does not exclude a coexisting trichomonad or candidal infection, and is not a test of cure.',
    turnaround: 'Same day.',
    cost: 'None against culture: vaginal Gram stain is itself the reference standard laboratory method.',
    src: ['st-nugent1991', 'st-cdc-bv'],
  },
};

function StainPicker(): ReactElement {
  const [k, setK] = useState<PickKey>('mycobacteria');
  const p = PICKS[k];
  return (
    <Frame id="stain-picker" title="Which stain, and what it costs you" sub="Specimen and suspicion in, stain and its blind spot out" src={['st-dpdx-stain', 'st-cdc-tbdx', 'st-temfack2020', 'st-cdc-gc']}>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Clinical suspicion">
        {(Object.keys(PICKS) as PickKey[]).map((key) => (
          <button key={key} type="button" aria-pressed={k === key} onClick={() => setK(key)}
            className={cn('rounded-xl border p-2 text-left text-sm transition', k === key ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {PICKS[key].label}
          </button>
        ))}
      </div>
      <dl className="mt-3 space-y-2 text-sm" aria-live="polite">
        {[['Specimen', p.specimen], ['Stain to request', p.stain], ['What it shows', p.shows], ['What it cannot exclude', p.cannot], ['Turnaround', p.turnaround], ['Sensitivity cost', p.cost]].map(([t, d]) => (
          <div key={t} className="rounded-xl bg-muted/50 p-2.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t}</dt>
            <dd className="mt-0.5">{d}</dd>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

/* ═══════════════════════════ 8. special-gallery ═══════════════════════════ */

type GalleryKey = 'india-ink' | 'gms' | 'auramine' | 'mod-afb' | 'chromotrope' | 'trichrome' | 'lactophenol' | 'mucicarmine' | 'warthin' | 'calcofluor';
const GALLERY: { k: GalleryKey; name: string; organisms: string; note: string; src: string[] }[] = [
  { k: 'india-ink', name: 'India ink', organisms: 'Cryptococcus in cerebrospinal fluid', note: 'A negative stain: the ink is excluded by the capsule, leaving a clear halo around a budding yeast. Sensitivity has been as low as 86%, so antigen testing has replaced it.', src: ['st-temfack2020'] },
  { k: 'gms', name: 'Gomori methenamine silver', organisms: 'Pneumocystis, Histoplasma, moulds in tissue', note: 'Silver is reduced to visible metal on the fungal wall, black against a light green counterstain. Cyst walls appear as crumpled cups.', src: ['st-leica-stains'] },
  { k: 'auramine', name: 'Auramine-O fluorochrome', organisms: 'Mycobacteria', note: 'Read at 250x over at least 30 fields: bright bacilli on a dark field. More sensitive than conventional microscopy with similar specificity.', src: ['st-cmpt-afb', 'st-steingart2006'] },
  { k: 'mod-afb', name: 'Modified acid-fast (stool)', organisms: 'Cryptosporidium, Cyclospora, Cystoisospora', note: 'Acid alcohol of 10 mL sulfuric acid in 90 mL ethanol, no heating. Cryptosporidium oocysts pinkish-red at 4-6 micrometres on a green background.', src: ['st-dpdx-stain', 'st-cdc-cyclo'] },
  { k: 'chromotrope', name: 'Chromotrope (modified trichrome)', organisms: 'Microsporidia', note: 'Spore walls pinkish-red, about 1 micrometre, some with a belt-like stripe. Decolorized with acidified 90% ethanol.', src: ['st-dpdx-stain'] },
  { k: 'trichrome', name: 'Wheatley trichrome', organisms: 'Intestinal protozoa', note: 'Trophozoite cytoplasm blue-green, cysts more purple, nuclei and chromatoid bodies red, Charcot-Leyden crystals red, background green.', src: ['st-dpdx-stain'] },
  { k: 'lactophenol', name: 'Lactophenol cotton blue', organisms: 'Moulds from culture', note: 'A mount rather than a stain: hyphal septation, branching angle and the conidiophore and spore head are what is read.', src: ['st-dpdx-stain'] },
  { k: 'mucicarmine', name: 'Mucicarmine', organisms: 'Cryptococcus in tissue', note: 'Stains the capsule, which is what separates Cryptococcus from other small yeasts in a tissue section.', src: ['st-leica-stains'] },
  { k: 'warthin', name: 'Warthin-Starry silver', organisms: 'Helicobacter pylori and many others', note: 'A silver impregnation used when an organism will not Gram stain; it demonstrates "many varied microorganisms, not just H. Pylori".', src: ['st-leica-stains'] },
  { k: 'calcofluor', name: 'Calcofluor white', organisms: 'Microsporidia, Acanthamoeba, Pneumocystis, Dirofilaria', note: 'Brilliant blue-white fluorescence on a black background. A screening tool, not a species identification.', src: ['st-dpdx-stain'] },
];

function GalleryArt({ k }: { k: GalleryKey }) {
  const dark = k === 'auramine' || k === 'calcofluor' || k === 'india-ink';
  const bg = k === 'auramine' || k === 'calcofluor' ? 'hsl(230 25% 12%)' : k === 'india-ink' ? 'hsl(0 0% 20%)' : k === 'mod-afb' || k === 'trichrome' || k === 'chromotrope' ? 'hsl(145 30% 85%)' : 'hsl(40 25% 92%)';
  return (
    <svg viewBox="0 0 300 140" className="h-auto w-full" role="img" aria-label={`Line drawing of a ${k} field`}>
      <rect x={0} y={0} width={300} height={140} rx={10} fill={bg} />
      {k === 'india-ink' && [0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${70 + i * 85} 70)`}>
          <circle r={26} fill="hsl(0 0% 20%)" />
          <circle r={25} fill="hsl(0 0% 92%)" fillOpacity={0.9} />
          <circle r={11} fill="hsl(0 0% 35%)" />
          <circle cx={11} cy={-11} r={5.5} fill="hsl(0 0% 35%)" />
          <text y={40} textAnchor="middle" fontSize={8} fill="hsl(0 0% 90%)">capsular halo</text>
        </g>
      ))}
      {k === 'gms' && [0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${45 + (i % 3) * 90} ${45 + Math.floor(i / 3) * 55})`}>
          <path d="M-14,0 A14,14 0 1,1 14,0 A14,10 0 1,1 -14,0" fill="none" stroke="hsl(0 0% 12%)" strokeWidth={3.4} />
          <path d="M-5,-3 L5,3" stroke="hsl(0 0% 12%)" strokeWidth={2.6} />
        </g>
      ))}
      {k === 'auramine' && S.scatter(26, 290, 130, 41, 12).map((d, i) => (
        <rect key={i} x={d.x} y={d.y} width={11} height={2.4} rx={1.2} transform={`rotate(${d.a.toFixed(0)} ${d.x} ${d.y})`} fill="hsl(55 95% 62%)" />
      ))}
      {k === 'calcofluor' && S.scatter(30, 290, 130, 57, 12).map((d, i) => (
        <ellipse key={i} cx={d.x} cy={d.y} rx={3.4} ry={2.2} transform={`rotate(${d.a.toFixed(0)} ${d.x} ${d.y})`} fill="hsl(195 95% 72%)" />
      ))}
      {k === 'mod-afb' && [0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${50 + i * 50} ${i % 2 ? 90 : 50})`}>
          <circle r={i % 2 ? 15 : 10} fill={RED} fillOpacity={0.85} />
          <circle r={i % 2 ? 15 : 10} fill="none" stroke="hsl(0 0% 20%)" strokeOpacity={0.4} />
          <text y={i % 2 ? 29 : 23} textAnchor="middle" fontSize={7.5} fill="hsl(0 0% 20%)">{i % 2 ? 'Cyclospora 8-10 µm' : 'Crypto 4-6 µm'}</text>
        </g>
      ))}
      {k === 'chromotrope' && S.scatter(22, 290, 130, 71, 14).map((d, i) => (
        <g key={i} transform={`translate(${d.x} ${d.y}) rotate(${d.a.toFixed(0)})`}>
          <ellipse rx={5} ry={3} fill={PINK} />
          <line x1={-3} x2={3} y1={0} y2={0} stroke="hsl(0 0% 25%)" strokeWidth={0.8} />
        </g>
      ))}
      {k === 'trichrome' && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${60 + i * 80} 58)`}>
              <circle r={17} fill="hsl(175 35% 55%)" fillOpacity={0.8} stroke="hsl(0 0% 25%)" strokeOpacity={0.4} />
              <circle cx={-5} cy={-4} r={4} fill={RED} />
              <rect x={2} y={0} width={9} height={4} rx={2} fill={RED} />
            </g>
          ))}
          <path d="M40,112 L80,100 L120,112 L80,124 Z" fill={RED} fillOpacity={0.8} />
          <text x={128} y={116} fontSize={8} fill="hsl(0 0% 20%)">Charcot-Leyden crystal</text>
        </g>
      )}
      {k === 'lactophenol' && (
        <g stroke="hsl(215 70% 40%)" fill="none" strokeWidth={2}>
          <path d="M20,120 L150,120" />
          <path d="M60,120 L60,70 M100,120 L100,70" strokeDasharray="0" />
          <path d="M150,120 L150,60" />
          <circle cx={150} cy={50} r={11} fill="hsl(215 70% 40%)" fillOpacity={0.25} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={150 + Math.cos((i / 7) * Math.PI * 2) * 19} cy={50 + Math.sin((i / 7) * Math.PI * 2) * 19} r={3.4} fill="hsl(215 70% 40%)" fillOpacity={0.6} />)}
          <text x={176} y={46} fontSize={8} fill="currentColor" stroke="none" className="text-muted-foreground">conidial head</text>
          <text x={24} y={112} fontSize={8} fill="currentColor" stroke="none" className="text-muted-foreground">septate hyphae</text>
        </g>
      )}
      {k === 'mucicarmine' && [0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${60 + i * 60} 70)`}>
          <circle r={20} fill="hsl(340 55% 60%)" fillOpacity={0.45} />
          <circle r={9} fill="hsl(340 60% 45%)" />
        </g>
      ))}
      {k === 'warthin' && S.scatter(18, 290, 130, 97, 16).map((d, i) => (
        <path key={i} d={`M${d.x},${d.y} q6,-6 12,0 q6,6 12,0`} fill="none" stroke="hsl(32 60% 25%)" strokeWidth={2.2} transform={`rotate(${d.a.toFixed(0)} ${d.x} ${d.y})`} />
      ))}
      {dark && <text x={8} y={132} fontSize={8} fill="hsl(0 0% 85%)">dark-field preparation</text>}
    </svg>
  );
}

function SpecialGallery(): ReactElement {
  const [k, setK] = useState<GalleryKey>('india-ink');
  const g = GALLERY.find((x) => x.k === k) ?? GALLERY[0];
  return (
    <Frame id="special-gallery" title="Special stain gallery" sub="Tap a stain to see its field and what it is used for" src={['st-dpdx-stain', 'st-leica-stains', 'st-temfack2020', 'st-cmpt-afb']}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Stain">
        {GALLERY.map((x) => (
          <button key={x.k} type="button" aria-pressed={k === x.k} onClick={() => setK(x.k)}
            className={cn('rounded-xl border px-2.5 py-1.5 text-xs font-medium transition', k === x.k ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-3"><GalleryArt k={k} /></div>
      <div className="mt-3" aria-live="polite">
        <Verdict tone="info" title={`${g.name}: ${g.organisms}`}>{g.note}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Original line drawings, not photographs: they show the shape, arrangement and relative size a reader looks for.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 9. smear-grader ═══════════════════════════ */

const GRADER_PRESETS: { name: string; neut: number; squam: number; org: number }[] = [
  { name: 'Good sputum', neut: 40, squam: 4, org: 12 },
  { name: 'Saliva', neut: 6, squam: 38, org: 20 },
  { name: 'Borderline', neut: 14, squam: 14, org: 6 },
  { name: 'Purulent, no organisms', neut: 60, squam: 2, org: 0 },
];

function SmearGrader(): ReactElement {
  const [neut, setNeut] = useState(40);
  const [squam, setSquam] = useState(4);
  const [org, setOrg] = useState(12);
  const q = S.qScore(neut, squam);
  const v = S.qVerdict(q);
  const seed = neut * 13 + squam * 29 + org * 7 + 3;
  const lpNeut = useMemo(() => S.scatter(Math.min(60, neut), 140, 110, seed, 10), [neut, seed]);
  const lpSquam = useMemo(() => S.scatter(Math.min(24, squam), 140, 110, seed + 11, 22), [squam, seed]);
  const oilOrg = useMemo(() => S.scatter(Math.min(60, org), 140, 110, seed + 23, 10), [org, seed]);

  return (
    <Frame id="smear-grader" title="Specimen quality grader" sub="Low-power field for the cells, oil field for the organisms, then the report wording" src={['st-nair2002', 'st-martin1978', 'st-wslh-gram2021']}>
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Preset specimen">
        {GRADER_PRESETS.map((p) => (
          <button key={p.name} type="button" onClick={() => { setNeut(p.neut); setSquam(p.squam); setOrg(p.org); }}
            className="rounded-xl border px-2.5 py-1.5 text-xs font-medium transition hover:bg-muted">{p.name}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="Neutrophils per LPF" value={neut} min={0} max={100} step={1} onChange={setNeut} accent={BLUE} />
        <Slider label="Squamous cells per LPF" value={squam} min={0} max={100} step={1} onChange={setSquam} accent={GREEN} />
        <Slider label="Organisms per oil field" value={org} min={0} max={60} step={1} onChange={setOrg} accent={PURPLE} />
      </div>

      <svg viewBox="0 0 300 136" className="mt-3 h-auto w-full" role="img" aria-label={`Low-power field with ${neut} neutrophils and ${squam} squamous cells, oil field with ${org} organisms`}>
        <g className="text-muted-foreground">
          <text x={2} y={9} fontSize={9} fill="currentColor" className="font-semibold">Low power, 10x</text>
          <rect x={2} y={14} width={140} height={110} rx={8} fill="hsl(0 0% 50% / .06)" stroke="currentColor" strokeOpacity={0.25} />
          {lpSquam.map((d, i) => (
            <polygon key={`s${i}`} points="-15,-8 2,-12 15,-5 12,9 -6,11 -15,3" transform={`translate(${2 + d.x} ${14 + d.y}) rotate(${d.a.toFixed(0)})`} fill={GREEN} fillOpacity={0.16} stroke={GREEN} strokeOpacity={0.55} />
          ))}
          {lpNeut.map((d, i) => <circle key={`n${i}`} cx={2 + d.x} cy={14 + d.y} r={2.6} fill={BLUE} fillOpacity={0.7} />)}
          <text x={6} y={132} fontSize={8} fill="currentColor">Blue dots neutrophils, outlined plates squamous cells</text>
          <text x={160} y={9} fontSize={9} fill="currentColor" className="font-semibold">Oil immersion, 100x</text>
          <rect x={160} y={14} width={138} height={110} rx={8} fill="hsl(0 0% 50% / .06)" stroke="currentColor" strokeOpacity={0.25} />
          {oilOrg.map((d, i) => (
            <g key={`o${i}`} transform={`translate(${160 + d.x} ${14 + d.y})`}>
              {[0, 1, 2, 3].map((j) => <circle key={j} cx={(j % 2) * 3.6} cy={Math.floor(j / 2) * 3.6} r={1.8} fill={PURPLE} />)}
            </g>
          ))}
          {org === 0 && <text x={196} y={72} fontSize={9} fill="currentColor">no organisms seen</text>}
          <text x={164} y={132} fontSize={8} fill="currentColor">Organism quantity read over 20-40 fields</text>
        </g>
      </svg>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Neutrophil points" value={`+${S.neutrophilPoints(neut)}`} />
        <Stat label="Squamous points" value={S.squamousPoints(squam)} />
        <Stat label="Q score" value={q} tone={q >= 1 ? GREEN : RED} />
      </div>

      <div className="mt-3">
        <Verdict tone={q >= 1 ? 'ok' : q === 0 ? 'warn' : 'stop'} title={v.label}>
          {q >= 1
            ? `Accept for culture. ${neut} neutrophils and ${squam} squamous cells per low-power field give a Q score of ${q}, at or above the acceptance cut-off of 1.${org === 0 ? ' No organisms were seen despite the inflammatory response: ask for an acid-fast stain, a fungal stain or a molecular test rather than closing the smear.' : ''}`
            : `Do not culture as a lower-respiratory specimen. With ${squam} squamous cells per low-power field the culture would describe oral flora; Martin and colleagues showed that fewer than 10 squamous cells per field marked the specimens whose cultures grew only one to four species. Report the counts and request a fresh specimen.`}
        </Verdict>
      </div>

      <div className="mt-3 rounded-xl border bg-muted/50 p-3 font-mono text-xs leading-relaxed" aria-live="polite">
        <div className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Preliminary report wording</div>
        <div>SPECIMEN QUALITY: {neut} WBC/LPF, {squam} SQUAMOUS EPITHELIAL CELLS/LPF, Q SCORE {q}</div>
        <div>STATUS: {q >= 1 ? 'ACCEPTABLE FOR CULTURE' : q === 0 ? 'BORDERLINE, INTERPRET WITH CARE' : 'NOT SUITABLE, REPEAT SPECIMEN REQUESTED'}</div>
        <div>ORGANISMS: {org === 0 ? 'NO ORGANISMS SEEN' : `${exampleQuant(org).toUpperCase()} (example laboratory scale)`}</div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Nair and others state the component ranges as 0 to +3 for neutrophils and -3 to 0 for squamous cells per low-power field with a cut-off of 1; the band boundaries used here are this app&apos;s explicit reading of those ranges.</p>
    </Frame>
  );
}

/* ═══════════════════════════ 10. nugent-lab ═══════════════════════════ */

const MORPH_Q = ['0 (none)', '1+ (<1/field)', '2+ (1-4/field)', '3+ (5-30/field)', '4+ (>30/field)'];

function NugentLab(): ReactElement {
  const [lacto, setLacto] = useState(4);
  const [gard, setGard] = useState(0);
  const [curved, setCurved] = useState(0);
  const [amsel, setAmsel] = useState({ discharge: false, clue: false, ph: false, whiff: false });
  const total = S.nugentTotal(lacto, gard, curved);
  const band = S.nugentBand(total);
  const amselCount = Object.values(amsel).filter(Boolean).length;
  const seed = lacto * 17 + gard * 41 + curved * 71 + 5;
  const lactoCells = useMemo(() => S.scatter([0, 2, 6, 16, 34][lacto] ?? 0, 290, 110, seed, 12), [lacto, seed]);
  const gardCells = useMemo(() => S.scatter([0, 3, 10, 26, 48][gard] ?? 0, 290, 110, seed + 13, 10), [gard, seed]);
  const curvedCells = useMemo(() => S.scatter([0, 2, 5, 12, 22][curved] ?? 0, 290, 110, seed + 29, 14), [curved, seed]);

  return (
    <Frame id="nugent-lab" title="Nugent scoring bench" sub="Three morphotypes, a weighted total, and the Amsel criteria beside it" src={['st-nugent1991', 'st-cdc-bv', 'st-amsel1983']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="Lactobacillus morphotypes" value={lacto} min={0} max={4} step={1} onChange={setLacto} hint={MORPH_Q[lacto]} accent={PURPLE} />
        <Slider label="Gardnerella / Bacteroides morphotypes" value={gard} min={0} max={4} step={1} onChange={setGard} hint={MORPH_Q[gard]} accent={PINK} />
        <Slider label="Curved Gram-variable rods" value={curved} min={0} max={4} step={1} onChange={setCurved} hint={MORPH_Q[curved]} accent={BLUE} />
      </div>

      <svg viewBox="0 0 300 120" className="mt-3 h-auto w-full" role="img" aria-label={`Vaginal smear with lactobacillus ${lacto}+, Gardnerella ${gard}+, curved rods ${curved}+`}>
        <rect x={0} y={0} width={300} height={120} rx={10} fill="hsl(0 0% 50% / .06)" />
        {/* epithelial cell background, with clue-cell stippling when Gardnerella is heavy */}
        {[0, 1, 2].map((i) => (
          <polygon key={`e${i}`} points="-30,-16 6,-24 32,-10 26,18 -12,22 -32,6" transform={`translate(${60 + i * 92} ${60}) rotate(${i * 23})`} fill="hsl(145 30% 50%)" fillOpacity={0.1} stroke="hsl(145 30% 45%)" strokeOpacity={0.4} />
        ))}
        {lactoCells.map((d, i) => (
          <rect key={`l${i}`} x={d.x * 0.97} y={d.y} width={12} height={3.2} rx={1.6} transform={`rotate(${d.a.toFixed(0)} ${d.x * 0.97} ${d.y})`} fill={PURPLE} />
        ))}
        {gardCells.map((d, i) => (
          <ellipse key={`g${i}`} cx={d.x * 0.97} cy={d.y} rx={2.1} ry={1.5} transform={`rotate(${d.a.toFixed(0)} ${d.x * 0.97} ${d.y})`} fill={PINK} />
        ))}
        {curvedCells.map((d, i) => (
          <path key={`c${i}`} d={`M${d.x * 0.97},${d.y} q5,-5 10,0`} fill="none" stroke={BLUE} strokeWidth={2} transform={`rotate(${d.a.toFixed(0)} ${d.x * 0.97} ${d.y})`} />
        ))}
      </svg>
      <p className="mt-1 text-xs text-muted-foreground">Long purple rods: lactobacilli. Small pink coccobacilli: Gardnerella and Bacteroides morphotypes. Blue arcs: curved Gram-variable rods. Pale plates: epithelial cells.</p>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Nugent component scores</caption>
          <thead className="text-muted-foreground"><tr><th className="py-1 pr-2 font-medium">Morphotype</th><th className="py-1 pr-2 font-medium">Quantity</th><th className="py-1 pr-2 font-medium">Points</th><th className="py-1 font-medium">Direction</th></tr></thead>
          <tbody>
            <tr className="border-t"><td className="py-1 pr-2">Lactobacilli</td><td className="py-1 pr-2">{MORPH_Q[lacto]}</td><td className="py-1 pr-2 font-semibold tabular-nums">{S.nugentLacto(lacto)}</td><td className="py-1">Inverse: more lactobacilli, fewer points</td></tr>
            <tr className="border-t"><td className="py-1 pr-2">Gardnerella / Bacteroides</td><td className="py-1 pr-2">{MORPH_Q[gard]}</td><td className="py-1 pr-2 font-semibold tabular-nums">{S.nugentGardnerella(gard)}</td><td className="py-1">Direct, 0 to 4</td></tr>
            <tr className="border-t"><td className="py-1 pr-2">Curved Gram-variable rods</td><td className="py-1 pr-2">{MORPH_Q[curved]}</td><td className="py-1 pr-2 font-semibold tabular-nums">{S.nugentCurved(curved)}</td><td className="py-1">Weighted most per cell, maximum 2</td></tr>
            <tr className="border-t bg-muted/40"><td className="py-1 pr-2 font-semibold">Total</td><td className="py-1 pr-2" /><td className="py-1 pr-2 font-bold tabular-nums">{total}</td><td className="py-1">Gram-positive cocci are not scored</td></tr>
          </tbody>
        </table>
      </div>

      <svg viewBox="0 0 300 42" className="mt-3 h-auto w-full" role="img" aria-label={`Nugent total ${total} of 10`}>
        <rect x={10} y={12} width={84} height={14} rx={4} fill={GREEN} fillOpacity={0.3} />
        <rect x={94} y={12} width={84} height={14} rx={0} fill="hsl(45 85% 50%)" fillOpacity={0.3} />
        <rect x={178} y={12} width={112} height={14} rx={4} fill={PINK} fillOpacity={0.3} />
        <text x={52} y={38} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">0-3 normal</text>
        <text x={136} y={38} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">4-6 intermediate</text>
        <text x={234} y={38} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">7-10 bacterial vaginosis</text>
        <line x1={10 + total * 28} x2={10 + total * 28} y1={6} y2={30} stroke="currentColor" strokeWidth={2.4} />
        <circle cx={10 + total * 28} cy={6} r={3.6} fill="currentColor" />
      </svg>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border p-2.5">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Amsel criteria: at least 3 of 4</div>
          <div className="space-y-1.5">
            <Toggle label="Homogeneous thin discharge coating the walls" on={amsel.discharge} onChange={(x) => setAmsel({ ...amsel, discharge: x })} />
            <Toggle label="Clue cells on microscopy" on={amsel.clue} onChange={(x) => setAmsel({ ...amsel, clue: x })} hint="CDC defines these without a percentage threshold" />
            <Toggle label="Vaginal fluid pH above 4.5" on={amsel.ph} onChange={(x) => setAmsel({ ...amsel, ph: x })} />
            <Toggle label="Fishy odour before or after 10% KOH" on={amsel.whiff} onChange={(x) => setAmsel({ ...amsel, whiff: x })} />
          </div>
          <div className="mt-2 text-sm font-semibold">{amselCount} of 4 met: {amselCount >= 3 ? 'criteria satisfied' : 'criteria not satisfied'}</div>
        </div>
        <Verdict tone={band.band === 'bv' ? 'stop' : band.band === 'intermediate' ? 'warn' : 'ok'} title={`Nugent ${total}: ${band.label}`}>
          <p>Vaginal Gram stain is &quot;the reference standard laboratory method for diagnosing BV&quot;, and the score is reproducible because Nugent kept only the morphotypes two centres agreed on: curved rods (r = 0.85) and small Gram-variable rods (r = 0.74) in, Gram-positive cocci (r = 0.23) out. The standardized score reached r = 0.82 between centres against 0.61 for the Spiegel criteria.</p>
          {amselCount >= 3 !== (band.band === 'bv') && <p className="mt-1"><b>Discordant.</b> Clinical Amsel criteria and the laboratory score do not have to agree; report the score, state the morphotype counts, and let the clinician weigh them together.</p>}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 11. smear-vs-culture ═══════════════════════════ */

function SmearVsCulture(): ReactElement {
  return (
    <Sorter
      id="smear-vs-culture"
      title="When smear and culture disagree"
      sub="Read the pair, name the mechanism, then the next step"
      src={['st-nair2002', 'st-tunkel2004', 'st-idsa-vap2016', 'st-cdc-tbdx']}
      buckets={[
        { id: 'fastidious', label: 'Fastidious or anaerobic organism', hue: 265, hint: 'Seen but not recovered on the media used' },
        { id: 'treated', label: 'Prior antibiotics or non-viable organisms', hue: 2, hint: 'Visible but dead' },
        { id: 'belowthreshold', label: 'Load below the smear threshold', hue: 200, hint: 'Grew, never visible' },
        { id: 'contaminant', label: 'Contamination at collection or plating', hue: 140, hint: 'Grew, no host response' },
      ]}
      items={[
        { text: 'Deep wound: many neutrophils and many Gram-negative rods on smear; 48 h of aerobic and anaerobic culture is sterile. The patient had 5 days of piperacillin-tazobactam.', bucket: 'treated', why: 'Visible but non-viable organisms are the classic treated-specimen pattern. Report the discordance, extend incubation, and consider a molecular test; do not reinterpret the smear as an error.' },
        { text: 'CSF: no organisms on a cytospin smear; culture grows Streptococcus pneumoniae. CSF white cells 140/microlitre.', bucket: 'belowthreshold', why: 'Below 10^3 CFU/mL only 25% of smears are positive. The low cell count fits a low bacterial concentration, and the smear simply never crossed its threshold.' },
        { text: 'Bronchoalveolar lavage: smear shows no organisms and no neutrophils; culture grows 300 CFU/mL of coagulase-negative staphylococci.', bucket: 'contaminant', why: 'No inflammatory response, a skin organism and a count far below the 10^4 CFU/mL lavage threshold: this is collection or plating contamination, and the report should say so.' },
        { text: 'Pleural fluid: smear shows Gram-positive cocci in chains with abundant neutrophils; routine aerobic plates grow nothing after 48 h.', bucket: 'fastidious', why: 'Anaerobic and microaerophilic streptococci are seen on the smear and missed on aerobic media. Set up anaerobic and enriched plates and extend incubation before calling the smear wrong.' },
        { text: 'Sputum: abundant neutrophils, no organisms on Gram stain; acid-fast smear negative; molecular assay detects M. tuberculosis complex and culture grows it at 3 weeks.', bucket: 'belowthreshold', why: 'The smear threshold is 10^4-10^5 bacilli/mL and the molecular limit of detection is about 15.6 CFU/mL. Nothing disagreed: the load sat in the 3.3 log10 gap between them.' },
        { text: 'Blood culture bottle: smear shows Gram-positive rods in palisades; subculture grows nothing aerobically at 24 h, then grows at 72 h on an anaerobic plate.', bucket: 'fastidious', why: 'Cutibacterium acnes is slow and anaerobic. The smear was right and the first plate was the wrong atmosphere, which is why the morphotype should drive the media.' },
        { text: 'Urine: no organisms on an uncentrifuged smear; culture grows 10^3 CFU/mL of mixed flora from a mid-stream specimen.', bucket: 'contaminant', why: 'At least two organisms per oil field predicts significant bacteriuria at 96% sensitivity, so a blank smear with mixed low-count growth is a collection problem rather than infection.' },
        { text: 'Joint fluid: smear shows Gram-negative diplococci inside neutrophils; culture on blood agar grows nothing. No prior antibiotics.', bucket: 'fastidious', why: 'Neisseria needs chocolate agar and an enriched carbon dioxide atmosphere, and is lost on blood agar alone. The media list, not the smear, is at fault.' },
      ]}
    />
  );
}

/* ═══════════════════════════ 12. csf-smear ═══════════════════════════ */

const CSF_ORGS = ['Streptococcus pneumoniae', 'Haemophilus influenzae', 'Neisseria meningitidis', 'Aerobic Gram-negative bacilli', 'Listeria monocytogenes'] as const;

function CsfSmear(): ReactElement {
  const [wbc, setWbc] = useState(820);
  const [pmn, setPmn] = useState(86);
  const [protein, setProtein] = useState(1.8);
  const [glucoseRatio, setGlucoseRatio] = useState(0.25);
  const [logCfu, setLogCfu] = useState(4);
  const [org, setOrg] = useState<typeof CSF_ORGS[number]>('Streptococcus pneumoniae');
  const [abx, setAbx] = useState(false);

  const cfu = Math.pow(10, logCfu);
  const loadSens = S.csfSmearSensitivity(cfu);
  const orgBase = S.CSF_YIELD[org] ?? 0.6;
  const orgSens = abx ? S.csfYieldAfterAntibiotics(orgBase) : orgBase;
  const perField = S.bacilliPerField(cfu, 1000) * 6; // cytospin concentrates the deposit
  const seed = Math.round(logCfu * 10) + wbc;
  const bugs = useMemo(() => S.scatter(Math.min(40, perField * 8), 290, 96, seed, 10), [perField, seed]);
  const cells = useMemo(() => S.scatter(Math.min(40, Math.round(wbc / 25)), 290, 96, seed + 7, 12), [wbc, seed]);

  const pattern =
    pmn >= 60 && glucoseRatio < 0.4
      ? { tone: 'stop' as const, name: 'Bacterial pattern', detail: 'Neutrophil predominance with a low cerebrospinal fluid to blood glucose ratio and raised protein.' }
      : pmn < 50 && glucoseRatio >= 0.4 && protein < 1
        ? { tone: 'info' as const, name: 'Viral pattern', detail: 'Lymphocyte predominance, normal glucose ratio, modest protein rise.' }
        : pmn < 50 && glucoseRatio < 0.4
          ? { tone: 'warn' as const, name: 'Tuberculous or fungal pattern', detail: 'Lymphocyte predominance with low glucose and high protein. Acid-fast stain, mycobacterial culture, cryptococcal antigen and a molecular panel.' }
          : { tone: 'warn' as const, name: 'Mixed or early pattern', detail: 'The cell differential and chemistry do not settle into one pattern; treat the smear and culture as the deciding tests.' };

  const next =
    pattern.name === 'Tuberculous or fungal pattern'
      ? 'Cryptococcal antigen on CSF (pooled sensitivity and specificity about 99.5%), acid-fast stain and mycobacterial culture, plus a molecular meningitis panel.'
      : pattern.name === 'Bacterial pattern'
        ? 'Telephone the smear result, culture with susceptibility, and a molecular panel if the smear is negative.'
        : 'Viral nucleic acid testing, with bacterial culture held until it is negative.';

  return (
    <Frame id="csf-smear" title="Cerebrospinal fluid: chemistry, smear and what follows" sub="Cell count and chemistry give the pattern; the load gives the smear its ceiling" src={['st-lascolea1984', 'st-tunkel2004', 'st-temfack2020']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="CSF white cells" value={wbc} min={0} max={5000} step={10} unit="/µL" onChange={setWbc} accent={BLUE} />
        <Slider label="Neutrophils" value={pmn} min={0} max={100} step={1} unit="%" onChange={setPmn} accent={PINK} />
        <Slider label="CSF protein" value={protein} min={0.1} max={6} step={0.1} unit=" g/L" onChange={setProtein} accent={GREEN} />
        <Slider label="CSF : blood glucose ratio" value={glucoseRatio} min={0.05} max={0.9} step={0.05} onChange={setGlucoseRatio} accent={PURPLE} />
        <Slider label="Bacterial concentration" value={logCfu} min={1} max={8} step={0.1} unit=" log10 CFU/mL" onChange={setLogCfu} hint={`${cfu.toExponential(1)} CFU/mL`} accent={RED} />
        <Segmented label="Organism, if known" value={org} options={CSF_ORGS.map((o) => ({ v: o, l: o.split(' ')[0] }))} onChange={setOrg} />
      </div>
      <div className="mt-2"><Toggle label="Antibiotics given before the lumbar puncture" on={abx} onChange={setAbx} hint="Lowers Gram stain yield by about 20 percentage points" /></div>

      <svg viewBox="0 0 300 106" className="mt-3 h-auto w-full" role="img" aria-label={`Cytospin Gram field with about ${Math.min(40, Math.round(perField * 8))} organisms and ${Math.min(40, Math.round(wbc / 25))} leukocytes`}>
        <rect x={0} y={0} width={300} height={106} rx={10} fill="hsl(0 0% 50% / .06)" />
        {cells.map((d, i) => (
          <g key={`w${i}`} transform={`translate(${d.x} ${d.y})`}>
            <circle r={5.6} fill={PINK} fillOpacity={0.1} stroke={PINK} strokeOpacity={0.3} />
            {[0, 1, 2].map((k) => <circle key={k} cx={Math.cos(k * 2.1 + d.a) * 2.4} cy={Math.sin(k * 2.1 + d.a) * 2.4} r={1.9} fill={PINK} fillOpacity={pmn / 140 + 0.25} />)}
          </g>
        ))}
        {bugs.map((d, i) => (
          org === 'Aerobic Gram-negative bacilli'
            ? <rect key={`b${i}`} x={d.x} y={d.y} width={7} height={2.4} rx={1.2} transform={`rotate(${d.a.toFixed(0)} ${d.x} ${d.y})`} fill={PINK} />
            : org === 'Neisseria meningitidis'
              ? <g key={`b${i}`} transform={`translate(${d.x} ${d.y})`}><circle cx={-1.8} r={1.9} fill={PINK} /><circle cx={1.8} r={1.9} fill={PINK} /></g>
              : org === 'Listeria monocytogenes'
                ? <rect key={`b${i}`} x={d.x} y={d.y} width={5.4} height={2.4} rx={1.2} transform={`rotate(${d.a.toFixed(0)} ${d.x} ${d.y})`} fill={PURPLE} />
                : <g key={`b${i}`} transform={`translate(${d.x} ${d.y}) rotate(${d.a.toFixed(0)})`}><ellipse cx={-2} rx={2.2} ry={1.8} fill={PURPLE} /><ellipse cx={2} rx={2.2} ry={1.8} fill={PURPLE} /></g>
        ))}
        {perField < 0.02 && <text x={100} y={56} fontSize={10} fill="currentColor" className="text-muted-foreground">no organisms seen</text>}
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Smear positivity by load" value={`${Math.round(loadSens * 100)}%`} tone={loadSens >= 0.9 ? GREEN : RED} />
        <Stat label={`Yield for ${org.split(' ')[0]}`} value={`${Math.round(orgSens * 100)}%`} tone={orgSens >= 0.75 ? GREEN : RED} />
        <Stat label="Overall Gram stain yield" value="60-90%" />
        <Stat label="Specificity" value="at least 97%" />
      </div>

      <div className="mt-3 space-y-2">
        <Verdict tone={pattern.tone} title={pattern.name}>{pattern.detail}</Verdict>
        <Verdict tone={loadSens >= 0.9 ? 'ok' : 'warn'} title={`At ${cfu.toExponential(1)} CFU/mL about ${Math.round(loadSens * 100)}% of smears are positive`}>
          <p>La Scolea and Dryja measured 25% positivity at or below 10^3 CFU/mL, 60% from 10^3 to 10^5, and 97% above 10^5 in 2031 consecutive paediatric specimens, with cell count correlating with bacterial concentration (P &lt; 0.01). Cytospin concentration exists to push a low-load specimen over that threshold.</p>
          <p className="mt-1">Organism matters too: 90% for pneumococcus, 86% for H. influenzae, 75% for meningococcus, 50% for aerobic Gram-negative bacilli and about one third for Listeria. {abx ? 'Prior antibiotics take about 20 percentage points off that figure, which is why the number above is lower.' : 'Prior antibiotics would take about 20 percentage points off.'}</p>
          <p className="mt-1"><b>Next test.</b> {next}</p>
        </Verdict>
      </div>
    </Frame>
  );
}

export const TOOLS_STAIN: Record<string, () => ReactElement> = {
  'gram-bench': () => <GramBench />,
  'gram-field': () => <GramField />,
  'gram-report': () => <GramReport />,
  'morph-tree': () => <MorphTree />,
  'afb-reader': () => <AfbReader />,
  'smear-limit': () => <SmearLimit />,
  'stain-picker': () => <StainPicker />,
  'special-gallery': () => <SpecialGallery />,
  'smear-grader': () => <SmearGrader />,
  'nugent-lab': () => <NugentLab />,
  'smear-vs-culture': () => <SmearVsCulture />,
  'csf-smear': () => <CsfSmear />,
};
