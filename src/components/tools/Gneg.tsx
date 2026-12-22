/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { Frame, Stat } from './Frame';
import { Tree } from './Kit';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import {
  anaerobeGroup, bileHalo, cdiffDecision, cfuPerGram, cfuPerMl, haemophilusFactors, lactosePink,
  scatterColonies, swarmRadius, swarmWaves, zoneCategory, CIP_ENTERO, TISSUE_SIGNIFICANT, type Lac,
} from '@/lib/clinical/gneg';

/* ───────────────────────────────────────── shared drawing bits */

function PlateRim({ cx, cy, r, label }: { cx: number; cy: number; r: number; label?: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} className="text-muted-foreground" fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} />
      <circle cx={cx} cy={cy} r={r - 4} className="text-muted-foreground" fill="none" stroke="currentColor" strokeOpacity={0.2} />
      {label && <text x={cx} y={cy + r + 14} textAnchor="middle" fontSize={10} fill="currentColor" className="text-muted-foreground">{label}</text>}
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b py-1 last:border-0">
      <span className="text-xs text-muted-foreground">{k}</span>
      <span className="text-right text-sm font-medium">{v}</span>
    </div>
  );
}

/* ═══════════════════════════ 1. MacConkey laboratory */

const LAC: Record<Lac, { label: string; organisms: string; hue: number }> = {
  strong: { label: 'Strong fermenter', organisms: 'E. coli, Klebsiella, Enterobacter', hue: 340 },
  late: { label: 'Late fermenter', organisms: 'Shigella sonnei, Citrobacter, some Serratia', hue: 350 },
  none: { label: 'Non-fermenter of lactose', organisms: 'Salmonella, Proteus, Shigella flexneri, Pseudomonas', hue: 45 },
};

function MacConkeyLab(): ReactElement {
  const [kind, setKind] = useState<Lac>('strong');
  const [hour, setHour] = useState(18);
  const [medium, setMedium] = useState<'mac' | 'emb' | 'hek'>('mac');

  const pink = lactosePink(hour, kind);
  const halo = bileHalo(hour, kind);
  const colonies = useMemo(() => scatterColonies(kind === 'strong' ? 11 : kind === 'late' ? 23 : 37, 26, 70, 70, 58, 2.2, 3.6), [kind]);

  const look = (() => {
    if (medium === 'mac') {
      if (kind === 'none') return { fill: 'hsl(45 60% 88%)', stroke: 'hsl(45 40% 55%)', text: 'Colourless to straw, no halo' };
      const l = 92 - pink * 42;
      return { fill: `hsl(${LAC[kind].hue} 75% ${l}%)`, stroke: `hsl(${LAC[kind].hue} 60% ${Math.max(28, l - 22)}%)`, text: pink > 0.6 ? 'Deep pink' : pink > 0.2 ? 'Faint pink' : 'Still colourless' };
    }
    if (medium === 'emb') {
      if (kind === 'strong') return { fill: 'hsl(265 35% 28%)', stroke: 'hsl(140 60% 45%)', text: 'Dark, with a green metallic sheen in E. coli' };
      if (kind === 'late') return { fill: 'hsl(300 20% 60%)', stroke: 'hsl(300 20% 40%)', text: 'Mauve, no sheen' };
      return { fill: 'hsl(300 10% 92%)', stroke: 'hsl(300 10% 60%)', text: 'Translucent and colourless' };
    }
    if (kind === 'none') return { fill: 'hsl(140 30% 60%)', stroke: 'hsl(140 40% 30%)', text: 'Blue-green; black centre if H2S positive' };
    return { fill: 'hsl(30 70% 65%)', stroke: 'hsl(30 60% 40%)', text: 'Yellow to salmon (acid from lactose or sucrose)' };
  })();

  const h2s = kind === 'none';

  return (
    <Frame id="maconkey-lab" title="MacConkey laboratory" sub="Set the organism's lactose use and the read hour, then compare the same organism on EMB and Hektoen." src={['gn-bam-mac', 'gn-janda2021']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <svg viewBox="0 0 140 156" className="h-auto w-full" role="img" aria-label={`Plate at ${hour} hours: ${look.text}`}>
            <PlateRim cx={70} cy={70} r={62} label={medium === 'mac' ? 'MacConkey agar' : medium === 'emb' ? 'Eosin methylene blue' : 'Hektoen enteric'} />
            <circle cx={70} cy={70} r={58} fill={medium === 'mac' ? 'hsl(10 35% 93%)' : medium === 'emb' ? 'hsl(300 25% 88%)' : 'hsl(140 25% 85%)'} fillOpacity={0.75} />
            {colonies.map((c, i) => (
              <g key={i}>
                {halo > 0 && medium === 'mac' && <circle cx={c.x} cy={c.y} r={c.r + halo} fill="hsl(10 25% 70%)" fillOpacity={0.45} />}
                <circle cx={c.x} cy={c.y} r={c.r} fill={look.fill} stroke={look.stroke} strokeWidth={0.6} />
                {h2s && medium === 'hek' && <circle cx={c.x} cy={c.y} r={c.r * 0.5} fill="hsl(0 0% 12%)" />}
              </g>
            ))}
            <text x={70} y={148} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{hour} h, 35 °C, air</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented value={kind} label="Lactose use" options={[{ v: 'strong' as Lac, l: 'Strong' }, { v: 'late' as Lac, l: 'Late' }, { v: 'none' as Lac, l: 'None' }]} onChange={setKind} />
          <Slider label="Read at" value={hour} min={6} max={72} step={2} unit=" h" onChange={setHour} hint="Laboratories read at 18 to 24 h; a 48 h read is where late fermenters change the answer." />
          <Segmented value={medium} label="Medium" options={[{ v: 'mac' as const, l: 'MacConkey' }, { v: 'emb' as const, l: 'EMB' }, { v: 'hek' as const, l: 'Hektoen' }]} onChange={setMedium} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Colony" value={look.text} />
            <Stat label="Bile halo" value={halo > 0.3 ? `${halo.toFixed(1)} mm` : 'none'} />
          </div>
        </div>
      </div>
      <Verdict tone={kind === 'late' && hour >= 40 ? 'warn' : 'info'} title={`${LAC[kind].label}: ${look.text}`}>
        <p>{LAC[kind].organisms}.</p>
        <p className="mt-1">
          MacConkey is selective through crystal violet 0.001 g/L and bile salts 1.5 g/L, which stop Gram positives, and differential through lactose 10 g/L with neutral red: acid from lactose drops the pH below the indicator change point and the colony turns pink. A strong fermenter acidifies enough to precipitate the bile salts, which is the cloudy halo.
        </p>
        {kind === 'late' && hour >= 40 && <p className="mt-1 font-medium">This is the trap. At 24 h this colony was colourless; by {hour} h it reads pink. Shigella sonnei behaves exactly like this, so a late read can hide an enteric pathogen.</p>}
        {medium === 'emb' && <p className="mt-1">On eosin methylene blue the dyes do both jobs: strong fermenters take up the dye complex and E. coli shows the green metallic sheen.</p>}
        {medium === 'hek' && <p className="mt-1">Hektoen uses bile salts plus two indicators and ferric ammonium citrate: lactose or sucrose fermenters go yellow-salmon, non-fermenters stay blue-green, and H2S producers (Salmonella, Citrobacter freundii, Proteus) drop a black centre. Black centres do not distinguish Salmonella from Citrobacter.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 2. Enterobacterales identification walker (showpiece) */

type TubeKind = 'indole' | 'urease' | 'citrate' | 'motility' | 'tsi' | 'pad';

function Tube({ kind, positive }: { kind: TubeKind; positive: boolean }) {
  const colour: Record<TubeKind, [string, string]> = {
    indole: ['hsl(50 60% 85%)', 'hsl(355 70% 50%)'],
    urease: ['hsl(40 70% 80%)', 'hsl(330 65% 60%)'],
    citrate: ['hsl(100 45% 70%)', 'hsl(215 70% 55%)'],
    motility: ['hsl(45 25% 88%)', 'hsl(45 25% 88%)'],
    tsi: ['hsl(355 60% 65%)', 'hsl(45 80% 60%)'],
    pad: ['hsl(45 25% 88%)', 'hsl(120 55% 40%)'],
  };
  const [neg, pos] = colour[kind];
  const fill = positive ? pos : neg;
  const name: Record<TubeKind, string> = { indole: 'Indole', urease: 'Urease', citrate: 'Citrate', motility: 'Motility', tsi: 'TSI', pad: 'PAD' };
  return (
    <svg viewBox="0 0 34 92" className="h-auto w-full" role="img" aria-label={`${name[kind]} tube, ${positive ? 'positive' : 'negative'}`}>
      <path d="M8 6 h18 v66 a9 9 0 0 1 -18 0 Z" fill={kind === 'tsi' ? 'hsl(355 60% 65%)' : fill} className="text-muted-foreground" stroke="currentColor" strokeOpacity={0.5} />
      {kind === 'indole' && positive && <rect x={8} y={6} width={18} height={10} fill={pos} />}
      {kind === 'tsi' && <path d="M8 6 h18 v22 h-18 Z" fill={positive ? 'hsl(45 80% 60%)' : 'hsl(250 35% 70%)'} />}
      {kind === 'tsi' && positive && <circle cx={17} cy={62} r={6} fill="hsl(0 0% 12%)" />}
      {kind === 'motility' && (
        positive
          ? <ellipse cx={17} cy={44} rx={8} ry={26} fill="hsl(200 45% 70%)" fillOpacity={0.75} />
          : <rect x={16} y={18} width={2} height={52} fill="hsl(200 45% 55%)" />
      )}
      {kind === 'pad' && positive && <rect x={8} y={6} width={18} height={12} fill={pos} />}
      <text x={17} y={88} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">{name[kind]}</text>
    </svg>
  );
}

interface Step { q: string; help: string; hours: number; opts: { l: string; keep: string[]; tube?: { kind: TubeKind; positive: boolean }; why: string }[] }

const ORGS = ['E. coli', 'Klebsiella pneumoniae', 'Klebsiella oxytoca', 'Enterobacter cloacae', 'Citrobacter freundii', 'Serratia marcescens', 'Proteus mirabilis', 'Morganella morganii', 'Salmonella enterica', 'Shigella sonnei', 'Yersinia enterocolitica'];

const STEPS: Step[] = [
  {
    q: 'Oxidase on a colony from a non-selective plate', help: 'Reagent strip read within 10 s. This is the test that keeps you inside Enterobacterales.', hours: 0,
    opts: [
      { l: 'Negative', keep: ORGS, why: 'Enterobacterales are oxidase negative. Pseudomonas, Aeromonas, Vibrio, Plesiomonas and Campylobacter are all positive, so a negative result keeps the whole order in play and removes them.' },
      { l: 'Positive', keep: [], why: 'Oxidase positive takes you out of this topic entirely: think Pseudomonas and the other non-fermenters, or Vibrio, Aeromonas and Plesiomonas on a stool plate.' },
    ],
  },
  {
    q: 'Lactose on MacConkey at 24 h', help: 'Pink with a bile halo, faintly pink, or colourless.', hours: 18,
    opts: [
      { l: 'Pink with a halo', keep: ['E. coli', 'Klebsiella pneumoniae', 'Klebsiella oxytoca', 'Enterobacter cloacae', 'Citrobacter freundii'], why: 'A strong lactose fermenter acidifies enough to precipitate the bile salts. That is E. coli, the klebsiellae, Enterobacter and most Citrobacter.' },
      { l: 'Colourless at 24 h', keep: ['Serratia marcescens', 'Proteus mirabilis', 'Morganella morganii', 'Salmonella enterica', 'Shigella sonnei', 'Yersinia enterocolitica'], why: 'Colourless at 24 h covers true non-fermenters of lactose and the late fermenters. Read the same plate again at 48 h before you call it.' },
    ],
  },
  {
    q: 'Indole from tryptone broth with Kovac reagent', help: 'A red ring at the surface within seconds of adding the reagent.', hours: 18,
    opts: [
      { l: 'Positive (red ring)', keep: ['E. coli', 'Klebsiella oxytoca', 'Morganella morganii'], tube: { kind: 'indole', positive: true }, why: 'Tryptophanase splits tryptophan to indole, which Kovac reagent turns red. E. coli and K. oxytoca are positive; K. pneumoniae is not, and that single reaction separates the two klebsiellae.' },
      { l: 'Negative', keep: ['Klebsiella pneumoniae', 'Enterobacter cloacae', 'Citrobacter freundii', 'Serratia marcescens', 'Proteus mirabilis', 'Salmonella enterica', 'Shigella sonnei', 'Yersinia enterocolitica'], tube: { kind: 'indole', positive: false }, why: 'No tryptophanase. K. pneumoniae, Enterobacter, Serratia, Salmonella, Shigella and Proteus mirabilis sit here.' },
    ],
  },
  {
    q: 'Urease on a Christensen slant', help: 'Urea split to ammonia turns phenol red pink. Note how fast.', hours: 4,
    opts: [
      { l: 'Strongly positive within 4 h', keep: ['Proteus mirabilis', 'Morganella morganii'], tube: { kind: 'urease', positive: true }, why: 'A fast, strong urease is the Proteus, Morganella and Providencia signature. In urine the ammonia raises the pH and struvite stones precipitate.' },
      { l: 'Negative or weak', keep: ['E. coli', 'Klebsiella pneumoniae', 'Klebsiella oxytoca', 'Enterobacter cloacae', 'Citrobacter freundii', 'Serratia marcescens', 'Salmonella enterica', 'Shigella sonnei', 'Yersinia enterocolitica'], tube: { kind: 'urease', positive: false }, why: 'Klebsiella and Yersinia can be weakly positive after 24 h; only the Morganellaceae are fast and strong.' },
    ],
  },
  {
    q: 'Citrate as the sole carbon source (Simmons)', help: 'Bromothymol blue turns from green to blue when citrate is used.', hours: 24,
    opts: [
      { l: 'Positive (blue)', keep: ['Klebsiella pneumoniae', 'Klebsiella oxytoca', 'Enterobacter cloacae', 'Citrobacter freundii', 'Serratia marcescens', 'Salmonella enterica', 'Proteus mirabilis'], tube: { kind: 'citrate', positive: true }, why: 'Growth on citrate alone raises the pH and the indicator goes blue. Klebsiella, Enterobacter, Citrobacter, Serratia and most Salmonella can do it.' },
      { l: 'Negative (green)', keep: ['E. coli', 'Shigella sonnei', 'Morganella morganii', 'Yersinia enterocolitica'], tube: { kind: 'citrate', positive: false }, why: 'E. coli and Shigella cannot use citrate as the only carbon source, which is one of the classic separations from Klebsiella and Salmonella.' },
    ],
  },
  {
    q: 'Motility in semisolid agar, and phenylalanine deaminase', help: 'Diffuse growth away from the stab means motile. PAD turns green with ferric chloride.', hours: 24,
    opts: [
      { l: 'Non-motile, PAD negative', keep: ['Klebsiella pneumoniae', 'Klebsiella oxytoca', 'Shigella sonnei'], tube: { kind: 'motility', positive: false }, why: 'Klebsiella and Shigella are the non-motile Enterobacterales a bench meets. Shigella is also non-motile, which is one of the features separating it from E. coli.' },
      { l: 'Motile, PAD positive', keep: ['Proteus mirabilis', 'Morganella morganii'], tube: { kind: 'pad', positive: true }, why: 'Phenylalanine deaminase is positive only in Proteus, Morganella and Providencia, and in that group it is the single most useful reaction.' },
      { l: 'Motile, PAD negative', keep: ['E. coli', 'Enterobacter cloacae', 'Citrobacter freundii', 'Serratia marcescens', 'Salmonella enterica'], tube: { kind: 'motility', positive: true }, why: 'Motile without the deaminase: E. coli, Enterobacter, Citrobacter, Serratia and Salmonella. Yersinia is motile at 25 °C but not at 37 °C.' },
    ],
  },
  {
    q: 'Triple sugar iron slant read at 22 h', help: 'Slant over butt, gas, and blackening.', hours: 22,
    opts: [
      { l: 'K/A, gas, black butt', keep: ['Salmonella enterica', 'Citrobacter freundii', 'Proteus mirabilis'], tube: { kind: 'tsi', positive: true }, why: 'Glucose only, with gas and hydrogen sulphide. Salmonella is the organism to exclude; Citrobacter freundii and Proteus give the same picture, so this is where serology or identification takes over.' },
      { l: 'K/A, no gas, no blackening', keep: ['Shigella sonnei'], tube: { kind: 'tsi', positive: false }, why: 'Glucose only, nothing else: the Shigella pattern, and the reason a quiet TSI in a dysentery specimen is never ignored.' },
      { l: 'A/A with gas', keep: ['E. coli', 'Klebsiella pneumoniae', 'Klebsiella oxytoca', 'Enterobacter cloacae', 'Serratia marcescens'], tube: { kind: 'tsi', positive: false }, why: 'Lactose or sucrose fermented as well as glucose. Read at 18 to 24 h only: later the slant reverts to alkaline and a fermenter is misread.' },
    ],
  },
];

const ENDPOINT: Record<string, { report: string; action: string; tone: 'ok' | 'warn' | 'stop' | 'info' }> = {
  'Salmonella enterica': { report: 'Salmonella species isolated; serogroup pending at the reference laboratory.', action: 'Notifiable. Refer the isolate through the state public health laboratory for serotyping. For enteric fever the blood culture is the mainstay specimen; do not rely on stool.', tone: 'stop' },
  'Shigella sonnei': { report: 'Shigella species isolated; species and susceptibility to follow.', action: 'Notifiable. Test susceptibility before treatment and watch for the extensively drug-resistant pattern: ampicillin, azithromycin, ceftriaxone, ciprofloxacin and trimethoprim-sulfamethoxazole all resistant.', tone: 'stop' },
  'E. coli': { report: 'Escherichia coli isolated, with the quantitative count and the specimen type.', action: 'No public-health action for a routine isolate. In bloody diarrhoea the question is different: culture for O157 and assay for Shiga toxin together, and refer any toxin-positive specimen.', tone: 'info' },
  'Proteus mirabilis': { report: 'Proteus mirabilis isolated.', action: 'Check the report: colistin and tigecycline are expected resistant phenotypes for this genus, so a susceptible result there is re-checked, not released.', tone: 'warn' },
  'Morganella morganii': { report: 'Morganella morganii isolated.', action: 'Expected resistant to colistin; inducible AmpC means a third-generation cephalosporin can fail on treatment even when the first result is susceptible.', tone: 'warn' },
  'Klebsiella pneumoniae': { report: 'Klebsiella pneumoniae isolated.', action: 'Ampicillin is an expected resistant phenotype. If the panel says susceptible, repeat the identification first. In a community liver abscess, consider the hypervirulent phenotype and the string test.', tone: 'warn' },
  'Klebsiella oxytoca': { report: 'Klebsiella oxytoca isolated.', action: 'Indole separates it from K. pneumoniae. Ampicillin remains an expected resistant phenotype for the genus.', tone: 'warn' },
  'Enterobacter cloacae': { report: 'Enterobacter cloacae complex isolated.', action: 'Inducible chromosomal AmpC: a susceptible third-generation cephalosporin result may be lost during treatment as stably derepressed mutants are selected.', tone: 'warn' },
  'Citrobacter freundii': { report: 'Citrobacter freundii isolated.', action: 'Black-centred colonies on Hektoen or XLD look like Salmonella. Confirm by identification or serology before anything is notified.', tone: 'warn' },
  'Serratia marcescens': { report: 'Serratia marcescens isolated.', action: 'DNase positive, often a late lactose fermenter. Prodigiosin appears at 25 °C and not at 37 °C, so a white blood isolate can be red on a bench-top plate.', tone: 'info' },
  'Yersinia enterocolitica': { report: 'Yersinia enterocolitica isolated.', action: 'Tell the laboratory in advance: CIN agar, with cold enrichment or alkali treatment raising recovery. Panels target only Y. enterocolitica, and culture is required for species and susceptibility.', tone: 'warn' },
};

function EnteroTree(): ReactElement {
  const [path, setPath] = useState<number[]>([]);
  const step = STEPS[path.length];
  const kept = useMemo(() => {
    let live = ORGS;
    path.forEach((c, i) => { live = live.filter((o) => STEPS[i].opts[c].keep.includes(o)); });
    return live;
  }, [path]);
  const hours = path.reduce((s, _, i) => s + STEPS[i].hours, 0);
  const lastWhy = path.length ? STEPS[path.length - 1].opts[path[path.length - 1]].why : null;
  const lastTube = path.length ? STEPS[path.length - 1].opts[path[path.length - 1]].tube : undefined;
  const done = kept.length <= 1 || !step;
  const end = kept.length === 1 ? ENDPOINT[kept[0]] : null;

  return (
    <Frame id="entero-tree" title="Enterobacterales identification walker" sub="Each reaction shows the pathway behind it, the hours it costs, and what survives in the differential." src={['gn-janda2021', 'gn-eucast-exp', 'gn-cdc-typhoid', 'gn-cdc-shigella']}>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat label="Still possible" value={kept.length} />
        <Stat label="Bench hours spent" value={`${hours} h`} />
        <Stat label="Reactions done" value={path.length} />
      </div>

      {path.length > 0 && (
        <ol className="mb-3 space-y-1 text-sm">
          {path.map((c, k) => (
            <li key={k} className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-muted-foreground">{STEPS[k].q}</span>
              <button type="button" onClick={() => setPath(path.slice(0, k))} className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold hover:bg-muted/70">{STEPS[k].opts[c].l}</button>
            </li>
          ))}
        </ol>
      )}

      {lastWhy && (
        <div className="mb-3 flex gap-3 rounded-xl bg-muted/60 p-3">
          {lastTube && <div className="w-10 shrink-0"><Tube kind={lastTube.kind} positive={lastTube.positive} /></div>}
          <p className="text-sm" aria-live="polite">{lastWhy}</p>
        </div>
      )}

      {!done && step ? (
        <div className="fade-in">
          <div className="font-medium">{step.q}</div>
          <div className="mt-0.5 text-sm text-muted-foreground">{step.help} {step.hours > 0 && <span className="font-medium">Adds {step.hours} h.</span>}</div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {step.opts.map((o, k) => (
              <button key={o.l} type="button" onClick={() => setPath([...path, k])} className="rounded-xl border p-2.5 text-left text-sm transition hover:border-primary hover:bg-primary/5">{o.l}</button>
            ))}
          </div>
        </div>
      ) : (
        <Verdict tone={end ? end.tone : 'warn'} title={kept.length === 1 ? kept[0] : kept.length === 0 ? 'Nothing left in the Enterobacterales differential' : `${kept.length} organisms still fit`}>
          {end ? (
            <>
              <p><span className="font-semibold">Report line: </span>{end.report}</p>
              <p className="mt-1"><span className="font-semibold">Action: </span>{end.action}</p>
              <p className="mt-1">Total bench time on tubes alone: {hours} h. Mass spectrometry would have given the same identification from the colony in minutes, which is why the tubes are now a way of checking an identification rather than making one.</p>
            </>
          ) : kept.length === 0 ? (
            <p>An oxidase-positive Gram-negative rod is not in this order. Go to the non-fermenters, or to Vibrio, Aeromonas and Plesiomonas on a stool plate.</p>
          ) : (
            <p>Still in the differential: {kept.join(', ')}. Mass spectrometry or a molecular test is the economical next move.</p>
          )}
          <div className="mt-3"><Button variant="outline" onClick={() => setPath([])}>Start over</Button></div>
        </Verdict>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 3. Swarming and urease */

function SwarmUrease(): ReactElement {
  const [hour, setHour] = useState(12);
  const [contained, setContained] = useState(false);
  const r = contained ? 0 : swarmRadius(hour);
  const waves = contained ? [] : swarmWaves(hour);
  const second = useMemo(() => scatterColonies(5, 7, 70, 70, 50, 2.4, 3.4), []);
  const ureaseOn = hour >= 2;
  const pH = Math.min(9.1, 6.0 + Math.min(hour, 12) * 0.26);

  return (
    <Frame id="swarm-urease" title="Swarming and the urease tube" sub="Watch the terraces advance, and watch a second organism disappear under them." src={['gn-janda2021', 'gn-eucast-exp']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <svg viewBox="0 0 140 150" className="h-auto w-full" role="img" aria-label={`Plate at ${hour} hours, swarm radius ${r.toFixed(0)} mm`}>
            <PlateRim cx={70} cy={70} r={62} label={contained ? 'Swarm-restraining medium' : 'Blood agar, 90 mm plate'} />
            <circle cx={70} cy={70} r={58} fill="hsl(0 35% 88%)" fillOpacity={0.6} />
            {second.map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="hsl(55 70% 85%)" stroke="hsl(55 45% 50%)" strokeWidth={0.6} fillOpacity={Math.hypot(c.x - 70, c.y - 70) < r * 1.3 && !contained ? 0.18 : 1} />
            ))}
            {!contained && r > 0 && <circle cx={70} cy={70} r={Math.min(58, r * 1.3)} fill="hsl(200 10% 80%)" fillOpacity={0.4} />}
            {waves.map((w, i) => (
              <circle key={i} cx={70} cy={70} r={Math.min(58, w * 1.3)} fill="none" stroke="hsl(200 15% 45%)" strokeOpacity={0.55} strokeWidth={0.9} strokeDasharray="2 2" />
            ))}
            <circle cx={70} cy={70} r={3.5} fill="hsl(200 15% 50%)" />
            <text x={70} y={142} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{hour} h, swarm front {r.toFixed(0)} mm from the inoculum</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Hours of incubation" value={hour} min={0} max={24} step={1} unit=" h" onChange={setHour} hint="A 2 h lag, then about 2.4 mm/h, with a terrace every 4 h." />
          <Toggle label="Use a swarm-restraining medium" on={contained} onChange={setContained} hint="Phenylethyl alcohol agar, or a plate with increased agar, holds the swarm back so single colonies can be counted." />
          <div className="flex items-end gap-3">
            <div className="w-12 shrink-0"><Tube kind="urease" positive={ureaseOn} /></div>
            <div className="min-w-0 flex-1">
              <Row k="Urease" v={ureaseOn ? 'Positive, strong' : 'Not yet read'} />
              <Row k="Urine pH reached" v={pH.toFixed(1)} />
              <Row k="Stone chemistry" v="MgNH4PO4 (struvite)" />
            </div>
          </div>
        </div>
      </div>
      <Verdict tone={contained ? 'ok' : r > 30 ? 'stop' : 'warn'} title={contained ? 'Swarm contained: discrete colonies are countable' : r > 30 ? 'The plate is covered: a second organism is now unreportable' : 'Swarm front advancing'}>
        <p>
          Proteus mirabilis and P. vulgaris differentiate into elongated, hyperflagellated swarmer cells at the colony edge, migrate outward, then consolidate: that cycle is what draws the concentric terraces. Each terrace in this drawing is one 4 h cycle.
        </p>
        <p className="mt-1">
          The urease hydrolyses urea to ammonia and carbon dioxide. The urine pH climbs, and at the alkaline pH shown here magnesium ammonium phosphate (struvite) and carbonate apatite precipitate, which is why Proteus urinary infection and staghorn calculi travel together.
        </p>
        {!contained && r > 20 && <p className="mt-1 font-medium">In a mixed urine or wound this is the practical cost: the faded colonies under the film are a second organism you can no longer count, subculture or test.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 4. Stool pathogen: culture after the panel */

interface StoolCase { id: string; label: string; clue: string; panel: string; cultureNeeded: boolean; media: string; why: string; publicHealth: string }
const STOOL: StoolCase[] = [
  { id: 'stec', label: '3-year-old, bloody diarrhoea, nursery cluster', clue: 'Visible blood, afebrile, nursery contacts', panel: 'Shiga toxin-producing E. coli, stx2 detected', cultureNeeded: true, media: 'Sorbitol-MacConkey alongside the Shiga toxin assay', why: 'CDC asks for culture for O157 and a simultaneous Shiga toxin assay. The isolate is what links cases, and the plate alone misses non-O157 and sorbitol-fermenting O157.', publicHealth: 'Notifiable. Every presumptive O157 isolate and every Shiga toxin-positive specimen goes to the public health laboratory. Telephone the result as a haemolytic uraemic syndrome alert.' },
  { id: 'shigella', label: 'Adult, dysentery after travel', clue: 'Fever, tenesmus, small-volume bloody stools', panel: 'Shigella or enteroinvasive E. coli detected', cultureNeeded: true, media: 'Routine enteric set; the panel cannot separate Shigella from enteroinvasive E. coli', why: 'A positive culture-independent test must be confirmed by stool culture, and susceptibility testing should precede treatment.', publicHealth: 'Notifiable. Watch for the XDR pattern: ampicillin, azithromycin, ceftriaxone, ciprofloxacin and trimethoprim-sulfamethoxazole all resistant. Refer the isolate.' },
  { id: 'salmonella', label: 'Infant, fever and loose stool', clue: 'Fever, no blood, poultry exposure', panel: 'Salmonella species detected', cultureNeeded: true, media: 'Routine enteric set with a selective and a differential plate', why: 'Serotyping and susceptibility both need the isolate, and the panel gives neither.', publicHealth: 'Notifiable. Refer through the state public health laboratory for serotyping. CDC accepts specimens only from public health and other federal laboratories.' },
  { id: 'campy', label: 'Returning traveller, watery then bloody stool', clue: 'Cramping, fever, recent travel', panel: 'Campylobacter species detected', cultureNeeded: true, media: 'Selective media under reduced oxygen at 42 °C for 72 h', why: 'Panels detect only Campylobacter species, so reflex culture is required for identification, subtyping and susceptibility. Erythromycin is tested to predict azithromycin.', publicHealth: 'Notifiable in most jurisdictions; the isolate supports subtyping and resistance surveillance, and fluoroquinolone resistance is high in travellers.' },
  { id: 'yersinia', label: 'School-age child, right iliac fossa pain', clue: 'Fever, pain mimicking appendicitis, pork exposure', panel: 'Yersinia enterocolitica detected', cultureNeeded: true, media: 'CIN agar; cold enrichment or alkali treatment raises recovery', why: 'Culture is required to determine the species and for susceptibility testing, and panels target only Y. enterocolitica. The laboratory has to be told it is suspected.', publicHealth: 'Refer the isolate; CIDTs have more than doubled the detected rate, so the isolate is what keeps surveillance comparable.' },
  { id: 'norovirus', label: 'Adult, 36 h of vomiting and watery stool', clue: 'Vomiting predominant, household cluster', panel: 'Norovirus GII detected, no bacterial target', cultureNeeded: false, media: 'No bacterial culture indicated', why: 'A viral target with no bacterial target and no dysentery does not need a bacterial culture; adding one buys a contaminant, not an answer.', publicHealth: 'Outbreak reporting for the cluster, but no isolate to refer.' },
  { id: 'cdiff', label: 'Inpatient, day 9, 5 unformed stools in 24 h', clue: 'Broad-spectrum antibiotics, no blood', panel: 'Toxigenic C. difficile detected on a panel', cultureNeeded: false, media: 'No routine anaerobic culture; the algorithm runs on toxin and antigen', why: 'C. difficile is an algorithm, not a culture. A panel positive still needs a toxin result, because organism detection alone cannot separate disease from carriage.', publicHealth: 'Internal infection prevention notification and contact precautions, not a public-health isolate referral.' },
];

function StoolPathogen(): ReactElement {
  const [id, setId] = useState(STOOL[0].id);
  const [choice, setChoice] = useState<null | boolean>(null);
  const c = STOOL.find((s) => s.id === id)!;
  const right = choice !== null && choice === c.cultureNeeded;

  return (
    <Frame id="stool-pathogen" title="After the panel: who still needs a culture?" sub="A positive molecular panel is not the end of the work for a notifiable enteric organism." src={['gn-cdc-stec', 'gn-cdc-shigella', 'gn-cdc-typhoid', 'gn-yb-campy', 'gn-yb-yersinia', 'gn-idsa2018cdi']}>
      <label className="block text-sm font-medium" htmlFor="stool-pick">Specimen and clinical clue</label>
      <select id="stool-pick" value={id} onChange={(e) => { setId(e.target.value); setChoice(null); }} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm">
        {STOOL.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
        <Row k="Clinical clue" v={c.clue} />
        <Row k="Panel result" v={c.panel} />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Button variant={choice === true ? 'primary' : 'outline'} onClick={() => setChoice(true)}>Culture is still required</Button>
        <Button variant={choice === false ? 'primary' : 'outline'} onClick={() => setChoice(false)}>No culture needed</Button>
      </div>
      {choice !== null && (
        <Verdict tone={right ? 'ok' : 'stop'} title={right ? 'Correct' : c.cultureNeeded ? 'Culture is still required here' : 'No culture is needed here'}>
          <p>{c.why}</p>
          <p className="mt-1"><span className="font-semibold">Media and conditions: </span>{c.media}</p>
          <p className="mt-1"><span className="font-semibold">Beyond the report: </span>{c.publicHealth}</p>
        </Verdict>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 5. Non-fermenter identification (showpiece) */

interface NfOrg {
  name: string; oxidase: boolean; pigment: 'none' | 'blue-green' | 'yellow' | 'brown';
  grow42: boolean; texture: 'smooth' | 'mucoid' | 'dry' | 'sticky'; odour: boolean;
  expected: string; never: string; confirm: string;
}
const NF: NfOrg[] = [
  { name: 'Pseudomonas aeruginosa', oxidase: true, pigment: 'blue-green', grow42: true, texture: 'mucoid', odour: true, expected: 'Chromosomal AmpC, MexAB-OprM efflux, OprD loss. Ertapenem, most older cephalosporins, tetracyclines, trimethoprim-sulfamethoxazole and chloramphenicol are expected to fail.', never: 'Ertapenem, ampicillin, first- and second-generation cephalosporins, trimethoprim-sulfamethoxazole, tetracyclines.', confirm: 'Pyocyanin on Pseudomonas P agar, growth at 42 °C, oxidase positive within 10 s.' },
  { name: 'Acinetobacter baumannii complex', oxidase: false, pigment: 'none', grow42: true, texture: 'smooth', odour: false, expected: 'Poor permeability with acquired OXA-type carbapenem-hydrolysing class D enzymes. Ertapenem has no activity against the group.', never: 'Ertapenem, aztreonam.', confirm: 'Oxidase negative, non-motile coccobacilli, often Gram variable on the film; mass spectrometry for the complex.' },
  { name: 'Stenotrophomonas maltophilia', oxidase: false, pigment: 'yellow', grow42: false, texture: 'smooth', odour: false, expected: 'L1 class B metallo-beta-lactamase (penicillins, cephalosporins, carbapenems) plus L2 class A clavulanate-sensitive cephalosporinase (penicillins, cephalosporins, monobactams); aminoglycoside-modifying enzymes and Smqnr.', never: 'Any carbapenem. Report trimethoprim-sulfamethoxazole, minocycline and levofloxacin, which have adopted breakpoints.', confirm: 'Oxidase negative, DNase positive, lysine decarboxylase positive, pale yellow-green growth.' },
  { name: 'Burkholderia cepacia complex', oxidase: true, pigment: 'none', grow42: false, texture: 'dry', odour: false, expected: 'Broad expected resistance including aminoglycosides and polymyxins; slow growth makes a 24 h read unreliable.', never: 'Aminoglycosides, colistin.', confirm: 'Growth on a Bcc selective agar held a minimum of three days; refer for species identification if molecular methods are unavailable.' },
  { name: 'Achromobacter xylosoxidans', oxidase: true, pigment: 'none', grow42: false, texture: 'smooth', odour: false, expected: 'Broad expected resistance; aztreonam and most cephalosporins are unreliable.', never: 'Aztreonam, narrow-spectrum cephalosporins.', confirm: 'Oxidase positive, motile by peritrichous flagella, grows on MacConkey without fermenting.' },
  { name: 'Elizabethkingia meningoseptica', oxidase: true, pigment: 'yellow', grow42: false, texture: 'smooth', odour: false, expected: 'A paradoxical pattern: often resistant to the agents used for Gram negatives while susceptible to some used for Gram positives.', never: 'Do not assume any standard Gram-negative agent works; the pattern itself should prompt a second look at the identification.', confirm: 'Oxidase positive, non-motile, pale yellow colonies; neonatal meningitis and water-source clusters.' },
  { name: 'Moraxella catarrhalis', oxidase: true, pigment: 'none', grow42: false, texture: 'dry', odour: false, expected: 'Well above 90% of isolates are beta-lactamase positive (BRO), so ampicillin and amoxicillin are out.', never: 'Ampicillin, amoxicillin without an inhibitor.', confirm: 'Butyrate esterase spot test positive, DNase positive, asaccharolytic; the dry colony slides intact across the agar.' },
  { name: 'Ralstonia or Sphingomonas (water organism)', oxidase: true, pigment: 'yellow', grow42: false, texture: 'sticky', odour: false, expected: 'Variable; the organism matters less than the source.', never: 'Nothing specific; treat an unexpected pattern as a reason to check the water, flushes and reagents.', confirm: 'Identify to species and keep the isolate: a cluster on one unit is a pseudo-outbreak until the water is excluded.' },
];

function NonfermId(): ReactElement {
  const [oxidase, setOxidase] = useState(true);
  const [pigment, setPigment] = useState<NfOrg['pigment']>('blue-green');
  const [grow42, setGrow42] = useState(true);
  const [texture, setTexture] = useState<NfOrg['texture']>('mucoid');
  const [odour, setOdour] = useState(true);

  const ranked = useMemo(() => NF.map((o) => {
    let score = 0;
    if (o.oxidase === oxidase) score += 3; else score -= 3;
    if (o.pigment === pigment) score += 2; else if (pigment === 'none') score += 0; else score -= 1;
    if (o.grow42 === grow42) score += 1;
    if (o.texture === texture) score += 1;
    if (o.odour === odour) score += odour ? 2 : 0;
    return { o, score };
  }).sort((a, b) => b.score - a.score), [oxidase, pigment, grow42, texture, odour]);

  const top = ranked[0];

  return (
    <Frame id="nonferm-id" title="Non-fermenter identification from bench clues" sub="Oxidase, pigment, 42 °C, texture and odour, ranked against the resistance pattern each predicts." src={['gn-behzadi2021', 'gn-wang2018', 'gn-eucast-exp', 'gn-verduin2002']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Oxidase positive" on={oxidase} onChange={setOxidase} hint="Purple on the strip within 10 s. Negative keeps Acinetobacter and Stenotrophomonas." />
        <Toggle label="Grows at 42 °C" on={grow42} onChange={setGrow42} hint="A classic Pseudomonas clue; not confirmed in the primary review read for this app." />
        <Segmented value={pigment} label="Pigment" options={[{ v: 'none' as const, l: 'None' }, { v: 'blue-green' as const, l: 'Blue-green' }, { v: 'yellow' as const, l: 'Yellow' }, { v: 'brown' as const, l: 'Brown' }]} onChange={setPigment} />
        <Segmented value={texture} label="Colony texture" options={[{ v: 'smooth' as const, l: 'Smooth' }, { v: 'mucoid' as const, l: 'Mucoid' }, { v: 'dry' as const, l: 'Dry' }, { v: 'sticky' as const, l: 'Sticky' }]} onChange={setTexture} />
        <Toggle label="Grape-like or fresh-tortilla odour" on={odour} onChange={setOdour} hint="A hint that points the work, never an identification." />
      </div>

      <div className="mt-3 space-y-1.5">
        {ranked.slice(0, 4).map(({ o, score }, i) => (
          <div key={o.name} className={cn('rounded-xl border p-2.5', i === 0 ? 'border-primary bg-primary/5' : 'opacity-80')}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">{o.name}</span>
              <span className="text-xs tabular-nums text-muted-foreground">fit {score}</span>
            </div>
            {i === 0 && <p className="mt-1 text-xs text-muted-foreground">{o.confirm}</p>}
          </div>
        ))}
      </div>

      <Verdict tone={top.score >= 6 ? 'ok' : 'warn'} title={`Best fit: ${top.o.name}`}>
        <p><span className="font-semibold">Expected resistance: </span>{top.o.expected}</p>
        <p className="mt-1"><span className="font-semibold">Do not report as susceptible: </span>{top.o.never}</p>
        {top.score < 6 && <p className="mt-1 font-medium">The clues do not converge. Confirm by mass spectrometry before any of the reporting rules above are applied.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 6. Pigment plate */

type Pig = 'pyocyanin' | 'pyoverdine' | 'pyorubin' | 'pyomelanin';
const PIG: Record<Pig, { label: string; colour: string; chem: string; medium: string; fluor: boolean }> = {
  pyocyanin: { label: 'Pyocyanin', colour: 'hsl(185 55% 42%)', chem: 'Green-blue, lipid-soluble phenazine derivative. Made only by P. aeruginosa, so a true pyocyanin is close to diagnostic.', medium: 'Pseudomonas P agar (magnesium chloride and potassium sulphate)', fluor: false },
  pyoverdine: { label: 'Pyoverdine', colour: 'hsl(70 75% 55%)', chem: 'Fluorescent green-yellow, water-soluble siderophore. Made by other fluorescent pseudomonads too.', medium: 'Pseudomonas F agar (low iron, glycerol rich)', fluor: true },
  pyorubin: { label: 'Pyorubin', colour: 'hsl(355 55% 45%)', chem: 'Red-brown, water-soluble; made by only 2 to 3% of isolates.', medium: 'Any rich medium; uncommon', fluor: false },
  pyomelanin: { label: 'Pyomelanin', colour: 'hsl(25 45% 22%)', chem: 'Brown-black, water-soluble, acidic pigment from tyrosine catabolism.', medium: 'Any rich medium; often in chronic airway isolates', fluor: false },
};

function PigmentPlate(): ReactElement {
  const [on, setOn] = useState<Record<Pig, boolean>>({ pyocyanin: true, pyoverdine: true, pyorubin: false, pyomelanin: false });
  const [uv, setUv] = useState(false);
  const keys = Object.keys(PIG) as Pig[];
  const active = keys.filter((k) => on[k]);
  const colonies = useMemo(() => scatterColonies(19, 16, 70, 70, 54, 2.4, 3.8), []);

  const blend = active.length === 0 ? 'hsl(45 30% 88%)' : active.length === 1 ? PIG[active[0]].colour : 'hsl(170 45% 40%)';
  const glow = uv && on.pyoverdine;

  return (
    <Frame id="pigment-plate" title="Pseudomonas pigment plate" sub="Each pigment separately, then combined, on the medium that favours it." src={['gn-behzadi2021']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <svg viewBox="0 0 140 152" className="h-auto w-full" role="img" aria-label={`Plate showing ${active.length ? active.map((k) => PIG[k].label).join(' and ') : 'no pigment'}${glow ? ' under ultraviolet light' : ''}`}>
            <rect x={0} y={0} width={140} height={152} fill={uv ? 'hsl(260 40% 12%)' : 'transparent'} rx={10} />
            <PlateRim cx={70} cy={70} r={62} label={active.length === 1 ? PIG[active[0]].medium : 'Rich medium'} />
            <circle cx={70} cy={70} r={58} fill={blend} fillOpacity={active.length ? (glow ? 0.5 : 0.35) : 0.25} />
            {glow && <circle cx={70} cy={70} r={58} fill="hsl(70 95% 60%)" fillOpacity={0.35} />}
            {colonies.map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={active.length ? blend : 'hsl(45 35% 80%)'} stroke="hsl(0 0% 30%)" strokeOpacity={0.4} strokeWidth={0.6} />
            ))}
            {active.length === 0 && <text x={70} y={74} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">non-pigmented strain</text>}
            <text x={70} y={144} textAnchor="middle" fontSize={9} fill={uv ? 'hsl(60 60% 80%)' : 'currentColor'} className={uv ? '' : 'text-muted-foreground'}>{uv ? 'Long-wave ultraviolet, 365 nm' : 'Daylight'}</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-2">
          {keys.map((k) => (
            <Toggle key={k} label={PIG[k].label} on={on[k]} onChange={(v) => setOn({ ...on, [k]: v })} hint={PIG[k].chem} />
          ))}
          <Toggle label="Long-wave ultraviolet light" on={uv} onChange={setUv} hint="Only pyoverdine fluoresces." />
        </div>
      </div>
      <Verdict tone="info" title={active.length === 0 ? 'A non-pigmented Pseudomonas is still a Pseudomonas' : active.length > 1 ? 'Combined pigments: the classic blue-green plate' : PIG[active[0]].label}>
        {active.length === 0
          ? <p>Many clinical isolates make no visible pigment on blood agar. Oxidase, colony texture and the resistance pattern carry the identification instead; a pigment plate can be set up deliberately when the question matters.</p>
          : active.length > 1
            ? <p>Blue-green growth is usually pyocyanin and pyoverdine together: the phenazine gives the blue, the siderophore the yellow-green, and the mixture reads as the colour everyone recognises. Separating them needs the two selective media, and only pyoverdine fluoresces.</p>
            : <p>{PIG[active[0]].chem} Favoured by: {PIG[active[0]].medium}.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 7. Cystic fibrosis workflow */

const CF_MEDIA = [
  { target: 'Pseudomonas aeruginosa', medium: 'No selective medium recommended; blood agar is enough', atmos: '35 to 37 °C in air', days: 'Overnight, then again after at least another 24 h', note: 'There is insufficient evidence that a selective medium raises the yield.' },
  { target: 'Staphylococcus aureus', medium: 'Mannitol salt agar or a chromogenic medium validated for CF samples', atmos: '35 to 37 °C in air', days: 'Overnight, then again after at least another 24 h', note: 'Small-colony variants are slow and are missed on a single read.' },
  { target: 'Haemophilus influenzae', medium: 'Chocolate agar with bacitracin or cefsulodin', atmos: '35 to 37 °C in 5% carbon dioxide', days: 'Overnight, then again after at least another 24 h', note: 'The selective agent keeps Pseudomonas and S. aureus from covering the plate.' },
  { target: 'Burkholderia cepacia complex', medium: 'A good-quality Bcc selective agar', atmos: 'Per manufacturer', days: 'Minimum three days where no manufacturer guidance exists', note: 'Refer the isolate to the reference laboratory if molecular identification is unavailable locally.' },
];

function CfWorkflow(): ReactElement {
  const [day, setDay] = useState(1);
  const [variant, setVariant] = useState<'mucoid' | 'small' | 'both'>('both');
  const showMucoid = day >= 2 && variant !== 'small';
  const showSmall = day >= 2 && variant !== 'mucoid';
  const showBcc = day >= 3;
  const small = useMemo(() => scatterColonies(31, 22, 48, 60, 34, 0.8, 1.3), []);

  return (
    <Frame id="cf-workflow" title="Cystic fibrosis respiratory specimen" sub="The plate set, the second read, and the two phenotypes a single overnight look loses." src={['gn-cftrust2022', 'gn-behzadi2021']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <svg viewBox="0 0 190 120" className="h-auto w-full" role="img" aria-label={`Plates on day ${day}`}>
            <PlateRim cx={52} cy={56} r={46} label="Blood agar" />
            <circle cx={52} cy={56} r={43} fill="hsl(0 35% 88%)" fillOpacity={0.6} />
            {showSmall && small.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="hsl(45 40% 75%)" stroke="hsl(45 30% 45%)" strokeWidth={0.3} />)}
            {showMucoid && <ellipse cx={58} cy={48} rx={13} ry={9} fill="hsl(60 45% 80%)" fillOpacity={0.85} stroke="hsl(60 35% 50%)" strokeWidth={0.7} />}
            {showMucoid && <path d="M68 50 q9 4 13 11" fill="none" stroke="hsl(60 35% 55%)" strokeWidth={1.6} strokeLinecap="round" />}
            {day === 1 && <text x={52} y={60} textAnchor="middle" fontSize={7} fill="currentColor" className="text-muted-foreground">scanty flora only</text>}

            <PlateRim cx={140} cy={56} r={40} label="Bcc selective agar" />
            <circle cx={140} cy={56} r={37} fill="hsl(130 25% 85%)" fillOpacity={0.6} />
            {showBcc && [[134, 48], [146, 54], [138, 64], [150, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill="hsl(50 30% 80%)" stroke="hsl(50 25% 45%)" strokeWidth={0.5} />)}
            {!showBcc && <text x={140} y={60} textAnchor="middle" fontSize={7} fill="currentColor" className="text-muted-foreground">no growth yet</text>}
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Day of incubation" value={day} min={1} max={4} step={1} unit="" onChange={setDay} hint="Plates are read overnight and again after at least another 24 h; the Bcc plate gets a minimum of three days." />
          <Segmented value={variant} label="Phenotypes present" options={[{ v: 'mucoid' as const, l: 'Mucoid' }, { v: 'small' as const, l: 'Small colony' }, { v: 'both' as const, l: 'Both' }]} onChange={setVariant} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Mucoid Pseudomonas" value={showMucoid ? 'visible' : day === 1 ? 'not yet' : 'not selected'} />
            <Stat label="Bcc selective plate" value={showBcc ? 'growth' : 'blank'} />
          </div>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-xs">
          <thead className="text-muted-foreground"><tr><th className="py-1 pr-2">Target</th><th className="py-1 pr-2">Medium</th><th className="py-1 pr-2">Atmosphere</th><th className="py-1">Read</th></tr></thead>
          <tbody>
            {CF_MEDIA.map((m) => (
              <tr key={m.target} className="border-t align-top">
                <td className="py-1.5 pr-2 font-medium">{m.target}</td>
                <td className="py-1.5 pr-2">{m.medium}</td>
                <td className="py-1.5 pr-2">{m.atmos}</td>
                <td className="py-1.5">{m.days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Verdict tone={day === 1 ? 'warn' : showBcc ? 'stop' : 'info'} title={day === 1 ? 'Day 1: reporting now would say no significant growth' : showBcc ? 'Day 3: Burkholderia cepacia complex on the selective plate' : 'Day 2: the phenotypes appear'}>
        {day === 1 && <p>This is where a routine protocol stops and a cystic fibrosis protocol does not. Mucoid and small-colony variants are slow, and the Bcc plate has had nowhere near long enough.</p>}
        {day === 2 && <p>Mucoid Pseudomonas strings off the loop and can flow over its neighbours; a small-colony variant is a pinpoint, sometimes auxotrophic form. Both are the same organism, both are reported, and the mucoid phenotype marks chronic infection, appearing 3 to 6 months after first colonisation.</p>}
        {day >= 3 && <p>Report the complex now and send the isolate for species identification if molecular methods are unavailable here. Species identity changes prognosis and segregation, so it is not a detail to leave pending quietly.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 8. Resistance fingerprint */

interface Fp { id: string; pattern: { agent: string; result: string }[]; answer: string; confirm: string; why: string }
const FPS: Fp[] = [
  { id: 'smal', pattern: [{ agent: 'Meropenem', result: 'Resistant' }, { agent: 'Ceftazidime', result: 'Resistant' }, { agent: 'Gentamicin', result: 'Resistant' }, { agent: 'Trimethoprim-sulfamethoxazole', result: 'Susceptible' }, { agent: 'Minocycline', result: 'Susceptible' }, { agent: 'Oxidase', result: 'Negative' }], answer: 'Stenotrophomonas maltophilia', confirm: 'DNase and lysine decarboxylase, or mass spectrometry.', why: 'L1 metallo-beta-lactamase covers the carbapenems, L2 covers the rest of the beta-lactams, aminoglycoside-modifying enzymes cover gentamicin, and trimethoprim-sulfamethoxazole is left standing. Oxidase negative completes it.' },
  { id: 'acin', pattern: [{ agent: 'Ertapenem', result: 'Resistant' }, { agent: 'Meropenem', result: 'Resistant' }, { agent: 'Ampicillin-sulbactam', result: 'Susceptible' }, { agent: 'Colistin', result: 'Susceptible' }, { agent: 'Oxidase', result: 'Negative' }, { agent: 'Gram film', result: 'Gram-variable coccobacilli' }], answer: 'Acinetobacter baumannii complex', confirm: 'Mass spectrometry for the complex; the Gram film is the giveaway.', why: 'Ertapenem has no activity against this group at all, sulbactam has intrinsic activity against Acinetobacter, and the Gram-variable coccobacillary film is characteristic.' },
  { id: 'pseu', pattern: [{ agent: 'Ertapenem', result: 'Resistant' }, { agent: 'Ceftriaxone', result: 'Resistant' }, { agent: 'Ceftazidime', result: 'Susceptible' }, { agent: 'Meropenem', result: 'Resistant' }, { agent: 'Piperacillin-tazobactam', result: 'Susceptible' }, { agent: 'Oxidase', result: 'Positive' }], answer: 'Pseudomonas aeruginosa', confirm: 'Pyocyanin on Pseudomonas P agar; oxidase positive within 10 s.', why: 'Ertapenem and ceftriaxone never work here, while ceftazidime and piperacillin-tazobactam do; meropenem resistance with the other beta-lactams intact is the OprD porin-loss signature.' },
  { id: 'burk', pattern: [{ agent: 'Colistin', result: 'Resistant' }, { agent: 'Aminoglycosides', result: 'Resistant' }, { agent: 'Trimethoprim-sulfamethoxazole', result: 'Susceptible' }, { agent: 'Oxidase', result: 'Weakly positive' }, { agent: 'Growth', result: 'Slow, 3 days' }], answer: 'Burkholderia cepacia complex', confirm: 'Growth on a Bcc selective agar; refer for species identification.', why: 'Expected resistance to polymyxins and aminoglycosides in a slow-growing, weakly oxidase-positive non-fermenter, particularly from a cystic fibrosis specimen.' },
  { id: 'moraxella', pattern: [{ agent: 'Ampicillin', result: 'Resistant' }, { agent: 'Amoxicillin-clavulanate', result: 'Susceptible' }, { agent: 'Beta-lactamase', result: 'Positive' }, { agent: 'Oxidase', result: 'Positive' }, { agent: 'Gram film', result: 'Gram-negative diplococci' }], answer: 'Moraxella catarrhalis', confirm: 'Butyrate esterase spot test; the dry colony slides intact across the agar.', why: 'An inhibitor-reversible ampicillin resistance in an oxidase-positive Gram-negative diplococcus from a respiratory specimen: well above 90% of isolates are beta-lactamase positive.' },
];

function ResistFingerprint(): ReactElement {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [zone, setZone] = useState(23);
  const fp = FPS[i];
  const options = useMemo(() => FPS.map((f) => f.answer), []);
  const cat = zoneCategory(zone, CIP_ENTERO.sZone, CIP_ENTERO.rZone);

  return (
    <Frame id="resist-fingerprint" title="A pattern with no identification" sub="Match the susceptibility profile to the organism whose expected resistance explains it." src={['gn-wang2018', 'gn-behzadi2021', 'gn-eucast-exp', 'gn-eucast161']}>
      <div className="rounded-xl border p-3">
        <div className="mb-2 text-xs font-semibold text-muted-foreground">Profile {i + 1} of {FPS.length}, organism withheld</div>
        {fp.pattern.map((p) => <Row key={p.agent} k={p.agent} v={p.result} />)}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <button key={o} type="button" disabled={!!pick} onClick={() => setPick(o)}
            className={cn('rounded-xl border p-2 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5', pick && o === fp.answer && 'border-emerald-500 bg-emerald-500/10', pick === o && o !== fp.answer && 'border-rose-500 bg-rose-500/10')}>
            {o}
          </button>
        ))}
      </div>
      {pick && (
        <Verdict tone={pick === fp.answer ? 'ok' : 'stop'} title={pick === fp.answer ? `Correct: ${fp.answer}` : `It is ${fp.answer}`}>
          <p>{fp.why}</p>
          <p className="mt-1"><span className="font-semibold">Confirm with: </span>{fp.confirm}</p>
          <div className="mt-3"><Button onClick={() => { setI((i + 1) % FPS.length); setPick(null); }}>Next profile</Button></div>
        </Verdict>
      )}

      <div className="mt-4 rounded-xl bg-muted/60 p-3">
        <div className="text-sm font-semibold">How a zone becomes a category</div>
        <p className="mt-1 text-xs text-muted-foreground">
          EUCAST v16.1, Enterobacterales, ciprofloxacin, {CIP_ENTERO.disk} µg disk: susceptible at {CIP_ENTERO.sZone} mm or more, resistant below {CIP_ENTERO.rZone} mm, and the gap between them is the susceptible, increased exposure band. Drag the caliper.
        </p>
        <div className="mt-2"><Slider label="Measured zone" value={zone} min={6} max={40} step={1} unit=" mm" onChange={setZone} /></div>
        <svg viewBox="0 0 260 64" className="mt-1 h-auto w-full" role="img" aria-label={`Zone ${zone} mm reads ${cat}`}>
          <rect x={10} y={26} width={240} height={10} className="text-muted-foreground" fill="currentColor" fillOpacity={0.12} rx={5} />
          <rect x={10} y={26} width={(CIP_ENTERO.rZone - 6) / 34 * 240} height={10} fill="hsl(350 70% 50%)" fillOpacity={0.35} rx={5} />
          <rect x={10 + (CIP_ENTERO.sZone - 6) / 34 * 240} y={26} width={240 - (CIP_ENTERO.sZone - 6) / 34 * 240} height={10} fill="hsl(150 65% 45%)" fillOpacity={0.35} rx={5} />
          <line x1={10 + (zone - 6) / 34 * 240} x2={10 + (zone - 6) / 34 * 240} y1={16} y2={46} stroke="hsl(var(--foreground))" strokeWidth={2} />
          <text x={10 + (zone - 6) / 34 * 240} y={12} textAnchor="middle" fontSize={9} fill="currentColor">{zone} mm</text>
          <text x={14} y={58} fontSize={9} fill="currentColor" className="text-muted-foreground">R below {CIP_ENTERO.rZone}</text>
          <text x={246} y={58} textAnchor="end" fontSize={9} fill="currentColor" className="text-muted-foreground">S from {CIP_ENTERO.sZone}</text>
        </svg>
        <div aria-live="polite" className="text-sm font-semibold">{zone} mm reads {cat === 'S' ? 'S, susceptible, standard dosing' : cat === 'I' ? 'I, susceptible with increased exposure' : 'R, resistant'}</div>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 9. Factor plate (showpiece) */

type FactorOrg = 'influenzae' | 'parainfluenzae' | 'xonly' | 'none';
const FACTOR_ORG: Record<FactorOrg, { label: string; x: boolean; v: boolean; xv: boolean; sat: boolean }> = {
  influenzae: { label: 'Haemophilus influenzae (X and V dependent)', x: false, v: false, xv: true, sat: true },
  parainfluenzae: { label: 'Haemophilus parainfluenzae (V dependent)', x: false, v: true, xv: true, sat: true },
  xonly: { label: 'X-dependent, V-independent organism', x: true, v: false, xv: true, sat: false },
  none: { label: 'Not factor dependent (e.g. an Enterobacterales contaminant)', x: true, v: true, xv: true, sat: false },
};

function FactorPlate(): ReactElement {
  const [org, setOrg] = useState<FactorOrg>('influenzae');
  const [plate, setPlate] = useState<'factor' | 'blood' | 'chocolate'>('factor');
  const o = FACTOR_ORG[org];
  const res = haemophilusFactors(o.x, o.v, o.xv, o.sat);
  const disks: { cx: number; cy: number; label: string; grow: boolean }[] = [
    { cx: 48, cy: 46, label: 'X', grow: o.x },
    { cx: 92, cy: 46, label: 'V', grow: o.v },
    { cx: 70, cy: 92, label: 'XV', grow: o.xv },
  ];
  const haze = useMemo(() => scatterColonies(53, 60, 70, 70, 56, 0.7, 1.1), []);

  return (
    <Frame id="factor-plate" title="Factor disks and satellitism" sub="X (haemin), V (NAD) and XV disks on a factor-free base, with a Staphylococcus streak on blood agar." src={['gn-cdc-hipink', 'gn-cdc-hisurv']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <svg viewBox="0 0 140 150" className="h-auto w-full" role="img" aria-label={`${plate} plate for ${o.label}`}>
            <PlateRim cx={70} cy={70} r={62} label={plate === 'factor' ? 'Factor-free base (Mueller-Hinton or tryptic soy)' : plate === 'blood' ? 'Sheep blood agar with a S. aureus streak' : 'Chocolate agar'} />
            <circle cx={70} cy={70} r={58} fill={plate === 'chocolate' ? 'hsl(25 45% 40%)' : plate === 'blood' ? 'hsl(0 40% 72%)' : 'hsl(45 25% 88%)'} fillOpacity={plate === 'chocolate' ? 0.75 : 0.6} />

            {plate === 'factor' && disks.map((d) => (
              <g key={d.label}>
                {d.grow && <circle cx={d.cx} cy={d.cy} r={17} fill="hsl(50 40% 85%)" fillOpacity={0.9} />}
                {d.grow && <circle cx={d.cx} cy={d.cy} r={17} fill="none" stroke="hsl(50 30% 45%)" strokeDasharray="1.5 1.5" />}
                <circle cx={d.cx} cy={d.cy} r={6.5} fill="hsl(0 0% 98%)" stroke="hsl(0 0% 40%)" strokeWidth={0.8} />
                <text x={d.cx} y={d.cy + 2.5} textAnchor="middle" fontSize={6} fill="hsl(0 0% 20%)" fontWeight="bold">{d.label}</text>
              </g>
            ))}

            {plate === 'blood' && (
              <>
                <path d="M70 16 L70 124" stroke="hsl(50 60% 88%)" strokeWidth={5} strokeLinecap="round" />
                <path d="M70 16 L70 124" stroke="hsl(50 40% 55%)" strokeWidth={5} strokeOpacity={0.3} strokeLinecap="round" />
                {o.sat && haze.map((c, i) => {
                  const d = Math.abs(c.x - 70);
                  if (d > 18 || d < 4) return null;
                  return <circle key={i} cx={c.x} cy={c.y} r={c.r * Math.max(0.3, 1 - d / 20)} fill="hsl(50 35% 92%)" stroke="hsl(50 25% 55%)" strokeWidth={0.2} />;
                })}
                {!o.sat && org === 'none' && haze.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="hsl(50 35% 92%)" stroke="hsl(50 25% 55%)" strokeWidth={0.2} />)}
                <text x={70} y={136} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">S. aureus streak leaks NAD</text>
              </>
            )}

            {plate === 'chocolate' && haze.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r * 1.6} fill="hsl(40 30% 82%)" stroke="hsl(30 25% 45%)" strokeWidth={0.3} />)}
            {plate === 'chocolate' && <text x={70} y={140} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">heat-lysed blood releases X and V</text>}
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <label className="block text-sm font-medium" htmlFor="factor-org">Organism on the plate</label>
          <select id="factor-org" value={org} onChange={(e) => setOrg(e.target.value as FactorOrg)} className="w-full rounded-xl border bg-background px-3 py-2 text-sm">
            {(Object.keys(FACTOR_ORG) as FactorOrg[]).map((k) => <option key={k} value={k}>{FACTOR_ORG[k].label}</option>)}
          </select>
          <Segmented value={plate} label="Plate" options={[{ v: 'factor' as const, l: 'Factor disks' }, { v: 'blood' as const, l: 'Blood + streak' }, { v: 'chocolate' as const, l: 'Chocolate' }]} onChange={setPlate} />
          <div className="rounded-xl border p-2">
            <Row k="Growth around X" v={o.x ? 'Yes' : 'No'} />
            <Row k="Growth around V" v={o.v ? 'Yes' : 'No'} />
            <Row k="Growth around XV" v={o.xv ? 'Yes' : 'No'} />
            <Row k="Satellitism on blood agar" v={o.sat ? 'Yes' : 'No'} />
          </div>
        </div>
      </div>
      <Verdict tone={res.code === 1 || res.code === 2 ? 'ok' : res.code === 0 ? 'stop' : 'warn'} title={res.name}>
        <p>{res.note}</p>
        <p className="mt-1">
          Sheep blood agar already contains haemin, but NAD stays locked inside intact red cells, which is the whole explanation for a blank blood agar plate beside a growing chocolate plate. Heating blood to make chocolate agar lyses the cells and releases both factors, and the brown colour is the visible sign that it has happened.
        </p>
        {plate === 'blood' && o.sat && <p className="mt-1 font-medium">Satellitism is the same chemistry in miniature: the staphylococcal streak leaks NAD and lyses nearby red cells, so Haemophilus grows as a band of tiny colonies only where that gradient reaches.</p>}
        {res.code === 4 && <p className="mt-1 font-medium">Growth everywhere on a factor-free base rules out Haemophilus. Go back to the Gram film and the primary plates before doing anything else.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 10. Fastidious picker */

interface FastOrg { name: string; medium: string; atmos: string; temp: string; days: string; alt: string }
interface Syndrome { id: string; label: string; organisms: FastOrg[]; note: string }
const SYNDROMES: Syndrome[] = [
  {
    id: 'meningitis', label: 'Meningitis, cerebrospinal fluid',
    organisms: [
      { name: 'Haemophilus influenzae', medium: 'Chocolate agar', atmos: '5% carbon dioxide', temp: '35 to 37 °C', days: '2 days', alt: 'Validated PCR from a sterile site; urine and serum antigen are unreliable for case classification.' },
      { name: 'Neisseria meningitidis', medium: 'Chocolate agar; a selective medium for non-sterile sites', atmos: '5% carbon dioxide', temp: '35 to 37 °C', days: '2 days', alt: 'Validated PCR from a sterile site. Serogroups A, B, C, W, X and Y cause most disease.' },
    ],
    note: 'Investigate suspected meningococcal disease immediately and report promptly to the local health department. Serotype or forward every invasive Haemophilus isolate, children under 5 first.',
  },
  {
    id: 'endocarditis', label: 'Endocarditis, blood cultures negative so far',
    organisms: [
      { name: 'HACEK group', medium: 'Standard blood culture bottles', atmos: 'As the instrument provides', temp: '35 to 37 °C', days: '5 days; extended incubation is unnecessary', alt: 'None needed; they grow within the standard incubation.' },
      { name: 'Cutibacterium acnes', medium: 'Standard bottles plus anaerobic subculture', atmos: 'Anaerobic', temp: '35 to 37 °C', days: 'Up to 14 days for some strains', alt: 'Valve tissue culture and sequencing.' },
      { name: 'Coxiella burnetii', medium: 'Not cultured in a routine laboratory', atmos: 'n/a', temp: 'n/a', days: 'n/a', alt: 'Serology, the best established serologic test for endocarditis.' },
      { name: 'Bartonella species', medium: 'Not reliably cultured', atmos: 'n/a', temp: 'n/a', days: 'n/a', alt: 'Serology, with valve PCR positive in 92% in one study.' },
      { name: 'Tropheryma whipplei', medium: 'Not cultured', atmos: 'n/a', temp: 'n/a', days: 'n/a', alt: 'Valve tissue PCR; blood PCR sensitivity is unknown, so a negative does not exclude it.' },
    ],
    note: 'At least three sets from different venipuncture sites, or two sets with two aerobic and one anaerobic bottle each, 10 mL per bottle. Send the valve for PCR when it comes out.',
  },
  {
    id: 'pneumonia', label: 'Severe community-acquired pneumonia',
    organisms: [
      { name: 'Legionella pneumophila', medium: 'Selective buffered charcoal yeast extract agar with antibiotics', atmos: 'Humid, with carbon dioxide', temp: '35 °C', days: 'Up to 14 days', alt: 'Urinary antigen (serogroup 1 only, sensitivity 70 to 100%) paired with a lower respiratory specimen by culture or NAAT.' },
      { name: 'Haemophilus influenzae', medium: 'Chocolate agar', atmos: '5% carbon dioxide', temp: '35 to 37 °C', days: '2 days', alt: 'Respiratory panel NAAT.' },
      { name: 'Moraxella catarrhalis', medium: 'Blood and chocolate agar', atmos: '5% carbon dioxide', temp: '35 to 37 °C', days: '2 days', alt: 'Butyrate esterase spot test on the colony.' },
    ],
    note: 'A positive urinary antigen is not a reason to skip the respiratory specimen: culture detects species and serogroups the antigen misses and allows clinical and environmental isolates to be compared in an outbreak.',
  },
  {
    id: 'diarrhoea', label: 'Diarrhoea, curved organisms suspected',
    organisms: [
      { name: 'Campylobacter jejuni', medium: 'Selective media', atmos: 'Reduced oxygen (microaerophilic)', temp: '42 °C', days: '72 h', alt: 'NAAT panel detects genus only; reflex culture is required for identification, subtyping and susceptibility.' },
      { name: 'Vibrio species', medium: 'Thiosulphate citrate bile salts sucrose agar, added on request', atmos: 'Air', temp: '35 to 37 °C', days: '1 to 2 days', alt: 'NAAT panels where available; TCBS is not a routine plate, so the request must raise Vibrio.' },
      { name: 'Yersinia enterocolitica', medium: 'CIN agar; cold enrichment or alkali treatment raises recovery', atmos: 'Air', temp: 'Room temperature to 28 °C', days: '2 days', alt: 'NAAT panels target only Y. enterocolitica; culture is required for species and susceptibility.' },
      { name: 'Aeromonas and Plesiomonas', medium: 'Blood agar and MacConkey; oxidase from a non-selective plate', atmos: 'Air', temp: '35 to 37 °C', days: '1 to 2 days', alt: 'Oxidase is the single test that separates them from Enterobacterales.' },
    ],
    note: 'Tell the laboratory what you suspect. None of TCBS, CIN or a 42 °C microaerophilic plate is part of a routine stool set.',
  },
  {
    id: 'cough', label: 'Prolonged paroxysmal cough',
    organisms: [
      { name: 'Bordetella pertussis', medium: 'Charcoal-based medium; Dacron or calcium alginate swab or a nasopharyngeal aspirate', atmos: 'Humid, air', temp: '35 to 37 °C', days: 'Up to 7 days', alt: 'PCR up to 3 to 4 weeks of cough; serology 2 to 8 weeks, up to 12 weeks less reliably. Culture only in the first 2 weeks.' },
    ],
    note: 'Cotton tips and wooden shafts inhibit Bordetella. A single-target PCR cannot name the species; multi-target assays allow speciation among Bordetella.',
  },
  {
    id: 'ulcer', label: 'Genital or systemic infection diagnosed off the plate',
    organisms: [
      { name: 'Treponema pallidum', medium: 'Not cultured', atmos: 'n/a', temp: 'n/a', days: 'n/a', alt: 'Treponemal and non-treponemal serology; darkfield or molecular testing of a lesion where available.' },
      { name: 'Borrelia burgdorferi', medium: 'Not cultured routinely', atmos: 'n/a', temp: 'n/a', days: 'n/a', alt: 'Standard two-tier (EIA then western blot) or modified two-tier (two EIAs). Disregard positive IgM beyond 30 days of illness.' },
      { name: 'Leptospira species', medium: 'Specialised media, rarely attempted', atmos: 'n/a', temp: '28 to 30 °C', days: 'Weeks', alt: 'Serology, with molecular testing early in illness.' },
      { name: 'Neisseria gonorrhoeae', medium: 'Selective chocolate-based medium', atmos: '5% carbon dioxide', temp: '35 to 37 °C', days: '2 days', alt: 'NAAT for diagnosis; culture when susceptibility is needed, for suspected treatment failure, and for surveillance.' },
    ],
    note: 'These are diagnosed by serology or molecular testing, so repeated plating wastes days. If a high-consequence organism such as Francisella or Brucella is suspected, stop work, close the container, telephone the laboratory director and refer to a reference laboratory.',
  },
];

function FastidiousPicker(): ReactElement {
  const [id, setId] = useState(SYNDROMES[0].id);
  const s = SYNDROMES.find((x) => x.id === id)!;
  return (
    <Frame id="fastidious-picker" title="What will not grow unless you ask for it" sub="By syndrome: the medium, atmosphere, temperature and days each organism needs, or the test that replaces culture." src={['gn-cdc-mening', 'gn-liesman2017', 'gn-cdc-legionella', 'gn-yb-campy', 'gn-cdc-pertussis', 'gn-cdc-lyme', 'gn-cdc-gc', 'gn-yb-yersinia']}>
      <label className="block text-sm font-medium" htmlFor="fast-syn">Syndrome and specimen</label>
      <select id="fast-syn" value={id} onChange={(e) => setId(e.target.value)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm">
        {SYNDROMES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
      </select>
      <div className="mt-3 space-y-2" aria-live="polite">
        {s.organisms.map((o) => (
          <div key={o.name} className="rounded-xl border p-2.5">
            <div className="text-sm font-semibold">{o.name}</div>
            <div className="mt-1 grid gap-x-4 text-xs sm:grid-cols-2">
              <Row k="Medium" v={o.medium} />
              <Row k="Atmosphere" v={o.atmos} />
              <Row k="Temperature" v={o.temp} />
              <Row k="Incubation" v={o.days} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground"><span className="font-medium">Instead of, or besides, culture: </span>{o.alt}</p>
          </div>
        ))}
      </div>
      <Verdict tone="info" title="What the bench has to do about it">{s.note}</Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 11. Curved organism fields */

type Curved = 'campy' | 'vibrio' | 'helico' | 'arco';
const CURVED: Record<Curved, { label: string; shape: string; atmos: string; temp: string; medium: string; note: string }> = {
  campy: { label: 'Campylobacter jejuni', shape: 'gull', atmos: 'Reduced oxygen (microaerophilic)', temp: '42 °C', medium: 'Selective media, 72 h', note: 'Pairs of curved cells join end to end into the gull-wing or S shape. Thin and pale with safranin, so a carbol fuchsin counterstain is used. Panels report genus only; reflex culture is required.' },
  vibrio: { label: 'Vibrio cholerae', shape: 'comma', atmos: 'Air', temp: '35 to 37 °C', medium: 'TCBS agar, added on request', note: 'Single comma-shaped cells, oxidase positive, with darting motility on a wet preparation. Sucrose fermentation gives yellow colonies on TCBS; V. parahaemolyticus stays green.' },
  helico: { label: 'Helicobacter pylori', shape: 'spiral', atmos: 'Microaerophilic', temp: '35 to 37 °C', medium: 'Enriched selective media, up to 10 days', note: 'Short spirals with several turns, strongly urease positive. Culture is reserved for susceptibility testing, because clarithromycin- or levofloxacin-containing salvage regimens are used only when susceptibility is confirmed.' },
  arco: { label: 'Arcobacter species', shape: 'gull', atmos: 'Aerotolerant, microaerophilic preferred', temp: '25 to 30 °C', medium: 'Selective media at a lower temperature', note: 'Looks like Campylobacter but grows aerotolerantly and at lower temperatures, so a 42 °C microaerophilic protocol misses it. Mass spectrometry separates them.' },
};

function CurvedField(): ReactElement {
  const [org, setOrg] = useState<Curved>('campy');
  const [panel, setPanel] = useState(true);
  const c = CURVED[org];
  const cells = useMemo(() => {
    const next = scatterColonies(org === 'campy' ? 7 : org === 'vibrio' ? 13 : org === 'helico' ? 29 : 41, 18, 100, 70, 60, 1, 1);
    return next.map((p, i) => ({ ...p, rot: (i * 47) % 360 }));
  }, [org]);

  const path = (shape: string) => {
    if (shape === 'comma') return 'M-9 3 q6 -8 14 -3 q-5 4 -14 3 Z';
    if (shape === 'spiral') return 'M-10 0 q4 -6 8 0 q4 6 8 0 q4 -6 7 -1';
    return 'M-12 4 q7 -9 12 -2 q5 7 12 -2';
  };

  return (
    <Frame id="curved-field" title="Curved and spiral organism fields" sub="Shape, atmosphere and temperature together, and the panel-versus-culture decision." src={['gn-yb-campy', 'gn-acg2024', 'gn-janda2021']}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <svg viewBox="0 0 200 140" className="h-auto w-full" role="img" aria-label={`Microscopy field of ${c.label}`}>
            <circle cx={100} cy={70} r={66} fill="hsl(330 25% 94%)" />
            <circle cx={100} cy={70} r={66} className="text-muted-foreground" fill="none" stroke="currentColor" strokeOpacity={0.3} />
            {[[70, 44], [128, 56], [86, 102], [134, 98]].map(([x, y], i) => (
              <g key={i} opacity={0.5}>
                <circle cx={x} cy={y} r={9} fill="hsl(330 30% 80%)" />
                <path d={`M${x - 4} ${y - 3} q4 -4 8 0 q-4 7 -8 0`} fill="hsl(285 35% 55%)" />
              </g>
            ))}
            {cells.map((p, i) => (
              <path key={i} d={path(c.shape)} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(0.9)`}
                fill={c.shape === 'spiral' ? 'none' : 'hsl(350 60% 42%)'} stroke="hsl(350 60% 42%)" strokeWidth={c.shape === 'spiral' ? 1.8 : 0.6} strokeLinecap="round" />
            ))}
            <line x1={150} y1={126} x2={180} y2={126} stroke="currentColor" strokeWidth={1.5} />
            <text x={165} y={122} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">5 µm</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <label className="block text-sm font-medium" htmlFor="curved-org">Organism</label>
          <select id="curved-org" value={org} onChange={(e) => setOrg(e.target.value as Curved)} className="w-full rounded-xl border bg-background px-3 py-2 text-sm">
            {(Object.keys(CURVED) as Curved[]).map((k) => <option key={k} value={k}>{CURVED[k].label}</option>)}
          </select>
          <div className="rounded-xl border p-2">
            <Row k="Atmosphere" v={c.atmos} />
            <Row k="Temperature" v={c.temp} />
            <Row k="Medium and time" v={c.medium} />
          </div>
          <Toggle label="A molecular panel has already reported this organism" on={panel} onChange={setPanel} hint="Does culture still have to be set up?" />
        </div>
      </div>
      <Verdict tone={panel && (org === 'campy' || org === 'helico') ? 'warn' : 'info'} title={c.label}>
        <p>{c.note}</p>
        {panel && org === 'campy' && <p className="mt-1 font-medium">Panels detect only Campylobacter species, so reflex culture is required for identification, subtyping and antimicrobial susceptibility testing, and a positive stool antigen is confirmed by culture.</p>}
        {panel && org === 'helico' && <p className="mt-1 font-medium">A positive non-invasive test is enough to treat first line, but a second-line clarithromycin or levofloxacin regimen needs susceptibility confirmed, which means culture or a molecular resistance assay.</p>}
        {panel && org === 'arco' && <p className="mt-1 font-medium">A panel that targets Campylobacter species may not cover Arcobacter at all, and a 42 °C microaerophilic culture will miss it.</p>}
        {!panel && <p className="mt-1">Without a panel the atmosphere and temperature above are what decide whether this organism appears at all. A routine aerobic 35 °C stool plate grows none of them.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 12. Gonorrhoea algorithm */

type Site = 'urogenital' | 'pharyngeal' | 'rectal' | 'conjunctival';
type Who = 'adult' | 'childLow' | 'neonate';

function GcAlgorithm(): ReactElement {
  const [site, setSite] = useState<Site>('urogenital');
  const [who, setWho] = useState<Who>('adult');
  const [failure, setFailure] = useState(false);

  const abuse = who === 'childLow' && site !== 'conjunctival';
  const naat = who === 'neonate' || abuse
    ? 'Culture is the test of record where a diagnosis may be used in a child-protection process; a NAAT may be run alongside but is not a substitute.'
    : site === 'pharyngeal' || site === 'rectal'
      ? 'A NAAT validated for extragenital specimens. Many assays are cleared only for urogenital sites, so check the validation before reporting.'
      : 'A urogenital NAAT on urine, a self-collected vaginal swab or a clinician-collected swab.';

  const culture = failure
    ? 'Required. A suspected treatment failure is one of the few situations in which culture must be done, because only an isolate gives a susceptibility result.'
    : who === 'neonate' || abuse
      ? 'Required, on selective chocolate-based medium in 5% carbon dioxide, with full identification.'
      : site === 'pharyngeal'
        ? 'Add culture where resistance surveillance is in place; pharyngeal infection is the hardest to clear and the site where resistance is selected.'
        : 'Not routine. Add it when a susceptibility result is needed or for surveillance.';

  const treat = who === 'adult'
    ? 'CDC recommends a single intramuscular dose of ceftriaxone 500 mg for uncomplicated urogenital, anorectal and pharyngeal infection. If injection is impossible, a single 800 mg dose of cefixime may be considered for expedited partner therapy.'
    : 'Paediatric and neonatal regimens are weight- and site-dependent and are set by the current CDC treatment guidelines, not by the laboratory. The laboratory contribution is the isolate, the identification and the susceptibility result.';

  const duty = [
    'Gonorrhoea is notifiable: report the case through the usual route.',
    failure ? 'Report the suspected treatment failure so the isolate can be characterised and the case followed up.' : null,
    abuse ? 'A positive result in a prepubertal child raises child protection. Keep the isolate, do not discard it, and follow the local safeguarding pathway.' : null,
    who === 'neonate' ? 'Ophthalmia neonatorum is an urgent result: telephone it.' : null,
  ].filter(Boolean) as string[];

  return (
    <Frame id="gc-algorithm" title="Gonorrhoea: which test, when culture, what the report supports" sub="Site and age change the specimen, the validation and the duty." src={['gn-cdc-gc']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented value={site} label="Site" options={[{ v: 'urogenital' as Site, l: 'Urogenital' }, { v: 'pharyngeal' as Site, l: 'Pharyngeal' }, { v: 'rectal' as Site, l: 'Rectal' }, { v: 'conjunctival' as Site, l: 'Conjunctival' }]} onChange={setSite} />
        <Segmented value={who} label="Patient" options={[{ v: 'adult' as Who, l: 'Adolescent or adult' }, { v: 'childLow' as Who, l: 'Prepubertal child' }, { v: 'neonate' as Who, l: 'Neonate' }]} onChange={setWho} />
      </div>
      <div className="mt-3"><Toggle label="Symptoms persist after recommended treatment" on={failure} onChange={setFailure} hint="This is the question that forces a culture." /></div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <div className="rounded-xl border p-2.5"><div className="text-xs font-semibold text-muted-foreground">Molecular test</div><p className="text-sm">{naat}</p></div>
        <div className="rounded-xl border p-2.5"><div className="text-xs font-semibold text-muted-foreground">Culture</div><p className="text-sm">{culture}</p></div>
        <div className="rounded-xl border p-2.5"><div className="text-xs font-semibold text-muted-foreground">What the report supports</div><p className="text-sm">{treat}</p></div>
      </div>
      <Verdict tone={failure || abuse ? 'stop' : 'info'} title={failure ? 'Suspected treatment failure: culture is not optional' : abuse ? 'Prepubertal child: handle as a safeguarding specimen' : 'Routine pathway'}>
        <ul className="list-disc pl-4">{duty.map((d) => <li key={d}>{d}</li>)}</ul>
        <p className="mt-1">Culture needs a selective chocolate-based medium in 5% carbon dioxide and survives transport poorly, so the swab goes to the bench quickly. Mass spectrometry has replaced sugar utilisation for identification, but it gives no susceptibility, which is why the isolate itself still matters.</p>
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 13. Anaerobe set-up */

type Spec = 'abscess' | 'tissue' | 'blood' | 'sinusTract' | 'sputum' | 'vaginalSwab';
const SPEC: Record<Spec, { label: string; acceptable: boolean; device: string; transport: string; plates: string; atmos: string; read: string; cost: string }> = {
  abscess: { label: 'Abscess pus, aspirated into a syringe', acceptable: true, device: 'Syringe aspirate, air expelled, or an oxygen-free transport vial', transport: 'Oxygen-free transport system, filled and capped, straight to the bench', plates: 'Anaerobic blood agar with vitamin K and haemin, kanamycin-vancomycin laked blood, phenylethyl alcohol, Bacteroides bile esculin, plus the aerobic set', atmos: 'Anaerobic jar, pouch or chamber at 35 to 37 °C', read: 'First read no earlier than 48 h; hold 5 to 7 days for slow organisms', cost: 'None: this is the specimen the whole workflow is designed for.' },
  tissue: { label: 'Surgical tissue, 1 cm cube', acceptable: true, device: 'Sterile container with a drop of saline to stop drying; no formalin', transport: 'Oxygen-free transport system; large pieces protect their own interior', plates: 'As for aspirated pus, with a quantitative plate if the question is burn or graft-bed colonisation', atmos: 'Anaerobic jar, pouch or chamber at 35 to 37 °C', read: 'First read no earlier than 48 h', cost: 'None, and tissue beats pus for Actinomyces and for deep bone or prosthesis work.' },
  blood: { label: 'Blood for culture, anaerobic bottle', acceptable: true, device: 'Paired aerobic and anaerobic bottles, correctly filled', transport: 'To the instrument without delay; do not refrigerate', plates: 'Anaerobic subculture of the positive bottle onto the anaerobic set', atmos: 'Instrument incubation, then anaerobic subculture', read: 'Standard 5 days covers HACEK; up to 14 days for some Cutibacterium strains', cost: 'An underfilled bottle is the commonest reason an anaerobe is missed in blood.' },
  sinusTract: { label: 'Swab from a draining sinus tract', acceptable: false, device: 'Not acceptable: ask for a deep aspirate or operative tissue', transport: 'n/a', plates: 'n/a', atmos: 'n/a', read: 'n/a', cost: 'A sinus-tract swab grows the flora colonising the tract, not the organism in the bone. Reporting it sends treatment after the wrong organism.' },
  sputum: { label: 'Expectorated sputum', acceptable: false, device: 'Not acceptable for anaerobic culture: ask for a protected brush, lavage or pleural fluid', transport: 'n/a', plates: 'n/a', atmos: 'n/a', read: 'n/a', cost: 'The mouth carries anaerobes in vast numbers, so any anaerobe grown from expectorated sputum is uninterpretable.' },
  vaginalSwab: { label: 'Vaginal or perineal swab', acceptable: false, device: 'Not acceptable: ask for an aspirate of the collection, or operative material', transport: 'n/a', plates: 'n/a', atmos: 'n/a', read: 'n/a', cost: 'Resident anaerobic flora makes the result meaningless; an anaerobe reported from here is a normal finding presented as a result.' },
};

function AnaerobeSetup(): ReactElement {
  const [spec, setSpec] = useState<Spec>('abscess');
  const [colonies, setColonies] = useState(64);
  const [aero, setAero] = useState<'obligate' | 'facultative' | 'microaero'>('obligate');
  const s = SPEC[spec];
  const perMl = cfuPerMl(colonies, 1);
  const perGram = cfuPerGram(colonies, 0.1, 1000, 10);
  const significant = perGram >= TISSUE_SIGNIFICANT;

  const growAn = aero !== 'microaero';
  const growAir = aero === 'facultative';
  const growMicro = aero !== 'obligate';

  return (
    <Frame id="anaerobe-setup" title="Anaerobe set-up and the aerotolerance test" sub="Specimen, device, transport, plates, atmosphere and read days, with what a swab would have cost." src={['gn-church2016', 'gn-liesman2017']}>
      <label className="block text-sm font-medium" htmlFor="an-spec">Specimen offered</label>
      <select id="an-spec" value={spec} onChange={(e) => setSpec(e.target.value as Spec)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm">
        {(Object.keys(SPEC) as Spec[]).map((k) => <option key={k} value={k}>{SPEC[k].label}</option>)}
      </select>

      <div className="mt-3 rounded-xl border p-2.5">
        <Row k="Collection device" v={s.device} />
        <Row k="Transport" v={s.transport} />
        <Row k="Plates" v={s.plates} />
        <Row k="Atmosphere" v={s.atmos} />
        <Row k="Read days" v={s.read} />
      </div>

      <Verdict tone={s.acceptable ? 'ok' : 'stop'} title={s.acceptable ? 'Acceptable for anaerobic culture' : 'Not acceptable for anaerobic culture'}>
        <p>{s.cost}</p>
        {s.acceptable && <p className="mt-1">Plates in anaerobic jars are not examined until 48 h after inoculation: opening the jar earlier exposes microcolonies to oxygen before they can survive it, so an early look destroys the culture it was meant to read. A chamber lets plates be read without that exposure.</p>}
      </Verdict>

      {spec === 'tissue' && (
        <div className="mt-3 rounded-xl bg-muted/60 p-3">
          <div className="text-sm font-semibold">Quantitative tissue culture</div>
          <p className="mt-1 text-xs text-muted-foreground">1 g of tissue homogenised in 10 mL, 0.1 mL of a 1:1000 dilution plated. Significant growth is conventionally 1e5 CFU/g or more.</p>
          <div className="mt-2"><Slider label="Colonies counted on the plate" value={colonies} min={0} max={300} step={1} onChange={setColonies} /></div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Stat label="From a 1 µL loop" value={`${perMl.toLocaleString()} CFU/mL`} />
            <Stat label="Tissue count" value={`${perGram.toExponential(1)} CFU/g`} tone={significant ? 'hsl(350 70% 45%)' : undefined} />
          </div>
          <div aria-live="polite" className="mt-1 text-sm">{significant ? 'At or above the conventional significance threshold of 1e5 CFU/g.' : 'Below the conventional significance threshold of 1e5 CFU/g.'}</div>
        </div>
      )}

      <div className="mt-4">
        <div className="text-sm font-semibold">Aerotolerance test, drawn on paired plates</div>
        <Segmented value={aero} label="Aerotolerance result" options={[{ v: 'obligate' as const, l: 'Obligate anaerobe' }, { v: 'facultative' as const, l: 'Facultative' }, { v: 'microaero' as const, l: 'Microaerophile' }]} onChange={setAero} />
        <svg viewBox="0 0 230 96" className="mt-2 h-auto w-full" role="img" aria-label={`Aerotolerance plates for a ${aero}`}>
          {([['Anaerobic', 40, growAn], ['Air', 115, growAir], ['Microaerophilic', 190, growMicro]] as [string, number, boolean][]).map(([label, cx, grow]) => (
            <g key={label}>
              <PlateRim cx={cx} cy={40} r={32} label={label} />
              <circle cx={cx} cy={40} r={29} fill="hsl(0 35% 88%)" fillOpacity={0.55} />
              {grow
                ? <path d={`M${cx - 18} 26 q18 -6 34 4 M${cx - 18} 34 q18 -6 34 4 M${cx - 18} 42 q18 -6 34 4`} stroke="hsl(45 40% 55%)" strokeWidth={4} strokeLinecap="round" fill="none" />
                : <text x={cx} y={44} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">no growth</text>}
            </g>
          ))}
        </svg>
        <p className="text-sm" aria-live="polite">
          {aero === 'obligate' && 'Growth only on the anaerobic plate: an obligate anaerobe. Without this test, any organism that happens to grow on an anaerobic plate gets reported as an anaerobe, which is one of the commonest errors in this area.'}
          {aero === 'facultative' && 'Growth in all atmospheres: a facultative organism. It should already have grown on the routine aerobic plates, so check whether it did and whether it was reported there.'}
          {aero === 'microaero' && 'Growth only in the microaerophilic set: a microaerophile such as Campylobacter or a nutritionally variant streptococcus, not an obligate anaerobe.'}
        </p>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 14. Clostridioides difficile algorithm (showpiece) */

function CdiffAlgorithm(): ReactElement {
  const [formed, setFormed] = useState(false);
  const [stools, setStools] = useState(5);
  const [ageMonths, setAge] = useState(480);
  const [laxative, setLaxative] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [gdh, setGdh] = useState<boolean | null>(true);
  const [toxin, setToxin] = useState<boolean | null>(false);
  const [naat, setNaat] = useState<boolean | null>(null);

  const r = cdiffDecision({ formed, stoolsPerDay: stools, ageMonths, laxative48h: laxative, testedWithin7Days: repeat, gdh, toxin, naat });
  const gate = r.code <= 4;
  const ageLabel = ageMonths <= 24 ? `${ageMonths} months` : `${Math.round(ageMonths / 12)} years`;

  const presets: { l: string; set: () => void }[] = [
    { l: 'Inpatient day 9, 5 unformed stools', set: () => { setFormed(false); setStools(5); setAge(480); setLaxative(false); setRepeat(false); setGdh(true); setToxin(true); setNaat(null); } },
    { l: '10-month-old with diarrhoea', set: () => { setFormed(false); setStools(6); setAge(10); setLaxative(false); setRepeat(false); setGdh(true); setToxin(true); setNaat(null); } },
    { l: 'Formed stool, "rule out C. diff"', set: () => { setFormed(true); setStools(1); setAge(600); setLaxative(false); setRepeat(false); setGdh(null); setToxin(null); setNaat(null); } },
    { l: 'Split result awaiting arbitration', set: () => { setFormed(false); setStools(4); setAge(540); setLaxative(false); setRepeat(false); setGdh(true); setToxin(false); setNaat(null); } },
  ];

  return (
    <Frame id="cdiff-algorithm" title="Clostridioides difficile: test or do not test, then how to word it" sub="The specimen and the patient decide before any assay does." src={['gn-idsa2018cdi']}>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {presets.map((p) => <Button key={p.l} variant="soft" className="px-2.5 py-1 text-xs" onClick={p.set}>{p.l}</Button>)}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Stool is formed" on={formed} onChange={setFormed} hint="A formed stool cannot establish infection; toxigenic organism in it is colonisation." />
        <Toggle label="Already tested within the last 7 days" on={repeat} onChange={setRepeat} hint="No repeat testing within 7 days in the same episode." />
        <Toggle label="Laxatives in the last 48 h" on={laxative} onChange={setLaxative} hint="Laxative stools are not unexplained diarrhoea." />
        <Slider label="Unformed stools in 24 h" value={stools} min={0} max={12} step={1} onChange={setStools} hint="The tested population is 3 or more." />
        <div className="sm:col-span-2">
          <Slider label={`Age (${ageLabel})`} value={ageMonths} min={1} max={960} step={1} unit=" mo" onChange={setAge} hint="Never routinely at 12 months and under; not routinely at 1 to 2 years." />
        </div>
      </div>

      <div className={cn('mt-3 rounded-xl border p-3 transition', gate && 'opacity-50')}>
        <div className="mb-2 text-sm font-semibold">Assay results {gate && <span className="font-normal text-muted-foreground">(not reached: the specimen or patient gate stops first)</span>}</div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Segmented value={gdh === null ? 'x' : gdh ? 'p' : 'n'} label="Glutamate dehydrogenase" options={[{ v: 'x', l: 'Not run' }, { v: 'p', l: 'Positive' }, { v: 'n', l: 'Negative' }]} onChange={(v) => setGdh(v === 'x' ? null : v === 'p')} />
          <Segmented value={toxin === null ? 'x' : toxin ? 'p' : 'n'} label="Toxin immunoassay" options={[{ v: 'x', l: 'Not run' }, { v: 'p', l: 'Positive' }, { v: 'n', l: 'Negative' }]} onChange={(v) => setToxin(v === 'x' ? null : v === 'p')} />
          <Segmented value={naat === null ? 'x' : naat ? 'p' : 'n'} label="Toxin-gene NAAT" options={[{ v: 'x', l: 'Not run' }, { v: 'p', l: 'Detected' }, { v: 'n', l: 'Not detected' }]} onChange={(v) => setNaat(v === 'x' ? null : v === 'p')} />
        </div>
      </div>

      <svg viewBox="0 0 300 54" className="mt-3 h-auto w-full" role="img" aria-label="Algorithm path">
        {([['Specimen', r.code !== 0], ['Patient', r.code > 4 || r.code === 0], ['GDH + toxin', r.code >= 5], ['Arbitration', r.code >= 7 && r.code <= 9], ['Report', r.code === 5 || r.code === 6 || r.code === 8 || r.code === 9]] as [string, boolean][]).map(([l, done], i) => (
          <g key={l}>
            <rect x={6 + i * 59} y={14} width={52} height={22} rx={6} fill={done ? 'hsl(150 55% 45%)' : 'currentColor'} fillOpacity={done ? 0.25 : 0.08} className="text-muted-foreground" stroke="currentColor" strokeOpacity={0.3} />
            <text x={32 + i * 59} y={28} textAnchor="middle" fontSize={7.5} fill="currentColor">{l}</text>
            {i < 4 && <path d={`M${58 + i * 59} 25 h7`} stroke="currentColor" strokeOpacity={0.4} strokeWidth={1.2} />}
          </g>
        ))}
      </svg>

      <Verdict tone={r.tone} title={r.verdict}>
        <p>{r.detail}</p>
        {r.code === 8 && <p className="mt-1 font-medium">Report wording: toxigenic C. difficile detected, free toxin not detected. Interpret with the clinical picture. A bare positive here is how asymptomatic carriers get treated.</p>}
        {r.code === 6 && <p className="mt-1">Toxigenic culture and the cell cytotoxicity neutralisation assay remain the reference methods, but both are too slow to carry this decision.</p>}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 15. Nagler plate */

function NaglerPlate(): ReactElement {
  const [lecithinase, setLecithinase] = useState(true);
  const [hour, setHour] = useState(24);
  const spread = Math.min(1, Math.max(0, (hour - 6) / 24));
  const theta = 4 + spread * 5;
  const alpha = theta + 5 + spread * 11;

  return (
    <Frame id="nagler-plate" title="Egg-yolk agar, the antitoxin half, and double-zone haemolysis" sub="Lecithinase opacity on one half only, beside the two haemolysis zones." src={['gn-church2016']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 140 150" className="h-auto w-full" role="img" aria-label={`Egg-yolk agar at ${hour} hours, lecithinase ${lecithinase ? 'positive' : 'negative'}`}>
            <PlateRim cx={70} cy={70} r={62} label="Egg-yolk agar" />
            <circle cx={70} cy={70} r={58} fill="hsl(48 55% 86%)" fillOpacity={0.8} />
            <path d="M70 12 A58 58 0 0 0 70 128 Z" fill="hsl(200 30% 80%)" fillOpacity={0.35} />
            <line x1={70} y1={12} x2={70} y2={128} className="text-muted-foreground" stroke="currentColor" strokeOpacity={0.5} strokeDasharray="3 2" />
            <text x={38} y={22} textAnchor="middle" fontSize={7} fill="currentColor" className="text-muted-foreground">antitoxin</text>
            <text x={104} y={22} textAnchor="middle" fontSize={7} fill="currentColor" className="text-muted-foreground">untreated</text>
            {lecithinase && <ellipse cx={100} cy={70} rx={12 + spread * 14} ry={9 + spread * 10} fill="hsl(40 30% 70%)" fillOpacity={0.9} />}
            <path d="M70 46 h44" stroke="hsl(50 40% 70%)" strokeWidth={5} strokeLinecap="round" />
            <path d="M26 46 h44" stroke="hsl(50 40% 70%)" strokeWidth={5} strokeLinecap="round" />
            <path d="M70 94 h44" stroke="hsl(50 40% 70%)" strokeWidth={5} strokeLinecap="round" />
            <path d="M26 94 h44" stroke="hsl(50 40% 70%)" strokeWidth={5} strokeLinecap="round" />
            <text x={70} y={142} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{hour} h, anaerobic</text>
          </svg>
        </div>
        <div className="min-w-0">
          <svg viewBox="0 0 140 150" className="h-auto w-full" role="img" aria-label="Double-zone haemolysis on anaerobic blood agar">
            <PlateRim cx={70} cy={70} r={62} label="Anaerobic blood agar" />
            <circle cx={70} cy={70} r={58} fill="hsl(0 42% 72%)" fillOpacity={0.75} />
            <circle cx={70} cy={70} r={alpha} fill="hsl(0 30% 82%)" fillOpacity={0.85} />
            <circle cx={70} cy={70} r={theta} fill="hsl(45 30% 94%)" />
            <circle cx={70} cy={70} r={theta * 0.55} fill="hsl(50 40% 80%)" stroke="hsl(50 30% 50%)" strokeWidth={0.6} />
            <line x1={70} y1={70} x2={70 + theta} y2={70} stroke="hsl(0 0% 20%)" strokeWidth={0.7} />
            <line x1={70} y1={70 + theta} x2={70} y2={70 + alpha} stroke="hsl(0 0% 20%)" strokeWidth={0.7} strokeDasharray="2 1.5" />
            <text x={96} y={64} fontSize={7} fill="currentColor" className="text-muted-foreground">theta toxin: complete</text>
            <text x={76} y={70 + alpha + 9} fontSize={7} fill="currentColor" className="text-muted-foreground">alpha toxin: partial</text>
          </svg>
        </div>
      </div>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <Slider label="Hours of incubation" value={hour} min={6} max={48} step={2} unit=" h" onChange={setHour} />
        <Toggle label="Organism produces lecithinase" on={lecithinase} onChange={setLecithinase} hint="Turn it off to see a lecithinase-negative Clostridium." />
      </div>
      <Verdict tone={lecithinase ? 'warn' : 'info'} title={lecithinase ? 'Lecithinase positive, inhibited on the antitoxin half' : 'Lecithinase negative'}>
        <p>
          Egg-yolk agar is a differential medium for Clostridium species that produce lecithinase, lipase and proteolytic enzymes. Lecithinase splits the lecithin in the yolk and the medium turns opaque around the growth. Spreading one half of the plate with specific antitoxin before inoculation blocks the opacity on that half only, which is the Nagler reading: opacity on the untreated half and none on the treated half.
        </p>
        <p className="mt-1">
          Beside it, on anaerobic blood agar, Clostridium perfringens gives double-zone haemolysis: a narrow inner zone of complete haemolysis from theta toxin inside a wide outer zone of partial haemolysis from alpha toxin, the same phospholipase activity read on red cells instead of egg yolk.
        </p>
        <p className="mt-1 font-medium">For gas gangrene the specimen is tissue, not a swab. Clostridium tetani and C. botulinum are named only so you recognise them: suspected botulism specimens go to the public health laboratory with a telephone call, and no botulism procedure belongs in a routine laboratory.</p>
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════════════ 16. Anaerobe identification tree */

const AN_RESULTS = (vanc: boolean, kana: boolean, coli: boolean, bile: boolean, pigment: boolean, gp: boolean) => {
  const g = anaerobeGroup(vanc, kana, coli, bile, pigment, gp);
  const source: Record<number, string> = {
    1: 'Usual source: colon, intra-abdominal collection, pelvic infection. Expect the CepA cephalosporinase; clindamycin and moxifloxacin non-susceptibility is 20 to 60% worldwide.',
    2: 'Usual source: mouth, sinus, bite wound, female genital tract. Beta-lactamase is common in Prevotella.',
    3: 'Usual source: mouth and pharynx. F. necrophorum sits behind Lemierre syndrome after a sore throat in a teenager or young adult.',
    4: 'Usual source: mixed oral or abdominal flora, usually a bystander rather than the pathogen.',
    5: 'Usual source: depends on the genus. Clostridium from bowel or soil, Cutibacterium from skin and devices, Actinomyces from mouth or pelvis, Peptostreptococcus from any mixed abscess.',
    0: 'Repeat on a pure subculture before going further.',
  };
  return { tone: (g.code === 0 ? 'warn' : g.code === 1 ? 'stop' : 'info') as 'ok' | 'warn' | 'stop' | 'info', title: g.group, body: `${g.note} ${source[g.code] ?? ''}` };
};

function AnaerobeTree(): ReactElement {
  return (
    <Tree
      id="anaerobe-tree"
      title="Anaerobe identification tree"
      sub="Gram reaction and shape first, then bile, pigment, the special-potency disks and spot indole."
      src={['gn-church2016', 'gn-anident', 'gn-jean2022']}
      start="gram"
      nodes={{
        gram: {
          q: 'Gram reaction and shape on the pure subculture',
          help: 'Re-read the film before anything else: poorly decolourised Gram positives are the usual reason a disk pattern makes no sense.',
          options: [
            { label: 'Gram-negative rod', next: 'bile' },
            { label: 'Gram-negative coccus', next: 'coccus' },
            { label: 'Gram-positive rod or coccus', result: AN_RESULTS(true, false, false, false, false, true) },
          ],
        },
        coccus: {
          q: 'Kanamycin 1000 µg disk',
          help: 'A Gram-negative anaerobic coccus is almost always Veillonella.',
          options: [
            { label: 'Susceptible (a zone)', result: AN_RESULTS(false, true, false, false, false, false) },
            { label: 'Resistant', result: AN_RESULTS(false, false, false, false, false, false) },
          ],
        },
        bile: {
          q: 'Growth on Bacteroides bile esculin agar (20% bile with esculin)',
          help: 'Black or brown colonies mean bile resistance with esculin hydrolysis.',
          options: [
            { label: 'Grows, brown to black colonies', next: 'bileYes' },
            { label: 'No growth', next: 'disks' },
          ],
        },
        bileYes: {
          q: 'Special-potency disks: vancomycin 5 µg, kanamycin 1000 µg, colistin 10 µg',
          help: 'Place them on a pure subculture. They are an identification aid, not a susceptibility test.',
          options: [
            { label: 'Resistant to all three', result: AN_RESULTS(false, false, false, true, false, false) },
            { label: 'Any vancomycin zone', result: AN_RESULTS(true, false, false, true, false, true) },
          ],
        },
        disks: {
          q: 'Special-potency disks and pigment',
          help: 'Pigmented species darken from tan to black over 5 to 7 days and fluoresce brick red under a Wood lamp before the pigment appears.',
          options: [
            { label: 'Kanamycin resistant, colistin susceptible, pigment or brick-red fluorescence', result: AN_RESULTS(false, false, true, false, true, false) },
            { label: 'Kanamycin and colistin susceptible, spot indole positive', result: AN_RESULTS(false, true, true, false, false, false) },
            { label: 'Any vancomycin zone', result: AN_RESULTS(true, false, false, false, false, true) },
            { label: 'Resistant to all three, no growth in bile', result: AN_RESULTS(false, false, false, false, false, false) },
          ],
        },
      }}
    />
  );
}

/* ───────────────────────────────────────── registry */

export const TOOLS_GNEG: Record<string, () => ReactElement> = {
  'maconkey-lab': () => <MacConkeyLab />,
  'entero-tree': () => <EnteroTree />,
  'swarm-urease': () => <SwarmUrease />,
  'stool-pathogen': () => <StoolPathogen />,
  'nonferm-id': () => <NonfermId />,
  'pigment-plate': () => <PigmentPlate />,
  'cf-workflow': () => <CfWorkflow />,
  'resist-fingerprint': () => <ResistFingerprint />,
  'factor-plate': () => <FactorPlate />,
  'fastidious-picker': () => <FastidiousPicker />,
  'curved-field': () => <CurvedField />,
  'gc-algorithm': () => <GcAlgorithm />,
  'anaerobe-setup': () => <AnaerobeSetup />,
  'cdiff-algorithm': () => <CdiffAlgorithm />,
  'nagler-plate': () => <NaglerPlate />,
  'anaerobe-tree': () => <AnaerobeTree />,
};
