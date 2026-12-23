/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_CLIN alongside the tool components. */
import { useMemo, useState, type ReactElement } from 'react';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { Frame, Stat } from './Frame';
import {
  cfuPerMl, contamTally, detectionProbability, dtpMinutes, dtpSupportsCrbsi,
  kelloggBand, pjiVerdictCode, pjiVerdictLabel, respThresholdCfu, sciLabel, shareOfBloodVolume,
  sputumAcceptable, sputumRatio, totalBloodVolumeMl, ttpHours, urineBand, urineThresholdCfu,
  type BloodOrganism, type RespSpecimen, type UrineMethod,
} from '@/lib/clinical/clin';

/* ───────────────────────── shared drawing helpers ───────────────────────── */

/** Deterministic pseudo-random in [0,1) from an integer seed: every field and plate is reproducible. */
function rnd(seed: number) {
  const x = Math.sin((seed + 1) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Morph = 'gnr' | 'gpc-cluster' | 'gpc-chain' | 'diplo' | 'yeast';

/** A broth Gram stain field drawn to scale with a 10 µm bar. */
function BrothField({ morph, label, hue }: { morph: Morph; label: string; hue: number }) {
  const colour = morph === 'gnr' ? `hsl(350 55% 45%)` : `hsl(${hue} 55% 35%)`;
  const marks: ReactElement[] = [];
  if (morph === 'gnr') {
    for (let i = 0; i < 20; i++) {
      const x = 18 + rnd(i + 3) * 180;
      const y = 16 + rnd(i + 41) * 92;
      const a = rnd(i + 67) * 180;
      marks.push(<rect key={i} x={x} y={y} width={11} height={4.2} rx={2} fill={colour} transform={`rotate(${a.toFixed(1)} ${x + 5.5} ${y + 2.1})`} />);
    }
  } else if (morph === 'diplo') {
    for (let i = 0; i < 11; i++) {
      const x = 24 + rnd(i + 5) * 170;
      const y = 22 + rnd(i + 23) * 80;
      marks.push(<g key={i}><ellipse cx={x} cy={y} rx={5} ry={3.6} fill={colour} /><ellipse cx={x + 8.6} cy={y} rx={5} ry={3.6} fill={colour} /></g>);
    }
  } else if (morph === 'gpc-chain') {
    for (let c = 0; c < 4; c++) {
      const x0 = 22 + c * 48;
      const y0 = 26 + rnd(c + 13) * 56;
      for (let k = 0; k < 6; k++) marks.push(<circle key={`${c}-${k}`} cx={x0 + k * 7.6} cy={y0 + Math.sin(k / 1.6 + c) * 5} r={3.8} fill={colour} />);
    }
  } else if (morph === 'yeast') {
    for (let i = 0; i < 9; i++) {
      const x = 26 + rnd(i + 2) * 165;
      const y = 24 + rnd(i + 29) * 78;
      marks.push(<g key={i}><ellipse cx={x} cy={y} rx={7} ry={5.4} fill="none" stroke={colour} strokeWidth={1.8} /><ellipse cx={x + 8} cy={y - 5} rx={3.6} ry={3} fill="none" stroke={colour} strokeWidth={1.6} /></g>);
    }
  } else {
    for (let g = 0; g < 4; g++) {
      const gx = 36 + g * 46 + rnd(g) * 8;
      const gy = 32 + rnd(g + 9) * 48;
      for (let k = 0; k < 9; k++) {
        const ang = (k / 9) * Math.PI * 2 + rnd(g + k) * 1.2;
        const rad = 3 + rnd(g * 9 + k) * 10;
        marks.push(<circle key={`${g}-${k}`} cx={gx + Math.cos(ang) * rad} cy={gy + Math.sin(ang) * rad} r={3.9} fill={colour} />);
      }
    }
  }
  return (
    <svg viewBox="0 0 220 130" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label={label}>
      {marks}
      <line x1={40} x2={120} y1={120} y2={120} stroke="currentColor" className="text-muted-foreground" strokeWidth={1.4} />
      <text x={6} y={123} fontSize={8} className="text-muted-foreground" fill="currentColor">10 µm</text>
    </svg>
  );
}

/* ═════════════════════ 1. bottle-lab ═════════════════════ */

interface Bug { key: BloodOrganism; name: string; doubling: number; morph: Morph; report: string }
const BUGS: Bug[] = [
  { key: 'ecoli', name: 'Escherichia coli', doubling: 20, morph: 'gnr', report: 'Gram-negative rods in the aerobic bottle' },
  { key: 'saureus', name: 'Staphylococcus aureus', doubling: 30, morph: 'gpc-cluster', report: 'Gram-positive cocci in clusters' },
  { key: 'spneumo', name: 'Streptococcus pneumoniae', doubling: 36, morph: 'diplo', report: 'Gram-positive diplococci, lancet-shaped' },
  { key: 'cons', name: 'Coagulase-negative staphylococcus', doubling: 42, morph: 'gpc-cluster', report: 'Gram-positive cocci in clusters' },
  { key: 'candida', name: 'Candida albicans', doubling: 90, morph: 'yeast', report: 'Budding yeasts seen' },
];

function BottleLab() {
  const [bugI, setBugI] = useState(0);
  const [loadExp, setLoadExp] = useState(0); // log10 CFU/mL
  const [volume, setVolume] = useState(10);
  const [bottles, setBottles] = useState(2);
  const [abx, setAbx] = useState(false);
  const bug = BUGS[bugI];
  const load = 10 ** loadExp;

  const ttp = ttpHours({ loadCfuPerMl: load, volumeMl: volume, doublingMin: bug.doubling, priorAntibiotics: abx });
  const flagged = ttp < 120;
  const pDetect = detectionProbability(load * (abx ? 0.1 : 1), volume * bottles);

  const curve = useMemo(() => {
    const broth = 40;
    const organisms = load * (abx ? 0.1 : 1) * volume;
    const pts: [number, number][] = [];
    if (organisms < 1) return pts;
    const n0 = organisms / (broth + volume);
    const lag = abx ? 120 : 0;
    for (let t = 0; t <= 48; t += 0.5) {
      const mins = t * 60;
      const dens = mins <= lag ? n0 : n0 * 2 ** ((mins - lag) / bug.doubling);
      pts.push([t, Math.min(9, Math.log10(Math.max(1e-3, dens)))]);
    }
    return pts;
  }, [load, volume, abx, bug.doubling]);

  return (
    <Frame id="bottle-lab" title="Bottle laboratory: what grows, and when it flags" sub="Set the organism load, the millilitres drawn and the number of bottles. The curve is the broth; the instrument flags when the density crosses its detection level." src={['cl-cdc-bc-collect', 'cl-bourbeau-2005', 'cl-kellogg-2000']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Organism" value={String(bugI)} options={BUGS.map((b, i) => ({ v: String(i), l: b.name.split(' ')[0] }))} onChange={(v) => setBugI(Number(v))} />
          <Slider label="Organism load" value={loadExp} min={-1} max={3} step={0.5} unit={` log10 CFU/mL`} onChange={setLoadExp} hint={`${load < 1 ? load.toFixed(2) : Math.round(load)} CFU/mL in the patient's blood`} accent={`hsl(120 70% 40%)`} />
          <Slider label="Volume per bottle" value={volume} min={0.5} max={10} step={0.5} unit=" mL" onChange={setVolume} hint="Adult target 10 mL per bottle" accent={`hsl(120 70% 40%)`} />
          <Slider label="Bottles filled" value={bottles} min={1} max={4} step={1} unit="" onChange={setBottles} hint={`${(volume * bottles).toFixed(1)} mL in total`} accent={`hsl(120 70% 40%)`} />
          <Toggle label="Antibiotics already running" on={abx} onChange={setAbx} hint="A tenth of the inoculum survives and the lag lengthens by about 2 h" />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setBugI(1); setLoadExp(0); setVolume(10); setBottles(2); setAbx(false); }}>Adult, 2 x 10 mL</Button>
            <Button variant="outline" onClick={() => { setBugI(2); setLoadExp(0); setVolume(1); setBottles(1); setAbx(false); }}>Infant, 1 mL, one bottle</Button>
            <Button variant="outline" onClick={() => { setBugI(0); setLoadExp(0.5); setVolume(3); setBottles(2); setAbx(true); }}>Underfilled, on antibiotics</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          <Plot w={360} h={210} x={[0, 48]} y={[0, 9]} xLabel="hours in the instrument" yLabel="log10 CFU/mL of broth" xTicks={[0, 12, 24, 36, 48]} yTicks={[0, 2, 4, 6, 8]} title="Growth in the bottle">
            {(sx, sy) => (
              <>
                <line x1={sx(0)} x2={sx(48)} y1={sy(8)} y2={sy(8)} stroke={`hsl(350 70% 50%)`} strokeDasharray="4 3" />
                <text x={sx(48)} y={sy(8) - 4} textAnchor="end" fontSize={9} fill={`hsl(350 70% 45%)`}>detection level 10^8</text>
                {curve.length > 1 && <path d={pathOf(curve, sx, sy)} fill="none" stroke={`hsl(120 60% 38%)`} strokeWidth={2.2} />}
                {flagged && (
                  <g>
                    <line x1={sx(ttp)} x2={sx(ttp)} y1={sy(0)} y2={sy(9)} stroke={`hsl(265 60% 50%)`} strokeWidth={1.6} />
                    <circle cx={sx(ttp)} cy={sy(8)} r={4} fill={`hsl(265 60% 50%)`} />
                    <text x={sx(ttp) - 4} y={sy(2)} textAnchor="end" fontSize={9} fill={`hsl(265 60% 45%)`}>flags {ttp.toFixed(1)} h</text>
                  </g>
                )}
                {curve.length < 2 && <text x={sx(24)} y={sy(4.5)} textAnchor="middle" fontSize={11} fill="currentColor" className="text-muted-foreground">no organism entered the bottle</text>}
              </>
            )}
          </Plot>
          <div className="grid grid-cols-3 gap-2" aria-live="polite">
            <Stat label="Time to positivity" value={flagged ? `${ttp.toFixed(1)} h` : 'no flag'} tone={flagged ? `hsl(120 60% 35%)` : `hsl(350 60% 45%)`} />
            <Stat label="Organisms in bottle" value={(load * (abx ? 0.1 : 1) * volume).toFixed(1)} />
            <Stat label="Chance of catching one" value={`${Math.round(pDetect * 100)}%`} tone={pDetect > 0.9 ? `hsl(120 60% 35%)` : `hsl(35 80% 40%)`} />
          </div>
          {flagged ? (
            <>
              <BrothField morph={bug.morph} label={`Gram stain of the positive broth: ${bug.report}`} hue={265} />
              <Verdict tone="ok" title={`Flagged at ${ttp.toFixed(1)} h: ${bug.report}`}>
                First report line, telephoned as a critical result: &ldquo;{bug.report}, {bottles > 1 ? `${Math.min(bottles, 2)} of ${bottles} bottles` : '1 of 1 bottle'}. Identification and susceptibilities to follow.&rdquo; A panel on the broth returns an identification in about 1 h; subculture and susceptibility testing still follow.
              </Verdict>
            </>
          ) : (
            <Verdict tone="stop" title="Negative at 5 days">
              {load * (abx ? 0.1 : 1) * volume < 1
                ? `Expected organisms in the bottle: ${(load * (abx ? 0.1 : 1) * volume).toFixed(2)}. Nothing the instrument does can recover an organism that never entered. Raise the volume.`
                : 'Growth is too slow to cross the detection level inside the 5-day protocol.'}
            </Verdict>
          )}
          <p className="text-xs text-muted-foreground">Teaching model: the curve is 2^(t/generation time) from the starting density in 40 mL of broth, with detection at 10^8 CFU/mL, and the catch probability is the Poisson term 1 - e^(-load x volume). It reproduces the direction and rough size of published yield data, not a calibration of any instrument.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 2. peds-volume ═════════════════════ */

function PedsVolume() {
  const [weight, setWeight] = useState(9);
  const [neonate, setNeonate] = useState(false);
  const [drawn, setDrawn] = useState(1);
  const band = kelloggBand(weight);
  const tbv = totalBloodVolumeMl(weight, neonate);
  const share = shareOfBloodVolume(drawn, weight, neonate);
  const recShare = shareOfBloodVolume(band.totalMl, weight, neonate);
  const p1 = detectionProbability(1, drawn);
  const pRec = detectionProbability(1, band.totalMl);
  const tooMuch = share > 4.5;

  const barW = (v: number) => Math.max(2, Math.min(100, (v / Math.max(0.5, band.totalMl * 1.6)) * 100));

  return (
    <Frame id="peds-volume" title="Weight-based blood volume against yield" sub="How many millilitres the table asks for, what share of the child's blood volume that is, and what it buys at a load of 1 CFU/mL." src={['cl-kellogg-2000', 'cl-jhcc-bcvol', 'cl-tbv-2026', 'cl-aap-eos-2018']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Weight" value={weight} min={0.5} max={45} step={0.5} unit=" kg" onChange={setWeight} accent={`hsl(120 70% 40%)`} hint={`Band: ${band.label}`} />
          <Toggle label="Newborn" on={neonate} onChange={setNeonate} hint="Total blood volume about 100 mL/kg in a neonate, about 80 mL/kg thereafter" />
          <Slider label="Volume actually drawn" value={drawn} min={0.1} max={Math.max(2, band.totalMl + 4)} step={0.1} unit=" mL" onChange={setDrawn} accent={`hsl(120 70% 40%)`} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setWeight(0.9); setNeonate(true); setDrawn(1); }}>NICU, 0.9 kg</Button>
            <Button variant="outline" onClick={() => { setWeight(3.4); setNeonate(true); setDrawn(1); }}>Term newborn work-up</Button>
            <Button variant="outline" onClick={() => { setWeight(9); setNeonate(false); setDrawn(6); }}>Toddler, full volume</Button>
            <Button variant="outline" onClick={() => { setWeight(20); setNeonate(false); setDrawn(2); }}>20 kg, underfilled</Button>
          </div>
          <svg viewBox="0 0 220 96" className="h-auto w-full" role="img" aria-label={`Syringe showing ${drawn.toFixed(1)} mL drawn against the ${band.totalMl} mL the table asks for`}>
            <rect x={14} y={20} width={170} height={26} rx={4} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            <rect x={15} y={21} width={(168 * Math.min(1, drawn / band.totalMl))} height={24} fill={`hsl(350 60% 45%)`} fillOpacity={0.75} />
            <line x1={15 + 168} x2={15 + 168} y1={16} y2={50} stroke={`hsl(120 60% 35%)`} strokeWidth={2} />
            <text x={14} y={14} fontSize={9} fill="currentColor" className="text-muted-foreground">drawn {drawn.toFixed(1)} mL</text>
            <text x={184} y={14} textAnchor="end" fontSize={9} fill={`hsl(120 60% 32%)`}>table {band.totalMl} mL</text>
            <rect x={184} y={24} width={22} height={18} rx={3} fill="currentColor" fillOpacity={0.12} />
            <text x={30} y={66} fontSize={9} fill="currentColor" className="text-muted-foreground">{band.bottles}</text>
            <text x={30} y={80} fontSize={9} fill="currentColor" className="text-muted-foreground">total blood volume {Math.round(tbv)} mL</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2" aria-live="polite">
            <Stat label="Share of blood volume drawn" value={`${share.toFixed(1)}%`} tone={tooMuch ? `hsl(350 70% 45%)` : `hsl(120 60% 35%)`} />
            <Stat label="Share if the table is followed" value={`${recShare.toFixed(1)}%`} />
            <Stat label="Catch chance at 1 CFU/mL, as drawn" value={`${Math.round(p1 * 100)}%`} tone={p1 > 0.9 ? `hsl(120 60% 35%)` : `hsl(35 80% 40%)`} />
            <Stat label="Catch chance at the table volume" value={`${Math.round(pRec * 100)}%`} />
          </div>
          <div className="space-y-1">
            {[{ l: 'drawn', v: drawn, c: 'hsl(350 60% 48%)' }, { l: 'table volume', v: band.totalMl, c: 'hsl(120 55% 38%)' }].map((r) => (
              <div key={r.l} className="flex items-center gap-2 text-xs">
                <span className="w-24 shrink-0 text-muted-foreground">{r.l}</span>
                <span className="h-3 rounded-sm" style={{ width: `${barW(r.v)}%`, background: r.c }} />
                <span className="tabular-nums">{r.v.toFixed(1)} mL</span>
              </div>
            ))}
          </div>
          <Verdict tone={tooMuch ? 'stop' : share >= recShare * 0.9 ? 'ok' : 'warn'} title={tooMuch ? `${share.toFixed(1)}% of blood volume is above the 4 to 4.5% ceiling` : share >= recShare * 0.9 ? `Adequate: ${drawn.toFixed(1)} mL for the ${band.label} band` : `Underfilled: ${drawn.toFixed(1)} mL against ${band.totalMl} mL`}>
            {tooMuch
              ? 'The derivation study supports culturing up to 4 to 4.5% of total blood volume. Beyond that, reduce the volume rather than the number of bottles.'
              : share >= recShare * 0.9
                ? `${band.bottles}. A negative culture at this volume carries real information.`
                : `At a load of 1 CFU/mL this volume catches an organism ${Math.round(p1 * 100)}% of the time against ${Math.round(pRec * 100)}% at the table volume. 60.3% of paediatric septic episodes carried 10 CFU/mL or fewer and 23.1% carried 1.0 CFU/mL or fewer, so the millilitres are the whole experiment.`}
          </Verdict>
          {neonate && (
            <Verdict tone="info" title="Newborn sepsis work-up">
              Paediatric bottles need a minimum inoculum of 1 mL; two separate bottles let a commensal be judged. Lumbar puncture when the blood culture confirms sepsis or the course demands it. Urine culture is not indicated in a sepsis evaluation performed before 72 h of age; it belongs to the late-onset work-up.
            </Verdict>
          )}
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 3. contam-call ═════════════════════ */

const CONTAM_ORGS: { v: BloodOrganism; l: string }[] = [
  { v: 'saureus', l: 'S. aureus' }, { v: 'ecoli', l: 'E. coli' }, { v: 'spneumo', l: 'S. pneumoniae' },
  { v: 'candida', l: 'Candida' }, { v: 'enterococcus', l: 'Enterococcus' }, { v: 'viridans', l: 'Viridans strep' },
  { v: 'cons', l: 'CoNS' }, { v: 'bacillus', l: 'Bacillus' }, { v: 'corynebacterium', l: 'Corynebacterium' },
  { v: 'cutibacterium', l: 'Cutibacterium' },
];

function ContamCall() {
  const [organism, setOrganism] = useState<BloodOrganism>('cons');
  const [setsDrawn, setSetsDrawn] = useState(2);
  const [setsPositive, setSetsPositive] = useState(1);
  const [ttp, setTtp] = useState(52);
  const [line, setLine] = useState(false);
  const [prosthesis, setProsthesis] = useState(false);
  const [host, setHost] = useState<'adult' | 'neutropenic' | 'neonate'>('adult');
  const [unwell, setUnwell] = useState(false);

  const pos = Math.min(setsPositive, setsDrawn);
  const r = contamTally({ organism, setsDrawn, setsPositive: pos, ttpHours: ttp, line, prosthesis, host, unwell });
  const tone = r.verdict === 'true' ? 'stop' : r.verdict === 'indeterminate' ? 'warn' : 'ok';
  const title = r.verdict === 'true' ? 'True bacteraemia' : r.verdict === 'indeterminate' ? 'Indeterminate' : 'Probable contaminant';

  const follow = r.verdict === 'true'
    ? 'Telephone the result. Repeat sets to document clearance for Staphylococcus aureus or Candida, hunt the source, and for a suspected line infection send paired bottles or read the differential time to positivity. Echocardiography referral is the clinician\u2019s decision for Staphylococcus aureus, viridans streptococci, enterococci and Candida.'
    : r.verdict === 'indeterminate'
      ? 'Draw a further two sets from separate venipunctures before more antibiotics, and say in the report which criteria are missing. Do not report a bare organism name with susceptibilities and no comment.'
      : 'Report with the comment that a skin commensal grew in one set only, with the time to positivity, and no susceptibilities unless asked. Count the set in the monthly contamination rate.';

  return (
    <Frame id="contam-call" title="Contaminant or true bacteraemia: score every criterion" sub="The five things that decide it, each shown with the published figure behind it. This is a transparent tally of the criteria, not a validated score." src={['cl-psnet-bcc', 'cl-weinstein-1997', 'cl-nhsn-clabsi', 'cl-lefebvre-2015']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Organism" value={organism} options={CONTAM_ORGS} onChange={setOrganism} />
          <Slider label="Sets drawn" value={setsDrawn} min={1} max={4} step={1} unit="" onChange={(v) => { setSetsDrawn(v); if (setsPositive > v) setSetsPositive(v); }} accent={`hsl(120 70% 40%)`} />
          <Slider label="Sets positive" value={pos} min={0} max={setsDrawn} step={1} unit="" onChange={setSetsPositive} accent={`hsl(120 70% 40%)`} />
          <Slider label="Time to positivity" value={ttp} min={2} max={96} step={1} unit=" h" onChange={setTtp} accent={`hsl(120 70% 40%)`} />
          <Segmented label="Host" value={host} options={[{ v: 'adult', l: 'Adult' }, { v: 'neutropenic', l: 'Neutropenic' }, { v: 'neonate', l: 'Newborn' }]} onChange={setHost} />
          <Toggle label="Central line in place" on={line} onChange={setLine} />
          <Toggle label="Prosthetic material" on={prosthesis} onChange={setProsthesis} hint="Valve, joint, graft, shunt or pacemaker" />
          <Toggle label="Fever, chills or hypotension" on={unwell} onChange={setUnwell} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setOrganism('cons'); setSetsDrawn(2); setSetsPositive(1); setTtp(58); setLine(false); setProsthesis(false); setHost('adult'); setUnwell(false); }}>Classic contaminant</Button>
            <Button variant="outline" onClick={() => { setOrganism('cons'); setSetsDrawn(2); setSetsPositive(2); setTtp(11); setLine(true); setProsthesis(false); setHost('neutropenic'); setUnwell(true); }}>Line infection</Button>
            <Button variant="outline" onClick={() => { setOrganism('saureus'); setSetsDrawn(2); setSetsPositive(1); setTtp(14); setLine(false); setProsthesis(false); setHost('adult'); setUnwell(true); }}>One set, S. aureus</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full min-w-0 text-left text-sm">
              <thead><tr className="text-xs text-muted-foreground"><th className="py-1 pr-2">Criterion</th><th className="py-1 pr-2">What it shows</th><th className="py-1 text-right">Points</th></tr></thead>
              <tbody>
                {r.items.map((it) => (
                  <tr key={it.label} className="border-t">
                    <td className="py-1 pr-2 font-medium">{it.label}</td>
                    <td className="py-1 pr-2 text-xs text-muted-foreground">{it.detail}</td>
                    <td className={`py-1 text-right tabular-nums font-semibold ${it.points > 0 ? 'text-emerald-600' : it.points < 0 ? 'text-rose-600' : ''}`}>{it.points > 0 ? `+${it.points}` : it.points}</td>
                  </tr>
                ))}
                <tr className="border-t-2"><td className="py-1 font-semibold">Total</td><td /><td className="py-1 text-right font-bold tabular-nums">{r.score}</td></tr>
              </tbody>
            </table>
          </div>
          <Verdict tone={tone} title={`${title} (tally ${r.score}: 5 or more true, 1 to 4 indeterminate, 0 or less contaminant)`}>{follow}</Verdict>
          {setsDrawn === 1 && <Verdict tone="warn" title="One set cannot settle this">With two sets from separate venipunctures, two concordant positives put the chance of contamination below 1 in 1000. A single set offers no such discrimination whatever the organism.</Verdict>}
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 4. dtp-lab ═════════════════════ */

function DtpLab() {
  const [cath, setCath] = useState(8);
  const [periph, setPeriph] = useState(12);
  const [kind, setKind] = useState<'short' | 'long' | 'yeast' | 'abx' | 'unequal'>('short');
  const mins = dtpMinutes(cath, periph);
  const supports = dtpSupportsCrbsi(mins);

  const perf: Record<typeof kind, { title: string; body: string; tone: 'ok' | 'warn' | 'stop' | 'info' }> = {
    short: { title: 'Short-term catheter', body: 'At the 120 min threshold: sensitivity 81%, specificity 92% in 191 bloodstream infections.', tone: 'ok' },
    long: { title: 'Long-term catheter', body: 'Sensitivity 93%, specificity 75%: more false positives, because the hub is colonised more often without the line being the source.', tone: 'warn' },
    yeast: { title: 'Yeast', body: '3 of 8 yeast episodes were missed in the 2025 series. A negative differential does not rule out a line as the source of candidaemia.', tone: 'stop' },
    abx: { title: 'Antibiotics before the draw', body: 'Every differential-positive, tip-negative case in the 2025 series had at least 48 h of antibiotics before removal. Against tip culture, sensitivity fell to 50.0% and specificity to 71.8%.', tone: 'stop' },
    unequal: { title: 'Unequal volumes in the two bottles', body: 'The comparison is void: the bottle with more blood flags earlier for arithmetic reasons alone. Equal volumes, drawn at the same time, labelled by source.', tone: 'stop' },
  };
  const p = perf[kind];

  const axis = (h: number) => 24 + (Math.min(24, Math.max(0, h)) / 24) * 300;

  return (
    <Frame id="dtp-lab" title="Differential time to positivity on an hour axis" sub="Paired bottles, one from the catheter hub and one percutaneous. Read the gap against the 120 min rule, then check the cases where the rule breaks." src={['cl-raad-2004', 'cl-dtp-2025', 'cl-mermel-2009']}>
      <div className="space-y-3">
        <svg viewBox="0 0 348 120" className="h-auto w-full" role="img" aria-label={`Catheter bottle flags at ${cath} hours, peripheral bottle at ${periph} hours, a difference of ${mins} minutes`}>
          <line x1={24} x2={324} y1={96} y2={96} stroke="currentColor" strokeOpacity={0.5} />
          {[0, 6, 12, 18, 24].map((h) => (
            <g key={h}>
              <line x1={axis(h)} x2={axis(h)} y1={92} y2={100} stroke="currentColor" strokeOpacity={0.5} />
              <text x={axis(h)} y={112} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{h} h</text>
            </g>
          ))}
          <rect x={24} y={22} width={axis(cath) - 24} height={16} rx={3} fill={`hsl(265 60% 50%)`} fillOpacity={0.3} />
          <circle cx={axis(cath)} cy={30} r={6} fill={`hsl(265 60% 50%)`} />
          <text x={24} y={18} fontSize={9} fill="currentColor" className="text-muted-foreground">catheter hub bottle</text>
          <rect x={24} y={56} width={axis(periph) - 24} height={16} rx={3} fill={`hsl(120 55% 40%)`} fillOpacity={0.3} />
          <circle cx={axis(periph)} cy={64} r={6} fill={`hsl(120 55% 40%)`} />
          <text x={24} y={52} fontSize={9} fill="currentColor" className="text-muted-foreground">peripheral bottle</text>
          <line x1={axis(cath)} x2={axis(periph)} y1={46} y2={46} stroke={supports ? `hsl(350 70% 50%)` : 'currentColor'} strokeWidth={2} strokeDasharray={supports ? undefined : '4 3'} />
          <text x={(axis(cath) + axis(periph)) / 2} y={42} textAnchor="middle" fontSize={9} fill={supports ? `hsl(350 70% 45%)` : 'currentColor'} className={supports ? undefined : 'text-muted-foreground'}>{mins} min</text>
        </svg>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-3">
            <Slider label="Catheter hub bottle flags" value={cath} min={1} max={24} step={0.5} unit=" h" onChange={setCath} accent={`hsl(265 60% 50%)`} />
            <Slider label="Peripheral bottle flags" value={periph} min={1} max={24} step={0.5} unit=" h" onChange={setPeriph} accent={`hsl(120 55% 40%)`} />
            <Segmented label="Situation" value={kind} options={[{ v: 'short', l: 'Short-term' }, { v: 'long', l: 'Long-term' }, { v: 'yeast', l: 'Yeast' }, { v: 'abx', l: 'On antibiotics' }, { v: 'unequal', l: 'Unequal volumes' }]} onChange={setKind} />
          </div>
          <div className="min-w-0 space-y-3" aria-live="polite">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Differential" value={`${mins} min`} tone={supports ? `hsl(350 70% 45%)` : `hsl(120 60% 35%)`} />
              <Stat label="Threshold" value="120 min" />
            </div>
            <Verdict tone={supports ? 'stop' : 'ok'} title={supports ? 'Meets the 2-hour rule: supports a catheter-related bloodstream infection' : mins <= -120 ? 'Peripheral bottle flagged first by 2 h or more: argues against the catheter as the source' : 'Below 120 min: does not support a catheter source'}>
              {supports
                ? 'The hub bottle flagged 120 min or more before the peripheral bottle. The equivalent quantitative criterion is a hub colony count at least 3-fold the peripheral count.'
                : 'Do not read this as exclusion. Check the volumes, whether antibiotics were running and whether the organism is a yeast before saying anything about the line.'}
            </Verdict>
            <Verdict tone={p.tone} title={p.title}>{p.body}</Verdict>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 5. urine-plate ═════════════════════ */

const URINE_METHODS: { v: UrineMethod; l: string }[] = [
  { v: 'clean', l: 'Clean catch' }, { v: 'cath', l: 'Catheter' }, { v: 'spa', l: 'Suprapubic' }, { v: 'bag', l: 'Bag (infant)' },
];

function UrinePlate() {
  const [colonies, setColonies] = useState(62);
  const [loopUl, setLoopUl] = useState(1);
  const [method, setMethod] = useState<UrineMethod>('cath');
  const [species, setSpecies] = useState(1);
  const cfu = cfuPerMl(colonies, loopUl);
  const threshold = urineThresholdCfu(method);
  const band = urineBand(cfu, method, species, true);

  const dots = useMemo(() => {
    const n = Math.min(260, colonies);
    const out: { x: number; y: number; hue: number }[] = [];
    for (let i = 0; i < n; i++) {
      const t = rnd(i * 3 + 1);
      const side = i % 2 === 0 ? -1 : 1;
      const along = 18 + t * 150;
      const spread = (rnd(i * 7 + 5) - 0.5) * 26;
      out.push({ x: along, y: 95 + side * Math.abs(spread) * 0.9, hue: species > 1 && i % species === 1 ? 300 : 40 });
    }
    return out;
  }, [colonies, species]);

  const ladder: { l: string; v: number }[] = [
    { l: '10^2 symptomatic voided', v: 1e2 },
    { l: '10^3 child or man, pure', v: 1e3 },
    { l: '5 x 10^4 catheter', v: 5e4 },
    { l: '10^5 classical', v: 1e5 },
  ];
  const lx = (v: number) => 14 + (Math.log10(Math.max(10, v)) - 1) / 5 * 300;

  return (
    <Frame id="urine-plate" title="Count the plate, compute the CFU/mL" sub="A calibrated loop streaked across a split plate. Count the colonies, apply the loop volume, then read the count against the bands for each collection method." src={['cl-smi-b41', 'cl-cps-uti-2026']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <svg viewBox="0 0 190 190" className="h-auto w-full" role="img" aria-label={`Urine plate with ${colonies} colonies streaked from a ${loopUl} microlitre loop`}>
            <circle cx={95} cy={95} r={86} fill="currentColor" fillOpacity={0.05} stroke="currentColor" strokeOpacity={0.35} />
            <line x1={95} x2={95} y1={12} y2={178} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="3 3" />
            <path d="M18 95 H172" stroke="currentColor" strokeOpacity={0.18} strokeWidth={10} strokeLinecap="round" />
            {dots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={2.3} fill={`hsl(${d.hue} 70% 50%)`} stroke={`hsl(${d.hue} 70% 30%)`} strokeWidth={0.5} />
            ))}
            <text x={40} y={24} fontSize={9} fill="currentColor" className="text-muted-foreground">blood agar</text>
            <text x={120} y={24} fontSize={9} fill="currentColor" className="text-muted-foreground">CLED</text>
            <text x={18} y={176} fontSize={9} fill="currentColor" className="text-muted-foreground">90 mm plate</text>
          </svg>
          <Slider label="Colonies counted" value={colonies} min={0} max={300} step={1} unit="" onChange={setColonies} accent={`hsl(115 70% 40%)`} />
          <Segmented label="Loop volume" value={String(loopUl)} options={[{ v: '1', l: '1 µL' }, { v: '2', l: '2 µL' }, { v: '10', l: '10 µL' }]} onChange={(v) => setLoopUl(Number(v))} />
          <Segmented label="Collection" value={method} options={URINE_METHODS} onChange={setMethod} />
          <Slider label="Species isolated" value={species} min={1} max={4} step={1} unit="" onChange={setSpecies} hint="Three or more with no predominant organism is heavy mixed growth" accent={`hsl(115 70% 40%)`} />
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Colony count" value={sciLabel(cfu)} tone={`hsl(115 60% 32%)`} />
            <Stat label="Threshold for this method" value={threshold < 0 ? 'none' : threshold === 0 ? 'any growth' : sciLabel(threshold)} />
          </div>
          <div className="rounded-xl bg-muted/50 p-2 text-sm">
            <div className="font-medium">Arithmetic</div>
            <div className="text-muted-foreground">{colonies} colonies / {(loopUl / 1000).toFixed(3)} mL = {sciLabel(cfu)} CFU/mL. With a 1 µL loop one colony is worth 1000 CFU/mL; with a 10 µL loop, 100 CFU/mL.</div>
          </div>
          <svg viewBox="0 0 330 92" className="h-auto w-full" role="img" aria-label="Threshold ladder with the measured count marked">
            <line x1={14} x2={314} y1={62} y2={62} stroke="currentColor" strokeOpacity={0.5} />
            {[2, 3, 4, 5, 6].map((e) => (
              <g key={e}>
                <line x1={lx(10 ** e)} x2={lx(10 ** e)} y1={58} y2={66} stroke="currentColor" strokeOpacity={0.4} />
                <text x={lx(10 ** e)} y={78} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">10^{e}</text>
              </g>
            ))}
            {ladder.map((b, i) => (
              <g key={b.l}>
                <line x1={lx(b.v)} x2={lx(b.v)} y1={16 + i * 9} y2={62} stroke={`hsl(${[200, 160, 40, 350][i]} 65% 50%)`} strokeDasharray="3 2" />
                <text x={lx(b.v) + 3} y={22 + i * 9} fontSize={8} fill={`hsl(${[200, 160, 40, 350][i]} 65% 40%)`}>{b.l}</text>
              </g>
            ))}
            {cfu > 0 && <g><circle cx={lx(cfu)} cy={62} r={5} fill={`hsl(115 60% 38%)`} /><text x={lx(cfu)} y={90} textAnchor="middle" fontSize={8} fill={`hsl(115 60% 32%)`}>this plate</text></g>}
          </svg>
          <Verdict tone={band === 'significant' ? 'stop' : band === 'possible' ? 'warn' : band === 'mixed' || band === 'not-diagnostic' ? 'info' : 'ok'} title={
            band === 'significant' ? 'Significant growth for this collection method'
              : band === 'possible' ? 'Possible: below the threshold but in the symptomatic low-count range'
                : band === 'mixed' ? 'Heavy mixed growth, probable contamination'
                  : band === 'not-diagnostic' ? 'Bag specimen: growth cannot establish infection'
                    : 'Below the threshold'}>
            {band === 'mixed' ? 'Three or more isolates with no predominant organism. Report probable contamination and ask for a carefully collected repeat; squamous epithelial cells in the deposit point to perineal contamination.'
              : band === 'not-diagnostic' ? 'A negative bag urine is useful. Significant growth must be confirmed by a catheter or suprapubic specimen before it is acted on.'
                : method === 'spa' ? 'From a suprapubic aspirate any growth is potentially significant; counts in acute infection usually exceed 10^5 CFU/mL.'
                  : `Read against ${threshold === 0 ? 'any growth' : sciLabel(threshold)} CFU/mL for this method. In a symptomatic patient a pure isolate as low as 10^2 CFU/mL in voided urine, or 10^3 CFU/mL in a child or a man, can still mean infection.`}
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 6. urine-call ═════════════════════ */

function UrineCall() {
  const [method, setMethod] = useState<UrineMethod>('clean');
  const [age, setAge] = useState<'infant' | 'child' | 'adult'>('adult');
  const [sex, setSex] = useState<'female' | 'male'>('female');
  const [symptoms, setSymptoms] = useState(true);
  const [pyuria, setPyuria] = useState(true);
  const [species, setSpecies] = useState(1);
  const [exp, setExp] = useState(3);
  const [pregnant, setPregnant] = useState(false);
  const cfu = 10 ** exp;
  const band = urineBand(cfu, method, species, symptoms);

  const paediatric = age !== 'adult';
  const thresholdText = method === 'spa' ? 'any growth (suprapubic aspirate, reference standard)'
    : method === 'bag' ? 'none: a bag specimen can exclude, never establish'
      : method === 'cath' ? '5 x 10^4 CFU/mL (Canadian Paediatric Society 2026; the same number an institutional 2026 pathway calls definite)'
        : paediatric ? '10^5 CFU/mL clean catch; 10^3 CFU/mL of a single species may still be diagnostic in a child'
          : symptoms ? (sex === 'female' ? '10^2 CFU/mL of a single isolate in a symptomatic woman' : '10^3 CFU/mL of a pure or predominant organism in a symptomatic man') : '10^5 CFU/mL';

  let verdict: { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; work: string; comment: string };
  if (band === 'mixed') {
    verdict = { tone: 'info', title: 'Heavy mixed growth: probable contamination', work: 'No identification or susceptibility work-up. Ask for a repeat specimen, carefully collected.', comment: 'Heavy mixed growth, probable contamination. Please send a repeat carefully collected specimen if infection is still suspected.' };
  } else if (method === 'bag' && cfu > 0) {
    verdict = { tone: 'info', title: 'Bag specimen: not diagnostic', work: 'Confirm with an in-out catheter or suprapubic specimen before the result is acted on.', comment: 'Growth from a bag specimen. A bag urine can exclude but cannot establish urinary tract infection: please confirm by catheter or suprapubic aspirate.' };
  } else if (band === 'below') {
    verdict = { tone: 'ok', title: 'Below the threshold for this collection method', work: 'Report the count with the method named. No susceptibilities.', comment: `No significant growth (${sciLabel(cfu)} CFU/mL from a ${URINE_METHODS.find((m) => m.v === method)?.l.toLowerCase()} specimen).` };
  } else if (!symptoms) {
    const screen = pregnant;
    verdict = {
      tone: screen ? 'stop' : 'warn',
      title: screen ? 'Asymptomatic bacteriuria in pregnancy: one of the two groups that are screened and treated' : 'Asymptomatic bacteriuria',
      work: screen ? 'Identify and report susceptibilities: pregnancy and endoscopic urologic procedures with expected mucosal trauma are the only indications to screen and treat.' : 'Report with a comment that discourages treatment. IDSA recommends against screening or treating infants and children, healthy women, people with diabetes, long-term care residents, spinal cord injury, catheterised patients and before elective non-urologic surgery.',
      comment: screen ? 'Significant bacteriuria in pregnancy. Treatment indicated.' : 'Significant bacteriuria with no reported symptoms: asymptomatic bacteriuria. Treatment is not indicated outside pregnancy and before endoscopic urologic procedures with expected mucosal trauma.',
    };
  } else {
    verdict = {
      tone: 'stop',
      title: band === 'possible' ? 'Low count with symptoms: consistent with infection' : 'Significant bacteriuria with symptoms',
      work: 'Identify and report susceptibilities. Name the collection method beside the count so the number is read against the right threshold.',
      comment: `${sciLabel(cfu)} CFU/mL of a single organism from a ${URINE_METHODS.find((m) => m.v === method)?.l.toLowerCase()} specimen${pyuria ? ' with pyuria' : ', no pyuria reported'}. Consistent with urinary tract infection.`,
    };
  }

  return (
    <Frame id="urine-call" title="Urine culture: which threshold applies, and what the report should say" sub="Collection method, age, symptoms, pyuria and count. The tool names the threshold it used and writes the comment that steers treatment." src={['cl-smi-b41', 'cl-cps-uti-2026', 'cl-idsa-asb-2019', 'cl-aap-uti-news', 'cl-nhsn-cauti']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Collection" value={method} options={URINE_METHODS} onChange={setMethod} />
          <Segmented label="Age" value={age} options={[{ v: 'infant', l: 'Under 2 y' }, { v: 'child', l: '2 to 5 y' }, { v: 'adult', l: 'Adult' }]} onChange={setAge} />
          {age === 'adult' && <Segmented label="Sex" value={sex} options={[{ v: 'female', l: 'Female' }, { v: 'male', l: 'Male' }]} onChange={setSex} />}
          <Slider label="Colony count" value={exp} min={1} max={6} step={1} unit=" log10 CFU/mL" onChange={setExp} hint={`${sciLabel(cfu)} CFU/mL`} accent={`hsl(115 70% 40%)`} />
          <Slider label="Species isolated" value={species} min={1} max={4} step={1} unit="" onChange={setSpecies} accent={`hsl(115 70% 40%)`} />
          <Toggle label="Symptoms attributable to the urinary tract" on={symptoms} onChange={setSymptoms} hint="In an infant, unexplained fever counts" />
          <Toggle label="Pyuria" on={pyuria} onChange={setPyuria} hint="10 or more white cells per mm3, or 3 or more per high-power field" />
          {age === 'adult' && sex === 'female' && !symptoms && <Toggle label="Pregnant" on={pregnant} onChange={setPregnant} />}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setMethod('clean'); setAge('adult'); setSex('female'); setExp(3); setSpecies(1); setSymptoms(true); setPyuria(true); setPregnant(false); }}>Cystitis, low count</Button>
            <Button variant="outline" onClick={() => { setMethod('cath'); setAge('infant'); setExp(5); setSpecies(1); setSymptoms(true); setPyuria(true); }}>Febrile infant, catheter</Button>
            <Button variant="outline" onClick={() => { setMethod('bag'); setAge('infant'); setExp(5); setSpecies(1); setSymptoms(true); setPyuria(true); }}>Bag urine</Button>
            <Button variant="outline" onClick={() => { setMethod('clean'); setAge('adult'); setSex('female'); setExp(5); setSpecies(3); setSymptoms(false); setPyuria(false); setPregnant(false); }}>Mixed growth, no symptoms</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <Verdict tone={verdict.tone} title={verdict.title}>{verdict.work}</Verdict>
          <div className="rounded-xl bg-muted/50 p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Threshold applied</div>
            <div className="mt-0.5">{thresholdText}</div>
          </div>
          <div className="rounded-xl border p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Report comment</div>
            <div className="mt-0.5 italic">&ldquo;{verdict.comment}&rdquo;</div>
          </div>
          {method === 'cath' && symptoms && (
            <Verdict tone="info" title="Surveillance uses a different number">NHSN counts a symptomatic urinary tract infection only with a catheter in place more than 2 consecutive days on the date of event, no more than two species, and at least one of them a bacterium at 10^5 CFU/mL or more. Surveillance thresholds are not clinical thresholds.</Verdict>
          )}
          {age !== 'adult' && <p className="text-xs text-muted-foreground">The 2026 AAP guideline covers children 8 days to 5 years: evaluate within 72 h for unexplained fever or urinary symptoms from 2 months of age, prefer courses of 7 days or less for most children, and race is not a risk factor. Its colony-count table is inside the published figures and was not readable; the thresholds here come from the Canadian Paediatric Society 2026 statement and a June 2026 institutional pathway.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 7. resp-quality ═════════════════════ */

const RESP_SPECIMENS: { v: RespSpecimen; l: string }[] = [
  { v: 'sputum', l: 'Sputum' }, { v: 'eta', l: 'Tracheal aspirate' }, { v: 'bal', l: 'Lavage' }, { v: 'psb', l: 'Protected brush' }, { v: 'bronch', l: 'Bronchoscopic aspirate' },
];

function RespQuality() {
  const [spec, setSpec] = useState<RespSpecimen>('sputum');
  const [wbc, setWbc] = useState(25);
  const [sec, setSec] = useState(6);
  const ratio = sputumRatio(wbc, sec);
  const ok = sputumAcceptable(wbc, sec);
  const screened = spec === 'sputum';
  const threshold = respThresholdCfu(spec);

  const field = useMemo(() => {
    const squ: ReactElement[] = [];
    const pmn: ReactElement[] = [];
    for (let i = 0; i < Math.min(30, sec); i++) {
      const x = 22 + rnd(i * 5 + 2) * 270;
      const y = 20 + rnd(i * 11 + 7) * 95;
      const r = 13 + rnd(i + 3) * 4;
      squ.push(<g key={`s${i}`}><path d={`M${x - r} ${y} q ${r * 0.5} ${-r} ${r * 2} ${-r * 0.2} q ${r * 0.5} ${r} ${-r * 0.3} ${r * 1.1} q ${-r} ${r * 0.4} ${-r * 1.7} ${-r * 0.9} Z`} fill={`hsl(300 45% 60%)`} fillOpacity={0.22} stroke={`hsl(300 40% 45%)`} strokeWidth={0.9} /><circle cx={x + r * 0.3} cy={y - r * 0.1} r={2.4} fill={`hsl(300 40% 45%)`} /></g>);
    }
    for (let i = 0; i < Math.min(80, wbc); i++) {
      const x = 18 + rnd(i * 3 + 13) * 282;
      const y = 16 + rnd(i * 7 + 23) * 104;
      pmn.push(<circle key={`w${i}`} cx={x} cy={y} r={3.4} fill={`hsl(220 60% 50%)`} fillOpacity={0.85} />);
    }
    return [...squ, ...pmn];
  }, [wbc, sec]);

  return (
    <Frame id="resp-quality" title="Screen the specimen before you screen the patient" sub="The low-power Gram stain decides whether the culture is reporting the lower airway or the mouth. Then the quantitative threshold decides what the count means." src={['cl-smi-b57', 'cl-ats-vap-2016', 'cl-idsa-candida-2016']}>
      <div className="space-y-3">
        <svg viewBox="0 0 320 136" className="h-auto w-full rounded-xl bg-muted/30" role="img" aria-label={`Low-power field with ${wbc} leucocytes and ${sec} squamous epithelial cells, a ratio of ${ratio}`}>
          {field}
          <text x={8} y={130} fontSize={8} fill="currentColor" className="text-muted-foreground">x100 field: blue dots leucocytes, large outlined cells squamous epithelium</text>
        </svg>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-3">
            <Segmented label="Specimen" value={spec} options={RESP_SPECIMENS} onChange={setSpec} />
            <Slider label="Leucocytes per low-power field" value={wbc} min={0} max={80} step={1} unit="" onChange={setWbc} accent={`hsl(220 60% 50%)`} />
            <Slider label="Squamous epithelial cells per field" value={sec} min={0} max={30} step={1} unit="" onChange={setSec} accent={`hsl(300 45% 50%)`} />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => { setSpec('sputum'); setWbc(30); setSec(4); }}>Good sputum</Button>
              <Button variant="outline" onClick={() => { setSpec('sputum'); setWbc(8); setSec(20); }}>Saliva</Button>
              <Button variant="outline" onClick={() => { setSpec('bal'); setWbc(40); setSec(2); }}>Lavage</Button>
            </div>
          </div>
          <div className="min-w-0 space-y-3" aria-live="polite">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Leucocytes per squamous cell" value={ratio >= 99 ? 'no squamous cells' : ratio.toFixed(2)} tone={ok ? `hsl(120 60% 35%)` : `hsl(350 70% 45%)`} />
              <Stat label="Quantitative threshold" value={threshold < 0 ? 'semiquantitative' : `${sciLabel(threshold)} CFU/mL`} />
            </div>
            {screened ? (
              <Verdict tone={ok ? 'ok' : 'stop'} title={ok ? 'Accept: the specimen is reporting the lower airway' : 'Salivary specimen: the laboratory may reject it'}>
                {ok ? 'A ratio of 2 or more leucocytes per squamous epithelial cell at x100 passes the screen. Adequacy says nothing yet about infection.'
                  : 'Fewer than 2 leucocytes per squamous epithelial cell at x100 marks a salivary specimen. Tell the requester at once so a better specimen can be taken, rather than reporting mouth flora as a chest result.'}
              </Verdict>
            ) : (
              <Verdict tone="info" title="Lower respiratory specimen: quantitation replaces the quality screen">
                {spec === 'bal' ? 'Bronchoalveolar lavage: 10^4 CFU/mL.' : spec === 'psb' ? 'Protected specimen brush: 10^3 CFU/mL.' : 'Bronchoscopic or endotracheal aspirate: 10^5 to 10^6 CFU/mL.'} ATS and IDSA give the same cut-offs but suggest non-invasive sampling with semiquantitative culture over invasive quantitative sampling (weak recommendation, low-quality evidence).
              </Verdict>
            )}
            <div className="rounded-xl border p-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">What the report names, and what it suppresses</div>
              <ul className="mt-1 space-y-1">
                <li><b>Reported whatever the count, on request:</b> Legionella (selective agar, moist atmosphere, up to 10 days, read at 3, 7 and 10 days), Mycobacterium tuberculosis, Bordetella pertussis, respiratory viruses, Burkholderia cepacia complex in cystic fibrosis.</li>
                <li><b>Reported when significant:</b> Streptococcus pneumoniae, Haemophilus influenzae, Moraxella catarrhalis, Staphylococcus aureus, Enterobacterales, Pseudomonas aeruginosa.</li>
                <li><b>Suppressed or commented:</b> mixed upper respiratory tract flora; Candida, which &ldquo;usually indicates colonisation and rarely requires treatment with antifungal therapy&rdquo;.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 8. colonize-vs-infect ═════════════════════ */

function ColonizeVsInfect() {
  const [spec, setSpec] = useState<RespSpecimen>('eta');
  const [exp, setExp] = useState(6);
  const [organism, setOrganism] = useState<'pseudomonas' | 'klebsiella' | 'saureus' | 'candida' | 'flora'>('pseudomonas');
  const [infiltrate, setInfiltrate] = useState(false);
  const [fever, setFever] = useState(false);
  const [oxygen, setOxygen] = useState(false);
  const [purulent, setPurulent] = useState(true);

  const cfu = 10 ** exp;
  const threshold = respThresholdCfu(spec);
  const overThreshold = threshold < 0 ? cfu >= 1e5 : cfu >= threshold;
  const clinical = [infiltrate, fever, oxygen].filter(Boolean).length;

  let tone: 'ok' | 'warn' | 'stop' | 'info' = 'ok';
  let title = 'Colonisation';
  let body = '';
  let comment = '';
  if (organism === 'candida') {
    tone = 'info'; title = 'Candida in the airway: colonisation';
    body = 'Candida grown from respiratory secretions usually indicates colonisation and rarely requires treatment with antifungal therapy (strong recommendation, moderate-quality evidence). Candida pneumonia is vanishingly rare and is not diagnosed from an airway specimen.';
    comment = 'Candida species isolated. Growth from respiratory secretions usually indicates colonisation and rarely requires antifungal therapy.';
  } else if (organism === 'flora') {
    tone = 'ok'; title = 'Mixed upper respiratory tract flora';
    body = 'Reported as other growth, not as a pathogen. Many colonisers of the upper airway have been implicated in pneumonia, which is exactly why a culture of the mouth cannot answer the question.';
    comment = 'Mixed upper respiratory tract flora. No recognised respiratory pathogen isolated.';
  } else if (overThreshold && clinical >= 2) {
    tone = 'stop'; title = 'Consistent with infection';
    body = `The count crosses the threshold for this specimen (${threshold < 0 ? '10^5 CFU/mL for an aspirate' : `${sciLabel(threshold)} CFU/mL`}) and ${clinical} of 3 clinical criteria are present. Quantitation and clinical evidence point the same way.`;
    comment = `${sciLabel(cfu)} CFU/mL, above the ${threshold < 0 ? '10^5' : sciLabel(threshold)} CFU/mL threshold for this specimen type, with new radiographic and clinical change. Susceptibilities reported.`;
  } else if (overThreshold) {
    tone = 'warn'; title = 'Count crosses the threshold, clinical evidence does not';
    body = `${clinical} of 3 clinical criteria (new infiltrate, fever, rising oxygen requirement). A high count with a stable chest film and stable gas exchange is the signature of airway colonisation in a ventilated patient, and treating it is the commonest reason a stewardship team is called.`;
    comment = `${sciLabel(cfu)} CFU/mL. No new infiltrate or clinical deterioration reported: this may represent airway colonisation. Please correlate before starting or extending antibiotics.`;
  } else if (clinical >= 2) {
    tone = 'warn'; title = 'Clinical picture fits, count does not';
    body = `The count is below the ${threshold < 0 ? '10^5' : sciLabel(threshold)} CFU/mL threshold for this specimen. Antibiotics started before sampling lower counts, so a low count on treatment is weaker evidence against infection than a low count off treatment.`;
    comment = `${sciLabel(cfu)} CFU/mL, below the threshold for this specimen type. Interpret with the clinical picture, particularly if antibiotics preceded the specimen.`;
  } else {
    tone = 'ok'; title = 'Colonisation';
    body = 'Neither the count nor the clinical picture supports infection. Serial surveillance aspirates in a ventilated patient generate antibiotic courses, not information.';
    comment = `${sciLabel(cfu)} CFU/mL with no new infiltrate or deterioration: consistent with airway colonisation.`;
  }

  return (
    <Frame id="colonize-vs-infect" title="Colonisation or infection in a ventilated or chronic-lung patient" sub="A respiratory culture cannot answer this alone. Set the count, the specimen and the clinical evidence, then read the comment the laboratory adds." src={['cl-ats-vap-2016', 'cl-smi-b57', 'cl-idsa-candida-2016']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Specimen" value={spec} options={RESP_SPECIMENS.filter((s) => s.v !== 'sputum')} onChange={setSpec} />
          <Segmented label="Organism" value={organism} options={[{ v: 'pseudomonas', l: 'P. aeruginosa' }, { v: 'klebsiella', l: 'Klebsiella' }, { v: 'saureus', l: 'S. aureus' }, { v: 'candida', l: 'Candida' }, { v: 'flora', l: 'Mixed flora' }]} onChange={setOrganism} />
          <Slider label="Colony count" value={exp} min={2} max={7} step={1} unit=" log10 CFU/mL" onChange={setExp} hint={`${sciLabel(cfu)} CFU/mL`} accent={`hsl(115 70% 40%)`} />
          <Toggle label="New or progressive infiltrate" on={infiltrate} onChange={setInfiltrate} />
          <Toggle label="Fever above 38 C or white cell change" on={fever} onChange={setFever} />
          <Toggle label="Rising oxygen requirement" on={oxygen} onChange={setOxygen} />
          <Toggle label="Purulent secretions" on={purulent} onChange={setPurulent} hint="Common to colonisation and infection: it does not separate them" />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setSpec('eta'); setOrganism('candida'); setExp(5); setInfiltrate(false); setFever(false); setOxygen(false); setPurulent(true); }}>Candida in an aspirate</Button>
            <Button variant="outline" onClick={() => { setSpec('eta'); setOrganism('pseudomonas'); setExp(6); setInfiltrate(false); setFever(false); setOxygen(false); setPurulent(true); }}>Heavy growth, stable chest</Button>
            <Button variant="outline" onClick={() => { setSpec('bal'); setOrganism('klebsiella'); setExp(5); setInfiltrate(true); setFever(true); setOxygen(true); setPurulent(true); }}>Lavage, deteriorating</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Count" value={`${sciLabel(cfu)} CFU/mL`} />
            <Stat label="Clinical criteria met" value={`${clinical} of 3`} tone={clinical >= 2 ? `hsl(350 70% 45%)` : `hsl(120 60% 35%)`} />
          </div>
          <Verdict tone={tone} title={title}>{body}</Verdict>
          <div className="rounded-xl border p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Stewardship comment on the report</div>
            <div className="mt-0.5 italic">&ldquo;{comment}&rdquo;</div>
          </div>
          {purulent && <p className="text-xs text-muted-foreground">Purulent secretions are set here to show that they do not move the verdict: tracheobronchitis and colonisation both produce them.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 9. sterile-site ═════════════════════ */

interface SitePlan {
  v: string; l: string; volume: string; containers: string[]; tests: { t: string; adds: string }[];
  incubation: string; panel: string; call: string; tone: 'ok' | 'warn' | 'stop' | 'info';
}
const SITES: SitePlan[] = [
  {
    v: 'csf-meningitis', l: 'CSF, suspected meningitis',
    volume: 'Minimum 1 mL for each of tubes 1 and 3 in an adult; at least 10 mL where possible if mycobacterial culture is wanted.',
    containers: ['Tube 1 to microbiology, held as backup', 'Tube 2 to chemistry and haematology', 'Tube 3 (last) to microbiology and tested, so a traumatic tap is not mistaken for the result', 'Never the fluoride glucose tube'],
    tests: [
      { t: 'Cell count and differential on uncentrifuged fluid', adds: 'Polymorph pleocytosis with a CSF to serum glucose ratio below 0.6 and raised protein is the bacterial pattern. Cytocentrifugation gives the most accurate differential.' },
      { t: 'Gram stain, read against the cell count', adds: 'Morphology changes empirical therapy within the hour. No organisms seen does not exclude bacterial meningitis.' },
      { t: 'Culture on blood and chocolate agar', adds: 'The isolate, and with it the susceptibilities.' },
      { t: 'Cryptococcal antigen if indicated', adds: 'The panel Cryptococcus channel is unreliable: 4 of 5 detections were judged false positives.' },
    ],
    incubation: '35 to 37 C in 5 to 10% CO2 for 40 to 48 h.',
    panel: 'A 14-target panel on about 200 µL in about 1 h, overall agreement 99.8%. It answers only for its targets: Listeria monocytogenes and Neisseria meningitidis never appeared in the evaluation, so no sensitivity could be calculated for them. Run it beside culture, never instead.',
    call: '"Cerebrospinal fluid, Gram-positive diplococci seen, cell count 1800/µL with 90% polymorphs, glucose ratio 0.2. Telephoned to Dr X at 02:40."',
    tone: 'stop',
  },
  {
    v: 'csf-shunt', l: 'CSF, shunt or post-neurosurgical',
    volume: 'Minimum 1 mL; send fluid, never a swab of it.',
    containers: ['Reservoir tap or external drain fluid in a sterile universal', 'Flag the specimen as a shunt or post-neurosurgical specimen on the request'],
    tests: [
      { t: 'Cell count, protein, glucose ratio', adds: 'Often a modest pleocytosis only; the profile is read with the clinical picture.' },
      { t: 'Gram stain', adds: 'Frequently negative at low organism loads.' },
      { t: 'Culture plus enrichment broth', adds: 'Enrichment broth adds value for shunt specimens; concordance between plate and broth is part of the evidence.' },
    ],
    incubation: 'Standard plates 40 to 48 h, plus fastidious anaerobe agar incubated anaerobically for 10 days for brain abscess, ventriculitis and post-neurosurgical specimens.',
    panel: 'Of limited use: the organisms that infect shunts, Cutibacterium acnes and coagulase-negative staphylococci, are not panel targets. A negative panel must not close the question.',
    call: '"Cutibacterium acnes (formerly Propionibacterium acnes) from shunt fluid and enrichment broth at day 6, with a polymorph pleocytosis. Telephoned to neurosurgery."',
    tone: 'warn',
  },
  {
    v: 'synovial', l: 'Joint fluid, native or prosthetic',
    volume: 'Minimum 1 mL of fluid. Fluid rather than a swab of the fluid.',
    containers: ['Sterile universal for Gram stain, culture and crystals', 'EDTA tube for the cell count and differential', 'Supplemented blood culture bottles inoculated with uncentrifuged fluid, ideally at the bedside, on local risk assessment'],
    tests: [
      { t: 'Cell count and differential', adds: 'Synovial leucocytes above 3000/µL with a high polymorph share support prosthetic joint infection.' },
      { t: 'Gram stain and culture', adds: 'The isolate. A single isolate from joint fluid is interpretable in a way a wound swab never is.' },
      { t: 'Crystals', adds: 'Gout and pseudogout imitate septic arthritis and can coexist with it.' },
    ],
    incubation: 'Up to 5 days, extended to 14 days where a low-virulence organism such as Cutibacterium acnes is possible.',
    panel: 'Bottles do not replace plates. For a prosthesis, fluid alone is not enough: the criterion is agreement between 3 to 5 periprosthetic tissue samples.',
    call: '"Joint fluid, Gram-positive cocci in clusters, 42 000 leucocytes/µL with 92% polymorphs. Telephoned to orthopaedics."',
    tone: 'stop',
  },
  {
    v: 'pleural', l: 'Pleural fluid',
    volume: 'Minimum 1 mL; larger volumes improve yield because organisms per millilitre are few.',
    containers: ['Sterile universal with uncentrifuged fluid', 'Blood culture bottles inoculated at the bedside where local policy allows'],
    tests: [
      { t: 'Gram stain and culture, aerobic and anaerobic', adds: 'Anaerobes are common in empyema and need the anaerobic bottle or plate.' },
      { t: 'pH, glucose and lactate dehydrogenase', adds: 'Drives drainage, which the culture does not.' },
    ],
    incubation: 'Standard plates, with 5 to 7 days if Nocardia or Actinomyces is suspected and Sabouraud for 21 days for fungi.',
    panel: 'No validated multiplex panel for this specimen: culture and stains carry the work.',
    call: '"Pleural fluid, Gram-positive cocci in chains with pH 6.9. Telephoned to the respiratory team."',
    tone: 'warn',
  },
  {
    v: 'peritoneal', l: 'Peritoneal or ascitic fluid',
    volume: 'As much as possible: large-volume fluids carry very few organisms per millilitre and need concentration.',
    containers: ['10 mL into each of an aerobic and an anaerobic blood culture bottle at the bedside', 'A separate sterile universal for the cell count and Gram stain'],
    tests: [
      { t: 'Cell count with polymorph count', adds: 'Drives the diagnosis of spontaneous bacterial peritonitis before any culture result.' },
      { t: 'Bedside bottle inoculation', adds: 'Raises yield substantially over sending fluid to the laboratory to be plated later.' },
    ],
    incubation: 'Bottles on the continuous-monitoring system; plates held longer if Nocardia or Actinomyces is suspected; Sabouraud 21 days for fungi.',
    panel: 'Not applicable. The cell count is the rapid test here.',
    call: '"Ascitic fluid, 680 polymorphs/µL, Gram-negative rods seen. Telephoned to the hepatology team."',
    tone: 'stop',
  },
];

function SterileSite() {
  const [site, setSite] = useState(SITES[0].v);
  const s = SITES.find((x) => x.v === site) ?? SITES[0];
  return (
    <Frame id="sterile-site" title="Sterile site specimen planner" sub="Pick the fluid and the question: the tool gives the volumes, the containers and their order, what each test adds, the incubation and hold times, the panel decision and the wording of the critical call." src={['cl-smi-b27', 'cl-smi-b26', 'cl-smi-b44', 'cl-leber-2016']}>
      <div className="space-y-3">
        <Segmented label="Specimen and question" value={site} options={SITES.map((x) => ({ v: x.v, l: x.l }))} onChange={setSite} />
        <div className="grid gap-3 sm:grid-cols-2" aria-live="polite">
          <div className="space-y-3">
            <div className="rounded-xl bg-muted/50 p-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Volume</div>
              <div className="mt-0.5">{s.volume}</div>
            </div>
            <div className="rounded-xl border p-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Containers, in order</div>
              <ol className="mt-1 list-decimal space-y-1 pl-4">{s.containers.map((c) => <li key={c}>{c}</li>)}</ol>
            </div>
            <div className="rounded-xl bg-muted/50 p-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Incubation and hold times</div>
              <div className="mt-0.5">{s.incubation}</div>
            </div>
          </div>
          <div className="min-w-0 space-y-3">
            <div className="rounded-xl border p-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">What each test adds</div>
              <ul className="mt-1 space-y-1.5">{s.tests.map((t) => <li key={t.t}><b>{t.t}.</b> <span className="text-muted-foreground">{t.adds}</span></li>)}</ul>
            </div>
            <Verdict tone="info" title="Panel against culture">{s.panel}</Verdict>
            <Verdict tone={s.tone} title="The first call, worded">{s.call}</Verdict>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 10. swab-vs-tissue ═════════════════════ */

type WoundSpec = 'superficial' | 'deep' | 'tissue';
const TISSUE_ORGS = ['Staphylococcus aureus', 'Escherichia coli', 'Bacteroides fragilis', 'Enterococcus faecalis'];
const SURFACE_ONLY = ['Coagulase-negative staphylococcus', 'Corynebacterium species', 'Mixed skin flora'];

function SwabVsTissue() {
  const [specimen, setSpecimen] = useState<WoundSpec>('superficial');
  const [grade, setGrade] = useState(3);

  const concordance = grade <= 2 ? 90.0 : grade === 3 ? 41.4 : 41.2;
  const missed = grade <= 2 ? 10.0 : grade === 3 ? 58.6 : 58.8;
  const recovered = useMemo(() => {
    if (specimen === 'tissue') return TISSUE_ORGS;
    const keep = grade <= 2 ? 4 : specimen === 'deep' ? 2 : 1;
    return TISSUE_ORGS.slice(0, keep);
  }, [specimen, grade]);
  const extras = useMemo(() => (specimen === 'tissue' ? [] : specimen === 'deep' ? SURFACE_ONLY.slice(0, 1) : SURFACE_ONLY), [specimen]);
  const lost = TISSUE_ORGS.filter((o) => !recovered.includes(o));

  const plate = useMemo(() => {
    const marks: ReactElement[] = [];
    const list = [...recovered, ...extras];
    list.forEach((o, i) => {
      const hue = o.includes('Bacteroides') ? 20 : o.includes('coli') ? 350 : o.includes('Entero') ? 190 : o.includes('Coryne') ? 60 : o.includes('flora') ? 280 : 45;
      for (let k = 0; k < 9; k++) {
        const a = rnd(i * 17 + k) * Math.PI * 2;
        const r = 16 + rnd(i * 23 + k) * 56;
        marks.push(<circle key={`${i}-${k}`} cx={86 + Math.cos(a) * r} cy={86 + Math.sin(a) * r} r={o.includes('Bacteroides') ? 2.6 : 4} fill={`hsl(${hue} 65% 55%)`} stroke={`hsl(${hue} 65% 32%)`} strokeWidth={0.6} />);
      }
    });
    return marks;
  }, [recovered, extras]);

  return (
    <Frame id="swab-vs-tissue" title="The same wound, sampled three ways" sub="Superficial swab, deep swab and tissue from one infected wound. The plate and the organism list change, and so does the report." src={['cl-huang-2016', 'cl-smi-b26']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Specimen" value={specimen} options={[{ v: 'superficial', l: 'Superficial swab' }, { v: 'deep', l: 'Deep swab' }, { v: 'tissue', l: 'Tissue or aspirate' }]} onChange={setSpecimen} />
          <Slider label="Wound grade (PEDIS)" value={grade} min={2} max={4} step={1} unit="" onChange={setGrade} hint={grade === 2 ? 'Superficial infection, limited' : grade === 3 ? 'Deeper or more extensive infection' : 'Systemic infection'} accent={`hsl(130 70% 38%)`} />
          <svg viewBox="0 0 172 172" className="h-auto w-full" role="img" aria-label={`Culture plate from a ${specimen} specimen of a grade ${grade} wound`}>
            <circle cx={86} cy={86} r={80} fill="currentColor" fillOpacity={0.05} stroke="currentColor" strokeOpacity={0.35} />
            {plate}
          </svg>
          <div className="flex flex-wrap gap-2 text-xs">
            {[...recovered, ...extras].map((o) => (
              <span key={o} className="rounded-full border px-2 py-0.5">{o}</span>
            ))}
          </div>
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Swab found every tissue organism" value={`${concordance.toFixed(1)}%`} tone={concordance > 80 ? `hsl(120 60% 35%)` : `hsl(350 70% 45%)`} />
            <Stat label="Swab missed tissue organisms" value={`${missed.toFixed(1)}%`} tone={missed > 40 ? `hsl(350 70% 45%)` : `hsl(120 60% 35%)`} />
          </div>
          <Verdict tone={specimen === 'tissue' ? 'ok' : grade <= 2 ? 'warn' : 'stop'} title={specimen === 'tissue' ? 'Tissue or aspirate: the compartment that matters' : grade <= 2 ? 'Swab may suffice at grade 2' : `Swab at grade ${grade}: organisms lost`}>
            {specimen === 'tissue'
              ? 'Debride and clean the surface first, then take tissue from the base or the deep margin. Divide the specimen so microbiology and histology each get material, and send pus in a syringe or universal rather than on a swab.'
              : grade <= 2
                ? 'In 56 infected diabetic foot wounds the swab recovered every tissue organism in 9 of 10 grade 2 wounds (90.0%), and the authors concluded a swab may be reliable at that grade.'
                : `In the same series the swab recovered every tissue organism in only ${grade === 3 ? '12 of 29 (41.4%)' : '7 of 17 (41.2%)'} wounds of this grade and missed tissue organisms in ${missed.toFixed(1)}%, chiefly Gram-negatives. Culture deep tissue for grade 3 or worse.`}
          </Verdict>
          {lost.length > 0 && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/5 p-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Present in tissue, absent from this specimen</div>
              <div className="mt-0.5">{lost.join(', ')}</div>
            </div>
          )}
          <div className="rounded-xl border p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Report that follows</div>
            <div className="mt-0.5 italic">
              {specimen === 'tissue'
                ? `"Deep tissue: ${TISSUE_ORGS.join(', ')} with susceptibilities. Anaerobic culture positive."`
                : specimen === 'deep'
                  ? `"Deep swab: ${[...recovered, ...extras].join(', ')}. A swab may not recover all organisms from a wound of this grade; deep tissue culture is advised."`
                  : `"Superficial swab: ${[...recovered, ...extras].join(', ')}. Surface flora. Interpretation limited: for a wound of grade 3 or worse, send deep tissue or an aspirate."`}
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 11. pji-criteria ═════════════════════ */

function PjiCriteria() {
  const [samples, setSamples] = useState(5);
  const [concordant, setConcordant] = useState(1);
  const [virulent, setVirulent] = useState(false);
  const [wbc, setWbc] = useState(900);
  const [sonicateDone, setSonicateDone] = useState(false);
  const [sonicateCfu, setSonicateCfu] = useState(0);

  const c = Math.min(concordant, samples);
  const code = pjiVerdictCode({ samples, concordant: c, virulent, synovialWbcPerUl: wbc, sonicateCfuPerMl: sonicateCfu, sonicateDone });
  const label = pjiVerdictLabel(code);
  const decided = c >= 2 ? 'Two or more samples growing an indistinguishable organism indicate infection.'
    : c === 1 && virulent ? 'A single sample growing a virulent organism such as Staphylococcus aureus is acted on; a single low-virulence isolate is not.'
      : c === 1 && (wbc > 3000 || (sonicateDone && sonicateCfu > 50)) ? 'One concordant sample with supporting evidence: indeterminate, not proof.'
        : c === 1 ? 'A single positive sample of a low-virulence organism is probable contamination.'
          : wbc > 3000 || (sonicateDone && sonicateCfu > 50) ? 'No concordant growth, but the cell count or sonicate culture supports infection: indeterminate.'
            : 'No concordant growth and no supporting evidence.';

  return (
    <Frame id="pji-criteria" title="Prosthetic joint specimens: agreement is the criterion" sub="Set how many samples were taken, how many grew an indistinguishable organism, and what the cell count and sonicate show." src={['cl-smi-b44', 'cl-trampuz-2007']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Periprosthetic samples taken" value={samples} min={1} max={6} step={1} unit="" onChange={(v) => { setSamples(v); if (concordant > v) setConcordant(v); }} hint="Guidance asks for 3 to 5, each with a fresh set of instruments" accent={`hsl(130 70% 38%)`} />
          <Slider label="Samples growing an indistinguishable organism" value={c} min={0} max={samples} step={1} unit="" onChange={setConcordant} accent={`hsl(130 70% 38%)`} />
          <Toggle label="Virulent organism (for example Staphylococcus aureus)" on={virulent} onChange={setVirulent} hint="Off means a low-virulence organism such as Cutibacterium acnes or a coagulase-negative staphylococcus" />
          <Slider label="Synovial leucocytes" value={wbc} min={100} max={20000} step={100} unit="/µL" onChange={setWbc} accent={`hsl(130 70% 38%)`} />
          <Toggle label="Explanted implant sonicated" on={sonicateDone} onChange={setSonicateDone} />
          {sonicateDone && <Slider label="Sonicate fluid count" value={sonicateCfu} min={0} max={500} step={10} unit=" CFU/mL" onChange={setSonicateCfu} accent={`hsl(130 70% 38%)`} />}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setSamples(5); setConcordant(1); setVirulent(false); setWbc(900); setSonicateDone(false); setSonicateCfu(0); }}>One of five, quiet joint</Button>
            <Button variant="outline" onClick={() => { setSamples(5); setConcordant(3); setVirulent(false); setWbc(4200); setSonicateDone(true); setSonicateCfu(0); }}>Three of five, sterile sonicate</Button>
            <Button variant="outline" onClick={() => { setSamples(3); setConcordant(1); setVirulent(true); setWbc(6000); setSonicateDone(false); setSonicateCfu(0); }}>One of three, S. aureus</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <svg viewBox="0 0 300 70" className="h-auto w-full" role="img" aria-label={`${c} of ${samples} samples growing an indistinguishable organism`}>
            {Array.from({ length: samples }, (_, i) => (
              <g key={i}>
                <rect x={10 + i * 46} y={14} width={38} height={38} rx={6} fill={i < c ? `hsl(130 60% 45%)` : 'currentColor'} fillOpacity={i < c ? 0.75 : 0.08} stroke="currentColor" strokeOpacity={0.4} />
                <text x={29 + i * 46} y={38} textAnchor="middle" fontSize={11} fontWeight={600} fill={i < c ? 'white' : 'currentColor'} className={i < c ? undefined : 'text-muted-foreground'}>{i < c ? '+' : '-'}</text>
                <text x={29 + i * 46} y={64} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">S{i + 1}</text>
              </g>
            ))}
          </svg>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Concordant samples" value={`${c} of ${samples}`} tone={c >= 2 ? `hsl(350 70% 45%)` : undefined} />
            <Stat label="Synovial leucocytes" value={`${wbc}/µL`} tone={wbc > 3000 ? `hsl(350 70% 45%)` : undefined} />
          </div>
          <Verdict tone={code === 2 ? 'stop' : code === 1 ? 'warn' : 'ok'} title={label}>{decided}</Verdict>
          <div className="rounded-xl bg-muted/50 p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rules in play</div>
            <ul className="mt-1 space-y-1 text-muted-foreground">
              <li>3 to 5 samples, a fresh set of instruments for each; swabs are to be discouraged.</li>
              <li>Culture up to 5 days, extended to 14 days for low-virulence organisms.</li>
              <li>Stop antibiotics 2 weeks before sampling where possible.</li>
              <li>Sonicate-fluid culture was 78.5% sensitive against 60.8% for tissue (specificity 98.8% and 99.2%), and 75.0% against 45.0% after recent antimicrobials. It adds to multiple samples; it does not replace them, and a sterile sonicate does not cancel concordant tissue growth.</li>
            </ul>
          </div>
          {samples < 3 && <Verdict tone="warn" title="Fewer than 3 samples">With one or two samples the criterion of agreement cannot be tested, whatever grows.</Verdict>}
        </div>
      </div>
    </Frame>
  );
}

/* ═════════════════════ 12. stool-request ═════════════════════ */

function StoolRequest() {
  const [fever, setFever] = useState(true);
  const [bloody, setBloody] = useState(false);
  const [age, setAge] = useState<'under3m' | 'infant' | 'child' | 'adult'>('child');
  const [immune, setImmune] = useState(false);
  const [travel, setTravel] = useState(false);
  const [prolonged, setProlonged] = useState(false);
  const [riceWater, setRiceWater] = useState(false);
  const [farm, setFarm] = useState(false);

  const order: string[] = [];
  const specific: string[] = [];
  const publicHealth: string[] = [];
  const dont: string[] = [];

  if (fever || bloody) order.push('Stool testing for Salmonella, Shigella, Campylobacter, Yersinia, Clostridioides difficile and Shiga toxin-producing Escherichia coli');
  else order.push('No routine stool pathogen testing on these features alone: test for fever, bloody or mucoid stool, severe cramping or signs of sepsis');
  if (bloody || farm) {
    order.push('Culture for Escherichia coli O157 on a sorbitol-containing selective medium (sorbitol-MacConkey, cefixime-tellurite sorbitol-MacConkey or a chromogenic O157 agar) AND a simultaneous Shiga toxin assay');
    publicHealth.push('Forward all O157 isolates, and all toxin-positive broths with no isolate, to the public health laboratory');
  }
  if (age === 'under3m') order.push('Blood cultures: obtained from infants under 3 months of age with diarrhoea');
  if (travel && prolonged) order.push('Intestinal parasite evaluation: travellers with diarrhoea lasting 14 days or more');
  if (immune && prolonged) order.push('Cryptosporidium, Cyclospora and related organisms in persistent diarrhoea with advanced immunosuppression');
  if (riceWater) specific.push('Vibrio: tested for with large-volume rice-water stool or the matching exposure, and needs a specific request in many laboratories');
  specific.push('Yersinia, Aeromonas, Plesiomonas and Edwardsiella: specialised culture or molecular assays may be required and are not in the routine set');
  specific.push('Ova and parasite examination is a separate request, never part of a stool culture');
  publicHealth.push('A positive culture-independent result should be cultured in the clinical or public health laboratory wherever isolate submission is requested or required: serotyping, susceptibility and outbreak linkage all need the organism');
  if (age === 'infant') dont.push('Clostridioides difficile testing: never routinely recommended for neonates or infants 12 months old or younger, because asymptomatic colonisation exceeds 40%. A positive result in this age group usually reflects carriage, so look for another cause');
  if (!bloody && !fever && !prolonged) dont.push('Multiplex gastrointestinal panels sent for mild, short, non-bloody, afebrile diarrhoea: they find carriage and generate treatment');
  dont.push('Repeat testing to prove cure, and more than one specimen per day');

  return (
    <Frame id="stool-request" title="Stool: what to order, what needs a specific request, what not to send" sub="Set the features. The tool builds the request, names the organisms outside the routine set, and lists the public health duties." src={['cl-idsa-diarrhea-2017', 'cl-cdc-stec-2009', 'cl-idsa-cdi-2017']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Segmented label="Age" value={age} options={[{ v: 'under3m', l: 'Under 3 m' }, { v: 'infant', l: '3 to 12 m' }, { v: 'child', l: '1 to 17 y' }, { v: 'adult', l: 'Adult' }]} onChange={setAge} />
          <Toggle label="Fever" on={fever} onChange={setFever} />
          <Toggle label="Bloody or mucoid stool" on={bloody} onChange={setBloody} />
          <Toggle label="Advanced immunosuppression" on={immune} onChange={setImmune} />
          <Toggle label="Recent travel" on={travel} onChange={setTravel} />
          <Toggle label="Diarrhoea 14 days or more" on={prolonged} onChange={setProlonged} />
          <Toggle label="Large-volume rice-water stool" on={riceWater} onChange={setRiceWater} />
          <Toggle label="Farm, petting zoo or untreated water exposure" on={farm} onChange={setFarm} />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="outline" onClick={() => { setAge('child'); setFever(false); setBloody(true); setImmune(false); setTravel(false); setProlonged(false); setRiceWater(false); setFarm(true); }}>Bloody, after a farm visit</Button>
            <Button variant="outline" onClick={() => { setAge('infant'); setFever(false); setBloody(false); setImmune(false); setTravel(false); setProlonged(false); setRiceWater(false); setFarm(false); }}>9-month-old, loose stools</Button>
            <Button variant="outline" onClick={() => { setAge('adult'); setFever(false); setBloody(false); setImmune(false); setTravel(true); setProlonged(true); setRiceWater(false); setFarm(false); }}>Traveller, 3 weeks</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-3" aria-live="polite">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Order</div>
            <ul className="mt-1 list-disc space-y-1 pl-4">{order.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>
          <div className="rounded-xl border p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Needs a specific request</div>
            <ul className="mt-1 list-disc space-y-1 pl-4">{specific.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>
          <div className="rounded-xl border border-sky-500/40 bg-sky-500/5 p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Public health duties</div>
            <ul className="mt-1 list-disc space-y-1 pl-4">{publicHealth.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/5 p-3 text-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Do not send</div>
            <ul className="mt-1 list-disc space-y-1 pl-4">{dont.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>
          {(bloody || farm) && <p className="text-xs text-muted-foreground">Escherichia coli O157 does not ferment sorbitol within 24 h, so its colonies stay colourless where other Escherichia coli are pink. Culture alone misses non-O157 serotypes, which is why the toxin assay runs at the same time.</p>}
        </div>
      </div>
    </Frame>
  );
}

/* REGISTRY */
export const TOOLS_CLIN: Record<string, () => ReactElement> = {
  'bottle-lab': () => <BottleLab />,
  'peds-volume': () => <PedsVolume />,
  'contam-call': () => <ContamCall />,
  'dtp-lab': () => <DtpLab />,
  'urine-plate': () => <UrinePlate />,
  'urine-call': () => <UrineCall />,
  'resp-quality': () => <RespQuality />,
  'colonize-vs-infect': () => <ColonizeVsInfect />,
  'sterile-site': () => <SterileSite />,
  'swab-vs-tissue': () => <SwabVsTissue />,
  'pji-criteria': () => <PjiCriteria />,
  'stool-request': () => <StoolRequest />,
};
