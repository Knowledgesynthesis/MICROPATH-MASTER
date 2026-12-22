/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_GPOS alongside the tool components. */
import { useState, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Frame, Stat } from './Frame';
import { Sorter, Tree } from './Kit';
import {
  cefoxitinCutoff, consBand, consScore, enteroAmpicillinResistant, enteroVancomycinCutoff,
  enteroVancomycinResistant, hlarGentamicin, hlarStreptomycin, holdDays, listeriaMotile,
  mrsaCall, optochinPneumococcus, pneumoReport, vancomycinBand, vreAction,
  type EnteroSpecies, type StaphSpecies,
} from '@/lib/clinical/gpos';

/* ───────────────────────── shared drawing helpers ───────────────────────── */

/** Deterministic pseudo-random in [0,1) from an integer seed: plates and fields never jitter. */
function rnd(seed: number) {
  const x = Math.sin((seed + 1) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** A stained field drawn to scale (10 µm scale bar): clusters, chains or rods. */
function GramField({ hue = 230, shape = 'clusters', label }: { hue?: number; shape?: 'clusters' | 'chains' | 'rods' | 'branching'; label: string }) {
  const cells: ReactElement[] = [];
  const colour = `hsl(${hue} 60% 42%)`;
  if (shape === 'rods') {
    for (let i = 0; i < 18; i++) {
      const x = 20 + rnd(i + 3) * 185;
      const y = 18 + rnd(i + 31) * 92;
      const a = rnd(i + 57) * 180;
      cells.push(<rect key={`r${i}`} x={x} y={y} width={12} height={4.4} rx={2.1} fill={colour} transform={`rotate(${a.toFixed(1)} ${x + 6} ${y + 2.2})`} />);
    }
  } else if (shape === 'branching') {
    for (let i = 0; i < 5; i++) {
      const x0 = 24 + i * 42;
      const y0 = 20 + rnd(i + 2) * 30;
      cells.push(<path key={`b${i}`} d={`M${x0} ${y0} q 14 24 6 46 M${x0 + 6} ${y0 + 24} q 18 6 30 22 M${x0 + 2} ${y0 + 10} q -14 10 -18 26`} fill="none" stroke={colour} strokeWidth={2.1} strokeDasharray="5 2.2" strokeLinecap="round" />);
    }
  } else if (shape === 'chains') {
    for (let c = 0; c < 4; c++) {
      const x0 = 22 + c * 50;
      const y0 = 26 + rnd(c + 11) * 58;
      for (let k = 0; k < 6; k++) cells.push(<circle key={`c${c}-${k}`} cx={x0 + k * 8} cy={y0 + Math.sin(k / 1.6 + c) * 5} r={4} fill={colour} />);
    }
  } else {
    for (let g = 0; g < 4; g++) {
      const gx = 34 + g * 48 + rnd(g) * 8;
      const gy = 34 + rnd(g + 7) * 48;
      for (let k = 0; k < 9; k++) {
        const ang = (k / 9) * Math.PI * 2 + rnd(g + k) * 1.2;
        const rad = 4 + rnd(g * 9 + k) * 11;
        cells.push(<circle key={`g${g}-${k}`} cx={gx + Math.cos(ang) * rad} cy={gy + Math.sin(ang) * rad} r={4.2} fill={colour} />);
      }
    }
  }
  return (
    <svg viewBox="0 0 230 132" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label={label}>
      {cells}
      <line x1={40} x2={130} y1={122} y2={122} stroke="currentColor" className="text-muted-foreground" strokeWidth={1.5} />
      <text x={6} y={125} fontSize={8} className="text-muted-foreground" fill="currentColor">10 µm</text>
    </svg>
  );
}

/** Disk-diffusion plate drawn to scale: 90 mm plate, 6 mm disk, measurable zone and a cut-off ring. */
function DiskPlate({ zoneMm, cutoffMm, label, hue = 230 }: { zoneMm: number; cutoffMm: number; label: string; hue?: number }) {
  const pxPerMm = 170 / 90;
  const cx = 95, cy = 95;
  const z = (Math.max(6, Math.min(45, zoneMm)) * pxPerMm) / 2;
  const cut = (Math.max(6, Math.min(45, cutoffMm)) * pxPerMm) / 2;
  const dots: ReactElement[] = [];
  for (let i = 0; i < 300; i++) {
    const a = rnd(i) * Math.PI * 2;
    const r = Math.sqrt(rnd(i + 99)) * 82;
    if (r < z) continue;
    dots.push(<circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={1.5} fill={`hsl(${hue} 45% 55%)`} fillOpacity={0.75} />);
  }
  return (
    <svg viewBox="0 0 190 200" className="h-auto w-full" role="img" aria-label={`${label}: zone ${zoneMm} mm against a cut-off of ${cutoffMm} mm`}>
      <circle cx={cx} cy={cy} r={85} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.35} />
      {dots}
      <circle cx={cx} cy={cy} r={z} fill="hsl(var(--card))" stroke={`hsl(${hue} 60% 45%)`} strokeDasharray="4 3" />
      <circle cx={cx} cy={cy} r={cut} fill="none" stroke="hsl(45 90% 45%)" strokeWidth={1.4} strokeDasharray="2 3" />
      <circle cx={cx} cy={cy} r={(6 * pxPerMm) / 2} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.6} />
      <line x1={cx} x2={cx + z} y1={cy} y2={cy} stroke="currentColor" strokeWidth={1.2} />
      <text x={cx + 4} y={cy - 4} fontSize={9} fill="currentColor">{zoneMm} mm</text>
      <text x={cx} y={192} fontSize={8.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{label}</text>
      <text x={cx} y={199} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">gold dashes = {cutoffMm} mm cut-off</text>
    </svg>
  );
}

/* ───────────────────────── 1. staph-id ───────────────────────── */

type IdAnswers = { catalase?: 'pos' | 'neg'; pigment?: 'gold' | 'white'; slide?: 'pos' | 'neg'; tube?: 'pos' | 'neg'; dnase?: 'pos' | 'neg'; novo?: 'R' | 'S' };
const CANDIDATES = ['S. aureus', 'S. lugdunensis', 'S. epidermidis', 'S. saprophyticus', 'S. haemolyticus'] as const;

function keepCandidate(sp: string, a: IdAnswers): boolean {
  if (a.catalase === 'neg') return false;
  if (a.slide === 'pos' && !(sp === 'S. aureus' || sp === 'S. lugdunensis')) return false;
  if (a.slide === 'neg' && (sp === 'S. aureus' || sp === 'S. lugdunensis')) return false;
  if (a.tube === 'pos' && sp !== 'S. aureus') return false;
  if (a.tube === 'neg' && sp === 'S. aureus') return false;
  if (a.dnase === 'pos' && sp !== 'S. aureus') return false;
  if (a.novo === 'R' && sp !== 'S. saprophyticus') return false;
  if (a.novo === 'S' && sp === 'S. saprophyticus') return false;
  if (a.pigment === 'gold' && (sp === 'S. epidermidis' || sp === 'S. saprophyticus')) return false;
  return true;
}

function StaphId() {
  const START: IdAnswers = { catalase: 'pos', pigment: 'gold', slide: 'pos', tube: 'pos', dnase: 'neg', novo: 'S' };
  const [a, setA] = useState<IdAnswers>(START);
  const live = CANDIDATES.filter((c) => keepCandidate(c, a));
  const set = <K extends keyof IdAnswers>(k: K, v: IdAnswers[K]) => setA((p) => ({ ...p, [k]: v }));
  const report =
    live.length === 1
      ? live[0] === 'S. aureus'
        ? 'Report Staphylococcus aureus, add a cefoxitin screen and the full panel.'
        : live[0] === 'S. lugdunensis'
          ? 'Report Staphylococcus lugdunensis: treat it like S. aureus clinically and use the 27 mm cefoxitin cut-off.'
          : live[0] === 'S. saprophyticus'
            ? 'Report Staphylococcus saprophyticus, a true urinary pathogen at counts below 10^5 CFU/mL.'
            : `Report coagulase-negative staphylococcus (${live[0]}); significance depends on sets, time and hardware.`
      : 'Keep going: more than one species still fits.';
  return (
    <Frame id="staph-id" title="Identification walker: cluster field to report wording" sub="Answer each bench step. The candidate list narrows and the report sentence appears." src={['gp-smi-id7', 'gp-smi-tp10', 'gp-ifu-novo']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <GramField label="Gram-positive cocci in grape-like clusters" />
          <p className="mt-1 text-xs text-muted-foreground">Cocci about 0.9 µm across in clusters: division in more than one plane. Chains or pairs would send you to the streptococcus pathway.</p>
        </div>
        <div className="min-w-0 space-y-2">
          <Segmented label="1. Catalase, 3% hydrogen peroxide, colony off a blood-free medium" value={a.catalase ?? 'pos'} options={[{ v: 'pos', l: 'Bubbles' }, { v: 'neg', l: 'No bubbles' }]} onChange={(v) => set('catalase', v as 'pos' | 'neg')} />
          <Segmented label="2. Colony on blood agar at 24 h" value={a.pigment ?? 'gold'} options={[{ v: 'gold', l: 'Golden, haemolytic' }, { v: 'white', l: 'White, no haemolysis' }]} onChange={(v) => set('pigment', v as 'gold' | 'white')} />
          <Segmented label="3. Slide coagulase (bound coagulase, clumping factor)" value={a.slide ?? 'pos'} options={[{ v: 'pos', l: 'Clumps in 10 s' }, { v: 'neg', l: 'No clumping' }]} onChange={(v) => set('slide', v as 'pos' | 'neg')} />
          <Segmented label="4. Tube coagulase (free coagulase), 4 h then 24 h" value={a.tube ?? 'pos'} options={[{ v: 'pos', l: 'Clot' }, { v: 'neg', l: 'No clot at 24 h' }]} onChange={(v) => set('tube', v as 'pos' | 'neg')} />
          <Segmented label="5. DNase, 1 N HCl flood of an 18-24 h plate" value={a.dnase ?? 'neg'} options={[{ v: 'pos', l: 'Clear zone' }, { v: 'neg', l: 'No zone' }]} onChange={(v) => set('dnase', v as 'pos' | 'neg')} />
          <Segmented label="6. Novobiocin 5 µg disk (urinary isolate)" value={a.novo ?? 'S'} options={[{ v: 'S', l: 'Zone 16 mm or more' }, { v: 'R', l: 'Zone under 16 mm' }]} onChange={(v) => set('novo', v as 'R' | 'S')} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1" aria-live="polite">
        {CANDIDATES.map((c) => (
          <span key={c} className={`rounded-full border px-2 py-0.5 text-xs ${live.includes(c) ? 'border-primary bg-primary/10 font-semibold' : 'line-through opacity-40'}`}>{c}</span>
        ))}
      </div>
      <div className="mt-3">
        <Verdict tone={live.length === 1 ? 'ok' : 'info'} title={live.length === 1 ? live[0] : `${live.length} candidates still fit`}>
          <div>{report}</div>
          {a.catalase === 'neg' && <div className="mt-1">A catalase-negative coccus is not a staphylococcus: go to the streptococcus and enterococcus tree.</div>}
          {a.slide === 'pos' && a.tube === 'neg' && <div className="mt-1">Slide positive with a negative tube is the <b>S. lugdunensis</b> pattern: clumping factor without free coagulase.</div>}
          {a.dnase === 'pos' && a.tube === 'neg' && <div className="mt-1">DNase supports S. aureus but some non-aureus staphylococci have nuclease activity, so it never outranks the tube test.</div>}
        </Verdict>
      </div>
      <div className="mt-2"><Button variant="outline" onClick={() => setA(START)}><RotateCcw className="h-4 w-4" /> Reset to the default isolate</Button></div>
    </Frame>
  );
}

/* ───────────────────────── 2. coagulase-bench ───────────────────────── */

type CoagOrg = 'aureus' | 'aureus-kinase' | 'lugdunensis' | 'epidermidis' | 'faecalis';
const COAG_ORG: Record<CoagOrg, { label: string; slide: boolean; clotHour: number | null; lyses: boolean; citrateOnly: boolean }> = {
  aureus: { label: 'S. aureus', slide: true, clotHour: 2, lyses: false, citrateOnly: false },
  'aureus-kinase': { label: 'S. aureus, strong staphylokinase', slide: true, clotHour: 3, lyses: true, citrateOnly: false },
  lugdunensis: { label: 'S. lugdunensis', slide: true, clotHour: null, lyses: false, citrateOnly: false },
  epidermidis: { label: 'S. epidermidis', slide: false, clotHour: null, lyses: false, citrateOnly: false },
  faecalis: { label: 'Enterococcus faecalis', slide: false, clotHour: null, lyses: false, citrateOnly: true },
};

function CoagulaseBench() {
  const [org, setOrg] = useState<CoagOrg>('aureus');
  const [citrate, setCitrate] = useState(false);
  const [hour, setHour] = useState(4);
  const [warm, setWarm] = useState(false);
  const o = COAG_ORG[org];
  const clotFromOrganism = o.clotHour !== null && hour >= o.clotHour;
  const lysed = clotFromOrganism && o.lyses && warm && hour >= 12;
  const clotFromCitrate = citrate && o.citrateOnly && hour >= 6;
  const clot = (clotFromOrganism && !lysed) || clotFromCitrate;
  const tone = clotFromCitrate ? 'stop' : lysed ? 'stop' : clot ? 'ok' : hour >= 24 ? 'warn' : 'info';
  const title = clotFromCitrate ? 'Clot — but this one is a false positive' : lysed ? 'No clot now: the clot has been lysed' : clot ? 'Clot: coagulase positive' : hour < 24 ? 'No clot yet' : 'No clot at 24 h: coagulase negative';
  return (
    <Frame id="coagulase-bench" title="Coagulase bench: slide, tube and the traps" sub="EDTA plasma, 35-37 °C, examined hourly to 4 h, then re-read at 24 h after a night at 22 °C." src={['gp-smi-tp10', 'gp-smi-id7']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Segmented label="Organism in the tube" value={org} options={(Object.keys(COAG_ORG) as CoagOrg[]).map((k) => ({ v: k, l: COAG_ORG[k].label }))} onChange={setOrg} />
          <Toggle label="Use citrated plasma" on={citrate} onChange={setCitrate} hint="EDTA plasma is preferred; citrate-utilising organisms clot citrate." />
          <Toggle label="Hold the delayed read at 37 °C" on={warm} onChange={setWarm} hint="The method says overnight at room temperature, 22 °C." />
          <Slider label="Read at" value={hour} min={1} max={24} unit=" h" onChange={setHour} hint="Hourly to 4 h, then the 24 h re-read." />
        </div>
        <div className="min-w-0">
          <svg viewBox="0 0 230 152" className="h-auto w-full" role="img" aria-label={`Slide and tube coagulase read at ${hour} hours`}>
            <text x={4} y={11} fontSize={8.5} className="text-muted-foreground" fill="currentColor">Slide: bound coagulase</text>
            <ellipse cx={56} cy={46} rx={42} ry={25} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} />
            {o.slide
              ? Array.from({ length: 14 }, (_, i) => <circle key={i} cx={30 + rnd(i) * 52} cy={32 + rnd(i + 20) * 28} r={2.6 + rnd(i + 5) * 2.2} fill="hsl(230 55% 45%)" />)
              : <text x={56} y={50} fontSize={8.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">smooth, no clumps</text>}
            <text x={4} y={92} fontSize={8.5} className="text-muted-foreground" fill="currentColor">Tube: free coagulase, tilted</text>
            <g transform="translate(140 14) rotate(28 26 60)">
              <path d="M6 6 h40 v86 a20 20 0 0 1 -40 0 Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.45} />
              {clot ? (
                <>
                  <path d="M8 30 h36 v60 a18 18 0 0 1 -36 0 Z" fill="hsl(45 80% 60%)" fillOpacity={0.8} />
                  <text x={26} y={66} fontSize={8} textAnchor="middle" fill="hsl(25 60% 22%)">gel</text>
                </>
              ) : (
                <path d="M8 54 h36 v36 a18 18 0 0 1 -36 0 Z" fill="hsl(200 50% 60%)" fillOpacity={0.45} />
              )}
            </g>
            <text x={150} y={148} fontSize={8.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{clot ? 'contents gel on tilting' : 'liquid runs on tilting'}</text>
          </svg>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={tone} title={title}>
        {clotFromCitrate && <div><i>Pseudomonas</i>, <i>Serratia marcescens</i>, <i>Enterococcus faecalis</i> and some streptococci utilise citrate and clot citrated plasma. Repeat with EDTA plasma before reporting anything.</div>}
        {lysed && <div>Prolonged incubation at 37 °C lets staphylokinase lyse the clot, so a true <i>S. aureus</i> reads negative. Keep the delayed read at 22 °C and never discard a tube that clotted earlier.</div>}
        {!clot && !lysed && hour < 24 && <div>A negative at 4 h is not final: reincubate overnight at room temperature and read again at 24 h, because a few strains clot slowly.</div>}
        {o.slide && o.clotHour === null && <div>Slide and latex read positive here through clumping factor while the tube stays negative — the <i>S. lugdunensis</i> and <i>S. schleiferi</i> pattern. Confirm any positive or equivocal latex with the tube test.</div>}
        {clot && !clotFromCitrate && <div>Report coagulase positive. With a cluster Gram field and a golden haemolytic colony this is <i>Staphylococcus aureus</i>.</div>}
      </Verdict></div>
    </Frame>
  );
}

/* ───────────────────────── 3. mrsa-call ───────────────────────── */

function MrsaCall() {
  const [species, setSpecies] = useState<StaphSpecies>('aureus');
  const [zone, setZone] = useState(20);
  const [pbp2a, setPbp2a] = useState<'pos' | 'neg' | 'nd'>('nd');
  const [mec, setMec] = useState<'mecA' | 'mecC' | 'neg' | 'nd'>('nd');
  const [vanc, setVanc] = useState(1);
  const v = mrsaCall({ species, cefoxitinZone: zone, pbp2a, mecPcr: mec });
  const band = vancomycinBand(vanc);
  return (
    <Frame id="mrsa-call" title="Methicillin resistance: which rule fired and what the report must say" sub="Cefoxitin is the surrogate for mecA and mecC, and the cut-off depends on the species." src={['gp-eucast-sa', 'gp-eucast-cons', 'gp-cdc-mrsa', 'gp-cdc-visa']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Segmented label="Species identified" value={species} options={[{ v: 'aureus', l: 'S. aureus' }, { v: 'lugdunensis', l: 'S. lugdunensis' }, { v: 'epidermidis', l: 'S. epidermidis' }, { v: 'other-cons', l: 'Other CoNS' }, { v: 'cons-unspeciated', l: 'CoNS, no species' }]} onChange={(s) => setSpecies(s as StaphSpecies)} />
          <Slider label="Cefoxitin 30 µg zone" value={zone} min={6} max={40} unit=" mm" onChange={setZone} hint={`EUCAST 2026 cut-off for this species: susceptible at ${cefoxitinCutoff(species)} mm or more`} />
          <Segmented label="PBP2a agglutination" value={pbp2a} options={[{ v: 'nd', l: 'Not done' }, { v: 'pos', l: 'Positive' }, { v: 'neg', l: 'Negative' }]} onChange={(p) => setPbp2a(p as 'pos' | 'neg' | 'nd')} />
          <Segmented label="mec PCR" value={mec} options={[{ v: 'nd', l: 'Not done' }, { v: 'mecA', l: 'mecA' }, { v: 'mecC', l: 'mecC' }, { v: 'neg', l: 'Negative' }]} onChange={(m) => setMec(m as 'mecA' | 'mecC' | 'neg' | 'nd')} />
          <Slider label="Vancomycin MIC, dilution method" value={vanc} min={0.5} max={32} step={0.5} unit=" mg/L" onChange={setVanc} hint="Disk diffusion cannot detect reduced vancomycin susceptibility in S. aureus." />
        </div>
        <div className="min-w-0">
          <DiskPlate zoneMm={zone} cutoffMm={cefoxitinCutoff(species)} label="Cefoxitin 30 µg, Mueller-Hinton, 35 ± 2 °C, 18 h" />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Species cut-off" value={`${v.cutoff} mm`} />
        <Stat label="Methicillin" value={v.resistant ? 'Resistant' : 'Susceptible'} tone={v.resistant ? 'hsl(350 70% 45%)' : 'hsl(150 55% 35%)'} />
        <Stat label="Vancomycin" value={band === 2 ? 'VRSA' : band === 1 ? 'VISA' : 'Susceptible'} tone={band ? 'hsl(350 70% 45%)' : undefined} />
      </div>
      <div className="mt-3 space-y-2">
        <Verdict tone={v.resistant ? 'stop' : 'ok'} title={v.resistant ? 'Report methicillin (oxacillin) resistant' : 'No marker of methicillin resistance'}>
          <div>{v.rule}.</div>
          {v.resistant ? (
            <>
              <div className="mt-1"><b>Reported resistant whatever the panel shows:</b> {v.suppress.join(', ')}.</div>
              <div className="mt-1"><b>Still active:</b> {v.keep.join(' and ')} — ceftaroline is bactericidal against <i>S. aureus</i> through its affinity for PBP2a.</div>
            </>
          ) : (
            <div className="mt-1">Report the beta-lactams as tested. Keep incubation at 35 ± 2 °C: above 35 °C the test may miss heteroresistant strains.</div>
          )}
          {mec === 'neg' && zone < cefoxitinCutoff(species) && <div className="mt-1">A negative mecA PCR does not overturn a resistant phenotype: the assay misses mecC and borderline oxacillin-resistant strains.</div>}
        </Verdict>
        {band > 0 && (
          <Verdict tone="stop" title={band === 2 ? 'Vancomycin-resistant S. aureus, MIC 16 mg/L or more' : 'Vancomycin-intermediate S. aureus, MIC 4-8 mg/L'}>
            Restreak for purity, repeat a validated MIC method, save the isolate, and tell infection prevention, the local or state health department and CDC. Any isolate at 8 mg/L or more is referred for confirmation.
          </Verdict>
        )}
      </div>
    </Frame>
  );
}

/* ───────────────────────── 4. cons-significance ───────────────────────── */

interface ConsState { setsDrawn: number; setsPositive: number; ttpHours: number; dtpMinutes: number; species: 'epidermidis' | 'lugdunensis' | 'haemolyticus' | 'other'; device: 'none' | 'line' | 'prosthesis'; host: 'immunocompetent' | 'neutropenic' | 'neonate' }
const CONS_PRESETS: { label: string; v: ConsState }[] = [
  { label: 'Emergency department, one bottle', v: { setsDrawn: 2, setsPositive: 1, ttpHours: 38, dtpMinutes: 0, species: 'epidermidis', device: 'none', host: 'immunocompetent' } },
  { label: 'Line, paired bottles', v: { setsDrawn: 2, setsPositive: 2, ttpHours: 13, dtpMinutes: 170, species: 'epidermidis', device: 'line', host: 'neutropenic' } },
  { label: 'Prosthetic valve', v: { setsDrawn: 3, setsPositive: 3, ttpHours: 18, dtpMinutes: 0, species: 'lugdunensis', device: 'prosthesis', host: 'immunocompetent' } },
  { label: 'Neonatal unit', v: { setsDrawn: 1, setsPositive: 1, ttpHours: 20, dtpMinutes: 0, species: 'haemolyticus', device: 'line', host: 'neonate' } },
];

function ConsSignificance() {
  const [s, setS] = useState<ConsState>(CONS_PRESETS[1].v);
  const score = consScore(s);
  const band = consBand(score);
  const items = [
    { label: 'Two or more sets positive with the same species', got: s.setsPositive >= 2, pts: 4, why: 'Repetition across separate venepunctures is the strongest single criterion.' },
    { label: 'First bottle positive within 16 h', got: s.ttpHours <= 16 && s.setsPositive >= 1, pts: 2, why: 'A heavy inoculum turns a bottle early; contaminants usually grow late.' },
    { label: 'Differential time to positivity 120 min or more', got: s.dtpMinutes >= 120, pts: 2, why: '81% sensitive and 92% specific for catheter-related bacteraemia with short-term catheters.' },
    { label: 'Species is S. lugdunensis', got: s.species === 'lugdunensis', pts: 2, why: 'It behaves more like S. aureus than like other coagulase-negative species.' },
    { label: 'Central line or prosthesis in place', got: s.device !== 'none', pts: 1, why: 'Biofilm on hardware is where these species cause disease.' },
    { label: 'Neutropenic host or neonate', got: s.host !== 'immunocompetent', pts: 1, why: 'Both groups have genuine coagulase-negative staphylococcal bacteraemia.' },
  ];
  return (
    <Frame id="cons-significance" title="Is this coagulase-negative staphylococcus real?" sub="Sets, time, differential, species, hardware and host, each with the evidence behind it." src={['gp-raad-dtp', 'gp-mortensen', 'gp-smi-id7']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {CONS_PRESETS.map((p) => <Button key={p.label} variant="outline" onClick={() => setS(p.v)}>{p.label}</Button>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Slider label="Sets drawn" value={s.setsDrawn} min={1} max={4} onChange={(v) => setS({ ...s, setsDrawn: v, setsPositive: Math.min(s.setsPositive, v) })} />
          <Slider label="Sets positive with the same species" value={s.setsPositive} min={0} max={s.setsDrawn} onChange={(v) => setS({ ...s, setsPositive: v })} />
          <Slider label="Time to the first positive bottle" value={s.ttpHours} min={6} max={72} unit=" h" onChange={(v) => setS({ ...s, ttpHours: v })} />
          <Slider label="Differential, catheter minus peripheral" value={s.dtpMinutes} min={0} max={360} step={10} unit=" min" onChange={(v) => setS({ ...s, dtpMinutes: v })} hint="Both bottles must be positive for this to exist." />
          <Segmented label="Species" value={s.species} options={[{ v: 'epidermidis', l: 'epidermidis' }, { v: 'lugdunensis', l: 'lugdunensis' }, { v: 'haemolyticus', l: 'haemolyticus' }, { v: 'other', l: 'other CoNS' }]} onChange={(v) => setS({ ...s, species: v as ConsState['species'] })} />
          <Segmented label="Hardware" value={s.device} options={[{ v: 'none', l: 'None' }, { v: 'line', l: 'Central line' }, { v: 'prosthesis', l: 'Prosthesis' }]} onChange={(v) => setS({ ...s, device: v as ConsState['device'] })} />
          <Segmented label="Host" value={s.host} options={[{ v: 'immunocompetent', l: 'Immunocompetent' }, { v: 'neutropenic', l: 'Neutropenic' }, { v: 'neonate', l: 'Neonate' }]} onChange={(v) => setS({ ...s, host: v as ConsState['host'] })} />
        </div>
        <div className="min-w-0">
          <ul className="space-y-1 text-sm">
            {items.map((it) => (
              <li key={it.label} className={`rounded-lg border px-2 py-1 ${it.got ? 'border-primary/50 bg-primary/5' : 'opacity-60'}`}>
                <span className="font-medium">{it.got ? '✓' : '○'} {it.label}</span> <span className="tabular-nums text-xs">+{it.pts}</span>
                <span className="block text-xs text-muted-foreground">{it.why}</span>
              </li>
            ))}
          </ul>
          <svg viewBox="0 0 228 28" className="mt-2 h-auto w-full" role="img" aria-label={`Score ${score} of 10`}>
            <rect x={0} y={9} width={200} height={10} rx={5} fill="hsl(var(--muted))" />
            <rect x={0} y={9} width={Math.max(2, score * 20)} height={10} rx={5} fill={band === 2 ? 'hsl(350 70% 50%)' : band === 1 ? 'hsl(40 85% 50%)' : 'hsl(150 50% 45%)'} />
            <line x1={60} x2={60} y1={5} y2={23} stroke="currentColor" strokeOpacity={0.6} />
            <line x1={120} x2={120} y1={5} y2={23} stroke="currentColor" strokeOpacity={0.6} />
            <text x={204} y={18} fontSize={9} fill="currentColor">{score}/10</text>
          </svg>
          <p className="text-xs text-muted-foreground">Bands at 3 and 6 of 10.</p>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={band === 2 ? 'stop' : band === 1 ? 'warn' : 'ok'} title={band === 2 ? 'Pathogen: report and telephone' : band === 1 ? 'Possible pathogen: report with the criteria met' : 'Likely contaminant'}>
        {band === 2 && 'Report the species with susceptibilities and call the team. Where a line is in place, put the differential time to positivity in the report.'}
        {band === 1 && 'Report the organism and the criteria it meets, and say what would settle it: a second set, a paired peripheral bottle, or identification to species.'}
        {band === 0 && 'Report as probable skin contamination. The laboratory answer is better collection next time: the right volume for weight and two sets from separate venepunctures.'}
      </Verdict></div>
    </Frame>
  );
}

/* ───────────────────────── 5. strep-tree ───────────────────────── */

type Haem = 'beta' | 'alpha' | 'gamma';
interface StrepState { haem: Haem; camp?: 'pos' | 'neg'; pyr?: 'pos' | 'neg'; bacitracin?: 'S' | 'R'; optochin: number; bile?: 'sol' | 'insol'; aesculin?: 'pos' | 'neg'; salt?: 'pos' | 'neg' }

function strepEndpoint(s: StrepState): { name: string; report: string; tone: 'ok' | 'info' | 'warn' } | null {
  if (s.haem === 'beta') {
    if (s.camp === 'pos') return { name: 'Streptococcus agalactiae, group B', report: 'Report group B Streptococcus. Confirm grouping with PYR or MALDI-TOF because the latex cross-reacts with S. pseudoporcinus and S. halichoeri. In pregnancy or a neonate, add erythromycin as an unreported screen and report clindamycin with inducible testing where penicillin allergy is severe.', tone: 'ok' };
    if (s.pyr === 'pos' || s.bacitracin === 'S') return { name: 'Streptococcus pyogenes, group A', report: 'Report group A Streptococcus. PYR is more specific than bacitracin sensitivity; some human group C and G strains are PYR positive, so grouping latex stays the arbiter.', tone: 'ok' };
    if (s.pyr === 'neg' && s.bacitracin === 'R') return { name: 'Group C or G pyogenic streptococcus', report: 'Large-colony beta-haemolytic group C or G isolates are S. dysgalactiae subsp. equisimilis; some carry group A antigen, so read colony size and PYR beside the latex.', tone: 'info' };
    return null;
  }
  if (s.aesculin === 'pos') {
    if (s.salt === 'pos') return { name: 'Enterococcus species', report: 'Report an enterococcus and identify to species: E. faecalis and E. faecium differ in ampicillin and glycopeptide behaviour. Never report a cephalosporin.', tone: 'ok' };
    if (s.salt === 'neg') return { name: 'Group D streptococcus (S. gallolyticus complex)', report: 'Bile aesculin positive without salt tolerance points to the S. gallolyticus (S. bovis) complex. Identify to species: S. gallolyticus subsp. gallolyticus bacteraemia or endocarditis prompts colonic evaluation.', tone: 'warn' };
    return null;
  }
  if (s.aesculin === 'neg' && s.bile) {
    if (optochinPneumococcus(s.optochin) === 1 && s.bile === 'sol') return { name: 'Streptococcus pneumoniae', report: 'Optochin zone 14 mm or more with bile solubility identifies the pneumococcus. Add the oxacillin 1 µg beta-lactam screen; report meningitis separately from other indications.', tone: 'ok' };
    if (optochinPneumococcus(s.optochin) === 0 && s.bile === 'insol') return { name: 'Viridans group streptococcus', report: 'Optochin resistant and bile insoluble: report a viridans group streptococcus and identify the group where it matters (anginosus abscesses, mitis in neutropenic sepsis, gallolyticus by its own pathway).', tone: 'info' };
    return { name: 'Discordant: confirm before reporting', report: 'Optochin and bile solubility disagree. Occasional S. oralis, S. mitis and S. pseudopneumoniae are optochin sensitive, S. pseudopneumoniae is optochin resistant in increased CO2 and partially bile soluble, and some true pneumococci are optochin resistant. Confirm with pneumococcal latex, an automated identification or PCR.', tone: 'warn' };
  }
  return null;
}

function StrepTree() {
  const [s, setS] = useState<StrepState>({ haem: 'alpha', optochin: 17, aesculin: 'neg', bile: 'sol', camp: 'neg', pyr: 'pos', bacitracin: 'S', salt: 'pos' });
  const end = strepEndpoint(s);
  const cut = 14;
  return (
    <Frame id="strep-tree" title="Streptococcus and enterococcus tree, reaction by reaction" sub="Catalase-negative cocci in chains. Read haemolysis first, then take the branch the plate puts you on." src={['gp-smi-id4', 'gp-smi-tp25', 'gp-who-men']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <GramField hue={225} shape="chains" label="Gram-positive cocci in chains and pairs" />
          <div className="mt-2"><Segmented label="Haemolysis on 5% blood agar, 35-37 °C, 5% CO2, with a stab" value={s.haem} options={[{ v: 'beta', l: 'Beta: clear' }, { v: 'alpha', l: 'Alpha: green' }, { v: 'gamma', l: 'None' }]} onChange={(v) => setS({ ...s, haem: v as Haem })} /></div>
          <svg viewBox="0 0 230 86" className="mt-2 h-auto w-full" role="img" aria-label={`Colony with ${s.haem} haemolysis`}>
            <rect x={0} y={0} width={230} height={86} rx={10} fill={s.haem === 'alpha' ? 'hsl(160 35% 38%)' : 'hsl(350 45% 32%)'} fillOpacity={0.35} />
            {[40, 110, 180].map((x, i) => (
              <g key={x}>
                {s.haem === 'beta' && <circle cx={x} cy={43} r={20} fill="hsl(var(--card))" />}
                {s.haem === 'alpha' && <circle cx={x} cy={43} r={17} fill="hsl(120 45% 35%)" fillOpacity={0.55} />}
                <circle cx={x} cy={43} r={7 + i * 0.4} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.5} />
              </g>
            ))}
            <text x={115} y={80} fontSize={8.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">
              {s.haem === 'beta' ? 'complete clearing: stab the plate, streptolysin O is oxygen labile' : s.haem === 'alpha' ? 'green partial lysis around the colony' : 'no change in the agar'}
            </text>
          </svg>
        </div>
        <div className="min-w-0 space-y-2">
          {s.haem === 'beta' ? (
            <>
              <Segmented label="CAMP test with a beta-lysin-producing S. aureus streak" value={s.camp ?? 'neg'} options={[{ v: 'pos', l: 'Arrowhead' }, { v: 'neg', l: 'No arrowhead' }]} onChange={(v) => setS({ ...s, camp: v as 'pos' | 'neg' })} />
              <Segmented label="PYR" value={s.pyr ?? 'neg'} options={[{ v: 'pos', l: 'Red' }, { v: 'neg', l: 'No colour' }]} onChange={(v) => setS({ ...s, pyr: v as 'pos' | 'neg' })} />
              <Segmented label="Bacitracin, low-content disk" value={s.bacitracin ?? 'R'} options={[{ v: 'S', l: 'Inhibited' }, { v: 'R', l: 'No zone' }]} onChange={(v) => setS({ ...s, bacitracin: v as 'S' | 'R' })} />
              <p className="text-xs text-muted-foreground">Grouping latex remains the arbiter: S. anginosus group members may express A, C, F or G, and S. pseudoporcinus cross-reacts with group B.</p>
            </>
          ) : (
            <>
              <Segmented label="Bile aesculin, 40% bile" value={s.aesculin ?? 'neg'} options={[{ v: 'pos', l: 'Blackened' }, { v: 'neg', l: 'No change' }]} onChange={(v) => setS({ ...s, aesculin: v as 'pos' | 'neg' })} />
              {s.aesculin === 'pos' ? (
                <Segmented label="Growth in 6.5% sodium chloride broth" value={s.salt ?? 'pos'} options={[{ v: 'pos', l: 'Turbid' }, { v: 'neg', l: 'Clear' }]} onChange={(v) => setS({ ...s, salt: v as 'pos' | 'neg' })} />
              ) : (
                <>
                  <Slider label="Optochin 5 µg zone, 18-24 h in 5% CO2" value={s.optochin} min={6} max={30} unit=" mm" onChange={(v) => setS({ ...s, optochin: v })} hint="Sensitive at 14 mm or more (UK SMI TP 25)." />
                  <Segmented label="Bile solubility, 10% bile salts" value={s.bile ?? 'sol'} options={[{ v: 'sol', l: 'Dissolves in 10 min' }, { v: 'insol', l: 'Stays intact' }]} onChange={(v) => setS({ ...s, bile: v as 'sol' | 'insol' })} />
                </>
              )}
            </>
          )}
          {s.haem !== 'beta' && s.aesculin !== 'pos' && <DiskPlate zoneMm={s.optochin} cutoffMm={cut} label="Optochin 5 µg (P disk)" hue={225} />}
        </div>
      </div>
      <div className="mt-3">
        <Verdict tone={end ? end.tone : 'info'} title={end ? end.name : 'Answer the tests on this branch'}>
          {end ? end.report : 'Each branch needs its own two or three reactions before a name can be put on the report.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 6. camp-plate ───────────────────────── */

type CampOrg = 'agalactiae' | 'pyogenes' | 'canis' | 'perfringens';
const CAMP_ORG: Record<CampOrg, { label: string; effect: 'arrow' | 'none' | 'reverse'; note: string }> = {
  agalactiae: { label: 'S. agalactiae (group B)', effect: 'arrow', note: 'CAMP factor completes the lysis begun by staphylococcal beta-lysin: a flame-shaped arrowhead points at the staphylococcal streak.' },
  pyogenes: { label: 'S. pyogenes (group A)', effect: 'none', note: 'No CAMP factor. Group A is identified by PYR and bacitracin sensitivity with the grouping latex.' },
  canis: { label: 'S. canis (group G)', effect: 'arrow', note: 'Also CAMP positive, which is why an arrowhead supports group B rather than proving it. Read grouping latex beside it.' },
  perfringens: { label: 'Clostridium perfringens', effect: 'reverse', note: 'Reverse CAMP: the clostridial phospholipase inhibits the staphylococcal beta-lysin zone instead of completing it, giving a blunted rather than arrow-shaped meeting point.' },
};

function CampPlate() {
  const [org, setOrg] = useState<CampOrg>('agalactiae');
  const o = CAMP_ORG[org];
  return (
    <Frame id="camp-plate" title="CAMP plate: where the two streaks meet" sub="A beta-lysin-producing S. aureus down the middle, the test organism at right angles, blood agar overnight." src={['gp-smi-id4', 'gp-asm-gbs']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 200 200" className="h-auto w-full" role="img" aria-label={`CAMP plate with ${o.label}: ${o.effect === 'arrow' ? 'arrowhead of enhanced haemolysis' : o.effect === 'reverse' ? 'blunted zone, reverse CAMP' : 'no enhancement'}`}>
            <circle cx={100} cy={100} r={92} fill="hsl(350 45% 32%)" fillOpacity={0.35} stroke="currentColor" strokeOpacity={0.35} />
            <rect x={96} y={16} width={8} height={168} rx={4} fill="hsl(45 70% 60%)" fillOpacity={0.85} />
            <rect x={88} y={16} width={24} height={168} fill="hsl(var(--card))" fillOpacity={0.35} />
            <text x={100} y={12} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">S. aureus beta-lysin streak</text>
            <rect x={118} y={92} width={66} height={7} rx={3.5} fill="hsl(225 55% 50%)" fillOpacity={0.9} />
            <text x={151} y={86} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">test organism</text>
            {o.effect === 'arrow' && <path d="M112 70 L112 126 L138 98 Z" fill="hsl(var(--card))" stroke="hsl(45 80% 45%)" strokeWidth={1.2} />}
            {o.effect === 'reverse' && <rect x={110} y={82} width={16} height={34} rx={3} fill="hsl(350 45% 32%)" fillOpacity={0.75} />}
            <text x={100} y={196} fontSize={8.5} textAnchor="middle" className="text-muted-foreground" fill="currentColor">
              {o.effect === 'arrow' ? 'arrowhead of complete lysis at the junction' : o.effect === 'reverse' ? 'beta-lysin zone blunted at the junction' : 'nothing extra where the streaks meet'}
            </text>
          </svg>
        </div>
        <div className="min-w-0 space-y-2">
          <Segmented label="Organism streaked at right angles" value={org} options={(Object.keys(CAMP_ORG) as CampOrg[]).map((k) => ({ v: k, l: CAMP_ORG[k].label }))} onChange={setOrg} />
          <Verdict tone={o.effect === 'arrow' ? 'ok' : o.effect === 'reverse' ? 'warn' : 'info'} title={o.effect === 'arrow' ? 'CAMP positive' : o.effect === 'reverse' ? 'Reverse CAMP' : 'CAMP negative'}>
            {o.note}
          </Verdict>
          <p className="text-xs text-muted-foreground">Catalase first: a catalase-positive small rod with narrow haemolysis that stops at the colony edge is <i>Listeria</i>, not group B <i>Streptococcus</i>.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 7. pneumo-panel ───────────────────────── */

function PneumoPanel() {
  const [ageH, setAgeH] = useState(24);
  const [optochin, setOptochin] = useState(17);
  const [oxZone, setOxZone] = useState(22);
  const [penZone, setPenZone] = useState(15);
  const [soluble, setSoluble] = useState(true);
  const [quellung, setQuellung] = useState(true);
  const pneumo = optochinPneumococcus(optochin) === 1 && soluble;
  const rep = pneumoReport(oxZone, penZone);
  const collapse = Math.max(0, Math.min(1, (ageH - 24) / 24));
  return (
    <Frame id="pneumo-panel" title="Pneumococcal panel: colony, optochin, bile, capsule, antigen" sub="Colony age changes the colony, not the identification. The beta-lactam report changes with the indication." src={['gp-cdc-alpha', 'gp-smi-tp25', 'gp-smi-id4', 'gp-eucast-spn']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Slider label="Colony age" value={ageH} min={18} max={48} unit=" h" onChange={setAgeH} hint="Autolysis collapses the centre into the draughtsman form." />
          <Slider label="Optochin 5 µg zone" value={optochin} min={6} max={30} unit=" mm" onChange={setOptochin} hint="Sensitive at 14 mm or more." />
          <Toggle label="Bile soluble in 10% bile salts" on={soluble} onChange={setSoluble} hint="Pneumococcal colonies dissolve within about 10 min." />
          <Toggle label="Quellung reaction with type antiserum" on={quellung} onChange={setQuellung} hint="The capsule swells and refracts; the same antisera are used for serotyping." />
          <Slider label="Oxacillin 1 µg beta-lactam screen" value={oxZone} min={4} max={32} unit=" mm" onChange={setOxZone} />
          {oxZone < 20 && <Slider label="Benzylpenicillin 1 unit disk" value={penZone} min={4} max={30} unit=" mm" onChange={setPenZone} hint="14 mm or more is reported I (increased exposure)." />}
        </div>
        <div className="min-w-0">
          <svg viewBox="0 0 230 130" className="h-auto w-full" role="img" aria-label={`Colonies at ${ageH} hours`}>
            <rect x={0} y={0} width={230} height={130} rx={10} fill="hsl(160 35% 38%)" fillOpacity={0.3} />
            {[52, 115, 178].map((x) => (
              <g key={x}>
                <circle cx={x} cy={58} r={22} fill="hsl(120 45% 35%)" fillOpacity={0.5} />
                <circle cx={x} cy={58} r={12} fill="hsl(var(--background))" fillOpacity={0.9} />
                {collapse > 0.05 && <circle cx={x} cy={58} r={12 * collapse * 0.75} fill="hsl(160 30% 30%)" fillOpacity={0.55} />}
                {collapse > 0.05 && <circle cx={x} cy={58} r={12} fill="none" stroke="currentColor" strokeOpacity={0.5} />}
              </g>
            ))}
            <text x={115} y={104} fontSize={9} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{collapse > 0.4 ? 'draughtsman: centre collapsed by autolysis' : collapse > 0.05 ? 'centre beginning to umbilicate' : 'mucoid, domed, green alpha-haemolysis'}</text>
            <text x={115} y={120} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">viridans colonies stay smaller and drier</text>
          </svg>
          <div className="mt-2"><DiskPlate zoneMm={optochin} cutoffMm={14} label="Optochin 5 µg, 5% CO2, 18-24 h" hue={225} /></div>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <Verdict tone={pneumo ? 'ok' : optochinPneumococcus(optochin) === 1 || soluble ? 'warn' : 'info'} title={pneumo ? 'Streptococcus pneumoniae' : optochinPneumococcus(optochin) === 1 || soluble ? 'Discordant: confirm before reporting' : 'Not a pneumococcus by these two tests'}>
          {pneumo && <div>Optochin sensitive and bile soluble{quellung ? ', with a positive quellung' : ''}. Separating pneumococcus from the <i>S. mitis</i> group is a recognised MALDI-TOF limitation, so a supplementary test is the rule rather than the exception.</div>}
          {!pneumo && (optochinPneumococcus(optochin) === 1 || soluble) && <div>Occasional <i>S. oralis</i>, <i>S. mitis</i> and <i>S. pseudopneumoniae</i> are optochin sensitive, <i>S. pseudopneumoniae</i> is optochin resistant in increased CO2 and partially bile soluble, and some true pneumococci are optochin resistant. Confirm with pneumococcal latex, an automated identification or PCR.</div>}
          {!pneumo && optochinPneumococcus(optochin) === 0 && !soluble && <div>Report a viridans group streptococcus. Commercial pneumococcal antigen agglutination may cross-react with the <i>S. oralis</i> and <i>S. mitis</i> groups, so antigen tests do not rescue this.</div>}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm" aria-live="polite">
          <div className="font-semibold">Beta-lactam report from the oxacillin screen ({oxZone} mm)</div>
          <div className="mt-1 text-xs text-muted-foreground">{rep.note}</div>
          <ul className="mt-1 space-y-0.5">
            <li><b>Meningitis:</b> {rep.meningitis}</li>
            <li><b>Other systemic infection:</b> {rep.systemic}</li>
            <li><b>Oral therapy:</b> {rep.oral}</li>
          </ul>
        </div>
        <Verdict tone="warn" title="Urinary antigen in a child">
          Healthy young children carry pneumococci in the nasopharynx, so a positive urinary antigen does not establish that the pneumococcus caused this illness, and no antigen test yields an isolate for susceptibility or serotype.
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 8. entero-screen ───────────────────────── */

function EnteroScreen() {
  const [sp, setSp] = useState<EnteroSpecies>('faecium');
  const [amp, setAmp] = useState(8);
  const [vanc, setVanc] = useState(9);
  const [teico, setTeico] = useState(18);
  const [gent, setGent] = useState(6);
  const [strep, setStrep] = useState(16);
  const [gene, setGene] = useState<'vanA' | 'vanB' | 'vanC' | 'none'>('vanB');
  const vanR = enteroVancomycinResistant(sp, vanc) === 1;
  const ampR = enteroAmpicillinResistant(amp) === 1;
  const hlGent = hlarGentamicin(gent) === 1;
  const hlStrep = hlarStreptomycin(strep) === 1;
  const action = vreAction(sp, gene, vanc);
  const teicoR = teico < 16;
  return (
    <Frame id="entero-screen" title="Enterococcus: what is reportable, what synergy is left, what infection control does" sub="EUCAST 2026 disk criteria. The high-level aminoglycoside disks are screens, not susceptibility results." src={['gp-eucast-ent', 'gp-nigo-ent', 'gp-smi-id4']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Segmented label="Species" value={sp} options={[{ v: 'faecalis', l: 'E. faecalis' }, { v: 'faecium', l: 'E. faecium' }, { v: 'gallinarum', l: 'E. gallinarum' }, { v: 'casseliflavus', l: 'E. casseliflavus' }, { v: 'other', l: 'Other' }]} onChange={(v) => setSp(v as EnteroSpecies)} />
          <Slider label="Ampicillin 2 µg zone" value={amp} min={4} max={30} unit=" mm" onChange={setAmp} hint="Susceptible at 10 mm or more; a resistant E. faecalis is confirmed by MIC." />
          <Slider label="Vancomycin 5 µg zone" value={vanc} min={4} max={26} unit=" mm" onChange={setVanc} hint={`Cut-off for this species: ${enteroVancomycinCutoff(sp)} mm`} />
          <Slider label="Teicoplanin 30 µg zone" value={teico} min={4} max={30} unit=" mm" onChange={setTeico} hint="Susceptible at 16 mm or more." />
          <Slider label="High-level gentamicin 30 µg screen" value={gent} min={4} max={26} unit=" mm" onChange={setGent} hint="Screen positive when the zone is under 8 mm." />
          <Slider label="High-level streptomycin 300 µg screen" value={strep} min={4} max={30} unit=" mm" onChange={setStrep} hint="Screen positive when the zone is under 14 mm." />
          <Segmented label="van gene, where tested" value={gene} options={[{ v: 'none', l: 'None' }, { v: 'vanA', l: 'vanA' }, { v: 'vanB', l: 'vanB' }, { v: 'vanC', l: 'vanC' }]} onChange={(v) => setGene(v as 'vanA' | 'vanB' | 'vanC' | 'none')} />
        </div>
        <div className="min-w-0 space-y-2">
          <DiskPlate zoneMm={vanc} cutoffMm={enteroVancomycinCutoff(sp)} label="Vancomycin 5 µg" hue={200} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Ampicillin" value={ampR ? 'Resistant' : 'Susceptible'} tone={ampR ? 'hsl(350 70% 45%)' : 'hsl(150 55% 35%)'} />
            <Stat label="Vancomycin" value={vanR ? 'Resistant' : 'Susceptible'} tone={vanR ? 'hsl(350 70% 45%)' : 'hsl(150 55% 35%)'} />
            <Stat label="Teicoplanin" value={teicoR ? 'Resistant' : 'Susceptible'} tone={teicoR ? 'hsl(350 70% 45%)' : 'hsl(150 55% 35%)'} />
            <Stat label="Synergy" value={hlGent && hlStrep ? 'None left' : hlGent ? 'Streptomycin only' : hlStrep ? 'Gentamicin only' : 'Available'} tone={hlGent && hlStrep ? 'hsl(350 70% 45%)' : undefined} />
          </div>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <Verdict tone={ampR ? 'warn' : 'ok'} title={`Reportable agents for ${sp === 'faecalis' ? 'E. faecalis' : sp === 'faecium' ? 'E. faecium' : 'this isolate'}`}>
          <div>Ampicillin {ampR ? 'resistant' : 'susceptible'}, vancomycin {vanR ? 'resistant' : 'susceptible'}, teicoplanin {teicoR ? 'resistant' : 'susceptible'}. Never report a cephalosporin: EUCAST publishes no cephalosporin breakpoints for the genus.</div>
          {ampR && sp === 'faecalis' && <div className="mt-1">An ampicillin-resistant <i>E. faecalis</i> by disk must be confirmed with an MIC before it goes out.</div>}
        </Verdict>
        <Verdict tone={hlGent || hlStrep ? 'warn' : 'ok'} title={hlGent && hlStrep ? 'High-level resistance to both aminoglycosides' : hlGent || hlStrep ? 'High-level resistance to one aminoglycoside' : 'Synergy with a cell-wall agent is available'}>
          Aminoglycosides are never enterococcal monotherapy: uptake needs a cell-wall-active partner. Report these as screens — {hlGent ? 'gentamicin screen positive (zone under 8 mm), so gentamicin adds nothing' : 'gentamicin screen negative'}; {hlStrep ? 'streptomycin screen positive (zone under 14 mm)' : 'streptomycin screen negative'}. The dilution thresholds quoted in the literature are above 500 mg/L for gentamicin and above 2000 mg/L for streptomycin.
        </Verdict>
        <Verdict tone={action === 2 ? 'stop' : action === 1 ? 'warn' : 'ok'} title={action === 2 ? 'Infection control: isolate and notify as VRE' : action === 1 ? 'Identify the species before isolating' : 'No glycopeptide resistance to act on'}>
          {action === 2 && <>vanA abolishes vancomycin and teicoplanin activity; vanB leaves teicoplanin often active, which is the bench clue{gene === 'vanB' && teico >= 16 ? ' — and it is exactly what this panel shows' : ''}.</>}
          {action === 1 && <><i>E. gallinarum</i> and <i>E. casseliflavus</i> carry intrinsic low-level vanC resistance, are motile, and <i>E. casseliflavus</i> is yellow-pigmented. Identifying the species prevents an unnecessary isolation room.</>}
          {action === 0 && 'Vancomycin is susceptible at this zone; no van gene to report.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 9. gpr-sorter ───────────────────────── */

function GprSorter() {
  return (
    <Sorter
      id="gpr-sorter"
      title="Flora, work-up or urgent call?"
      sub="Each isolate is a Gram-positive rod. Judge it by specimen, purity, repetition, host and hardware."
      src={['gp-mortensen', 'gp-raad-dtp', 'gp-butlerwu', 'gp-suh-cstr', 'gp-cdc-lm-care']}
      buckets={[
        { id: 'flora', label: 'Report as flora', hue: 150, hint: 'No identification beyond the morphology' },
        { id: 'work', label: 'Work it up', hue: 40, hint: 'Identify and test; say what you found' },
        { id: 'call', label: 'Urgent call', hue: 350, hint: 'Telephone the result now' },
      ]}
      items={[
        { text: 'A diphtheroid in one of four aerobic bottles at 48 h, immunocompetent adult, no device', bucket: 'flora', why: 'One bottle of four with late growth, no hardware and a competent host sits at the contaminant end of every criterion.' },
        { text: 'Short Gram-positive rods in a neonatal blood culture at 13 h, with a raised cerebrospinal fluid cell count', bucket: 'call', why: 'A Gram-positive rod from neonatal blood with a cellular cerebrospinal fluid is Listeria until proven otherwise: telephone the Gram result and notify once identified.' },
        { text: 'Anaerobic diphtheroid from a shoulder prosthesis at day 11, in two of five tissue samples', bucket: 'work', why: 'Cutibacterium acnes needs a minimum 13-day incubation; growth at day 11 in more than one sample is the finding that incubation length exists for.' },
        { text: 'Pure heavy Corynebacterium striatum from three separate respiratory specimens in a ventilated patient', bucket: 'work', why: 'Repetition and purity lift a coryneform out of flora, and C. striatum is genuinely multidrug resistant, so the susceptibilities are the useful part.' },
        { text: 'Aerobic spore-forming rod from a single bottle drawn through a new peripheral cannula', bucket: 'flora', why: 'Aerobic spore formers are common air and skin contaminants of one bottle; nothing else in the picture raises it.' },
        { text: 'Branching, beaded, partially acid-fast filaments from a brain abscess aspirate in a transplant recipient', bucket: 'call', why: 'An aerobic actinomycete from a sterile central nervous system specimen changes therapy immediately and needs referral for species.' },
        { text: 'Coryneforms among mixed skin flora on a superficial leg ulcer swab', bucket: 'flora', why: 'A superficial swab with mixed flora gives no evidence of invasion; reporting a coryneform here invites unnecessary treatment.' },
        { text: 'Gram-positive rod from a ventricular shunt tip and from two paired blood cultures after 7 days', bucket: 'call', why: 'The device and blood growing the same organism after prolonged incubation is shunt infection, not contamination.' },
        { text: 'Lactobacillus from a vaginal swab in a well adult', bucket: 'flora', why: 'Lactobacillus is normal vaginal flora; it matters only from a sterile site in a compromised host.' },
        { text: 'Catalase-positive rod with haemolysis stopping at the colony edge, from blood in a pregnant patient', bucket: 'call', why: 'That haemolysis pattern with a positive catalase is Listeria, and pregnancy makes it an immediate call with placental and fetal specimens to follow.' },
      ]}
    />
  );
}

/* ───────────────────────── 10. branch-lab ───────────────────────── */

type BranchOrg = 'nocardia' | 'streptomyces' | 'rhodococcus' | 'actinomyces' | 'coryneform';
const BRANCH: Record<BranchOrg, { label: string; width: string; acidFast: 'partial' | 'no'; air: string; days: string; note: string; beads: boolean; branch: number }> = {
  nocardia: { label: 'Nocardia', width: '0.5-1.2 µm hyphae', acidFast: 'partial', air: 'Aerobic, 5-10% CO2, 35-37 °C', days: 'Pure culture from 48 h; a small species in mixed culture may take weeks; selective plates held 2-3 weeks', note: 'Very long branching, thin, finely beaded Gram-positive rods on a direct film. Variably acid fast with the modified Kinyoun stain.', beads: true, branch: 3 },
  streptomyces: { label: 'Streptomyces', width: '0.5-2.0 µm hyphae', acidFast: 'no', air: 'Aerobic; most grow best at 25-35 °C', days: 'Slide cultures at 25 °C for 2-3 weeks for micromorphology', note: 'Extensively branched mycelium that rarely fragments, with chains of three to many non-motile spores.', beads: false, branch: 5 },
  rhodococcus: { label: 'Rhodococcus', width: 'cocci to short rods', acidFast: 'partial', air: 'Aerobic, 35-37 °C', days: 'Days; commercial systems do not identify it reliably', note: 'Diphtheroid-like with minimal branching or frankly coccobacillary; a branched vegetative mycelium may fragment. Usually partially acid fast.', beads: false, branch: 1 },
  actinomyces: { label: 'Actinomyces', width: 'filamentous bacilli', acidFast: 'no', air: 'Anaerobic preferred; some species in air with 5-10% CO2, 35-37 °C', days: 'Colonies at 3-7 days, detection may need 10-14 days', note: 'Branching, beaded, filamentous, diphtheroid-shaped or coccobacillary and easily decolourised, so over-decolourising makes them read Gram negative. Only a few species give breadcrumb or molar-tooth colonies.', beads: true, branch: 2 },
  coryneform: { label: 'Fragmented coryneform', width: '0.5-1 µm rods', acidFast: 'no', air: 'Aerobic, 35-37 °C', days: '24-48 h', note: 'Club-shaped rods in palisades and Chinese letters; no true branching, which is what separates them from the actinomycetes on a film.', beads: false, branch: 0 },
};

function BranchLab() {
  const [org, setOrg] = useState<BranchOrg>('nocardia');
  const [modified, setModified] = useState(false);
  const o = BRANCH[org];
  const stained = !modified || o.acidFast === 'partial';
  const colour = modified ? (o.acidFast === 'partial' ? 'hsl(350 65% 45%)' : 'hsl(210 45% 55%)') : 'hsl(260 50% 45%)';
  return (
    <Frame id="branch-lab" title="Branching filaments at one magnification" sub="Same field size for every organism, with the modified acid-fast stain toggled on and off." src={['gp-smi-id10', 'gp-smi-id15']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 230 140" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label={`${o.label} at the same magnification, ${modified ? 'modified acid-fast stain' : 'Gram stain'}`}>
            {o.branch === 0
              ? Array.from({ length: 16 }, (_, i) => {
                  const x = 24 + rnd(i + 2) * 180;
                  const y = 22 + rnd(i + 44) * 86;
                  const a = rnd(i + 9) * 180;
                  return <rect key={i} x={x} y={y} width={12} height={4.2} rx={2} fill={colour} transform={`rotate(${a.toFixed(1)} ${x + 6} ${y + 2.1})`} />;
                })
              : Array.from({ length: o.branch }, (_, i) => {
                  const x0 = 28 + i * (170 / Math.max(1, o.branch));
                  const y0 = 20 + rnd(i + 5) * 24;
                  return (
                    <path
                      key={i}
                      d={`M${x0} ${y0} q 16 28 7 52 M${x0 + 7} ${y0 + 26} q 20 7 32 24 M${x0 + 3} ${y0 + 12} q -16 12 -20 30`}
                      fill="none"
                      stroke={colour}
                      strokeWidth={org === 'rhodococcus' ? 3 : 2.1}
                      strokeDasharray={o.beads ? '5 2.4' : undefined}
                      strokeLinecap="round"
                      opacity={stained ? 1 : 0.3}
                    />
                  );
                })}
            {org === 'streptomyces' && Array.from({ length: 10 }, (_, i) => <circle key={`s${i}`} cx={40 + i * 18} cy={126} r={3} fill={colour} opacity={stained ? 0.9 : 0.3} />)}
            <line x1={40} x2={130} y1={136} y2={136} stroke="currentColor" className="text-muted-foreground" strokeWidth={1.5} />
            <text x={6} y={138} fontSize={8} className="text-muted-foreground" fill="currentColor">10 µm</text>
            {org === 'streptomyces' && <text x={150} y={130} fontSize={8} className="text-muted-foreground" fill="currentColor">spore chains</text>}
          </svg>
          <p className="mt-1 text-xs text-muted-foreground">{o.beads ? 'Beading is drawn as the broken outline.' : 'Continuous outline: no beading.'}</p>
        </div>
        <div className="min-w-0 space-y-2">
          <Segmented label="Organism" value={org} options={(Object.keys(BRANCH) as BranchOrg[]).map((k) => ({ v: k, l: BRANCH[k].label }))} onChange={setOrg} />
          <Toggle label="Modified acid-fast stain (modified Kinyoun)" on={modified} onChange={setModified} hint="Decolourised with 1-2% sulphuric acid instead of acid-alcohol." />
          <div className="rounded-xl bg-muted/60 p-3 text-sm">
            <div><b>Width:</b> {o.width}</div>
            <div><b>Atmosphere:</b> {o.air}</div>
            <div><b>Time:</b> {o.days}</div>
            <div className="mt-1">{o.note}</div>
          </div>
          <Verdict tone={modified ? (o.acidFast === 'partial' ? 'ok' : 'info') : 'info'} title={modified ? (o.acidFast === 'partial' ? 'Partially acid fast: an aerobic actinomycete' : 'Not acid fast with the weak acid') : 'Gram stain only'}>
            {modified
              ? o.acidFast === 'partial'
                ? 'Holding carbol fuchsin against 1-2% sulphuric acid but losing it to acid-alcohol is the aerobic actinomycete pattern. Nocardia is variably acid fast; Rhodococcus and Gordonia are usually partially acid fast; Actinomadura is not.'
                : 'Decolourised by the weak acid as well, which argues against Nocardia and its relatives. Anaerobic Actinomyces and coryneforms are not acid fast.'
              : 'Toggle the modified stain to make the split that matters: partially acid-fast aerobes against non-acid-fast anaerobes and coryneforms.'}
          </Verdict>
          <p className="text-xs text-muted-foreground">Aerobic actinomycetes: phenotypic tests give a presumptive genus only, and identification should be confirmed by a reference laboratory. Plates held {holdDays('nocardia-selective')} days for selective media, {holdDays('actinomyces')} days for Actinomyces.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 11. listeria-bench ───────────────────────── */

function ListeriaBench() {
  const [temp, setTemp] = useState(25);
  const [haemolysisWide, setHaemolysisWide] = useState(false);
  const motile = listeriaMotile(temp) === 1;
  return (
    <Frame id="listeria-bench" title="Listeria bench: temperature is the reagent" sub="Motility in semisolid medium and in a wet mount, haemolysis at the colony edge, and the specimen set for a newborn." src={['gp-smi-id3', 'gp-cdc-lm', 'gp-cdc-lm-care']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 230 150" className="h-auto w-full" role="img" aria-label={`Motility stab at ${temp} degrees C: ${motile ? 'umbrella growth' : 'growth along the stab line only'}`}>
            <rect x={28} y={10} width={46} height={126} rx={8} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.45} />
            <line x1={51} x2={51} y1={20} y2={126} stroke="hsl(240 50% 45%)" strokeWidth={3} />
            {motile && <path d="M22 44 q29 -24 58 0 q-29 16 -58 0 Z" fill="hsl(240 50% 50%)" fillOpacity={0.45} />}
            <text x={51} y={146} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">semisolid stab</text>
            <text x={92} y={30} fontSize={9} fill="currentColor">{motile ? 'Umbrella just below the surface' : 'Growth along the stab line only'}</text>
            <text x={92} y={44} fontSize={8} className="text-muted-foreground" fill="currentColor">{motile ? 'motile band: oxygen plus 20-25 °C' : 'non-motile at 35 °C and above'}</text>
            <circle cx={150} cy={96} r={34} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.4} />
            {motile
              ? Array.from({ length: 10 }, (_, i) => <rect key={i} x={130 + rnd(i) * 40} y={78 + rnd(i + 12) * 36} width={9} height={3.4} rx={1.7} fill="hsl(240 55% 45%)" transform={`rotate(${(rnd(i + 3) * 180).toFixed(1)} ${134 + rnd(i) * 40} ${80 + rnd(i + 12) * 36})`} />)
              : Array.from({ length: 10 }, (_, i) => <rect key={i} x={132 + (i % 5) * 8} y={84 + Math.floor(i / 5) * 12} width={9} height={3.4} rx={1.7} fill="hsl(240 55% 45%)" />)}
            <text x={150} y={140} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{motile ? 'wet mount: end-over-end tumbling' : 'wet mount: no tumbling'}</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-2">
          <Slider label="Incubation temperature" value={temp} min={4} max={42} unit=" °C" onChange={setTemp} hint="Motile by peritrichous flagella at 20-25 °C, non-motile at 35 °C and above; tumbling is lost above 30 °C." />
          <Toggle label="Haemolysis extends well beyond the colony edge" on={haemolysisWide} onChange={setHaemolysisWide} hint="Listeria haemolysis is hazy and reaches only 1-2 mm." />
          <svg viewBox="0 0 220 70" className="h-auto w-full" role="img" aria-label="Colony haemolysis">
            <rect x={0} y={0} width={220} height={70} rx={8} fill="hsl(350 45% 32%)" fillOpacity={0.35} />
            {[55, 110, 165].map((x) => (
              <g key={x}>
                <circle cx={x} cy={34} r={haemolysisWide ? 24 : 12} fill="hsl(var(--card))" fillOpacity={haemolysisWide ? 0.85 : 0.5} />
                <circle cx={x} cy={34} r={8} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.5} />
              </g>
            ))}
            <text x={110} y={64} fontSize={8} textAnchor="middle" className="text-muted-foreground" fill="currentColor">{haemolysisWide ? 'wide clearing: not Listeria' : 'hazy, 1-2 mm from the colony edge'}</text>
          </svg>
          <Verdict tone={haemolysisWide ? 'warn' : motile ? 'ok' : 'info'} title={haemolysisWide ? 'This pattern argues against Listeria' : motile ? 'Compatible with Listeria monocytogenes' : 'Motility test is uninformative at this temperature'}>
            {haemolysisWide && <div>If beta-haemolysis extends beyond the colony edge the organism is not <i>Listeria</i>. Colonies 0.5-1.5 mm with a ground-glass look and 1-2 mm of hazy haemolysis are the described appearance, and some strains are non-haemolytic.</div>}
            {!haemolysisWide && motile && <div>Catalase separates it from group B <i>Streptococcus</i> at once: <i>Listeria</i> is a catalase-positive rod, group B <i>Streptococcus</i> a catalase-negative coccus. The genus grows from 2 °C to 43 °C, which is why refrigerated foods carry it.</div>}
            {!haemolysisWide && !motile && <div>Repeat the stab and the wet mount at 20-25 °C: at 35 °C and above the organism is non-motile and the test tells you nothing.</div>}
          </Verdict>
          <div className="rounded-xl bg-muted/60 p-3 text-sm">
            <div className="font-semibold">Specimen set in a newborn or a pregnancy</div>
            Blood culture is the main test, with cerebrospinal fluid culture as the presentation indicates, and placental or fetal specimens where available. Stool culture is not recommended, and serology is not recommended for diagnosing an individual patient. Standard therapy for presumptive invasive listeriosis is IV ampicillin with gentamicin for 14 to 21 days in non-allergic patients.
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 12. gpr-tree ───────────────────────── */

function GprTree() {
  return (
    <Tree
      id="gpr-tree"
      title="Gram-positive rod: which pathway, which next test"
      sub="Walk the film and the plate. Each endpoint names the next test and what must be referred."
      src={['gp-smi-id3', 'gp-smi-id10', 'gp-smi-id15', 'gp-butlerwu', 'gp-suh-cstr']}
      start="atm"
      nodes={{
        atm: {
          q: 'Does it grow aerobically or only anaerobically?',
          help: 'Set both plates: an anaerobic diphtheroid may need 13 days or more.',
          options: [
            { label: 'Aerobically', next: 'branching' },
            { label: 'Only anaerobically', next: 'anaerobe' },
          ],
        },
        branching: {
          q: 'Does the film show true branching filaments?',
          options: [
            { label: 'Yes, branching filaments', next: 'acidfast' },
            { label: 'No, club-shaped or regular rods', next: 'motility' },
          ],
        },
        acidfast: {
          q: 'Modified acid-fast stain, decolourised with 1-2% sulphuric acid?',
          options: [
            {
              label: 'Partially acid fast',
              result: { tone: 'warn', title: 'Aerobic actinomycete (Nocardia and relatives)', body: <>Hold plates: pure cultures may grow from 48 h but a small species in mixed culture can take weeks, and selective plates are held 2-3 weeks. Phenotypic tests give a presumptive genus only — identification should be confirmed by a reference laboratory, which is also where susceptibility testing belongs. Say in the report that the local identification is presumptive.</>, src: ['gp-smi-id10'] },
            },
            {
              label: 'Not acid fast',
              result: { tone: 'info', title: 'Non-acid-fast branching organism', body: <>Consider <i>Actinomadura</i> and the aerobic relatives that are not acid fast, and re-read the atmosphere: easily decolourised branching bacilli that grow anaerobically are <i>Actinomyces</i>. Refer for species where the specimen is sterile-site.</>, src: ['gp-smi-id10', 'gp-smi-id15'] },
            },
          ],
        },
        motility: {
          q: 'Catalase and motility in semisolid medium at 20-25 °C?',
          help: 'Take the colony for catalase off a blood-free medium.',
          options: [
            {
              label: 'Catalase positive, umbrella at 20-25 °C and non-motile at 37 °C',
              result: { tone: 'stop', title: 'Listeria monocytogenes', body: <>Confirm the hazy 1-2 mm haemolysis and tumbling in a wet mount, then telephone the result. Blood culture is the main test, cerebrospinal fluid as indicated, and placental or fetal specimens where available; stool culture and serology are not recommended. Standard therapy is IV ampicillin with gentamicin for 14-21 days.</>, src: ['gp-smi-id3', 'gp-cdc-lm', 'gp-cdc-lm-care'] },
            },
            {
              label: 'Catalase positive, non-motile, club-shaped rods in palisades',
              result: { tone: 'warn', title: 'Coryneform: judge significance, then test', body: <>Weigh specimen, purity, repetition, host and hardware. <i>C. striatum</i>, <i>C. jeikeium</i> and <i>C. urealyticum</i> are genuinely multiresistant hospital organisms — in one 67-isolate series 77.6% were multidrug resistant with all isolates susceptible to vancomycin and linezolid — so a repeated pure growth is reported with susceptibilities. A suspected toxigenic <i>C. diphtheriae</i> is notified to public health and referred to a reference laboratory rather than worked up locally.</>, src: ['gp-suh-cstr', 'gp-silva-cstr'] },
            },
            {
              label: 'Catalase positive, spores seen',
              result: { tone: 'info', title: 'Aerobic spore former', body: <>Common air and skin contaminants of a single bottle. Apply the flora-or-pathogen checklist before identification: one bottle of several, late growth, no hardware and a competent host all point to contamination. Weight-based blood volumes cut contaminants from 45% to 26% of positive cultures in one paediatric series.</>, src: ['gp-mortensen'] },
            },
            {
              label: 'Catalase negative',
              result: { tone: 'info', title: 'Catalase-negative non-sporing rod', body: <><i>Lactobacillus</i> is catalase negative and often alpha-haemolytic after 48 h; <i>Erysipelothrix rhusiopathiae</i> is separated from it by producing H2S in a triple sugar iron slant; <i>Gardnerella vaginalis</i> is a Gram-variable coccobacillus, catalase negative, hippurate positive and nitrate negative.</>, src: ['gp-smi-id3'] },
            },
          ],
        },
        anaerobe: {
          q: 'Film appearance of the anaerobic isolate?',
          options: [
            {
              label: 'Branching, beaded, easily decolourised filaments',
              result: { tone: 'warn', title: 'Actinomyces species', body: <>Colonies may appear at 3-7 days but detection can need 10-14 days, and only a few species give the breadcrumb or molar-tooth colony (<i>A. israelii</i> is white to cream, gritty and pitting). MALDI-TOF is usually the primary identification, with confirmation where scores are low or discrepant.</>, src: ['gp-smi-id15'] },
            },
            {
              label: 'Diphtheroid rods from a prosthesis, shunt or deep shoulder sample',
              result: { tone: 'stop', title: 'Cutibacterium acnes until the incubation is complete', body: <>Formerly <i>Propionibacterium acnes</i>. Periprosthetic culture needs a minimum 13-day incubation applied to both aerobic and anaerobic media, so a plate discarded at day 5 reports a prosthetic joint infection as sterile. Growth from the device and from blood together is infection, not contamination.</>, src: ['gp-butlerwu'] },
            },
          ],
        },
      }}
    />
  );
}

export const TOOLS_GPOS: Record<string, () => ReactElement> = {
  'staph-id': () => <StaphId />,
  'coagulase-bench': () => <CoagulaseBench />,
  'mrsa-call': () => <MrsaCall />,
  'cons-significance': () => <ConsSignificance />,
  'strep-tree': () => <StrepTree />,
  'camp-plate': () => <CampPlate />,
  'pneumo-panel': () => <PneumoPanel />,
  'entero-screen': () => <EnteroScreen />,
  'gpr-sorter': () => <GprSorter />,
  'branch-lab': () => <BranchLab />,
  'listeria-bench': () => <ListeriaBench />,
  'gpr-tree': () => <GprTree />,
};
