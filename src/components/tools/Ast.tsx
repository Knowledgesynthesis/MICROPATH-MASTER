/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_AST alongside the tool components. */
import { useMemo, useState, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  AGENT_GROUP_LABEL, BP_ENTERO, BP_ENTEROCOCCUS, BP_PSEUDO, CAT_LABEL, CAT_LONG, DILUTIONS,
  MECHANISM, MECHANISMS, antibiogram, cascadeRun, dTest, isolateStream, reportRule, verifyResult,
  aucOverMic, categoricalAgreement, dilutionLabel, ecoffIndex, errorGrade,
  essentialAgreement, micCategory, micDistribution, nextDilutionUp, peakOverMic, percentAtOrBelow,
  readPanel, timeAboveMic, zoneCategory, zoneFromMic, zoneWithErrors,
  type AgentBp, type AgentGroup, type CatCode, type DtestGenotype, type Mechanism, type ReportAction, type ReportCase, type ReportRule,
} from '@/lib/clinical/ast';

/* ───────────────────────── shared pieces ───────────────────────── */

const CAT_HUE: Record<CatCode, number> = { 0: 150, 1: 45, 2: 352 };
const CAT_TONE: Record<CatCode, 'ok' | 'warn' | 'stop'> = { 0: 'ok', 1: 'warn', 2: 'stop' };

/** Deterministic pseudo-random in [0,1) from an integer seed: plates never jitter. */
function rnd(seed: number) {
  const x = Math.sin((seed + 1) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** A category chip that carries its letter as well as its colour. */
function CatChip({ cat }: { cat: CatCode }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold"
      style={{ background: `hsl(${CAT_HUE[cat]} 70% 50% / .16)`, color: `hsl(${CAT_HUE[cat]} 65% 32%)` }}
    >
      <span aria-hidden>{CAT_LABEL[cat]}</span>
      <span className="sr-only">{CAT_LONG[cat]}</span>
      <span className="font-medium opacity-80">{cat === 0 ? 'standard dose' : cat === 1 ? 'increased exposure' : 'resistant'}</span>
    </span>
  );
}

/** The breakpoint line of one agent, written the EUCAST way. */
function BpLine({ bp }: { bp: AgentBp }) {
  return (
    <div className="rounded-xl bg-muted/60 px-3 py-2 text-xs">
      <div className="font-semibold">{bp.agent} {bp.disk}</div>
      <div className="tabular-nums text-muted-foreground">
        MIC: S ≤ {dilutionLabel(bp.mic.s)} mg/L, R &gt; {dilutionLabel(bp.mic.r)} mg/L · Zone: S ≥ {bp.zone.s} mm, R &lt; {bp.zone.r} mm
      </div>
      {bp.note && <div className="mt-0.5 text-muted-foreground">{bp.note}</div>}
    </div>
  );
}

/* ───────────────────────── 1. mic-panel ───────────────────────── */

const PANEL_SETS: { v: string; l: string; bp: AgentBp; start: number; organism: string; src: string }[] = [
  { v: 'mem', l: 'E. coli + meropenem', bp: BP_ENTERO[1], start: 4, organism: 'Escherichia coli', src: 'as-eucast-bp' },
  { v: 'cro', l: 'E. coli + ceftriaxone', bp: BP_ENTERO[0], start: 5, organism: 'Escherichia coli', src: 'as-eucast-bp' },
  { v: 'cip', l: 'P. aeruginosa + ciprofloxacin', bp: BP_PSEUDO[3], start: 4, organism: 'Pseudomonas aeruginosa', src: 'as-eucast-pae' },
  { v: 'van', l: 'E. faecium + vancomycin', bp: BP_ENTEROCOCCUS[1], start: 7, organism: 'Enterococcus faecium', src: 'as-eucast-ecc' },
];

function MicPanel() {
  const [set, setSet] = useState('mem');
  const [micIdx, setMicIdx] = useState(10);
  const [ino, setIno] = useState(0);
  const [trailing, setTrailing] = useState(false);
  const [skip, setSkip] = useState(false);
  const cfg = PANEL_SETS.find((p) => p.v === set) ?? PANEL_SETS[0];
  const wellCount = 9;
  // each panel starts at its own first well, so hold the chosen MIC inside the row on offer
  const micLo = cfg.start;
  const micHi = cfg.start + wellCount - 1;
  const micSel = Math.min(micHi, Math.max(micLo, micIdx));
  const trueMic = DILUTIONS[Math.min(micSel, DILUTIONS.length - 1)];
  const read = useMemo(
    () => readPanel(trueMic, cfg.start, wellCount, ino, trailing ? 2 : 0, skip ? 2 : -1),
    [trueMic, cfg.start, ino, trailing, skip],
  );
  const strictCat = Number.isFinite(read.mic) ? micCategory(read.mic, cfg.bp.mic) : (2 as CatCode);
  const trueCat = micCategory(trueMic, cfg.bp.mic);
  const wrongCategory = strictCat !== trueCat;

  return (
    <Frame id="mic-panel" title="MIC panel: read the first clear well" sub="A row of a broth microdilution tray. Set the true MIC, then break the test and see what the read becomes." src={[cfg.src, 'as-eucast-mic']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Organism and agent" value={set} options={PANEL_SETS.map((p) => ({ v: p.v, l: p.l }))} onChange={(v) => setSet(v)} />
        <Slider label="True MIC" value={micSel} min={micLo} max={micHi} onChange={setMicIdx} unit="" hint={`${dilutionLabel(trueMic)} mg/L — the value a perfect test would give`} accent={`hsl(${CAT_HUE[trueCat]} 70% 45%)`} />
        <Slider label="Inoculum deviation" value={ino} min={-1} max={1} step={0.5} unit=" log10" onChange={setIno} hint="0 = the specified 5 × 10^5 CFU/mL; + is heavier" />
        <div className="grid gap-2">
          <Toggle label="Trailing growth" on={trailing} onChange={setTrailing} hint="Faint growth continuing above the end point" />
          <Toggle label="Skipped well" on={skip} onChange={setSkip} hint="One clear well below further growth" />
        </div>
      </div>

      <svg viewBox="0 0 340 118" className="mt-3 h-auto w-full" role="img" aria-label={`Microtitre row: MIC read as ${read.report} mg per litre`}>
        <rect x={2} y={16} width={336} height={58} rx={8} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.25} />
        {read.wells.map((g, k) => {
          const cx = 24 + k * 32;
          const isRead = k === read.firstClear;
          return (
            <g key={k}>
              <circle cx={cx} cy={45} r={13} fill="hsl(var(--card))" stroke="currentColor" strokeOpacity={isRead ? 0.9 : 0.35} strokeWidth={isRead ? 2 : 1} />
              {g > 0 && <circle cx={cx} cy={45} r={g === 3 ? 8.5 : 5} fill={`hsl(210 12% 38% / ${g === 3 ? 0.85 : 0.35})`} />}
              {g === 1 && <text x={cx} y={48} fontSize={7} textAnchor="middle" fill="currentColor" className="text-muted-foreground">faint</text>}
              <text x={cx} y={88} fontSize={8} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{dilutionLabel(DILUTIONS[cfg.start + k])}</text>
              {isRead && <text x={cx} y={12} fontSize={8} textAnchor="middle" fill={`hsl(${CAT_HUE[strictCat]} 65% 40%)`} fontWeight={700}>read</text>}
            </g>
          );
        })}
        <text x={2} y={100} fontSize={8} fill="currentColor" className="text-muted-foreground">mg/L, twofold dilutions. Growth control and sterility wells sit off the end of this row.</text>
        <text x={2} y={112} fontSize={8} fill="currentColor" className="text-muted-foreground">Dark button = growth. Small pale button = faint growth, which still counts as growth.</text>
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Reported MIC" value={`${read.report} mg/L`} />
        <Stat label="Category" value={CAT_LABEL[strictCat]} tone={`hsl(${CAT_HUE[strictCat]} 60% 40%)`} />
        <Stat label="True MIC" value={`${dilutionLabel(trueMic)} mg/L`} />
        <Stat label="80% end point" value={Number.isFinite(read.micTrailingRule) ? `${dilutionLabel(read.micTrailingRule)} mg/L` : '—'} />
      </div>

      <div className="mt-3 space-y-2">
        <Verdict tone={wrongCategory ? 'stop' : CAT_TONE[strictCat]} title={wrongCategory ? `The read gives ${CAT_LABEL[strictCat]} but the isolate is ${CAT_LABEL[trueCat]}` : `${CAT_LONG[strictCat]} against the ${cfg.bp.agent} breakpoint`}>
          {wrongCategory
            ? 'The measurement error has crossed a breakpoint, which is how a technical fault becomes a wrong drug.'
            : `${cfg.organism}, ${cfg.bp.agent}: the MIC is read as the lowest concentration with no visible growth and reported as a dilution tested, never interpolated.`}
        </Verdict>
        {read.notes.map((n) => (
          <div key={n} className="rounded-xl bg-muted/60 p-2 text-sm">{n}</div>
        ))}
        <BpLine bp={cfg.bp} />
      </div>

      <div className="mt-3 flex justify-end">
        <Button variant="outline" onClick={() => { setMicIdx(10); setIno(0); setTrailing(false); setSkip(false); }}><RotateCcw className="h-4 w-4" /> Reset the tray</Button>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 2. gradient-strip ───────────────────────── */

function GradientStrip() {
  const [readingIdx, setReadingIdx] = useState(38); // tenths of a log2 step above the lowest mark
  const [refIdx, setRefIdx] = useState(7);
  const marks = DILUTIONS.slice(4, 15); // 0.03 to 32 mg/L
  const raw = useMemo(() => {
    const pos = readingIdx / 10;
    const lo = Math.floor(pos);
    const frac = pos - lo;
    const base = marks[Math.min(lo, marks.length - 1)];
    return Math.round(base * Math.pow(2, frac) * 1000) / 1000;
  }, [readingIdx, marks]);
  const reported = nextDilutionUp(raw);
  const refMic = DILUTIONS[refIdx];
  const bp = BP_ENTERO[1]; // meropenem, Enterobacterales
  const testCat = micCategory(reported, bp.mic);
  const refCat = micCategory(refMic, bp.mic);
  const ea = essentialAgreement(reported, refMic);
  const ca = categoricalAgreement(testCat, refCat);
  const grade = errorGrade(refCat, testCat);

  const stripX = 150;
  const yTop = 14;
  const yBot = 196;
  const posFrac = readingIdx / 10 / (marks.length - 1);
  const yRead = yBot - posFrac * (yBot - yTop);
  const ellipseH = (yBot - yRead) * 0.95 + 14;
  const dots: ReactElement[] = [];
  for (let i = 0; i < 260; i++) {
    const x = 18 + rnd(i) * 264;
    const y = 10 + rnd(i + 51) * 192;
    const dx = Math.abs(x - stripX - 7);
    const halfWidth = y > yRead ? 0 : 10 + (yRead - y) * 0.42;
    if (dx < halfWidth && y < yRead) continue;
    dots.push(<circle key={i} cx={x} cy={y} r={1.6} fill="hsl(210 40% 55%)" fillOpacity={0.7} />);
  }

  return (
    <Frame id="gradient-strip" title="Gradient strip: read the ellipse, then round up" sub="Meropenem against an Enterobacterales isolate, compared with the broth microdilution reference." src={['as-salam', 'as-hakvoort', 'as-fda-ea']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Where the ellipse meets the strip" value={readingIdx} min={0} max={(marks.length - 1) * 10} onChange={setReadingIdx} hint={`Raw reading ${raw} mg/L`} />
        <Slider label="Reference broth microdilution MIC" value={refIdx} min={4} max={14} onChange={setRefIdx} hint={`${dilutionLabel(refMic)} mg/L`} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <svg viewBox="0 0 300 208" className="h-auto w-full" role="img" aria-label={`Gradient strip read at ${raw} milligrams per litre`}>
          <rect x={6} y={6} width={288} height={196} rx={10} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.25} />
          {dots}
          {ellipseH > 16 && (
            <ellipse cx={stripX + 7} cy={yBot - ellipseH / 2 + 6} rx={Math.min(76, 10 + ellipseH * 0.3)} ry={ellipseH / 2} fill="hsl(var(--card))" fillOpacity={0.95} stroke="hsl(210 50% 45%)" strokeDasharray="4 3" />
          )}
          <rect x={stripX} y={yTop} width={14} height={yBot - yTop} rx={2} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.5} />
          {marks.map((m, i) => {
            const y = yBot - (i / (marks.length - 1)) * (yBot - yTop);
            return (
              <g key={m}>
                <line x1={stripX} x2={stripX + 14} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.4} />
                <text x={stripX + 18} y={y + 3} fontSize={7.5} fill="currentColor" className="text-muted-foreground">{dilutionLabel(m)}</text>
              </g>
            );
          })}
          <line x1={16} x2={stripX} y1={yRead} y2={yRead} stroke="hsl(352 70% 50%)" strokeWidth={1.6} />
          <text x={18} y={yRead - 4} fontSize={8} fill="hsl(352 70% 45%)" fontWeight={700}>{raw} mg/L</text>
          <text x={8} y={206} fontSize={7.5} fill="currentColor" className="text-muted-foreground">Strip scale in mg/L. Read where the ellipse edge meets the strip.</text>
        </svg>
        <div className="min-w-0 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Raw reading" value={`${raw} mg/L`} />
            <Stat label="Reported MIC" value={`${dilutionLabel(reported)} mg/L`} tone={`hsl(${CAT_HUE[testCat]} 60% 40%)`} />
            <Stat label="Reference MIC" value={`${dilutionLabel(refMic)} mg/L`} />
            <Stat label="Dilutions apart" value={Math.abs(Math.log2(reported) - Math.log2(refMic)).toFixed(1)} />
          </div>
          <Verdict tone={grade >= 2 ? 'stop' : grade === 1 ? 'warn' : 'ok'} title={grade === 3 ? 'Very major error' : grade === 2 ? 'Major error' : grade === 1 ? 'Minor error' : 'Categories agree'}>
            {`Strip ${CAT_LABEL[testCat]}, reference ${CAT_LABEL[refCat]}. Essential agreement ${ea ? 'met' : 'not met'} (within one doubling dilution), categorical agreement ${ca ? 'met' : 'not met'}. A very major error is a resistant isolate reported susceptible; a major error is the reverse.`}
          </Verdict>
          <div className="rounded-xl bg-muted/60 p-2 text-sm">
            A reading between two marks is reported as the next twofold dilution up, here {dilutionLabel(reported)} mg/L, so that it can be compared with a breakpoint at all. FDA has accepted a system at essential and categorical agreement of 90% or more, with major errors 3% or less and very major errors 2% or less; for imipenem-relebactam over 297 Gram-negative bacilli a strip reached 96.2% categorical agreement while disk diffusion managed 74.1%.
          </div>
          <BpLine bp={bp} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. zone-lab ───────────────────────── */

const ZONE_SETS: { v: string; l: string; list: AgentBp[]; src: string; organism: string }[] = [
  { v: 'ent', l: 'Enterobacterales', list: BP_ENTERO, src: 'as-eucast-ent', organism: 'Escherichia coli' },
  { v: 'pae', l: 'P. aeruginosa', list: BP_PSEUDO, src: 'as-eucast-pae', organism: 'Pseudomonas aeruginosa' },
  { v: 'ecc', l: 'Enterococcus', list: BP_ENTEROCOCCUS, src: 'as-eucast-ecc', organism: 'Enterococcus faecalis' },
];

function ZoneLab() {
  const [org, setOrg] = useState('ent');
  const [agentKey, setAgentKey] = useState('cip');
  const [micIdx, setMicIdx] = useState(8);
  const [ino, setIno] = useState(0);
  const [agar, setAgar] = useState(4);
  const [delay, setDelay] = useState(5);
  const [hours, setHours] = useState(18);
  const cfg = ZONE_SETS.find((z) => z.v === org) ?? ZONE_SETS[0];
  const bp = cfg.list.find((b) => b.key === agentKey) ?? cfg.list[0];
  const trueMic = DILUTIONS[micIdx];
  const trueZone = zoneFromMic(trueMic, bp);
  const res = useMemo(() => zoneWithErrors(trueZone, { inoculumLog10: ino, agarMm: agar, delayMin: delay, hours }), [trueZone, ino, agar, delay, hours]);
  const measuredCat = zoneCategory(res.zone, bp.zone);
  const trueCat = zoneCategory(trueZone, bp.zone);
  const crossed = measuredCat !== trueCat;

  const pxPerMm = 170 / 90;
  const cx = 96, cy = 100;
  const r = (mm: number) => (mm * pxPerMm) / 2;
  const dots: ReactElement[] = [];
  for (let i = 0; i < 320; i++) {
    const a = rnd(i) * Math.PI * 2;
    const rad = Math.sqrt(rnd(i + 99)) * 83;
    if (rad < r(res.zone)) continue;
    dots.push(<circle key={i} cx={cx + Math.cos(a) * rad} cy={cy + Math.sin(a) * rad} r={1.5} fill="hsl(28 55% 50%)" fillOpacity={0.75} />);
  }

  return (
    <Frame id="zone-lab" title="Disk diffusion bench: measure the zone, then break the method" sub="A 90 mm plate drawn to scale with a millimetre ruler. Every error moves the zone in its published direction." src={[cfg.src, 'as-eucast-dd']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Organism group" value={org} options={ZONE_SETS.map((z) => ({ v: z.v, l: z.l }))} onChange={(v) => { setOrg(v); const l = ZONE_SETS.find((z) => z.v === v)!.list; setAgentKey(l[0].key); }} />
        <Segmented label="Agent" value={bp.key} options={cfg.list.map((b) => ({ v: b.key, l: b.agent.split(' ')[0] }))} onChange={setAgentKey} />
        <Slider label="True MIC of the isolate" value={micIdx} min={2} max={16} onChange={setMicIdx} hint={`${dilutionLabel(trueMic)} mg/L`} />
        <Slider label="Inoculum deviation" value={ino} min={-1} max={1} step={0.25} unit=" log10" onChange={setIno} hint="0 = 0.5 McFarland lawn" />
        <Slider label="Agar depth" value={agar} min={2.5} max={6} step={0.5} unit=" mm" onChange={setAgar} hint="Specification 4.0 ± 0.5 mm" />
        <Slider label="Delay before the disks go on" value={delay} min={0} max={180} step={5} unit=" min" onChange={setDelay} hint="Specification under 15 min" />
        <Slider label="Incubation" value={hours} min={8} max={30} unit=" h" onChange={setHours} hint="Specification 16 to 20 h at 35 ± 1 °C" />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)]">
        <svg viewBox="0 0 196 214" className="h-auto w-full" role="img" aria-label={`Plate with a ${res.zone} millimetre zone against a susceptible cut-off of ${bp.zone.s} millimetres`}>
          <circle cx={cx} cy={cy} r={85} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.35} />
          {dots}
          <circle cx={cx} cy={cy} r={r(res.zone)} fill="hsl(var(--card))" stroke={`hsl(${CAT_HUE[measuredCat]} 60% 45%)`} strokeDasharray="4 3" />
          {bp.zone.s <= 48 && <circle cx={cx} cy={cy} r={r(bp.zone.s)} fill="none" stroke="hsl(150 60% 40%)" strokeWidth={1.2} strokeDasharray="2 3" />}
          <circle cx={cx} cy={cy} r={r(bp.zone.r)} fill="none" stroke="hsl(352 70% 50%)" strokeWidth={1.2} strokeDasharray="2 3" />
          <circle cx={cx} cy={cy} r={r(6)} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.6} />
          <text x={cx} y={cy + 3} fontSize={6} textAnchor="middle" fill="currentColor">disk</text>
          <line x1={cx} x2={cx + r(res.zone)} y1={cy} y2={cy} stroke="currentColor" strokeWidth={1.2} />
          {Array.from({ length: 10 }, (_, i) => i * 5).map((mm) => (
            <g key={mm}>
              <line x1={cx + r(mm)} x2={cx + r(mm)} y1={cy - 3} y2={cy + 3} stroke="currentColor" strokeOpacity={0.5} />
              {mm % 10 === 0 && <text x={cx + r(mm)} y={cy - 6} fontSize={6} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{mm}</text>}
            </g>
          ))}
          <text x={cx} y={198} fontSize={8} textAnchor="middle" fill="currentColor" fontWeight={700}>{res.zone} mm</text>
          <text x={cx} y={208} fontSize={7} textAnchor="middle" fill="currentColor" className="text-muted-foreground">green ring = S ≥ {bp.zone.s} mm · red ring = R &lt; {bp.zone.r} mm</text>
        </svg>
        <div className="min-w-0 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Measured zone" value={`${res.zone} mm`} tone={`hsl(${CAT_HUE[measuredCat]} 60% 40%)`} />
            <Stat label="Zone with no errors" value={`${trueZone} mm`} />
          </div>
          <div aria-live="polite"><CatChip cat={measuredCat} /></div>
          <Verdict tone={crossed ? 'stop' : CAT_TONE[measuredCat]} title={crossed ? `The method error moved this isolate from ${CAT_LABEL[trueCat]} to ${CAT_LABEL[measuredCat]}` : `Reported ${CAT_LABEL[measuredCat]}: ${CAT_LONG[measuredCat]}`}>
            {crossed ? 'A shift of a few millimetres is all it takes to change the drug the ward gives.' : 'Read at the point where no obvious growth is seen by the unaided eye, about 30 cm away, to the nearest millimetre.'}
          </Verdict>
          {res.shifts.length > 0 && (
            <ul className="space-y-1 text-sm">
              {res.shifts.map((s) => (
                <li key={s.label} className="flex items-baseline justify-between gap-2 rounded-lg bg-muted/60 px-2 py-1">
                  <span>{s.label}</span>
                  <span className="shrink-0 font-semibold tabular-nums" style={{ color: s.mm < 0 ? 'hsl(352 65% 45%)' : 'hsl(200 65% 40%)' }}>{s.mm > 0 ? '+' : ''}{s.mm} mm</span>
                </li>
              ))}
            </ul>
          )}
          {res.flags.map((f) => <div key={f} className="rounded-xl bg-amber-500/10 p-2 text-sm">{f}</div>)}
          <BpLine bp={bp} />
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <Button variant="outline" onClick={() => { setIno(0); setAgar(4); setDelay(5); setHours(18); }}><RotateCcw className="h-4 w-4" /> Back to specification</Button>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 4. breakpoint-why ───────────────────────── */

function BreakpointWhy() {
  const [resistantFraction, setResistantFraction] = useState(0.25);
  const [bpIdx, setBpIdx] = useState(10); // 2 mg/L
  const [dose, setDose] = useState<'standard' | 'increased'>('standard');
  const wildPeak = 7; // 0.25 mg/L
  const resPeak = 14; // 32 mg/L
  const counts = useMemo(() => micDistribution(wildPeak, resPeak, resistantFraction, 1000), [resistantFraction]);
  const ecoff = ecoffIndex(counts, wildPeak);
  const pctS = percentAtOrBelow(counts, bpIdx);
  const cutsWildType = bpIdx <= wildPeak + 1;
  const bpMic = DILUTIONS[bpIdx];

  // one-compartment beta-lactam exposure, 1 g 8-hourly against 2 g 8-hourly with a 3 h infusion effect
  const peak = dose === 'standard' ? 60 : 110;
  const halfLife = dose === 'standard' ? 1 : 1.4;
  const interval = 8;
  const fT = timeAboveMic(peak, halfLife, interval, bpMic);
  const auc = dose === 'standard' ? 220 : 430;
  const curve: [number, number][] = [];
  for (let t = 0; t <= 24; t += 0.25) {
    const into = t % interval;
    curve.push([t, peak * Math.pow(0.5, into / halfLife)]);
  }

  const maxCount = Math.max(...counts, 1);

  return (
    <Frame id="breakpoint-why" title="Why the breakpoint is there" sub="Move the breakpoint across a wild-type and a resistant population, then see what the dose does to the exposure at that MIC." src={['as-ecoff', 'as-eucast-sir', 'as-eucast-clin']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="Isolates with acquired resistance" value={Math.round(resistantFraction * 100)} min={0} max={60} unit="%" onChange={(v) => setResistantFraction(v / 100)} />
        <Slider label="Breakpoint (S ≤)" value={bpIdx} min={4} max={16} onChange={setBpIdx} hint={`${dilutionLabel(bpMic)} mg/L`} />
        <Segmented label="Dosing regimen" value={dose} options={[{ v: 'standard', l: 'Standard dose' }, { v: 'increased', l: 'Increased exposure' }]} onChange={(v) => setDose(v)} />
      </div>

      <svg viewBox="0 0 340 150" className="mt-3 h-auto w-full" role="img" aria-label="MIC distribution with the wild-type peak, the epidemiological cut-off and the movable breakpoint">
        {counts.map((c, i) => {
          if (i < 3 || i > 17) return null;
          const x = 18 + (i - 3) * 21;
          const h = (c / maxCount) * 92;
          const beyondEcoff = i > ecoff;
          return (
            <g key={i}>
              <rect x={x} y={110 - h} width={16} height={h} rx={2} fill={beyondEcoff ? 'hsl(352 60% 55% / .75)' : 'hsl(200 60% 50% / .75)'} />
              <text x={x + 8} y={122} fontSize={6.5} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{dilutionLabel(DILUTIONS[i])}</text>
            </g>
          );
        })}
        <line x1={18 + (ecoff - 3) * 21 + 17} x2={18 + (ecoff - 3) * 21 + 17} y1={10} y2={112} stroke="hsl(265 60% 55%)" strokeWidth={1.6} strokeDasharray="5 3" />
        <text x={18 + (ecoff - 3) * 21 + 20} y={18} fontSize={7.5} fill="hsl(265 60% 50%)" fontWeight={700}>ECOFF</text>
        <line x1={18 + (bpIdx - 3) * 21 + 17} x2={18 + (bpIdx - 3) * 21 + 17} y1={10} y2={112} stroke="hsl(150 65% 35%)" strokeWidth={2} />
        <text x={18 + (bpIdx - 3) * 21 - 46} y={30} fontSize={7.5} fill="hsl(150 65% 30%)" fontWeight={700}>S ≤ {dilutionLabel(bpMic)}</text>
        <text x={18} y={138} fontSize={7.5} fill="currentColor" className="text-muted-foreground">MIC (mg/L). Blue = wild type, red = acquired resistance beyond the epidemiological cut-off.</text>
        <text x={18} y={147} fontSize={7.5} fill="currentColor" className="text-muted-foreground">Number of isolates on the vertical axis.</text>
      </svg>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Isolates at or below S" value={`${pctS}%`} />
        <Stat label="ECOFF" value={`${dilutionLabel(DILUTIONS[ecoff])} mg/L`} />
        <Stat label="fT > MIC at this breakpoint" value={`${Math.round(fT * 100)}%`} tone={fT >= 0.5 ? 'hsl(150 60% 35%)' : 'hsl(352 65% 45%)'} />
        <Stat label="AUC24 / MIC" value={String(aucOverMic(auc, bpMic))} />
      </div>

      <div className="mt-3">
        <Plot w={340} h={170} x={[0, 24]} y={[0, 120]} xLabel="hours" yLabel="free concentration (mg/L)" xTicks={[0, 8, 16, 24]} yTicks={[0, 30, 60, 90, 120]} title="Free drug concentration against time, with the MIC line">
          {(sx, sy) => (
            <g>
              <line x1={sx(0)} x2={sx(24)} y1={sy(bpMic)} y2={sy(bpMic)} stroke="hsl(352 70% 50%)" strokeWidth={1.4} strokeDasharray="4 3" />
              <text x={sx(0.4)} y={sy(bpMic) - 4} fontSize={8} fill="hsl(352 70% 45%)">MIC {dilutionLabel(bpMic)} mg/L</text>
              <path d={pathOf(curve, sx, sy)} fill="none" stroke="hsl(205 70% 45%)" strokeWidth={2} />
            </g>
          )}
        </Plot>
      </div>

      <div className="mt-2 space-y-2">
        <Verdict tone={cutsWildType ? 'stop' : fT >= 0.5 ? 'ok' : 'warn'} title={cutsWildType ? 'This breakpoint cuts through the wild-type population' : fT >= 0.5 ? 'A defensible breakpoint at this dose' : 'The exposure target is not met at this MIC'}>
          {cutsWildType
            ? 'A breakpoint inside the wild-type peak splits one susceptible population in two, so the same organism is reported S on one day and R on the next. A breakpoint is placed outside the wild-type distribution for that reason.'
            : fT >= 0.5
              ? `At the ${dose === 'standard' ? 'standard' : 'increased'} regimen the free concentration stays above ${dilutionLabel(bpMic)} mg/L for ${Math.round(fT * 100)}% of the interval, which is the kind of target a beta-lactam breakpoint is built on.`
              : `Only ${Math.round(fT * 100)}% of the dosing interval sits above ${dilutionLabel(bpMic)} mg/L. Either the breakpoint comes down or the exposure goes up — which is exactly what the "susceptible, increased exposure" category means.`}
        </Verdict>
        <div className="rounded-xl bg-muted/60 p-2 text-sm">
          The indices differ by class: beta-lactams track the time the free concentration stays above the MIC, aminoglycosides the peak-to-MIC ratio (here {peakOverMic(peak, bpMic)} at this MIC), and fluoroquinolones and glycopeptides the 24 h AUC-to-MIC ratio. Exposure is simulated across a population to see what fraction attains the target, and the result is checked against clinical outcome data. Because input two depends on the dose, EUCAST breakpoints are tied to the dosages in the v16.0 Dosages document, and where national practice differs the breakpoints "may not be valid".
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 5. mech-lab ───────────────────────── */

const GROUP_ORDER: AgentGroup[] = ['penicillin', 'amino-pen', 'bl-inhibitor', 'cefoxitin', 'ceph3', 'aztreonam', 'carbapenem', 'new-bli', 'fluoroquinolone', 'aminoglycoside', 'glycopeptide', 'macrolide', 'clindamycin', 'polymyxin'];

/** A drawn Gram-negative envelope with the mechanism's own feature lit up. */
function CellDrawing({ site }: { site: Mechanism['site'] }) {
  const lit = (s: Mechanism['site']) => (site === s ? 'hsl(340 75% 50%)' : 'currentColor');
  const litW = (s: Mechanism['site']) => (site === s ? 2.4 : 1.2);
  return (
    <svg viewBox="0 0 300 160" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label={`Bacterial envelope with the ${site} highlighted`}>
      <rect x={14} y={22} width={272} height={16} rx={3} fill="hsl(205 35% 60% / .35)" stroke="currentColor" strokeOpacity={0.4} />
      <text x={18} y={18} fontSize={8} fill="currentColor" className="text-muted-foreground">outer membrane</text>
      <rect x={14} y={38} width={272} height={34} fill="hsl(45 60% 60% / .18)" />
      <text x={18} y={50} fontSize={8} fill="currentColor" className="text-muted-foreground">periplasm</text>
      <rect x={14} y={72} width={272} height={14} rx={3} fill="hsl(205 35% 60% / .35)" stroke="currentColor" strokeOpacity={0.4} />
      <text x={18} y={97} fontSize={8} fill="currentColor" className="text-muted-foreground">cytoplasm</text>

      {/* porin */}
      <g>
        <rect x={54} y={20} width={16} height={20} rx={3} fill="none" stroke={lit('porin')} strokeWidth={litW('porin')} />
        <text x={62} y={14} fontSize={7.5} textAnchor="middle" fill={lit('porin')}>porin</text>
        {site === 'porin' && <line x1={46} x2={78} y1={30} y2={30} stroke="hsl(340 75% 50%)" strokeWidth={2.4} />}
      </g>
      {/* efflux pump spanning both membranes */}
      <g>
        <path d="M150 18 L150 90 M166 18 L166 90" stroke={lit('pump')} strokeWidth={litW('pump')} fill="none" />
        <path d="M150 18 L158 8 L166 18" stroke={lit('pump')} strokeWidth={litW('pump')} fill="none" />
        <text x={158} y={104} fontSize={7.5} textAnchor="middle" fill={lit('pump')}>efflux pump</text>
      </g>
      {/* beta-lactamase in the periplasm */}
      <g>
        <ellipse cx={104} cy={55} rx={16} ry={10} fill={site === 'enzyme' ? 'hsl(340 75% 50% / .25)' : 'transparent'} stroke={lit('enzyme')} strokeWidth={litW('enzyme')} />
        <text x={104} y={58} fontSize={7} textAnchor="middle" fill={lit('enzyme')}>enzyme</text>
      </g>
      {/* PBP / target in the inner membrane */}
      <g>
        <rect x={212} y={70} width={22} height={18} rx={4} fill={site === 'target' ? 'hsl(340 75% 50% / .25)' : 'transparent'} stroke={lit('target')} strokeWidth={litW('target')} />
        <text x={223} y={104} fontSize={7.5} textAnchor="middle" fill={lit('target')}>target (PBP, gyrase, precursor)</text>
      </g>
      {/* ribosome */}
      <g>
        <circle cx={258} cy={124} r={13} fill={site === 'ribosome' ? 'hsl(340 75% 50% / .22)' : 'transparent'} stroke={lit('ribosome')} strokeWidth={litW('ribosome')} />
        <circle cx={258} cy={118} r={7} fill="none" stroke={lit('ribosome')} strokeWidth={litW('ribosome')} />
        <text x={258} y={150} fontSize={7.5} textAnchor="middle" fill={lit('ribosome')}>ribosome</text>
      </g>
      {/* drug molecules entering */}
      <g className="text-muted-foreground">
        <circle cx={62} cy={8} r={3} fill="currentColor" />
        <circle cx={38} cy={12} r={3} fill="currentColor" />
        <text x={8} y={140} fontSize={7.5} fill="currentColor">Dots = drug molecules arriving at the cell.</text>
      </g>
    </svg>
  );
}

function MechLab() {
  const [id, setId] = useState('esbl');
  const m = MECHANISM[id] ?? MECHANISMS[0];
  const groups = GROUP_ORDER.filter((g) => m.profile[g] !== undefined);
  return (
    <Frame id="mech-lab" title="Mechanism laboratory" sub="Pick a mechanism: see where it sits in the cell, the pattern it writes across the panel, the test that proves it and what stays active." src={m.src}>
      <div className="flex flex-wrap gap-1.5">
        {MECHANISMS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setId(x.id)}
            aria-pressed={x.id === id}
            className={cn('rounded-xl border px-2.5 py-1.5 text-xs font-medium transition', x.id === id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}
          >
            {x.name.split(' (')[0]}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <CellDrawing site={m.site} />
          <p className="mt-2 text-sm">{m.action}</p>
        </div>
        <div className="min-w-0" aria-live="polite">
          <div className="text-sm font-semibold">Expected pattern across the panel</div>
          <ul className="mt-1 space-y-1">
            {groups.map((g) => (
              <li key={g} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/60 px-2 py-1 text-sm">
                <span className="min-w-0">{AGENT_GROUP_LABEL[g]}</span>
                <CatChip cat={m.profile[g] as CatCode} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border p-2.5 text-sm"><div className="font-semibold">The test that shows it</div><p className="mt-1">{m.test}</p></div>
        <div className="rounded-xl border p-2.5 text-sm"><div className="font-semibold">What stays active</div><ul className="mt-1 list-disc pl-4">{m.keeps.map((k) => <li key={k}>{k}</li>)}</ul></div>
        <div className="rounded-xl border p-2.5 text-sm"><div className="font-semibold">Reporting and infection control</div><p className="mt-1">{m.action2}</p></div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 6. pattern-reader ───────────────────────── */

interface PatternCase {
  id: string;
  organism: string;
  specimen: string;
  note: string;
  rows: { agent: string; mic: string; cat: CatCode }[];
  truth: string;
  distractors: string[];
  src: string[];
}

const PATTERN_CASES: PatternCase[] = [
  {
    id: 'p1', organism: 'Klebsiella pneumoniae', specimen: 'Blood, 2 of 2 sets', note: 'Ventilated patient, day 9 of admission.',
    rows: [
      { agent: 'Ampicillin', mic: '> 32 mg/L', cat: 2 },
      { agent: 'Ceftriaxone', mic: '> 4 mg/L', cat: 2 },
      { agent: 'Aztreonam', mic: '> 16 mg/L', cat: 2 },
      { agent: 'Cefoxitin', mic: '4 mg/L', cat: 0 },
      { agent: 'Piperacillin-tazobactam', mic: '16 mg/L', cat: 1 },
      { agent: 'Meropenem', mic: '0.06 mg/L', cat: 0 },
    ],
    truth: 'esbl', distractors: ['ampc', 'kpc', 'porin'], src: ['as-eucast-bp'],
  },
  {
    id: 'p2', organism: 'Enterobacter cloacae complex', specimen: 'Wound swab, deep', note: 'Day 6 of ceftriaxone for the same wound.',
    rows: [
      { agent: 'Cefoxitin', mic: '> 32 mg/L', cat: 2 },
      { agent: 'Amoxicillin-clavulanate', mic: '> 16 mg/L', cat: 2 },
      { agent: 'Ceftriaxone', mic: '4 mg/L', cat: 2 },
      { agent: 'Cefepime', mic: '1 mg/L', cat: 0 },
      { agent: 'Meropenem', mic: '0.03 mg/L', cat: 0 },
    ],
    truth: 'ampc', distractors: ['esbl', 'mbl', 'qrdr'], src: ['as-ampc'],
  },
  {
    id: 'p3', organism: 'Escherichia coli', specimen: 'Urine, catheter', note: 'Returned from a hospital admission abroad.',
    rows: [
      { agent: 'Ceftriaxone', mic: '> 4 mg/L', cat: 2 },
      { agent: 'Aztreonam', mic: '0.25 mg/L', cat: 0 },
      { agent: 'Meropenem', mic: '> 8 mg/L', cat: 2 },
      { agent: 'Piperacillin-tazobactam', mic: '> 16 mg/L', cat: 2 },
      { agent: 'Amikacin', mic: '> 32 mg/L', cat: 2 },
    ],
    truth: 'mbl', distractors: ['kpc', 'oxa48', 'esbl'], src: ['as-lbl-emblaveo', 'as-carba5'],
  },
  {
    id: 'p4', organism: 'Klebsiella pneumoniae', specimen: 'Rectal screen on admission', note: 'Transfer from another hospital.',
    rows: [
      { agent: 'Meropenem', mic: '1 mg/L', cat: 0 },
      { agent: 'Ertapenem', mic: '2 mg/L', cat: 2 },
      { agent: 'Ceftriaxone', mic: '2 mg/L', cat: 1 },
      { agent: 'Piperacillin-tazobactam', mic: '> 16 mg/L', cat: 2 },
      { agent: 'Ciprofloxacin', mic: '1 mg/L', cat: 2 },
    ],
    truth: 'oxa48', distractors: ['mbl', 'porin', 'esbl'], src: ['as-eucast-bp', 'as-carba5'],
  },
  {
    id: 'p5', organism: 'Staphylococcus aureus', specimen: 'Abscess pus', note: 'Community-acquired, no device.',
    rows: [
      { agent: 'Cefoxitin screen', mic: '17 mm zone', cat: 2 },
      { agent: 'Erythromycin', mic: '> 1 mg/L', cat: 2 },
      { agent: 'Clindamycin', mic: '0.25 mg/L', cat: 0 },
      { agent: 'Vancomycin', mic: '1 mg/L', cat: 0 },
      { agent: 'Trimethoprim-sulfamethoxazole', mic: '≤ 0.5 mg/L', cat: 0 },
    ],
    truth: 'mecA', distractors: ['erm', 'msr', 'vanA'], src: ['as-cdc-mrsa', 'as-eucast-sau'],
  },
  {
    id: 'p6', organism: 'Enterococcus faecium', specimen: 'Blood, 1 of 2 sets', note: 'Haematology patient with a tunnelled line.',
    rows: [
      { agent: 'Ampicillin', mic: '> 8 mg/L', cat: 2 },
      { agent: 'Vancomycin', mic: '> 32 mg/L', cat: 2 },
      { agent: 'Teicoplanin', mic: '1 mg/L', cat: 0 },
      { agent: 'Linezolid', mic: '2 mg/L', cat: 0 },
      { agent: 'Gentamicin high-level screen', mic: '6 mm zone', cat: 2 },
    ],
    truth: 'vanA', distractors: ['mecA', 'ame', 'erm'], src: ['as-vve', 'as-eucast-ecc'],
  },
];

function PatternReader() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const c = PATTERN_CASES[i];
  const options = useMemo(() => {
    const ids = [c.truth, ...c.distractors];
    return ids.map((x) => MECHANISM[x]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  }, [c]);
  const truth = MECHANISM[c.truth];
  const choose = (id: string) => { if (pick) return; setPick(id); if (id === c.truth) setScore((s) => s + 1); };
  const next = () => { setPick(null); setI((k) => (k + 1) % PATTERN_CASES.length); };

  return (
    <Frame id="pattern-reader" title="Read the pattern, name the mechanism" sub="A report arrives from the bench. Work out what is behind it, then check which phenotype rules fit." src={c.src}>
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>Report {i + 1} of {PATTERN_CASES.length}</span>
        <span>{score} named correctly</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[280px] text-sm">
          <caption className="mb-1 text-left text-sm font-semibold">{c.organism} — {c.specimen}<span className="block text-xs font-normal text-muted-foreground">{c.note}</span></caption>
          <thead><tr className="text-left text-xs text-muted-foreground"><th scope="col" className="py-1">Agent</th><th scope="col">Result</th><th scope="col">Category</th></tr></thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.agent} className="border-t">
                <th scope="row" className="py-1 text-left font-medium">{r.agent}</th>
                <td className="tabular-nums">{r.mic}</td>
                <td><CatChip cat={r.cat} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const right = pick && o.id === c.truth;
          const wrong = pick === o.id && o.id !== c.truth;
          return (
            <button key={o.id} type="button" disabled={!!pick} onClick={() => choose(o.id)}
              className={cn('rounded-xl border p-2.5 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5', right && 'border-emerald-500 bg-emerald-500/10', wrong && 'border-rose-500 bg-rose-500/10')}>
              {o.name}
            </button>
          );
        })}
      </div>
      {pick && (
        <div className="fade-in mt-3 space-y-2" aria-live="polite">
          <Verdict tone={pick === c.truth ? 'ok' : 'stop'} title={pick === c.truth ? `Right: ${truth.name}` : `It is ${truth.name}, not ${MECHANISM[pick].name}`}>
            {truth.action}
          </Verdict>
          <div className="rounded-xl bg-muted/60 p-2.5 text-sm">
            <div className="font-semibold">Confirmatory test</div>
            <p>{truth.test}</p>
            <div className="mt-2 font-semibold">Agents that stay active</div>
            <p>{truth.keeps.join('; ')}</p>
            <div className="mt-2 font-semibold">Reporting and infection control</div>
            <p>{truth.action2}</p>
          </div>
          <div className="flex justify-end"><Button onClick={next}>Next report</Button></div>
        </div>
      )}
    </Frame>
  );
}

/* ───────────────────────── 7. d-test-plate ───────────────────────── */

function DTestPlate() {
  const [g, setG] = useState<DtestGenotype>('erm-inducible');
  const r = dTest(g);
  const pxPerMm = 150 / 90;
  const cy = 92;
  const eryX = 58, cliX = 58 + 28 * pxPerMm; // 28 mm edge to edge, drawn to scale
  const rz = (mm: number) => (mm * pxPerMm) / 2;
  const cliR = rz(r.cliZone);
  const cut = r.pattern === 1 ? cliX - cliR * 0.52 : cliX - cliR;
  const dy = r.pattern === 1 ? Math.sqrt(Math.max(0, cliR * cliR - Math.pow(cliX - cut, 2))) : 0;
  const dots: ReactElement[] = [];
  for (let i = 0; i < 300; i++) {
    const a = rnd(i) * Math.PI * 2;
    const rad = Math.sqrt(rnd(i + 17)) * 76;
    const x = 104 + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    const inEry = Math.hypot(x - eryX, y - cy) < rz(r.eryZone);
    const inCli = Math.hypot(x - cliX, y - cy) < cliR && x > cut;
    if (inEry || inCli) continue;
    dots.push(<circle key={i} cx={x} cy={y} r={1.5} fill="hsl(265 40% 55%)" fillOpacity={0.75} />);
  }

  return (
    <Frame id="d-test-plate" title="The D-test disk pair" sub="Erythromycin 15 µg and clindamycin 2 µg, 26 to 28 mm apart on unsupplemented Mueller-Hinton, 16 to 18 h at 35 °C." src={['as-dtest']}>
      <Segmented
        label="What the isolate carries"
        value={g}
        options={[{ v: 'erm-inducible', l: 'erm, inducible' }, { v: 'erm-constitutive', l: 'erm, constitutive' }, { v: 'msr', l: 'msrA efflux' }, { v: 'none', l: 'Neither' }]}
        onChange={(v) => setG(v as DtestGenotype)}
      />
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <svg viewBox="0 0 208 190" className="h-auto w-full" role="img" aria-label={`D-test plate: erythromycin zone ${r.eryZone} mm, clindamycin zone ${r.cliZone} mm, ${r.pattern === 1 ? 'blunted on the erythromycin side' : r.pattern === 2 ? 'no zone around either disk' : 'circular'}`}>
          <circle cx={104} cy={cy} r={78} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.35} />
          {dots}
          {r.eryZone > 7 && <circle cx={eryX} cy={cy} r={rz(r.eryZone)} fill="hsl(var(--card))" stroke="hsl(265 50% 50%)" strokeDasharray="4 3" />}
          {r.cliZone > 7 && (
            r.pattern === 1
              ? <path d={`M ${cut} ${cy - dy} A ${cliR} ${cliR} 0 1 1 ${cut} ${cy + dy} Z`} fill="hsl(var(--card))" stroke="hsl(150 55% 40%)" strokeDasharray="4 3" />
              : <circle cx={cliX} cy={cy} r={cliR} fill="hsl(var(--card))" stroke="hsl(150 55% 40%)" strokeDasharray="4 3" />
          )}
          <circle cx={eryX} cy={cy} r={rz(6)} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.6} />
          <text x={eryX} y={cy + 3} fontSize={6} textAnchor="middle" fill="currentColor">E15</text>
          <circle cx={cliX} cy={cy} r={rz(6)} fill="hsl(var(--background))" stroke="currentColor" strokeOpacity={0.6} />
          <text x={cliX} y={cy + 3} fontSize={6} textAnchor="middle" fill="currentColor">DA2</text>
          <line x1={eryX} x2={cliX} y1={176} y2={176} stroke="currentColor" strokeOpacity={0.6} />
          <text x={(eryX + cliX) / 2} y={186} fontSize={7.5} textAnchor="middle" fill="currentColor" className="text-muted-foreground">28 mm, edge to edge</text>
          {r.pattern === 1 && <text x={cliX + 6} y={cy - cliR - 4} fontSize={8} fill="hsl(150 55% 35%)" fontWeight={700}>D</text>}
        </svg>
        <div className="min-w-0 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Erythromycin zone" value={`${r.eryZone} mm`} tone={r.eryZone >= 21 ? 'hsl(150 60% 35%)' : 'hsl(352 65% 45%)'} />
            <Stat label="Clindamycin zone" value={`${r.cliZone} mm`} tone={r.cliZone >= 22 ? 'hsl(150 60% 35%)' : 'hsl(352 65% 45%)'} />
          </div>
          <Verdict tone={r.pattern === 0 && r.eryZone >= 21 ? 'ok' : r.pattern === 0 ? 'ok' : 'stop'} title={r.pattern === 1 ? 'D-zone effect: inducible MLSb resistance' : r.pattern === 2 ? 'Constitutive MLSb resistance' : 'No D-zone'}>
            {r.report}
          </Verdict>
          <div className="rounded-xl bg-muted/60 p-2.5 text-sm">
            EUCAST S. aureus cut-offs: erythromycin 15 µg S ≥ 21 mm, clindamycin 2 µg S ≥ 22 mm. In the derivation study the test found inducible ermA and ermC isolates with 100% sensitivity at 15 mm and 20 mm spacing and 97% (33 of 34) at 26 to 28 mm, and no erythromycin-susceptible or msrA-only isolate gave a positive test.
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 8. carbapenem-workup ───────────────────────── */

type WorkupTruth = 'kpc' | 'mbl' | 'oxa48' | 'porin';
interface WorkupTest { key: string; label: string; days: number; result: Record<WorkupTruth, string>; rules: string }

const WORKUP_TESTS: WorkupTest[] = [
  {
    key: 'screen', label: 'Meropenem screen (MIC or 10 µg disk)', days: 0,
    result: { kpc: 'MIC 16 mg/L, screen positive', mbl: 'MIC > 8 mg/L, screen positive', oxa48: 'MIC 1 mg/L, clinically susceptible but screen positive (>0.125 mg/L)', porin: 'MIC 4 mg/L, screen positive' },
    rules: 'Says only whether to go on. Every one of these isolates is screen positive; the screen never names an enzyme.',
  },
  {
    key: 'mcim', label: 'Modified carbapenem inactivation method (mCIM)', days: 1,
    result: { kpc: '8 mm zone: carbapenemase positive', mbl: '7 mm zone: carbapenemase positive', oxa48: '13 mm zone: carbapenemase positive', porin: '24 mm zone: carbapenemase negative' },
    rules: 'Separates carbapenemase production from everything else, but does not say which class. 6 to 15 mm positive, 16 to 18 mm indeterminate, 19 mm or more negative.',
  },
  {
    key: 'lf', label: 'Lateral flow immunoassay for the five enzymes', days: 0,
    result: { kpc: 'KPC band positive', mbl: 'NDM band positive', oxa48: 'OXA-48-like band positive', porin: 'All five bands negative' },
    rules: 'Names KPC, OXA-48-like, VIM, IMP or NDM from a non-susceptible colony in 15 minutes. Negative does not exclude a rarer enzyme.',
  },
  {
    key: 'pcr', label: 'PCR for carbapenemase genes', days: 0,
    result: { kpc: 'blaKPC detected', mbl: 'blaNDM detected', oxa48: 'blaOXA-48 detected', porin: 'No carbapenemase gene detected' },
    rules: 'Accepted as laboratory evidence in the CDC and CSTE case definition, alongside mCIM positive or indeterminate. It detects the targets it carries and nothing else.',
  },
  {
    key: 'porin', label: 'Porin and enzyme characterisation at a reference laboratory', days: 7,
    result: { kpc: 'Not needed: the enzyme is already named', mbl: 'Not needed: the enzyme is already named', oxa48: 'Not needed: the enzyme is already named', porin: 'OmpK35/36 loss with an ESBL: carbapenem resistance without a carbapenemase' },
    rules: 'The last step, and only for the isolate that is carbapenem resistant with every carbapenemase test negative.',
  },
];

const WORKUP_LABEL: Record<WorkupTruth, string> = { kpc: 'KPC (class A)', mbl: 'NDM, VIM or IMP (class B)', oxa48: 'OXA-48-like (class D)', porin: 'Porin loss with an ESBL or AmpC' };
const WORKUP_AGENTS: Record<WorkupTruth, string> = {
  kpc: 'Ceftazidime-avibactam, aztreonam-avibactam and cefiderocol keep activity; meropenem-vaborbactam inhibits the class A enzyme.',
  mbl: 'Aztreonam-avibactam, because aztreonam is stable to class B enzymes, and cefiderocol. Ceftazidime-avibactam is not active against metallo-beta-lactamase producers.',
  oxa48: 'Ceftazidime-avibactam and cefiderocol keep activity. The danger is reporting the isolate as carbapenem susceptible and never looking.',
  porin: 'Often an inhibitor combination, though activity may be lost where efflux or porin mutations dominate. This isolate is not a carbapenemase producer.',
};

function CarbapenemWorkup() {
  const [truth, setTruth] = useState<WorkupTruth>('oxa48');
  const [done, setDone] = useState<string[]>([]);
  const days = done.reduce((a, k) => a + (WORKUP_TESTS.find((t) => t.key === k)?.days ?? 0), 0);
  const named = done.includes('lf') || done.includes('pcr') || (truth === 'porin' && done.includes('porin'));
  const run = (k: string) => setDone((d) => (d.includes(k) ? d : [...d, k]));

  return (
    <Frame id="carbapenem-workup" title="Working up a carbapenem-resistant isolate" sub="Choose the tests in whatever order you like, then look at what each one cost and what it actually ruled in." src={['as-mcim', 'as-carba5', 'as-cdc-cre']}>
      <Segmented
        label="What this isolate really carries (hidden from the bench)"
        value={truth}
        options={[{ v: 'kpc', l: 'KPC' }, { v: 'mbl', l: 'NDM' }, { v: 'oxa48', l: 'OXA-48-like' }, { v: 'porin', l: 'No carbapenemase' }]}
        onChange={(v) => { setTruth(v as WorkupTruth); setDone([]); }}
      />
      <div className="mt-3 grid gap-2">
        {WORKUP_TESTS.map((t) => {
          const used = done.includes(t.key);
          return (
            <div key={t.key} className={cn('rounded-xl border p-2.5 text-sm transition', used && 'bg-muted/50')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-semibold">{t.label}</span>
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">{t.days === 0 ? 'same day' : t.days === 1 ? '1 day' : `${t.days} days`}</span>
                </div>
                {!used && <Button variant="outline" onClick={() => run(t.key)}>Run it</Button>}
              </div>
              {used && (
                <div className="fade-in mt-2" aria-live="polite">
                  <div className="font-medium">{t.result[truth]}</div>
                  <div className="mt-1 text-muted-foreground">{t.rules}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Tests run" value={done.length} />
        <Stat label="Turnaround added" value={days === 0 ? 'same day' : `${days} day${days === 1 ? '' : 's'}`} />
        <Stat label="Enzyme named" value={named ? 'yes' : 'not yet'} tone={named ? 'hsl(150 60% 35%)' : 'hsl(45 70% 40%)'} />
      </div>
      {named && (
        <div className="fade-in mt-3">
          <Verdict tone="ok" title={`Answer: ${WORKUP_LABEL[truth]}`}>{WORKUP_AGENTS[truth]}</Verdict>
        </div>
      )}
      <div className="mt-3 flex justify-end">
        <Button variant="outline" onClick={() => setDone([])}><RotateCcw className="h-4 w-4" /> Start the workup again</Button>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 9. report-builder ───────────────────────── */

interface BuilderCase { id: string; organism: string; label: string; specimen: ReportCase['specimen']; panel: { agent: string; cat: CatCode }[]; comments: string[]; src: string[] }

const BUILDER_CASES: BuilderCase[] = [
  {
    id: 'b1', organism: 'Escherichia coli', label: 'E. coli, urine (catheter)', specimen: 'urine',
    panel: [
      { agent: 'Ampicillin', cat: 2 }, { agent: 'Amoxicillin-clavulanate', cat: 0 }, { agent: 'Ceftriaxone', cat: 0 },
      { agent: 'Ciprofloxacin', cat: 2 }, { agent: 'Trimethoprim-sulfamethoxazole', cat: 2 }, { agent: 'Nitrofurantoin', cat: 0 },
      { agent: 'Gentamicin', cat: 0 }, { agent: 'Meropenem', cat: 0 },
    ],
    comments: ['Nitrofurantoin category is valid for uncomplicated urinary tract infection only.', 'Reserve agents are held while narrower agents are susceptible, and released on request.'],
    src: ['as-eucast-bp', 'as-nudge'],
  },
  {
    id: 'b2', organism: 'MRSA', label: 'Methicillin-resistant S. aureus, blood', specimen: 'blood',
    panel: [
      { agent: 'Penicillin', cat: 2 }, { agent: 'Cefazolin', cat: 0 }, { agent: 'Meropenem', cat: 0 },
      { agent: 'Vancomycin', cat: 0 }, { agent: 'Clindamycin', cat: 0 }, { agent: 'Trimethoprim-sulfamethoxazole', cat: 0 },
      { agent: 'Linezolid', cat: 0 },
    ],
    comments: ['Methicillin resistant: all beta-lactams are reported resistant except ceftaroline and ceftobiprole, which bind PBP2a.', 'Clindamycin released only after a negative D-test; a positive test carries an inducible-resistance comment.'],
    src: ['as-cdc-mrsa', 'as-dtest'],
  },
  {
    id: 'b3', organism: 'Enterococcus faecalis', label: 'E. faecalis, blood', specimen: 'blood',
    panel: [
      { agent: 'Ampicillin', cat: 0 }, { agent: 'Ceftriaxone', cat: 0 }, { agent: 'Gentamicin', cat: 0 },
      { agent: 'Gentamicin high-level screen', cat: 2 }, { agent: 'Vancomycin', cat: 0 }, { agent: 'Nitrofurantoin', cat: 0 },
      { agent: 'Linezolid', cat: 0 },
    ],
    comments: ['High-level gentamicin screen positive: a cell-wall agent plus an aminoglycoside would not be synergistic.', 'Cephalosporins are not reported for Enterococcus: the genus is an expected resistant phenotype.'],
    src: ['as-eucast-ecc', 'as-eucast-exp'],
  },
];

const ACTION_LABEL: Record<ReportAction, string> = { release: 'Release', cascade: 'Cascade', suppress: 'Suppress' };

function ReportBuilder() {
  const [caseId, setCaseId] = useState('b1');
  const [choices, setChoices] = useState<Record<string, ReportAction>>({});
  const [checked, setChecked] = useState(false);
  const c = BUILDER_CASES.find((b) => b.id === caseId) ?? BUILDER_CASES[0];
  const answers = useMemo(
    () => Object.fromEntries(c.panel.map((p) => [p.agent, reportRule(c.organism, p.agent, c.specimen, p.cat)])) as Record<string, ReportRule>,
    [c],
  );
  const right = c.panel.filter((p) => choices[p.agent] === answers[p.agent].action).length;

  return (
    <Frame id="report-builder" title="Build the report" sub="Decide what goes out for every tested agent, then compare with the rule-based answer and its reason." src={c.src}>
      <Segmented label="Isolate and specimen" value={caseId} options={BUILDER_CASES.map((b) => ({ v: b.id, l: b.label }))} onChange={(v) => { setCaseId(v); setChoices({}); setChecked(false); }} />
      <div className="mt-3 space-y-2">
        {c.panel.map((p) => {
          const picked = choices[p.agent];
          const ans = answers[p.agent];
          const ok = checked && picked === ans.action;
          const bad = checked && picked !== undefined && picked !== ans.action;
          return (
            <div key={p.agent} className={cn('rounded-xl border p-2.5', ok && 'border-emerald-500/60 bg-emerald-500/5', bad && 'border-rose-500/60 bg-rose-500/5')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-sm font-medium">{p.agent}</span>
                  <CatChip cat={p.cat} />
                </div>
                <div className="flex gap-1" role="group" aria-label={`What to do with ${p.agent}`}>
                  {(['release', 'cascade', 'suppress'] as ReportAction[]).map((a) => (
                    <button key={a} type="button" aria-pressed={picked === a} onClick={() => { setChoices((x) => ({ ...x, [p.agent]: a })); setChecked(false); }}
                      className={cn('rounded-lg border px-2 py-1 text-xs font-medium transition', picked === a ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
                      {ACTION_LABEL[a]}
                    </button>
                  ))}
                </div>
              </div>
              {checked && (
                <div className="fade-in mt-2 text-sm" aria-live="polite">
                  <span className="font-semibold">{ACTION_LABEL[ans.action]}: </span>{ans.why}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Button onClick={() => setChecked(true)}>Check against the rules</Button>
        {checked && <span className="text-sm font-semibold" aria-live="polite">{right} of {c.panel.length} agents handled as the rules would</span>}
        <Button variant="outline" onClick={() => { setChoices({}); setChecked(false); }}><RotateCcw className="h-4 w-4" /> Clear</Button>
      </div>
      {checked && (
        <div className="fade-in mt-3 rounded-xl bg-muted/60 p-2.5 text-sm">
          <div className="font-semibold">Comments this report carries</div>
          <ul className="mt-1 list-disc pl-4">{c.comments.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
    </Frame>
  );
}

/* ───────────────────────── 10. verify-check ───────────────────────── */

type VerifyAction = 'release' | 'repeat' | 'confirm';
const VERIFY_ROWS: { organism: string; agent: string; cat: CatCode; detail: string }[] = [
  { organism: 'Staphylococcus aureus', agent: 'Vancomycin', cat: 2, detail: 'Broth microdilution MIC 16 mg/L, blood isolate' },
  { organism: 'Stenotrophomonas maltophilia', agent: 'Meropenem', cat: 0, detail: 'Zone 24 mm, sputum isolate' },
  { organism: 'Klebsiella pneumoniae', agent: 'Ampicillin', cat: 0, detail: 'MIC 4 mg/L, urine isolate' },
  { organism: 'Enterococcus faecium', agent: 'Ceftriaxone', cat: 0, detail: 'Zone 18 mm, blood isolate' },
  { organism: 'Streptococcus pyogenes', agent: 'Penicillin', cat: 2, detail: 'Zone 14 mm, throat isolate' },
  { organism: 'Escherichia coli', agent: 'Meropenem', cat: 2, detail: 'MIC 16 mg/L, blood isolate' },
  { organism: 'Enterobacter cloacae', agent: 'Cefoxitin', cat: 0, detail: 'Zone 20 mm, wound isolate' },
  { organism: 'Escherichia coli', agent: 'Ciprofloxacin', cat: 2, detail: 'MIC 2 mg/L, urine isolate' },
];

const VERIFY_WHY: Record<number, { title: string; body: string; want: VerifyAction }> = {
  0: { title: 'Plausible: release', body: 'Nothing here contradicts an expected phenotype or the organism identification. Release with the usual panel rules.', want: 'release' },
  1: { title: 'Unusual: repeat before release', body: 'Possible but uncommon enough to be a bench error. Repeat the agent from a fresh pure subculture, and check the identification against the pattern.', want: 'repeat' },
  2: { title: 'Contradicts an expected phenotype: confirm before release', body: 'A result that contradicts an expected resistant phenotype "should be viewed with suspicion". Confirm the identification and the test by another method, and for a glycopeptide-non-susceptible Staphylococcus aureus save the isolate and tell infection prevention and the health department.', want: 'confirm' },
};

function VerifyCheck() {
  const [picks, setPicks] = useState<Record<string, VerifyAction>>({});
  const [checked, setChecked] = useState(false);
  const score = VERIFY_ROWS.filter((r) => picks[r.organism + r.agent] === VERIFY_WHY[verifyResult(r.organism, r.agent, r.cat)].want).length;
  return (
    <Frame id="verify-check" title="Verification before release" sub="Eight results from one morning. Which go out, which are repeated, and which are confirmed first?" src={['as-eucast-exp', 'as-cdc-visa']}>
      <div className="space-y-2">
        {VERIFY_ROWS.map((r) => {
          const key = r.organism + r.agent;
          const grade = verifyResult(r.organism, r.agent, r.cat);
          const info = VERIFY_WHY[grade];
          const ok = checked && picks[key] === info.want;
          const bad = checked && picks[key] !== undefined && picks[key] !== info.want;
          return (
            <div key={key} className={cn('rounded-xl border p-2.5', ok && 'border-emerald-500/60 bg-emerald-500/5', bad && 'border-rose-500/60 bg-rose-500/5')}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-medium"><i>{r.organism}</i> — {r.agent} <CatChip cat={r.cat} /></div>
                  <div className="text-xs text-muted-foreground">{r.detail}</div>
                </div>
                <div className="flex gap-1" role="group" aria-label={`Action for ${r.organism} ${r.agent}`}>
                  {(['release', 'repeat', 'confirm'] as VerifyAction[]).map((a) => (
                    <button key={a} type="button" aria-pressed={picks[key] === a} onClick={() => { setPicks((x) => ({ ...x, [key]: a })); setChecked(false); }}
                      className={cn('rounded-lg border px-2 py-1 text-xs font-medium capitalize transition', picks[key] === a ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
              {checked && (
                <div className="fade-in mt-2 text-sm" aria-live="polite"><span className="font-semibold">{info.title}. </span>{info.body}</div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Button onClick={() => setChecked(true)}>Check the queue</Button>
        {checked && <span className="text-sm font-semibold" aria-live="polite">{score} of {VERIFY_ROWS.length} handled correctly</span>}
        <Button variant="outline" onClick={() => { setPicks({}); setChecked(false); }}><RotateCcw className="h-4 w-4" /> Clear</Button>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 11. antibiogram-lab ───────────────────────── */

const ABGM_AGENTS: { agent: string; seed: number; pS: number }[] = [
  { agent: 'Ampicillin', seed: 11, pS: 0.42 },
  { agent: 'Amoxicillin-clavulanate', seed: 23, pS: 0.78 },
  { agent: 'Ceftriaxone', seed: 37, pS: 0.91 },
  { agent: 'Ciprofloxacin', seed: 53, pS: 0.72 },
  { agent: 'Nitrofurantoin', seed: 71, pS: 0.96 },
];

function AntibiogramLab() {
  const [n, setN] = useState(120);
  const [dedupe, setDedupe] = useState(true);
  const [excludeSurveillance, setExcludeSurveillance] = useState(true);
  const [countIwithS, setCountIwithS] = useState(true);
  const [minIsolates, setMinIsolates] = useState(30);
  const rows = useMemo(
    () => ABGM_AGENTS.map((a) => {
      const stream = isolateStream(a.seed, n, 'Escherichia coli', a.pS);
      return { agent: a.agent, res: antibiogram(stream, { dedupe, excludeSurveillance, countIwithS, minIsolates }) };
    }),
    [n, dedupe, excludeSurveillance, countIwithS, minIsolates],
  );

  return (
    <Frame id="antibiogram-lab" title="Cumulative antibiogram bench" sub="Escherichia coli, urine isolates for one calendar year. Switch each rule on and off and watch the published numbers move." src={['as-abgm-spec', 'as-peds-abgm']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Isolates collected this year" value={n} min={10} max={300} step={10} onChange={setN} />
        <Slider label="Minimum isolates before publishing a cell" value={minIsolates} min={5} max={60} step={5} onChange={setMinIsolates} hint="The specification sets more than 30" />
        <Toggle label="First isolate per patient per annum" on={dedupe} onChange={setDedupe} hint="Deduplication" />
        <Toggle label="Exclude surveillance isolates" on={excludeSurveillance} onChange={setExcludeSurveillance} />
        <Toggle label="Count susceptible-increased-exposure with S" on={countIwithS} onChange={setCountIwithS} hint="EUCAST practice; CLSI excludes I and SDD" />
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] text-sm">
          <caption className="mb-1 text-left text-xs text-muted-foreground">Escherichia coli, urine, percentage susceptible</caption>
          <thead><tr className="text-left text-xs text-muted-foreground"><th scope="col" className="py-1">Agent</th><th scope="col">n</th><th scope="col">%S</th><th scope="col">Published?</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.agent} className="border-t">
                <th scope="row" className="py-1 pr-2 text-left font-medium">{r.agent}</th>
                <td className="tabular-nums">{r.res.n}</td>
                <td className="tabular-nums font-semibold">{r.res.reportable ? `${r.res.percent}%` : '—'}</td>
                <td>
                  <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: r.res.reportable ? 'hsl(150 70% 45% / .15)' : 'hsl(45 80% 50% / .18)', color: r.res.reportable ? 'hsl(150 60% 30%)' : 'hsl(35 70% 32%)' }}>
                    {r.res.reportable ? 'yes' : 'too few isolates'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <svg viewBox="0 0 320 110" className="mt-3 h-auto w-full" role="img" aria-label="Percentage susceptible by agent, with the published figures as bars">
        {rows.map((r, i) => {
          const x = 10 + i * 62;
          const h = r.res.reportable ? (r.res.percent / 100) * 72 : 0;
          return (
            <g key={r.agent}>
              <rect x={x} y={82 - h} width={40} height={h} rx={3} fill={r.res.percent >= 80 ? 'hsl(150 60% 45% / .8)' : r.res.percent >= 60 ? 'hsl(45 75% 50% / .8)' : 'hsl(352 65% 55% / .8)'} />
              <text x={x + 20} y={78 - h} fontSize={8} textAnchor="middle" fill="currentColor" fontWeight={700}>{r.res.reportable ? `${r.res.percent}%` : 'n/a'}</text>
              <text x={x + 20} y={94} fontSize={7} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{r.agent.split('-')[0].slice(0, 10)}</text>
            </g>
          );
        })}
        <line x1={6} x2={314} y1={82} y2={82} stroke="currentColor" strokeOpacity={0.4} />
        <text x={6} y={106} fontSize={7.5} fill="currentColor" className="text-muted-foreground">Bars show the published percentage; a cell below the minimum isolate count publishes nothing.</text>
      </svg>

      <div className="mt-2 space-y-2" aria-live="polite">
        <Verdict tone={dedupe && excludeSurveillance ? 'ok' : 'warn'} title={dedupe && excludeSurveillance ? 'The table follows the specification' : 'A rule is switched off, so the table is biased'}>
          {dedupe
            ? excludeSurveillance
              ? `Counting the first isolate per patient per annum dropped ${rows[0].res.dropped.duplicates} duplicate isolates and ${rows[0].res.dropped.surveillance} surveillance isolates from the ampicillin cell.`
              : 'Surveillance isolates are in the table. They were collected to find carriage, not to diagnose infection, and they pull the percentages toward the resistant end.'
            : 'Without deduplication the table is weighted toward the patients sampled most often, who tend to carry persistent resistant organisms, so susceptibility reads lower than the population it describes.'}
        </Verdict>
        <div className="rounded-xl bg-muted/60 p-2.5 text-sm">{rows[0].res.note}</div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 12. cascade-sim ───────────────────────── */

function CascadeSim() {
  const [cascade, setCascade] = useState(true);
  const [narrowWorks, setNarrowWorks] = useState(0.75);
  const reports = 20;
  const stream = useMemo(() => isolateStream(91, reports, 'Escherichia coli', narrowWorks), [narrowWorks]);
  const run = cascadeRun(stream, cascade ? narrowWorks : 0);
  const firstSeen = stream.map((r) => (cascade ? (r.cat === 0 ? 'narrow' : 'broad') : 'broad'));

  return (
    <Frame id="cascade-sim" title="Cascade simulator: twenty reports" sub="Set how often the narrow agents work, then see what the clinician sees first and how many reserve results were released." src={['as-nudge', 'as-cascade']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Cascade reporting on" on={cascade} onChange={setCascade} hint="Reserve agents released only when the narrow agents are resistant" />
        <Slider label="Isolates where a narrow agent works" value={Math.round(narrowWorks * 100)} min={20} max={95} step={5} unit="%" onChange={(v) => setNarrowWorks(v / 100)} />
      </div>

      <div className="mt-3 grid grid-cols-10 gap-1" role="img" aria-label={`Twenty reports: ${run.released} released a reserve agent, ${run.held} did not`}>
        {firstSeen.map((f, i) => (
          <div key={i} className="aspect-square rounded-md border text-[9px] font-bold leading-none"
            style={{ background: f === 'narrow' ? 'hsl(150 60% 45% / .18)' : 'hsl(352 65% 55% / .18)', borderColor: f === 'narrow' ? 'hsl(150 50% 45% / .5)' : 'hsl(352 55% 55% / .5)' }}>
            <span className="flex h-full items-center justify-center" style={{ color: f === 'narrow' ? 'hsl(150 60% 28%)' : 'hsl(352 60% 38%)' }}>{f === 'narrow' ? 'N' : 'B'}</span>
          </div>
        ))}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">N = the clinician saw a narrow agent first. B = a reserve agent was on the report.</div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Reserve results released" value={run.released} tone={run.released > 10 ? 'hsl(352 65% 45%)' : 'hsl(150 60% 35%)'} />
        <Stat label="Reserve results held" value={run.held} />
        <Stat label="Held" value={`${run.percentHeld}%`} />
      </div>

      <div className="mt-3 space-y-2">
        <Verdict tone={cascade ? 'ok' : 'warn'} title={cascade ? 'Cascade on: the narrowest effective agent is what gets seen' : 'Cascade off: every reserve result goes out on every report'}>
          {cascade
            ? `With the narrow agents working in ${Math.round(narrowWorks * 100)}% of isolates, ${run.held} of ${reports} reports carry no reserve agent at all, and the clinician reads the narrow result first.`
            : 'Releasing every tested agent on every report puts the broadest drug in front of the prescriber at the same moment as the narrowest, and the broad one is often what is chosen.'}
        </Verdict>
        <div className="rounded-xl bg-muted/60 p-2.5 text-sm">
          A scoping review of selective susceptibility reporting found 15 studies, of which 12 reported an overall benefit in antimicrobial use, most of them by changing the default agents shown on the report. In one hospital series, restrictive plus cascade reporting moved reported <i>Proteus mirabilis</i> susceptibility to third-generation cephalosporins from 48% to 92% and to piperacillin-tazobactam from 10% to 98%, and hospital-acquired <i>Clostridioides difficile</i> infection fell from 0.11 to 0.07 per 1000 patient days. The antibiogram has to be built from what was tested, not from what was released, or the cascade writes itself into the table.
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── registry ───────────────────────── */

export const TOOLS_AST: Record<string, () => ReactElement> = {
  'mic-panel': () => <MicPanel />,
  'gradient-strip': () => <GradientStrip />,
  'zone-lab': () => <ZoneLab />,
  'breakpoint-why': () => <BreakpointWhy />,
  'mech-lab': () => <MechLab />,
  'pattern-reader': () => <PatternReader />,
  'd-test-plate': () => <DTestPlate />,
  'carbapenem-workup': () => <CarbapenemWorkup />,
  'report-builder': () => <ReportBuilder />,
  'verify-check': () => <VerifyCheck />,
  'antibiogram-lab': () => <AntibiogramLab />,
  'cascade-sim': () => <CascadeSim />,
};
