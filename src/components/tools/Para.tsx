/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_PARA alongside the tool components. */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Sorter, Tree } from './Kit';
import { cn } from '@/lib/utils';
import * as P from '@/lib/clinical/para';
import { Frame, Stat } from './Frame';

const INK = 'hsl(215 25% 30%)';
const PINK = 'hsl(325 65% 52%)';
const ROSE = 'hsl(345 70% 50%)';
const VIOLET = 'hsl(280 55% 48%)';
const BLUE = 'hsl(210 70% 45%)';
const TEAL = 'hsl(180 45% 38%)';
const AMBER = 'hsl(38 85% 45%)';
const GREEN = 'hsl(145 55% 38%)';

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-1 last:border-0">
      <span className="text-xs text-muted-foreground">{k}</span>
      <span className="text-right text-sm font-medium">{v}</span>
    </div>
  );
}

/** Labelled scale bar, so any drawn field can be measured. */
function ScaleBar({ x, y, um, pxPerUm }: { x: number; y: number; um: number; pxPerUm: number }) {
  const w = P.umToPx(um, pxPerUm);
  return (
    <g className="text-muted-foreground">
      <line x1={x} x2={x + w} y1={y} y2={y} stroke="currentColor" strokeWidth={1.6} />
      <line x1={x} x2={x} y1={y - 3} y2={y + 3} stroke="currentColor" strokeWidth={1.6} />
      <line x1={x + w} x2={x + w} y1={y - 3} y2={y + 3} stroke="currentColor" strokeWidth={1.6} />
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fontSize={8} fill="currentColor">{um} µm</text>
    </g>
  );
}

/* ═══════════════════════════ 1. egg-ruler ═══════════════════════════ */

/** The drawn specimen: every shape is built from its real length and width in µm. */
function EggArt({ e, lenUm, widUm, pxPerUm, cx, cy }: { e: P.EggSpec; lenUm: number; widUm: number; pxPerUm: number; cx: number; cy: number }) {
  const L = P.umToPx(lenUm, pxPerUm);
  const W = P.umToPx(widUm, pxPerUm);
  const rx = L / 2;
  const ry = W / 2;
  const shell = Math.max(1, Math.min(3, W * 0.09));
  const bits: ReactNode[] = [];

  if (e.shape === 'larva') {
    // sinuous worm: anterior at the left, buccal canal and genital primordium marked
    const amp = Math.max(3, W * 0.9);
    const seg = L / 6;
    const d = `M${cx - rx},${cy} q${seg / 2},${-amp} ${seg},0 q${seg / 2},${amp} ${seg},0 q${seg / 2},${-amp} ${seg},0 q${seg / 2},${amp} ${seg},0 q${seg / 2},${-amp} ${seg},0 q${seg / 2},${amp} ${seg},0`;
    const buccal = e.key === 'strongy' ? L * 0.04 : L * 0.12;
    bits.push(<path key="body" d={d} fill="none" stroke={INK} strokeWidth={Math.max(2.5, W * 0.55)} strokeLinecap="round" opacity={0.85} />);
    bits.push(<path key="body2" d={d} fill="none" stroke={PINK} strokeWidth={Math.max(1, W * 0.2)} strokeLinecap="round" opacity={0.6} />);
    bits.push(<line key="buc" x1={cx - rx + 1} x2={cx - rx + 1 + buccal} y1={cy} y2={cy} stroke={ROSE} strokeWidth={2.4} />);
    bits.push(<circle key="gp" cx={cx + (e.key === 'strongy' ? 0 : rx * 0.1)} cy={cy + amp * 0.1} r={e.key === 'strongy' ? Math.max(2.5, W * 0.45) : Math.max(1.2, W * 0.18)} fill={VIOLET} opacity={0.85} />);
    return <g>{bits}</g>;
  }

  if (e.shape === 'barrel') {
    const plug = Math.max(2, W * 0.26);
    bits.push(
      <path
        key="b"
        d={`M${cx - rx + plug},${cy - ry} q${-plug * 1.3},${ry} 0,${W} L${cx + rx - plug},${cy + ry} q${plug * 1.3},${-ry} 0,${-W} Z`}
        fill="hsl(38 60% 72% / 0.35)" stroke={INK} strokeWidth={shell}
      />,
    );
    bits.push(<rect key="p1" x={cx - rx} y={cy - plug * 0.7} width={plug} height={plug * 1.4} rx={1} fill="hsl(0 0% 100% / 0.9)" stroke={INK} strokeWidth={0.8} />);
    bits.push(<rect key="p2" x={cx + rx - plug} y={cy - plug * 0.7} width={plug} height={plug * 1.4} rx={1} fill="hsl(0 0% 100% / 0.9)" stroke={INK} strokeWidth={0.8} />);
    return <g>{bits}</g>;
  }

  // the base shell for every oval, ellipse and round egg
  if (e.feature === 'flattened') {
    bits.push(
      <path key="sh" d={`M${cx - rx},${cy} a${rx},${ry} 0 0 1 ${L},0 l0,${ry * 0.1} l${-L},0 Z`} fill="hsl(200 40% 85% / 0.35)" stroke={INK} strokeWidth={shell} />,
    );
    bits.push(<path key="lv" d={`M${cx - rx * 0.6},${cy - ry * 0.3} q${rx * 0.6},${-ry * 0.5} ${rx * 1.2},0`} fill="none" stroke={VIOLET} strokeWidth={1.6} />);
  } else {
    bits.push(<ellipse key="sh" cx={cx} cy={cy} rx={rx} ry={ry} fill="hsl(38 55% 78% / 0.3)" stroke={INK} strokeWidth={shell} />);
  }

  if (e.feature === 'mammillated') {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      bits.push(<circle key={`m${i}`} cx={cx + Math.cos(a) * rx} cy={cy + Math.sin(a) * ry} r={Math.max(1.2, W * 0.07)} fill={AMBER} opacity={0.85} />);
    }
    bits.push(<ellipse key="in" cx={cx} cy={cy} rx={rx * 0.7} ry={ry * 0.7} fill="hsl(38 40% 60% / 0.5)" stroke="none" />);
  }
  if (e.feature === 'decorticate') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      bits.push(<circle key={`g${i}`} cx={cx + Math.cos(a) * rx * 0.45} cy={cy + Math.sin(a) * ry * 0.45} r={Math.max(1.4, W * 0.1)} fill={AMBER} opacity={0.5} />);
    }
  }
  if (e.feature === 'thin-smooth') {
    for (let i = 0; i < 4; i++) {
      bits.push(<circle key={`c${i}`} cx={cx + (i % 2 ? rx * 0.3 : -rx * 0.3)} cy={cy + (i < 2 ? -ry * 0.3 : ry * 0.3)} r={Math.max(2, W * 0.22)} fill="hsl(200 35% 70% / 0.8)" stroke={INK} strokeWidth={0.6} />);
    }
  }
  if (e.feature === 'striated') {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      bits.push(<line key={`s${i}`} x1={cx + Math.cos(a) * rx * 0.82} y1={cy + Math.sin(a) * ry * 0.82} x2={cx + Math.cos(a) * rx} y2={cy + Math.sin(a) * ry} stroke={INK} strokeWidth={0.9} opacity={0.8} />);
    }
    bits.push(<circle key="onc" cx={cx} cy={cy} r={Math.min(rx, ry) * 0.6} fill="hsl(280 40% 70% / 0.5)" stroke={VIOLET} strokeWidth={0.8} />);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bits.push(<line key={`h${i}`} x1={cx} y1={cy} x2={cx + Math.cos(a) * Math.min(rx, ry) * 0.5} y2={cy + Math.sin(a) * Math.min(rx, ry) * 0.5} stroke={ROSE} strokeWidth={1} />);
    }
  }
  if (e.feature === 'filaments') {
    bits.push(<circle key="onc" cx={cx} cy={cy} r={Math.min(rx, ry) * 0.5} fill="hsl(280 40% 70% / 0.5)" stroke={VIOLET} strokeWidth={0.8} />);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const r0 = Math.min(rx, ry) * 0.5;
      bits.push(
        <path key={`f${i}`} d={`M${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} q${Math.cos(a + 0.8) * rx * 0.35},${Math.sin(a + 0.8) * ry * 0.35} ${Math.cos(a) * (rx - r0) * 0.95},${Math.sin(a) * (ry - r0) * 0.95}`} fill="none" stroke={TEAL} strokeWidth={1.1} />,
      );
    }
  }
  if (e.feature === 'lateral-spine') {
    bits.push(<path key="sp" d={`M${cx + rx * 0.35},${cy + ry * 0.85} l${rx * 0.22},${ry * 0.75} l${-rx * 0.1},${-ry * 0.95} Z`} fill={ROSE} stroke={ROSE} strokeWidth={0.6} />);
  }
  if (e.feature === 'small-spine') {
    bits.push(<path key="sp" d={`M${cx + rx * 0.45},${cy + ry * 0.88} l${rx * 0.1},${ry * 0.3} l${-rx * 0.05},${-ry * 0.34} Z`} fill={ROSE} stroke={ROSE} strokeWidth={0.5} />);
  }
  if (e.feature === 'terminal-spine') {
    bits.push(<path key="sp" d={`M${cx + rx * 0.96},${cy - ry * 0.22} l${rx * 0.28},${ry * 0.22} l${-rx * 0.28},${ry * 0.22} Z`} fill={ROSE} stroke={ROSE} strokeWidth={0.6} />);
  }
  if (e.feature.startsWith('operculum')) {
    bits.push(<line key="op" x1={cx - rx * 0.78} y1={cy - ry * 0.62} x2={cx - rx * 0.78} y2={cy + ry * 0.62} stroke={BLUE} strokeWidth={1.8} />);
    if (e.feature === 'operculum-shoulders') {
      bits.push(<path key="sh2" d={`M${cx - rx * 0.78},${cy - ry * 0.62} l${rx * 0.12},${-ry * 0.22} M${cx - rx * 0.78},${cy + ry * 0.62} l${rx * 0.12},${ry * 0.22}`} fill="none" stroke={BLUE} strokeWidth={1.4} />);
    }
    if (e.feature !== 'operculum-plain') bits.push(<circle key="kn" cx={cx + rx * 0.97} cy={cy} r={Math.max(1.2, W * 0.07)} fill={BLUE} />);
    else bits.push(<circle key="kn" cx={cx + rx * 0.97} cy={cy} r={Math.max(1, W * 0.045)} fill={BLUE} opacity={0.6} />);
  }
  return <g>{bits}</g>;
}

const MAGS: { v: string; l: string; px: number }[] = [
  { v: 'lo', l: 'Low (x100)', px: 0.9 },
  { v: 'mid', l: 'High dry (x400)', px: 1.9 },
  { v: 'hi', l: 'Oil (x1000)', px: 3.6 },
];

function EggRuler() {
  const [idx, setIdx] = useState(4);
  const [mag, setMag] = useState('mid');
  const [caliper, setCaliper] = useState(50);
  const [checked, setChecked] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [seed, setSeed] = useState(3);

  const e = P.EGGS[idx];
  const lenUm = useMemo(() => {
    const r = P.rand(seed * 31 + idx);
    return Math.round(e.len[0] + r() * (e.len[1] - e.len[0]));
  }, [e, idx, seed]);
  const widUm = useMemo(() => {
    const r = P.rand(seed * 77 + idx);
    r();
    return Math.round(e.wid[0] + r() * (e.wid[1] - e.wid[0]));
  }, [e, idx, seed]);

  const basePx = MAGS.find((m) => m.v === mag)?.px ?? 1.9;
  const pxPerUm = Math.min(basePx, 300 / Math.max(1, lenUm));
  const err = Math.abs(caliper - lenUm);
  const tol = Math.max(3, lenUm * 0.1);
  const cands = P.eggCandidates(caliper, widUm, e.feature);
  const fieldUm = Math.round(360 / pxPerUm);

  const pick = (i: number) => { setIdx(i); setChecked(false); setCaliper(Math.round((P.EGGS[i].len[0] + P.EGGS[i].len[1]) / 4)); };

  return (
    <Frame id="egg-ruler" title="Egg and larva ruler" sub="Drawn to scale in µm. Set the caliper to the specimen, then read the species off the measurement and the shell." src={['pa-dpdx', 'pa-dpdx-schisto', 'pa-dpdx-strongy']}>
      <div className="flex flex-wrap gap-2">
        <Segmented value={mag} options={MAGS.map((m) => ({ v: m.v, l: m.l }))} onChange={setMag} label="Objective" />
        <Toggle label="Quiz mode" on={quiz} onChange={(v) => { setQuiz(v); setChecked(false); }} hint="Hide the name until the caliper is checked" />
      </div>

      <div className="mt-3 rounded-xl border bg-muted/30 p-2">
        <svg viewBox="0 0 360 210" className="h-auto w-full" role="img" aria-label={`Drawn specimen, ${quiz && !checked ? 'unknown' : e.name}, ${lenUm} by ${widUm} micrometres`}>
          <rect x={0} y={0} width={360} height={210} fill="hsl(50 30% 96% / 0.5)" />
          {/* caliper: the on-screen micrometer */}
          <g>
            <line x1={180 - P.umToPx(caliper, pxPerUm) / 2} x2={180 + P.umToPx(caliper, pxPerUm) / 2} y1={34} y2={34} stroke={PINK} strokeWidth={2} />
            <line x1={180 - P.umToPx(caliper, pxPerUm) / 2} x2={180 - P.umToPx(caliper, pxPerUm) / 2} y1={24} y2={44} stroke={PINK} strokeWidth={2} />
            <line x1={180 + P.umToPx(caliper, pxPerUm) / 2} x2={180 + P.umToPx(caliper, pxPerUm) / 2} y1={24} y2={44} stroke={PINK} strokeWidth={2} />
            <text x={180} y={18} textAnchor="middle" fontSize={10} fill={PINK} fontWeight={600}>caliper {caliper} µm</text>
          </g>
          <EggArt e={e} lenUm={lenUm} widUm={widUm} pxPerUm={pxPerUm} cx={180} cy={120} />
          <ScaleBar x={16} y={196} um={pxPerUm > 2 ? 10 : pxPerUm > 1.2 ? 50 : 100} pxPerUm={pxPerUm} />
          <text x={344} y={196} textAnchor="end" fontSize={8} className="text-muted-foreground" fill="currentColor">field {fieldUm} µm wide</text>
        </svg>
      </div>

      <div className="mt-3">
        <Slider label="Caliper length" value={caliper} min={5} max={400} step={1} unit=" µm" onChange={(v) => { setCaliper(v); setChecked(false); }} accent={PINK} hint="Match the pink caliper to the long axis of the specimen" />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={() => setChecked(true)}>Check the measurement</Button>
        <Button variant="outline" onClick={() => { setSeed((s) => s + 1); setChecked(false); }}><Shuffle className="h-4 w-4" />New specimen</Button>
        <Button variant="ghost" onClick={() => { setCaliper(50); setChecked(false); }}><RotateCcw className="h-4 w-4" />Reset caliper</Button>
      </div>

      <div className="mt-3" aria-live="polite">
        {checked ? (
          <Verdict tone={err <= tol ? 'ok' : 'warn'} title={err <= tol ? `Within tolerance: true length ${lenUm} µm` : `Off by ${Math.round(err)} µm: true length ${lenUm} µm`}>
            <div className="space-y-1">
              <div><span className="font-semibold">{e.name}</span>, {lenUm} x {widUm} µm (published range {e.len[0]} to {e.len[1]} x {e.wid[0]} to {e.wid[1]} µm).</div>
              <div>{e.tell}</div>
              <div><span className="text-muted-foreground">Specimen: </span>{e.specimen}</div>
              <div className="text-xs text-muted-foreground">
                At your caliper reading of {caliper} µm with this shell, the size bands that fit are: {cands.length ? cands.map((c) => c.name).join('; ') : 'none, so the reading is outside every published range'}.
              </div>
            </div>
          </Verdict>
        ) : (
          <Verdict tone="info" title={quiz ? 'Unknown specimen' : e.name}>
            {quiz ? 'Measure the long axis with the caliper, read the shell, then check.' : `${e.tell} Published range ${e.len[0]} to ${e.len[1]} x ${e.wid[0]} to ${e.wid[1]} µm.`}
          </Verdict>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3">
        {P.EGGS.map((x, i) => (
          <button
            key={x.key}
            type="button"
            onClick={() => pick(i)}
            aria-pressed={i === idx}
            className={cn('rounded-lg border px-2 py-1 text-left text-[11px] leading-tight', i === idx ? 'border-primary bg-primary/10 font-semibold' : 'hover:bg-muted')}
          >
            {quiz ? `Specimen ${i + 1}` : x.name.split(',')[0]}
            <span className="block text-[10px] text-muted-foreground">{x.len[0]} to {x.len[1]} µm</span>
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 2. protozoa-cyst ═══════════════════════════ */

function CystArt({ c, lenUm, pxPerUm, cx, cy, nuclei }: { c: P.CystSpec; lenUm: number; pxPerUm: number; cx: number; cy: number; nuclei: number }) {
  const r = P.umToPx(lenUm, pxPerUm) / 2;
  const bits: ReactNode[] = [];
  const isTroph = c.stage === 'troph';
  const wall = c.stage === 'oocyst' ? 2.2 : 1.6;

  if (c.key === 'giardia-troph') {
    bits.push(<path key="b" d={`M${cx},${cy - r} q${r * 0.85},${r * 0.6} 0,${r * 2} q${-r * 0.85},${-r * 0.6} 0,${-r * 2}`} fill="hsl(200 45% 80% / 0.45)" stroke={INK} strokeWidth={wall} />);
    bits.push(<ellipse key="d" cx={cx} cy={cy - r * 0.25} rx={r * 0.5} ry={r * 0.42} fill="none" stroke={BLUE} strokeWidth={1.2} strokeDasharray="3 2" />);
    for (let i = 0; i < 2; i++) bits.push(<circle key={`n${i}`} cx={cx + (i ? r * 0.26 : -r * 0.26)} cy={cy - r * 0.3} r={r * 0.17} fill="hsl(280 45% 60% / 0.85)" />);
    for (let i = 0; i < 4; i++) bits.push(<line key={`f${i}`} x1={cx + (i % 2 ? 2 : -2)} y1={cy + r * 0.5} x2={cx + (i % 2 ? r * 0.5 : -r * 0.5)} y2={cy + r * 1.25} stroke={TEAL} strokeWidth={1} />);
    return <g>{bits}</g>;
  }
  if (c.key === 'blastocystis') {
    bits.push(<circle key="o" cx={cx} cy={cy} r={r} fill="hsl(50 60% 85% / 0.5)" stroke={INK} strokeWidth={wall} />);
    bits.push(<circle key="v" cx={cx} cy={cy} r={r * 0.78} fill="hsl(200 20% 97%)" stroke={BLUE} strokeWidth={1} />);
    for (let i = 0; i < Math.min(6, nuclei); i++) {
      const a = (i / Math.min(6, nuclei)) * Math.PI * 2;
      bits.push(<circle key={`n${i}`} cx={cx + Math.cos(a) * r * 0.88} cy={cy + Math.sin(a) * r * 0.88} r={r * 0.1} fill={VIOLET} />);
    }
    return <g>{bits}</g>;
  }
  if (c.stage === 'spore') {
    bits.push(<ellipse key="s" cx={cx} cy={cy} rx={r} ry={r * 0.62} fill="hsl(330 60% 80% / 0.7)" stroke={ROSE} strokeWidth={wall} />);
    bits.push(<line key="band" x1={cx - r * 0.6} y1={cy} x2={cx + r * 0.6} y2={cy} stroke={ROSE} strokeWidth={Math.max(1.4, r * 0.22)} />);
    return <g>{bits}</g>;
  }
  if (c.stage === 'oocyst') {
    const ry = c.key === 'cystoisospora' ? r * 0.55 : r;
    bits.push(<ellipse key="o" cx={cx} cy={cy} rx={r} ry={ry} fill="hsl(0 70% 72% / 0.75)" stroke={ROSE} strokeWidth={wall} />);
    if (c.key === 'crypto') for (let i = 0; i < 4; i++) bits.push(<path key={`sz${i}`} d={`M${cx - r * 0.5 + i * r * 0.3},${cy - ry * 0.5} q${r * 0.12},${ry * 0.5} 0,${ry}`} fill="none" stroke="hsl(0 0% 100%)" strokeWidth={1} />);
    if (c.key === 'cystoisospora') { bits.push(<circle key="sb1" cx={cx - r * 0.42} cy={cy} r={ry * 0.55} fill="hsl(0 0% 100% / 0.55)" stroke={ROSE} strokeWidth={0.8} />); bits.push(<circle key="sb2" cx={cx + r * 0.42} cy={cy} r={ry * 0.55} fill="hsl(0 0% 100% / 0.55)" stroke={ROSE} strokeWidth={0.8} />); }
    if (c.key === 'cyclospora') bits.push(<circle key="mor" cx={cx} cy={cy} r={r * 0.55} fill="hsl(0 0% 100% / 0.4)" stroke={ROSE} strokeWidth={0.8} strokeDasharray="2 2" />);
    return <g>{bits}</g>;
  }

  // amoebic cyst or trophozoite: wall, nuclei with karyosome and peripheral chromatin
  const ry = isTroph ? r * 0.92 : r;
  bits.push(<circle key="w" cx={cx} cy={cy} r={r} fill="hsl(150 25% 88% / 0.55)" stroke={INK} strokeWidth={wall} />);
  if (isTroph) bits.push(<path key="pseud" d={`M${cx - r},${cy} q${-r * 0.3},${-r * 0.35} ${r * 0.12},${-r * 0.5}`} fill="none" stroke={INK} strokeWidth={1.2} />);
  const n = Math.max(1, Math.min(nuclei, 8));
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? 0 : (i / n) * Math.PI * 2;
    const dist = n === 1 ? 0 : ry * 0.5;
    const nx = cx + Math.cos(a) * dist;
    const ny = cy + Math.sin(a) * dist;
    const nr = Math.max(2.5, r * (n > 4 ? 0.17 : 0.24));
    bits.push(<circle key={`nu${i}`} cx={nx} cy={ny} r={nr} fill="hsl(0 0% 100% / 0.8)" stroke={VIOLET} strokeWidth={c.chromatin === 'none' ? 0.6 : c.chromatin === 'coarse-irregular' ? 2.2 : 1.3} strokeDasharray={c.chromatin === 'coarse-irregular' ? '2 1.5' : undefined} />);
    const kr = c.karyosome.startsWith('Large') ? nr * 0.52 : nr * 0.26;
    const koff = c.karyosome.includes('eccentric') ? nr * 0.4 : 0;
    if (c.karyosome.startsWith('Fragmented')) {
      for (let g = 0; g < 4; g++) bits.push(<circle key={`k${i}-${g}`} cx={nx + Math.cos((g / 4) * 6.283) * nr * 0.4} cy={ny + Math.sin((g / 4) * 6.283) * nr * 0.4} r={nr * 0.16} fill={VIOLET} />);
    } else {
      bits.push(<circle key={`k${i}`} cx={nx + koff} cy={ny} r={kr} fill={VIOLET} />);
    }
  }
  if (c.key === 'eh-cyst') bits.push(<rect key="cb" x={cx - r * 0.55} y={cy + r * 0.45} width={r * 1.1} height={r * 0.22} rx={r * 0.11} fill={TEAL} opacity={0.85} />);
  if (c.key === 'ec-cyst') bits.push(<path key="cb" d={`M${cx - r * 0.6},${cy + r * 0.5} l${r * 1.2},${-r * 0.06} l${-r * 0.1},${r * 0.26} Z`} fill={TEAL} opacity={0.85} />);
  if (c.key === 'iodamoeba') bits.push(<circle key="gly" cx={cx + r * 0.35} cy={cy + r * 0.3} r={r * 0.42} fill="hsl(25 70% 45% / 0.55)" stroke="hsl(25 70% 35%)" strokeWidth={0.8} />);
  if (c.key === 'eh-troph') for (let i = 0; i < 3; i++) bits.push(<circle key={`rbc${i}`} cx={cx + (i - 1) * r * 0.42} cy={cy + r * 0.45} r={r * 0.16} fill="hsl(0 65% 55% / 0.75)" />);
  return <g>{bits}</g>;
}

const AMOEBAE = ['eh-cyst', 'ec-cyst', 'ehart-cyst', 'enana-cyst', 'iodamoeba', 'eh-troph', 'dientamoeba'];

function ProtozoaCyst() {
  const [a, setA] = useState('eh-cyst');
  const [b, setB] = useState('ec-cyst');
  const [nuc, setNuc] = useState(4);
  const [compare, setCompare] = useState(true);

  const ca = P.CYSTS.find((c) => c.key === a) ?? P.CYSTS[0];
  const cb = P.CYSTS.find((c) => c.key === b) ?? P.CYSTS[1];
  const lenA = (ca.len[0] + ca.len[1]) / 2;
  const lenB = (cb.len[0] + cb.len[1]) / 2;
  const pxPerUm = 5.2;
  const nucA = Math.max(ca.nuclei[0], Math.min(ca.nuclei[1], nuc));
  const nucB = Math.max(cb.nuclei[0], Math.min(cb.nuclei[1], nuc));
  const ambiguous = a.startsWith('eh-') || b.startsWith('eh-');

  const opts = P.CYSTS.map((c) => ({ v: c.key, l: c.name.replace(/ (cyst|trophozoite|oocyst|form).*$/, '') }));

  return (
    <Frame id="protozoa-cyst" title="Cyst and trophozoite comparator" sub="Nuclei, karyosome and peripheral chromatin, drawn to scale at one magnification." src={['pa-dpdx-ameba', 'pa-dpdx-intameba', 'pa-dpdx-giardia']}>
      <div className="flex flex-wrap items-center gap-2">
        <Toggle label="Side by side" on={compare} onChange={setCompare} hint="Compare two organisms at the same scale" />
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Left</span>
          <select value={a} onChange={(e) => setA(e.target.value)} className="mt-1 w-full rounded-lg border bg-card px-2 py-1 text-sm" aria-label="Left organism">
            {opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
        </label>
        {compare && (
          <label className="block text-sm">
            <span className="font-medium">Right</span>
            <select value={b} onChange={(e) => setB(e.target.value)} className="mt-1 w-full rounded-lg border bg-card px-2 py-1 text-sm" aria-label="Right organism">
              {opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </label>
        )}
      </div>

      <div className="mt-3 rounded-xl border bg-muted/30 p-2">
        <svg viewBox="0 0 360 180" className="h-auto w-full" role="img" aria-label={compare ? `${ca.name} beside ${cb.name}, drawn to scale` : `${ca.name}, drawn to scale`}>
          <rect x={0} y={0} width={360} height={180} fill="hsl(150 15% 96% / 0.5)" />
          <CystArt c={ca} lenUm={lenA} pxPerUm={pxPerUm} cx={compare ? 100 : 180} cy={85} nuclei={nucA} />
          <text x={compare ? 100 : 180} y={168} textAnchor="middle" fontSize={9} className="text-muted-foreground" fill="currentColor">{Math.round(lenA)} µm, {nucA} nucleus{nucA > 1 ? 'es' : ''}</text>
          {compare && (
            <>
              <line x1={180} x2={180} y1={14} y2={150} stroke="currentColor" strokeOpacity={0.15} />
              <CystArt c={cb} lenUm={lenB} pxPerUm={pxPerUm} cx={262} cy={85} nuclei={nucB} />
              <text x={262} y={168} textAnchor="middle" fontSize={9} className="text-muted-foreground" fill="currentColor">{Math.round(lenB)} µm, {nucB} nucleus{nucB > 1 ? 'es' : ''}</text>
            </>
          )}
          <ScaleBar x={14} y={26} um={10} pxPerUm={pxPerUm} />
        </svg>
      </div>

      <div className="mt-3">
        <Slider label="Nuclei visible in this focal plane" value={nuc} min={1} max={8} onChange={setNuc} accent={VIOLET} hint="Each species has its own nucleus count; the slider is clamped to the published range" />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border p-3">
          <div className="text-sm font-semibold">{ca.name}</div>
          <Row k="Size" v={ca.sizeText ?? `${ca.len[0]} to ${ca.len[1]} µm`} />
          <Row k="Nuclei" v={ca.nuclei[0] === ca.nuclei[1] ? `${ca.nuclei[0]}` : `${ca.nuclei[0]} to ${ca.nuclei[1]}`} />
          <Row k="Peripheral chromatin" v={ca.chromatin === 'na' ? 'Not applicable' : ca.chromatin === 'fine-even' ? 'Fine and evenly distributed' : ca.chromatin === 'coarse-irregular' ? 'Coarse and irregular' : 'None'} />
          <Row k="Karyosome" v={ca.karyosome} />
          <Row k="Stain" v={ca.stain} />
          <p className="mt-2 text-xs text-muted-foreground">{ca.note}</p>
        </div>
        {compare && (
          <div className="rounded-xl border p-3">
            <div className="text-sm font-semibold">{cb.name}</div>
            <Row k="Size" v={cb.sizeText ?? `${cb.len[0]} to ${cb.len[1]} µm`} />
            <Row k="Nuclei" v={cb.nuclei[0] === cb.nuclei[1] ? `${cb.nuclei[0]}` : `${cb.nuclei[0]} to ${cb.nuclei[1]}`} />
            <Row k="Peripheral chromatin" v={cb.chromatin === 'na' ? 'Not applicable' : cb.chromatin === 'fine-even' ? 'Fine and evenly distributed' : cb.chromatin === 'coarse-irregular' ? 'Coarse and irregular' : 'None'} />
            <Row k="Karyosome" v={cb.karyosome} />
            <Row k="Stain" v={cb.stain} />
            <p className="mt-2 text-xs text-muted-foreground">{cb.note}</p>
          </div>
        )}
      </div>

      <div className="mt-3" aria-live="polite">
        {ambiguous ? (
          <Verdict tone="warn" title="Morphology stops here">
            E. histolytica, E. dispar and E. moshkovskii are not distinguishable by morphology, so the report reads &quot;E. histolytica/E. dispar complex&quot; and a stool antigen test or PCR decides whether a pathogen is present. Ingested erythrocytes are classically linked to E. histolytica but may rarely occur with E. dispar, so they are not a reliable criterion.
          </Verdict>
        ) : (
          <Verdict tone="info" title="What separates these two">
            Compare the three things in order: overall size against the micrometer, the nucleus count, then the chromatin pattern. Size alone separates E. hartmanni from the E. histolytica complex; chromatin alone separates Endolimax nana, which has none.
          </Verdict>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {AMOEBAE.map((k) => (
          <button key={k} type="button" onClick={() => setA(k)} className={cn('rounded-lg border px-2 py-1 text-[11px]', a === k ? 'border-primary bg-primary/10 font-semibold' : 'hover:bg-muted')}>
            {P.CYSTS.find((c) => c.key === k)?.name.replace(/ (cyst|trophozoite).*$/, '')}
          </button>
        ))}
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 3. op-workflow ═══════════════════════════ */

type Question = 'watery' | 'dysentery' | 'eos' | 'preimmune' | 'daycare' | 'refugee';
type Travel = 'none' | 'tropical' | 'endemic';
type Host = 'adult' | 'child' | 'immuno';

interface Step { label: string; finds: string; misses: string; days: string; on: boolean }

function OpWorkflow() {
  const [q, setQ] = useState<Question>('eos');
  const [travel, setTravel] = useState<Travel>('tropical');
  const [host, setHost] = useState<Host>('adult');
  const [single, setSingle] = useState(false);

  const plan = useMemo(() => {
    const steps: Step[] = [
      { label: 'Direct wet mount, fresh stool within 30 min', finds: 'Motile trophozoites: Giardia with its falling-leaf motion, amoebae, Dientamoeba', misses: 'Everything in a specimen that has cooled or been fixed; eggs are easy to overlook at this step', days: 'Same shift', on: q === 'dysentery' || q === 'daycare' },
      { label: 'Formalin-ethyl acetate concentration (500 x g for 10 min)', finds: 'Eggs, cysts, oocysts and larvae from a larger volume of stool', misses: 'Dientamoeba, which the procedure destroys; motility', days: '1 day', on: true },
      { label: 'Permanent trichrome stain (PVA or equivalent fixative)', finds: 'Amoeba nuclei, karyosome and chromatin pattern; Dientamoeba', misses: 'Cryptosporidium, Cyclospora, Cystoisospora and microsporidia, which need their own stains', days: '1 day', on: q === 'dysentery' || q === 'refugee' || q === 'eos' || host === 'immuno' },
      { label: 'Modified acid-fast stain', finds: 'Cryptosporidium 4.2 to 5.4 µm, Cyclospora 7.5 to 10 µm, Cystoisospora 25 to 30 µm', misses: 'Microsporidia, which are smaller and need the chromotrope stain', days: '1 day', on: q === 'watery' || q === 'daycare' || host === 'immuno' },
      { label: 'Modified (chromotrope) trichrome for microsporidia', finds: 'Spores 0.8 to 4 µm with an equatorial band', misses: 'Species: that needs electron microscopy or PCR', days: '1 to 2 days', on: host === 'immuno' },
      { label: 'Cellulose tape or adhesive paddle, perianal, morning', finds: 'Enterobius eggs 50 to 60 x 20 to 30 µm, flattened on one side', misses: 'Nothing else: it is a single-purpose specimen', days: 'Same day', on: host === 'child' },
      { label: 'Agar plate culture and Strongyloides serology', finds: 'Strongyloides larvae tracking bacteria across the plate; antibody at 96% sensitivity and 98% specificity', misses: 'Whether the infection is past or current, which serology cannot separate', days: '2 days for the plate, 3 to 7 for serology', on: q === 'preimmune' || q === 'eos' || q === 'refugee' },
      { label: 'Multiplex gastrointestinal panel', finds: 'Cryptosporidium, Cyclospora, Entamoeba histolytica and Giardia in about 1 h, alongside the bacterial and viral targets', misses: 'Every helminth, Strongyloides, Cystoisospora, microsporidia, Blastocystis and Dientamoeba', days: 'Same day', on: q === 'watery' || q === 'daycare' },
    ];
    const specimens = single ? 1 : q === 'preimmune' ? 3 : 2;
    return { steps: steps.filter((s) => s.on), specimens };
  }, [q, host, single]);

  const yieldPct = Math.round(P.cumulativeYield(0.6, plan.specimens) * 100);
  const fixatives = plan.steps.some((s) => s.label.includes('trichrome') && !s.label.includes('chromotrope'))
    ? 'Two vials: 10% formalin (or SAF) for the concentration and a polyvinyl alcohol or mercury-free zinc substitute for the permanent stain.'
    : '10% formalin or SAF for the concentration. Add a permanent-stain vial if an amoeba is a possibility.';

  const report =
    q === 'dysentery'
      ? 'Report the E. histolytica/E. dispar complex, never the species, and add: stool antigen or PCR required to identify E. histolytica.'
      : q === 'preimmune'
        ? 'Report the serology result and the agar plate result together, and telephone any larvae before immunosuppression starts.'
        : q === 'watery'
          ? 'Name the coccidian and its measurement, and say which stain found it. Cryptosporidium and Cyclospora are nationally notifiable.'
          : q === 'refugee'
            ? 'Report each specimen separately with the date and time of collection, and state which methods were performed.'
            : 'Report the organism, the stage, the measurement and the method, and say what was NOT covered by the methods used.';

  return (
    <Frame id="op-workflow" title="Build the stool examination" sub="Choose the question, then see which bench steps answer it, what each one cannot find, and what a single unfixed specimen would have missed." src={['pa-dpdx-stool', 'pa-dpdx-stoolcoll', 'pa-cdc-refugee', 'pa-biofire-gi']}>
      <div className="grid gap-2">
        <Segmented
          value={q}
          onChange={(v) => setQ(v)}
          label="Clinical question"
          options={[
            { v: 'watery', l: 'Watery diarrhoea' },
            { v: 'dysentery', l: 'Bloody dysentery' },
            { v: 'eos', l: 'Eosinophilia and travel' },
            { v: 'preimmune', l: 'Before immunosuppression' },
            { v: 'daycare', l: 'Day-care outbreak' },
            { v: 'refugee', l: 'Refugee screening' },
          ]}
        />
        <Segmented value={travel} onChange={(v) => setTravel(v)} label="Exposure" options={[{ v: 'none', l: 'No travel' }, { v: 'tropical', l: 'Tropical travel' }, { v: 'endemic', l: 'Lived in an endemic area' }]} />
        <Segmented value={host} onChange={(v) => setHost(v)} label="Host" options={[{ v: 'adult', l: 'Immunocompetent adult' }, { v: 'child', l: 'Child' }, { v: 'immuno', l: 'Immunocompromised' }]} />
        <Toggle label="Pretend only one unfixed specimen arrived" on={single} onChange={setSingle} hint="The usual real-world starting point" />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Specimens" value={plan.specimens} tone={plan.specimens < 2 ? ROSE : GREEN} />
        <Stat label="Cumulative yield at 60% each" value={`${yieldPct}%`} tone={yieldPct < 80 ? AMBER : GREEN} />
        <Stat label="Bench steps" value={plan.steps.length} />
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Specimens are collected 12 to 24 h apart under CDC refugee screening guidance, or at intervals of 2 to 3 days under DPDx collection guidance. The yield figure assumes independent shedding at a 60% single-specimen sensitivity: 1 minus 0.4 to the power of {plan.specimens}. {fixatives}
      </p>

      <ol className="mt-3 space-y-2">
        {plan.steps.map((s, i) => (
          <li key={s.label} className="rounded-xl border p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">{i + 1}. {s.label}</span>
              <span className="shrink-0 text-[11px] text-muted-foreground">{s.days}</span>
            </div>
            <div className="mt-1 text-xs"><span className="font-medium text-foreground">Finds: </span><span className="text-muted-foreground">{s.finds}</span></div>
            <div className="text-xs"><span className="font-medium text-foreground">Blind to: </span><span className="text-muted-foreground">{s.misses}</span></div>
          </li>
        ))}
      </ol>

      <div className="mt-3 space-y-2" aria-live="polite">
        {single && (
          <Verdict tone="stop" title="What one unfixed specimen loses">
            Trophozoite motility is gone within minutes to hours, so Giardia and Dientamoeba may be missed outright. One specimen instead of {q === 'preimmune' ? 'three' : 'two'} drops the cumulative yield from {Math.round(P.cumulativeYield(0.6, q === 'preimmune' ? 3 : 2) * 100)}% to 60%. Without a permanent-stain vial there is no trichrome, so amoeba nuclei cannot be read at all.
          </Verdict>
        )}
        {travel === 'none' && q === 'eos' && (
          <Verdict tone="warn" title="Eosinophilia without travel">
            Keep the examination, but widen the differential beyond imported helminths: Strongyloides can persist for decades after exposure, and non-parasitic causes of eosinophilia belong in the differential too.
          </Verdict>
        )}
        <Verdict tone="ok" title="What the report says">{report}</Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 4. stool-test-picker ═══════════════════════════ */

function StoolTestPicker() {
  return (
    <Tree
      id="stool-test-picker"
      title="Which stool test, and what it costs you"
      sub="Symptom, host and exposure decide between microscopy, antigen, a multiplex panel and culture."
      src={['pa-cdc-refugee', 'pa-biofire-gi', 'pa-dpdx-giardia', 'pa-dpdx-strongy']}
      start="symptom"
      nodes={{
        symptom: {
          q: 'What is the clinical question?',
          help: 'The question decides the method; the method decides what can be found.',
          options: [
            { label: 'Acute watery diarrhoea, community or day care', next: 'watery' },
            { label: 'Bloody diarrhoea or suspected amoebiasis', next: 'dysentery' },
            { label: 'Eosinophilia, travel or migration history', next: 'eos' },
            { label: 'Screening before corticosteroids or transplant', next: 'preimmune' },
            { label: 'Diarrhoea starting after hospital day 3', next: 'inpatient' },
          ],
        },
        watery: {
          q: 'Is the patient immunocompromised?',
          options: [
            {
              label: 'No, immunocompetent',
              result: {
                tone: 'ok',
                title: 'Multiplex panel first, microscopy if it is negative and symptoms persist',
                body: 'The panel runs about 22 targets in roughly 1 h and covers Cryptosporidium, Cyclospora, Entamoeba histolytica and Giardia. For Giardia specifically, stool antigen outperforms the ova and parasite examination, so a negative panel plus persistent symptoms goes to antigen or repeat testing, not to a third panel. Cryptosporidium and Cyclospora are nationally notifiable: the laboratory reports them to public health.',
                src: ['pa-biofire-gi', 'pa-cdc-refugee'],
              },
            },
            {
              label: 'Yes, immunocompromised',
              result: {
                tone: 'warn',
                title: 'Panel plus modified acid-fast plus chromotrope trichrome',
                body: 'The panel misses Cystoisospora belli (oocyst 25 to 30 µm) and the microsporidia (spores 0.8 to 4 µm) entirely, and both cause prolonged diarrhoea in this host. Order the modified acid-fast stain and the modified (chromotrope) trichrome by name; they are not part of a routine ova and parasite examination. For Cryptosporidium, immunofluorescence has the greatest sensitivity and specificity, followed closely by enzyme immunoassay.',
                src: ['pa-dpdx-cystoisospora', 'pa-dpdx-microsporidia', 'pa-dpdx-crypto'],
              },
            },
          ],
        },
        dysentery: {
          q: 'Have amoebic trophozoites or cysts already been seen?',
          options: [
            {
              label: 'Yes, amoebae seen on microscopy',
              result: {
                tone: 'warn',
                title: 'Report the complex and add stool antigen or PCR',
                body: 'E. histolytica, E. dispar and E. moshkovskii are morphologically identical, so microscopy can only report the E. histolytica/E. dispar complex. CDC recommends stool antigen when Entamoeba cysts are seen, because most microscopic positives in a non-endemic laboratory are the non-pathogenic species. Antigen kits perform poorly on fixed, frozen and post-treatment specimens.',
                src: ['pa-dpdx-ameba', 'pa-cdc-refugee'],
              },
            },
            {
              label: 'No, nothing seen yet',
              result: {
                tone: 'info',
                title: 'Concentration plus a permanent stain, two specimens, with a panel for the bacterial causes',
                body: 'Bloody diarrhoea needs the bacterial pathogens excluded as well, which the multiplex panel does in the same run. For the parasite question, the permanent trichrome stain is what resolves amoebic nuclei; a formalin-only specimen cannot support it, so collect a second vial.',
                src: ['pa-dpdx-stool', 'pa-biofire-gi'],
              },
            },
          ],
        },
        eos: {
          q: 'What is the exposure history?',
          options: [
            {
              label: 'Travel or residence in a strongyloidiasis-endemic area',
              result: {
                tone: 'stop',
                title: 'Serology, not stool, decides Strongyloides',
                body: 'Stool ova and parasite examination lacks sensitivity for Strongyloides and must not be used to rule it out; more than six specimens may be needed. The CDC filariform-antigen EIA has a sensitivity of 96% and a specificity of 98%, and agar plate culture is the most sensitive stool method. Serology cannot separate past from current infection, so a positive result in someone facing immunosuppression is treated as current.',
                src: ['pa-dpdx-strongy', 'pa-cdc-refugee'],
              },
            },
            {
              label: 'Freshwater contact in Africa or South America',
              result: {
                tone: 'warn',
                title: 'Concentrated stool AND a timed urine',
                body: 'S. mansoni eggs (114 to 180 µm, lateral spine) appear in stool; S. haematobium eggs (110 to 170 µm, terminal spine) appear in urine collected between noon and 3 PM and quantified by membrane filtration. Eggs of every species can also appear in stool, so a negative urine does not exclude haematobium and a negative stool does not exclude the others. Antibody shows only infection at some time.',
                src: ['pa-dpdx-schisto'],
              },
            },
            {
              label: 'No clear exposure',
              result: {
                tone: 'info',
                title: 'Two concentrated specimens with a permanent stain, plus Strongyloides serology',
                body: 'Eosinophilia above 450/µL is a CDC screening trigger for helminth evaluation. The multiplex panel answers none of this: it carries no helminth target at all.',
                src: ['pa-cdc-refugee', 'pa-biofire-gi'],
              },
            },
          ],
        },
        preimmune: {
          q: 'Which test is ordered to clear the patient?',
          options: [
            {
              label: 'Stool ova and parasite examination',
              result: {
                tone: 'stop',
                title: 'Not sufficient, and the consequence is fatal',
                body: 'A negative stool does not exclude Strongyloides. Hyperinfection follows high-dose corticosteroids and untreated mortality can approach 90%, so the screening test is serology, supported by agar plate culture. Telephone a positive result to the prescriber before immunosuppression begins.',
                src: ['pa-dpdx-strongy'],
              },
            },
            {
              label: 'Strongyloides serology with agar plate culture',
              result: {
                tone: 'ok',
                title: 'Correct, and it is a telephone result',
                body: 'Antigen-based EIA at 96% sensitivity and 98% specificity, with agar plate culture as the most sensitive stool method. Serology does not separate past from current infection, which in this setting does not matter: a positive result is acted on.',
                src: ['pa-dpdx-strongy', 'pa-cdc-refugee'],
              },
            },
          ],
        },
        inpatient: {
          q: 'How long has the patient been in hospital?',
          options: [
            {
              label: 'More than 3 days',
              result: {
                tone: 'warn',
                title: 'Test for Clostridioides difficile, not for parasites',
                body: 'Diarrhoea beginning after the third hospital day is almost never a newly acquired parasite, so most laboratories reject ova and parasite requests on those specimens and redirect to C. difficile testing. Exceptions are agreed case by case: an immunocompromised patient, a recent traveller, or a known outbreak.',
                src: ['pa-dpdx-stool'],
              },
            },
            {
              label: 'Admitted within the last 3 days, or an immunocompromised host',
              result: {
                tone: 'info',
                title: 'Parasite testing is reasonable here',
                body: 'Community-onset diarrhoea in a patient admitted within 3 days may still be parasitic, and an immunocompromised host needs the coccidia and microsporidia stains ordered by name whatever the admission day.',
                src: ['pa-dpdx-stool', 'pa-dpdx-microsporidia'],
              },
            },
          ],
        },
      }}
    />
  );
}

/* ═══════════════════════════ 5. malaria-film ═══════════════════════════ */

const FILM_W = 360;
const FILM_H = 250;

function FilmArt({ cells, species, pxPerUm, labels, onPick, picked }: {
  cells: P.FilmCell[]; species: P.Species; pxPerUm: number; labels: boolean; onPick: (i: number) => void; picked: number | null;
}) {
  const look = P.SPECIES[species];
  return (
    <g>
      {cells.map((c, i) => {
        const r = P.umToPx(c.d, pxPerUm) / 2;
        const x = P.umToPx(c.x, pxPerUm);
        const y = P.umToPx(c.y, pxPerUm);
        if (x - r < 0 || x + r > FILM_W || y - r < 0 || y + r > FILM_H - 22) return null;
        const inf = c.stage !== null;
        const bits: ReactNode[] = [];
        // host red cell with central pallor
        bits.push(<circle key="rbc" cx={x} cy={y} r={r} fill="hsl(5 55% 78% / 0.75)" stroke="hsl(5 45% 60%)" strokeWidth={0.6} />);
        bits.push(<circle key="pal" cx={x} cy={y} r={r * 0.42} fill="hsl(25 40% 92% / 0.75)" />);
        if (c.stippled && look.stipple !== 'none') {
          const dots = look.stipple === 'maurer' ? 5 : 11;
          for (let d = 0; d < dots; d++) {
            const a = (d / dots) * Math.PI * 2 + c.wob * 3;
            bits.push(<circle key={`st${d}`} cx={x + Math.cos(a) * r * 0.62} cy={y + Math.sin(a) * r * 0.62} r={look.stipple === 'maurer' ? r * 0.12 : r * 0.07} fill={ROSE} opacity={0.8} />);
          }
        }
        if (inf) {
          const ringR = r * look.ringFrac;
          if (c.stage === 'ring') {
            for (let k = 0; k < c.rings; k++) {
              const off = c.rings === 1 ? 0 : r * 0.42;
              const a = (k / Math.max(1, c.rings)) * Math.PI * 2 + c.wob * 2;
              const rxp = c.applique ? x + Math.cos(a) * (r - ringR * 1.1) : x + Math.cos(a) * off;
              const ryp = c.applique ? y + Math.sin(a) * (r - ringR * 1.1) : y + Math.sin(a) * off;
              bits.push(<circle key={`r${k}`} cx={rxp} cy={ryp} r={ringR} fill="none" stroke={VIOLET} strokeWidth={Math.max(0.9, ringR * 0.45)} />);
              bits.push(<circle key={`d${k}`} cx={rxp + ringR * 0.7} cy={ryp - ringR * 0.5} r={Math.max(0.8, ringR * 0.38)} fill={VIOLET} />);
              if (species === 'knowlesi') bits.push(<circle key={`d2${k}`} cx={rxp - ringR * 0.7} cy={ryp + ringR * 0.5} r={Math.max(0.7, ringR * 0.3)} fill={VIOLET} />);
              if (species === 'babesia') bits.push(<circle key={`v${k}`} cx={rxp} cy={ryp} r={ringR * 0.45} fill="hsl(0 0% 100% / 0.9)" />);
            }
          }
          if (c.stage === 'troph') {
            if (species === 'malariae' || (species === 'knowlesi' && c.wob > 0.5)) {
              bits.push(<rect key="band" x={x - r * 0.82} y={y - r * 0.22} width={r * 1.64} height={r * 0.44} rx={r * 0.1} fill={VIOLET} opacity={0.85} />);
              bits.push(<circle key="pig" cx={x + r * 0.4} cy={y} r={Math.max(0.8, r * 0.13)} fill="hsl(30 60% 20%)" />);
            } else {
              bits.push(<path key="amoeb" d={`M${x - r * 0.6},${y} q${r * 0.3},${-r * 0.7} ${r * 0.7},${-r * 0.1} q${r * 0.45},${r * 0.2} ${r * 0.3},${r * 0.55} q${-r * 0.5},${r * 0.5} ${-r * 1.0},${-r * 0.45} Z`} fill={VIOLET} opacity={0.8} />);
              if (look.pigment) bits.push(<circle key="pig" cx={x + r * 0.15} cy={y + r * 0.2} r={Math.max(0.8, r * 0.12)} fill="hsl(30 60% 20%)" />);
            }
          }
          if (c.stage === 'schizont') {
            for (let m = 0; m < Math.min(c.mero, 24); m++) {
              const a = (m / Math.min(c.mero, 24)) * Math.PI * 2;
              const dist = species === 'malariae' ? r * 0.55 : r * (0.2 + ((m % 3) * 0.18));
              bits.push(<circle key={`m${m}`} cx={x + Math.cos(a) * dist} cy={y + Math.sin(a) * dist} r={Math.max(0.9, r * 0.14)} fill={VIOLET} />);
            }
            if (look.pigment) bits.push(<circle key="pig" cx={x} cy={y} r={Math.max(1, r * 0.17)} fill="hsl(30 60% 20%)" />);
          }
          if (c.stage === 'gametocyte') {
            if (look.gametocyte === 'crescent') {
              bits.push(<path key="gam" d={`M${x - r * 1.05},${y + r * 0.35} q${r * 1.05},${-r * 1.5} ${r * 2.1},${0} q${-r * 1.05},${-r * 0.5} ${-r * 2.1},${0} Z`} fill={VIOLET} opacity={0.88} />);
            } else {
              bits.push(<ellipse key="gam" cx={x} cy={y} rx={r * (look.gametocyte === 'oval' ? 0.8 : 0.72)} ry={r * 0.68} fill={VIOLET} opacity={0.82} />);
              bits.push(<circle key="pig" cx={x} cy={y} r={Math.max(1, r * 0.2)} fill="hsl(30 60% 20%)" />);
            }
          }
          if (c.stage === 'tetrad') {
            for (let m = 0; m < 4; m++) {
              const a = (m / 4) * Math.PI * 2 + Math.PI / 4;
              bits.push(<circle key={`t${m}`} cx={x + Math.cos(a) * r * 0.34} cy={y + Math.sin(a) * r * 0.34} r={r * 0.22} fill="none" stroke={VIOLET} strokeWidth={Math.max(0.9, r * 0.11)} />);
            }
          }
        }
        return (
          <g key={`c${i}`} onClick={() => onPick(i)} style={{ cursor: inf ? 'pointer' : 'default' }} role={inf ? 'button' : undefined} aria-label={inf ? `Infected cell, ${c.stage}` : undefined}>
            {bits}
            {inf && labels && <circle cx={x} cy={y} r={r + 2} fill="none" stroke={PINK} strokeWidth={1.2} strokeDasharray="2 2" />}
            {picked === i && <circle cx={x} cy={y} r={r + 3.5} fill="none" stroke={AMBER} strokeWidth={2} />}
          </g>
        );
      })}
    </g>
  );
}

const STAGE_WORDS: Record<P.Stage, string> = {
  ring: 'Ring (early trophozoite)',
  troph: 'Developing trophozoite',
  schizont: 'Schizont',
  gametocyte: 'Gametocyte',
  tetrad: 'Tetrad (Maltese cross)',
};

function MalariaFilm() {
  const [species, setSpecies] = useState<P.Species>('falciparum');
  const [pct, setPct] = useState(2);
  const [seed, setSeed] = useState(5);
  const [labels, setLabels] = useState(false);
  const [side, setSide] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  const pxPerUm = side ? 1.9 : 2.7;
  const wUm = FILM_W / pxPerUm;
  const hUm = (FILM_H - 24) / pxPerUm;
  const cells = useMemo(() => P.generateFilm(species, pct, seed, wUm, hUm), [species, pct, seed, wUm, hUm]);
  const babCells = useMemo(() => P.generateFilm('babesia', pct, seed + 1, wUm, hUm), [pct, seed, wUm, hUm]);
  const look = P.SPECIES[species];
  const shown = cells.filter((c) => P.umToPx(c.x, pxPerUm) + P.umToPx(c.d, pxPerUm) / 2 <= FILM_W && P.umToPx(c.y, pxPerUm) + P.umToPx(c.d, pxPerUm) / 2 <= FILM_H - 22);
  const infected = shown.filter((c) => c.stage).length;
  const measured = shown.length ? (infected / shown.length) * 100 : 0;
  const pick = picked !== null ? cells[picked] : null;

  return (
    <Frame id="malaria-film" title="Giemsa thin film, drawn to scale" sub="Set the species and the parasitemia, then read the host cell size, the stippling, the ring count and the stages. Tap an infected cell to name it." src={['pa-dpdx-malaria', 'pa-dpdx-babesia', 'pa-benchaid-parasitemia']}>
      <Segmented
        value={species}
        onChange={(v) => { setSpecies(v); setPicked(null); }}
        label="Species on the film"
        options={[
          { v: 'falciparum', l: 'falciparum' },
          { v: 'vivax', l: 'vivax' },
          { v: 'ovale', l: 'ovale' },
          { v: 'malariae', l: 'malariae' },
          { v: 'knowlesi', l: 'knowlesi' },
          { v: 'babesia', l: 'Babesia' },
        ]}
      />
      <div className="mt-2 flex flex-wrap gap-2">
        <Toggle label="Mark the infected cells" on={labels} onChange={setLabels} hint="Count them yourself first" />
        <Toggle label="Babesia beside it" on={side} onChange={setSide} hint="Same parasitemia, same field size" />
      </div>

      <div className="mt-3 rounded-xl border bg-muted/30 p-2">
        <div className={cn('grid gap-2', side ? 'sm:grid-cols-2' : '')}>
          <div>
            <svg viewBox={`0 0 ${FILM_W} ${FILM_H}`} className="h-auto w-full" role="img" aria-label={`Thin film of ${look.name} at ${pct} percent parasitemia`}>
              <rect x={0} y={0} width={FILM_W} height={FILM_H} fill="hsl(220 35% 97%)" />
              <FilmArt cells={cells} species={species} pxPerUm={pxPerUm} labels={labels} onPick={(i) => setPicked(i)} picked={picked} />
              <ScaleBar x={12} y={FILM_H - 8} um={10} pxPerUm={pxPerUm} />
              <text x={FILM_W - 10} y={FILM_H - 8} textAnchor="end" fontSize={8} className="text-muted-foreground" fill="currentColor">{look.name}</text>
            </svg>
          </div>
          {side && (
            <div>
              <svg viewBox={`0 0 ${FILM_W} ${FILM_H}`} className="h-auto w-full" role="img" aria-label={`Thin film of Babesia microti at ${pct} percent parasitemia`}>
                <rect x={0} y={0} width={FILM_W} height={FILM_H} fill="hsl(220 35% 97%)" />
                <FilmArt cells={babCells} species="babesia" pxPerUm={pxPerUm} labels={labels} onPick={() => undefined} picked={null} />
                <ScaleBar x={12} y={FILM_H - 8} um={10} pxPerUm={pxPerUm} />
                <text x={FILM_W - 10} y={FILM_H - 8} textAnchor="end" fontSize={8} className="text-muted-foreground" fill="currentColor">Babesia microti</text>
              </svg>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Slider label="Parasitemia requested" value={pct} min={0} max={20} step={0.5} unit="%" onChange={(v) => { setPct(v); setPicked(null); }} accent={PINK} />
        <div className="flex items-end gap-2">
          <Button variant="outline" onClick={() => { setSeed((s) => s + 1); setPicked(null); }}><Shuffle className="h-4 w-4" />New field</Button>
          <Button variant="ghost" onClick={() => { setSpecies('falciparum'); setPct(2); setSeed(5); setPicked(null); setSide(false); setLabels(false); }}><RotateCcw className="h-4 w-4" />Reset</Button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Cells in field" value={shown.length} />
        <Stat label="Infected cells" value={infected} tone={PINK} />
        <Stat label="Measured parasitemia" value={`${measured.toFixed(1)}%`} tone={measured >= 5 ? ROSE : INK} />
      </div>

      <div className="mt-3" aria-live="polite">
        {pick && pick.stage ? (
          <Verdict tone="info" title={`${STAGE_WORDS[pick.stage]} in a ${pick.d.toFixed(1)} µm host cell`}>
            Host cell {pick.d.toFixed(1)} µm against the 7.5 µm uninfected cell, so {pick.d > 8.6 ? 'enlarged' : pick.d < 7 ? 'smaller than normal' : 'not enlarged'}. {pick.rings > 1 ? `${pick.rings} rings in this one cell. ` : ''}{pick.applique ? 'The ring sits against the cell margin: an applique or accole form. ' : ''}{pick.stage === 'schizont' ? `${pick.mero} merozoites, within the ${look.merozoites[0]} to ${look.merozoites[1]} range for this species. ` : ''}{pick.stippled && look.stipple !== 'none' ? `Stippling of the ${look.stipple === 'schuffner' ? 'Schuffner' : look.stipple === 'maurer' ? 'Maurer cleft' : look.stipple === 'sinton' ? 'Sinton and Mulligan' : 'Ziemann'} type. ` : ''}
          </Verdict>
        ) : (
          <Verdict tone={measured >= 5 && species !== 'babesia' ? 'stop' : 'info'} title={measured >= 5 && species !== 'babesia' ? `${measured.toFixed(1)}% meets the United States severe-malaria parasitemia criterion` : 'Read the field in this order'}>
            Host cell size against the uninfected cells, then stippling, then how many rings per cell, then which stages are present.
          </Verdict>
        )}
      </div>

      <ul className="mt-3 space-y-1">
        {look.key.map((k) => (
          <li key={k} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: PINK }} /><span>{k}</span></li>
        ))}
      </ul>

      {species !== 'babesia' && (
        <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
          Cycle {look.cycleH} h. {look.relapse ? 'Hypnozoites relapse, so the species call changes treatment.' : 'No hypnozoite stage.'} Pigment is produced, which is the difference from Babesia: switch the Babesia panel on and compare the vacuolated rings, the clumped extracellular forms and the absence of pigment.
        </p>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 6. parasitemia-calc ═══════════════════════════ */

function ParasitemiaCalc() {
  const [mode, setMode] = useState<'thick' | 'thin'>('thick');
  const [parasites, setParasites] = useState(36);
  const [wbcCounted, setWbcCounted] = useState(200);
  const [wbc, setWbc] = useState(8000);
  const [useAssumed, setUseAssumed] = useState(true);
  const [infected, setInfected] = useState(42);
  const [rbcCounted, setRbcCounted] = useState(1000);
  const [hb, setHb] = useState(11);
  const [organism, setOrganism] = useState<'plasmodium' | 'babesia'>('plasmodium');

  const wbcUsed = useAssumed ? P.ASSUMED_WBC : wbc;
  const perUl = P.thickFilmPerUl(parasites, wbcCounted, wbcUsed);
  const pctFromThin = P.thinFilmPercent(infected, rbcCounted);
  const pct = mode === 'thick' ? P.perUlToPercent(perUl) : pctFromThin;
  const perUlFromThin = P.percentToPerUl(pctFromThin);
  const band = P.parasitemiaBand(pct);
  const severe = P.severeMalaria(pct, hb);
  const bab = P.babesiaMonitorCode(pct);
  const complete = P.tallyComplete(parasites, wbcCounted);
  const target = P.thinFilmRbcTarget(pctFromThin);

  return (
    <Frame id="parasitemia-calc" title="Parasite density calculator" sub="Both routes: parasites/µL from the thick film against white cells, and percent infected red cells from the thin film." src={['pa-dpdx-microexam', 'pa-benchaid-parasitemia', 'pa-cdc-mal-clinical']}>
      <div className="flex flex-wrap gap-2">
        <Segmented value={mode} onChange={(v) => setMode(v)} label="Film" options={[{ v: 'thick', l: 'Thick film count' }, { v: 'thin', l: 'Thin film percentage' }]} />
        <Segmented value={organism} onChange={(v) => setOrganism(v)} label="Organism" options={[{ v: 'plasmodium', l: 'Plasmodium' }, { v: 'babesia', l: 'Babesia' }]} />
      </div>

      {mode === 'thick' ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Slider label="Parasites counted" value={parasites} min={0} max={500} onChange={setParasites} accent={PINK} />
          <Slider label="White cells counted" value={wbcCounted} min={50} max={1000} step={50} onChange={setWbcCounted} accent={BLUE} />
          <Slider label="Patient white cell count" value={wbc} min={500} max={30000} step={100} unit="/µL" onChange={(v) => { setWbc(v); setUseAssumed(false); }} accent={TEAL} hint="Switch the assumption off to use this" />
          <div className="flex items-end"><Toggle label="Use the assumed 8,000/µL" on={useAssumed} onChange={setUseAssumed} hint="CDC default when the real count is unknown" /></div>
        </div>
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Slider label="Parasitized red cells" value={infected} min={0} max={400} onChange={setInfected} accent={PINK} />
          <Slider label="Red cells counted" value={rbcCounted} min={200} max={3000} step={100} onChange={setRbcCounted} accent={BLUE} />
          <Slider label="Haemoglobin" value={hb} min={3} max={16} step={0.1} unit=" g/dL" onChange={setHb} accent={ROSE} />
        </div>
      )}

      <div className="mt-3 rounded-xl bg-muted/60 p-3 font-mono text-xs">
        {mode === 'thick'
          ? `parasites/µL = (${parasites} / ${wbcCounted}) x ${wbcUsed.toLocaleString()} = ${Math.round(perUl).toLocaleString()}`
          : `% parasitemia = (${infected} / ${rbcCounted}) x 100 = ${pctFromThin.toFixed(2)} %`}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Parasites/µL" value={Math.round(mode === 'thick' ? perUl : perUlFromThin).toLocaleString()} tone={PINK} />
        <Stat label="% red cells" value={`${pct.toFixed(2)}%`} tone={pct >= 5 ? ROSE : INK} />
        <Stat label="Band" value={P.BAND_WORDS[band]} />
        <Stat label="Tally" value={complete || mode === 'thin' ? 'Complete' : 'Keep counting'} tone={complete || mode === 'thin' ? GREEN : AMBER} />
      </div>

      <div className="mt-3 space-y-2" aria-live="polite">
        {organism === 'plasmodium' ? (
          <Verdict tone={severe ? 'stop' : pct > 0 ? 'warn' : 'info'} title={severe ? 'A severe-malaria criterion is met' : pct > 0 ? 'Parasites present: telephone the result' : 'No parasites in this count'}>
            {severe
              ? `United States criteria include parasitemia of 5% or more and haemoglobin below 7 g/dL. Here the parasitemia is ${pct.toFixed(2)}% and the haemoglobin ${mode === 'thin' ? `${hb} g/dL` : 'was not entered on this panel'}. Report the species, the density and the time the film was made, and telephone it.`
              : `Report the species with the density and the collection time. Parasitemia density is an important prognostic indicator, and serial films track the response to treatment. Criteria differ between the CDC and WHO definitions.`}
          </Verdict>
        ) : (
          <Verdict tone={bab === 2 ? 'stop' : bab === 0 ? 'warn' : 'info'} title={P.BABESIA_WORDS[bab]}>
            Babesiosis smears are repeated daily until parasitemia is below 4% and at least weekly after that; above 10% exchange transfusion is considered, along with moderate to high parasitemia plus severe haemolytic anaemia or pulmonary, renal or hepatic decline. Treatment continues until smears are negative for 2 consecutive weeks, and highly immunocompromised patients may need 6 weeks or more.
          </Verdict>
        )}
        {mode === 'thin' && (
          <Verdict tone={rbcCounted >= target ? 'ok' : 'warn'} title={`Count at least ${target} red cells at this parasitemia`}>
            Count 500 red cells when parasitemia is above 10%, 2,000 or more when it is below 1%. You have counted {rbcCounted}. Asexual stages and gametocytes are tallied and reported separately.
          </Verdict>
        )}
        {mode === 'thick' && !complete && (
          <Verdict tone="warn" title="The tally is not finished">
            Count until 500 parasites or 1,000 white cells have been tallied, whichever comes first. At {parasites} parasites and {wbcCounted} white cells, neither has been reached.
          </Verdict>
        )}
      </div>

      <div className="mt-3 rounded-xl border p-3">
        <div className="text-sm font-semibold">What a negative thick film is worth</div>
        <Row k="WHO minimum" v="100 fields of about 20 white cells" />
        <Row k="Detection limit at that minimum" v={`about ${P.thickFilmLod(100, wbcUsed).toFixed(1)} parasites/µL at ${wbcUsed.toLocaleString()} WBC/µL`} />
        <Row k="NCCLS standard" v="at least 300 fields under 100x oil" />
        <Row k="Detection limit at 300 fields" v={`about ${P.thickFilmLod(300, wbcUsed).toFixed(1)} parasites/µL`} />
        <Row k="Trained microscopist" v="5 to 10 parasites/µL" />
        <Row k="HRP2 rapid test" v="loses sensitivity below about 100 parasites/µL" />
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 7. malaria-workup ═══════════════════════════ */

function MalariaWorkup() {
  return (
    <Tree
      id="malaria-workup"
      title="Fever with travel: the malaria work-up"
      sub="How many films, which rapid test, what a negative means, and the call the laboratory has to make."
      src={['pa-cdc-mal-tests', 'pa-dpdx-antigen', 'pa-who-hrp2', 'pa-hrp2-2022']}
      start="when"
      nodes={{
        when: {
          q: 'The request arrives at 23:00. What happens to it?',
          help: 'Malaria microscopy is performed immediately when ordered.',
          options: [
            { label: 'Make and read thick and thin films now', next: 'first' },
            {
              label: 'Hold for the morning run',
              result: {
                tone: 'stop',
                title: 'No: malaria tests are not batched',
                body: 'CDC states that microscopy should be performed immediately when ordered by a healthcare provider and that tests should not be saved or batched for convenience. Falciparum malaria in a non-immune patient can deteriorate within hours, and the parasitemia that grades severity only exists once a film has been read.',
                src: ['pa-cdc-mal-tests'],
              },
            },
            {
              label: 'Wait for the next fever spike',
              result: {
                tone: 'stop',
                title: 'An old teaching point that costs hours',
                body: 'Films are made immediately, not timed to a temperature. Intermittent parasitaemia is handled by repeating films every 12 to 24 h for three sets, not by waiting at the bedside with a thermometer.',
                src: ['pa-cdc-mal-tests', 'pa-dpdx-malaria'],
              },
            },
          ],
        },
        first: {
          q: 'The first thick and thin films are negative and a rapid test is also negative. Malaria is still suspected clinically.',
          options: [
            {
              label: 'Repeat films every 12 to 24 h for a total of three sets',
              next: 'region',
            },
            {
              label: 'Report malaria excluded',
              result: {
                tone: 'stop',
                title: 'One negative set excludes nothing',
                body: 'A negative smear makes malaria unlikely but does not exclude it. Three sets 12 to 24 h apart are what rule it out, and the rapid test adds no reassurance because HRP2 fails below about 100 parasites/µL and fails completely where pfhrp2 and pfhrp3 are deleted.',
                src: ['pa-dpdx-malaria', 'pa-hrp2-2022'],
              },
            },
            {
              label: 'Send PCR and wait for it before any further film',
              result: {
                tone: 'warn',
                title: 'PCR is not the acute test',
                body: 'PCR may be more sensitive than microscopy but is of limited use in the acutely ill patient; its place is confirming the species once the diagnosis is made. Keep the film series running.',
                src: ['pa-cdc-mal-tests'],
              },
            },
          ],
        },
        region: {
          q: 'Where did the patient travel?',
          options: [
            {
              label: 'Peruvian Amazon, Eritrea or another region with reported pfhrp2 deletions',
              result: {
                tone: 'stop',
                title: 'Do not rely on an HRP2-based rapid test here',
                body: 'pfhrp2 and pfhrp3 deletions were first confirmed in the Peruvian Amazon in 2010, where the Loreto share rose from 20.7% in 1998 to 2001 to 40.6% in 2003 to 2005; true P. falciparum then reads negative on an HRP2 test. WHO recommends a nationwide change of test once the lower confidence bound for deleted parasites among symptomatic patients reaches 5%. Use microscopy and a pLDH-based test, and add PCR to confirm.',
                src: ['pa-who-hrp2', 'pa-hrp2-2022'],
              },
            },
            {
              label: 'Malaysian Borneo or peninsular Southeast Asia, with daily fever',
              result: {
                tone: 'warn',
                title: 'Think P. knowlesi and confirm by PCR',
                body: 'P. knowlesi cycles in about 24 h, so fever is daily; early forms mimic P. falciparum with double chromatin dots and applique forms while later band forms mimic P. malariae, and its stippling is Sinton and Mulligan rather than Schuffner. Current pLDH kits cannot separate it, so the species call rests on PCR.',
                src: ['pa-dpdx-malaria', 'pa-knowlesi-2004'],
              },
            },
            {
              label: 'Sub-Saharan Africa, no deletion concern',
              result: {
                tone: 'ok',
                title: 'Finish the three-set series and report what each method can and cannot say',
                body: 'The approved United States rapid test reads at 15 min and detects two antigens, one specific for P. falciparum and one common to all four species. Every negative result must be followed by microscopy, and so should every positive. If the patient was treated within the last few weeks, a positive HRP2 may be persisting antigen: it can stay positive for about 2 weeks, with antigenaemia measured for a mean of 32 days after cure.',
                src: ['pa-cdc-mal-tests', 'pa-dpdx-antigen', 'pa-hrp2-2022'],
              },
            },
          ],
        },
      }}
    />
  );
}

/* ═══════════════════════════ 8. blood-para-id ═══════════════════════════ */

function BloodParaId() {
  return (
    <Sorter
      id="blood-para-id"
      title="Name the blood parasite"
      sub="Each description comes from a stained film. Sort it, then read the collection timing and the confirmatory test."
      src={['pa-dpdx-malaria', 'pa-dpdx-babesia', 'pa-dpdx-filaria', 'pa-dpdx-tcruzi', 'pa-cdc-anaplasma']}
      buckets={[
        { id: 'fal', label: 'P. falciparum', hue: 335, hint: 'Unenlarged cells, thin rings, crescents' },
        { id: 'viv', label: 'P. vivax or ovale', hue: 325, hint: 'Enlarged cells, Schuffner dots' },
        { id: 'mal', label: 'P. malariae or knowlesi', hue: 315, hint: 'Band forms, no enlargement' },
        { id: 'bab', label: 'Babesia', hue: 10, hint: 'No pigment, vacuolated, extracellular clumps' },
        { id: 'oth', label: 'Not a Plasmodium', hue: 210, hint: 'Trypanosome, microfilaria or morula' },
      ]}
      items={[
        { text: 'Red cells of normal size, several carrying two thin rings, a few rings pressed against the cell margin, and one sausage-shaped form with central pigment', bucket: 'fal', why: 'Crescent gametocytes occur in no other human Plasmodium, and unenlarged cells with applique forms complete the picture. Report the parasitemia with the species; 5% or more is a severe-malaria criterion.' },
        { text: 'Red cells enlarged about twice normal, filled by an amoeboid parasite, with fine red stippling across the cytoplasm and a schizont holding 18 merozoites', bucket: 'viv', why: 'Enlargement of 1.5 to 2 times with Schuffner dots and 12 to 24 merozoites is P. vivax. The species matters because hypnozoites relapse.' },
        { text: 'Oval red cells with a ragged, fimbriated edge, prominent stippling, and a schizont of 10 merozoites', bucket: 'viv', why: 'Fimbriation with Schuffner dots and 6 to 14 merozoites is P. ovale; it enlarges the cell less than vivax does. It also relapses from hypnozoites.' },
        { text: 'Unenlarged red cells, a parasite stretched as a band across the cell with coarse dark pigment, and a schizont of 9 merozoites in a rosette', bucket: 'mal', why: 'Band forms with a rosette of 6 to 12 merozoites and a 72 h cycle are P. malariae. If the fever is daily rather than quartan, P. knowlesi has to be excluded by PCR.' },
        { text: 'Rings with double chromatin dots in cells no larger than normal, later band forms, up to 16 merozoites, stippling that is not of the Schuffner type, in a traveller with daily fever from Borneo', bucket: 'mal', why: 'This is P. knowlesi, which mimics falciparum early and malariae late; its 24 h cycle gives daily fever, and PCR, not the film, confirms it.' },
        { text: 'Small pleomorphic vacuolated rings, up to four per cell, clumps of parasites outside the red cells, no pigment anywhere, in a patient from Nantucket', bucket: 'bab', why: 'Absent pigment with vacuolated rings and extracellular clumps is Babesia. Smears are repeated daily until parasitemia is below 4%, and above 10% exchange transfusion is considered.' },
        { text: 'Four small rings arranged as a cross within one red cell, with no pigment, in a patient who had a red cell transfusion 6 weeks ago', bucket: 'bab', why: 'The tetrad or Maltese cross is characteristic of Babesia although it is seen infrequently; transfusion transmission is well recognised. Serology and PCR help at very low parasitemia.' },
        { text: 'A sheathed worm-like organism 260 µm long on a film drawn at 23:30, with nuclei stopping short of the tail tip', bucket: 'oth', why: 'Wuchereria bancrofti: sheathed, 240 to 300 µm stained, nuclei not reaching the tail tip, nocturnal periodicity. Loa loa is the diurnal one whose nuclei do reach the tip. Filarial antigen can be tested on blood drawn at any hour.' },
        { text: 'A flagellate 20 µm long with a large subterminal kinetoplast and a C shape, in fresh blood from a febrile child in Bolivia', bucket: 'oth', why: 'Trypanosoma cruzi trypomastigote: motile forms are readily seen in acute infection, while chronic infection needs at least two different serological tests. African trypanosomes carry a small posterior kinetoplast instead.' },
        { text: 'Mulberry-shaped inclusions in the cytoplasm of neutrophils in week one of a febrile illness after a tick bite in Wisconsin', bucket: 'oth', why: 'Anaplasma morulae in granulocytes. These are bacteria rather than parasites, and the smear is insufficiently sensitive to be relied on: PCR in the first week and paired IgG IFA with a four-fold rise make the diagnosis.' },
        { text: 'Oval cells with stippling and an amoeboid trophozoite, in a patient treated for falciparum malaria 3 weeks ago whose rapid test is still positive', bucket: 'viv', why: 'The film describes vivax, and the persisting rapid test is a separate trap: HRP2 can stay positive about 2 weeks after treatment, with antigen measured for a mean of 32 days, so the antigen says nothing about what is on this film.' },
      ]}
    />
  );
}

/* ═══════════════════════════ 9. tissue-para-picker ═══════════════════════════ */

type Site = 'cns' | 'eye' | 'liver' | 'muscle' | 'skin' | 'urogenital' | 'lung' | 'marrow';
type Expo = 'freshwater' | 'pork' | 'sheepdog' | 'game' | 'sandfly' | 'lens' | 'none';
type THost = 'competent' | 'immuno' | 'pregnant';

interface Diff {
  org: string;
  sites: Site[];
  expos: Expo[];
  hosts?: THost[];
  specimen: string;
  test: string;
  timing: string;
  flag?: 'danger' | 'biopsy' | 'urgent';
  src: string[];
}

const DIFFS: Diff[] = [
  { org: 'Naegleria fowleri (primary amoebic meningoencephalitis)', sites: ['cns'], expos: ['freshwater'], specimen: 'Fresh, unspun cerebrospinal fluid', test: 'Wet mount for motile trophozoites 10 to 35 µm, Giemsa smear, non-nutrient agar with an E. coli lawn, CDC 18S real-time PCR', timing: 'Examine immediately: motility is the finding', flag: 'urgent', src: ['pa-dpdx-fla'] },
  { org: 'Acanthamoeba or Balamuthia (granulomatous encephalitis)', sites: ['cns'], expos: ['freshwater', 'none'], hosts: ['immuno'], specimen: 'Cerebrospinal fluid and brain tissue', test: 'Microscopy, non-nutrient agar for Acanthamoeba (Balamuthia does not grow), immunofluorescence on tissue, CDC 18S PCR', timing: 'Subacute over weeks; no periodicity', src: ['pa-dpdx-fla'] },
  { org: 'Taenia solium (neurocysticercosis)', sites: ['cns'], expos: ['pork'], specimen: 'Serum, plus MRI and non-contrast CT of the brain', test: 'Immunoblot on T. solium antigens is the antibody test of choice; antibody does not separate active from inactive disease', timing: 'Any time; imaging leads', src: ['pa-dpdx-cysticerc'] },
  { org: 'Angiostrongylus cantonensis (eosinophilic meningitis)', sites: ['cns'], expos: ['none', 'freshwater'], specimen: 'At least 2 mL of cerebrospinal fluid, kept cold', test: 'CDC real-time PCR; larvae are only rarely found in fluid or tissue. Fluid shows raised pressure, protein, leucocytes and eosinophils', timing: 'Send cold, promptly', src: ['pa-dpdx-angio'] },
  { org: 'Strongyloides stercoralis (hyperinfection)', sites: ['cns', 'lung'], expos: ['none'], hosts: ['immuno'], specimen: 'Sputum, bronchoalveolar lavage, cerebrospinal fluid', test: 'Direct microscopy for filariform larvae; serology (EIA 96% sensitivity, 98% specificity) before immunosuppression', timing: 'Telephone larvae at once', flag: 'urgent', src: ['pa-dpdx-strongy'] },
  { org: 'Toxoplasma gondii (cerebral toxoplasmosis)', sites: ['cns'], expos: ['none'], hosts: ['immuno'], specimen: 'Serum, cerebrospinal fluid, brain tissue', test: 'IgG shows prior infection and is the risk marker for reactivation; PCR on cerebrospinal fluid; tissue shows tachyzoites or cysts', timing: 'Any time', src: ['pa-dpdx-toxo'] },
  { org: 'Acanthamoeba keratitis', sites: ['eye'], expos: ['lens', 'freshwater'], specimen: 'Corneal scrapings and pelleted contact lens case contents', test: 'Direct microscopy with lactophenol blue, acridine orange, silver or calcofluor white; non-nutrient agar with Page saline and an E. coli overlay', timing: 'Scrape before antimicrobials if possible', src: ['pa-dpdx-fla'] },
  { org: 'Toxoplasma gondii (ocular)', sites: ['eye'], expos: ['none'], specimen: 'Serum, aqueous or vitreous fluid', test: 'IgG with PCR on intraocular fluid; a negative IgG argues strongly against it', timing: 'Any time', src: ['pa-dpdx-toxo'] },
  { org: 'Onchocerca volvulus (river blindness)', sites: ['eye', 'skin'], expos: ['sandfly'], specimen: 'Skin snip into saline or distilled water', test: 'Unsheathed microfilariae 220 to 360 µm emerge in 30 to 60 min on a wet mount, then methanol fix and Giemsa', timing: 'No periodicity: any time of day', src: ['pa-dpdx-oncho'] },
  { org: 'Entamoeba histolytica (amoebic liver abscess)', sites: ['liver'], expos: ['none'], specimen: 'Serum; aspirate or biopsy only when taken at colonoscopy or surgery', test: 'EIA antibody, positive in about 95% of extraintestinal cases; repeat in 7 to 10 days if negative in a suspected acute abscess. Stool is often negative', timing: 'Repeat serology at 7 to 10 days', src: ['pa-dpdx-ameba'] },
  { org: 'Echinococcus granulosus (cystic echinococcosis)', sites: ['liver', 'lung'], expos: ['sheepdog'], specimen: 'Serum, with ultrasonography carrying the diagnosis', test: 'Serology 60 to 90% sensitive depending on case and antigen, so a negative does not rule it out; aspirated fluid shows protoscolices and free hooklets', timing: 'Any time', flag: 'danger', src: ['pa-dpdx-echino'] },
  { org: 'Trichinella species', sites: ['muscle'], expos: ['game'], specimen: 'Paired sera weeks apart; muscle biopsy', test: 'Antibody often undetectable until 3 to 5 weeks after infection, so seroconversion on paired sera is the proof; biopsy shows encysted larvae in striated muscle', timing: 'Acute and convalescent sera', flag: 'biopsy', src: ['pa-dpdx-trichinella'] },
  { org: 'Taenia solium (muscle cysticercosis)', sites: ['muscle', 'skin'], expos: ['pork'], specimen: 'Nodule biopsy, plus imaging', test: 'Histology of the cysticercus; immunoblot serology supports it', timing: 'Any time', flag: 'biopsy', src: ['pa-dpdx-cysticerc'] },
  { org: 'Leishmania species (cutaneous or visceral)', sites: ['skin', 'marrow'], expos: ['sandfly'], specimen: 'Skin lesion scraping or biopsy; bone marrow or spleen for visceral disease', test: 'Amastigotes 1 to 5 by 1 to 2 µm with a kinetoplast; NNN culture with defibrinated rabbit blood; rRNA ITS2 PCR for species in days. Antibody useful in visceral, limited in cutaneous, cross-reacts with T. cruzi', timing: 'Any time', flag: 'biopsy', src: ['pa-dpdx-leish'] },
  { org: 'Loa loa', sites: ['skin', 'eye'], expos: ['sandfly'], specimen: 'Blood film drawn between 10 AM and 2 PM', test: 'Sheathed microfilariae 230 to 250 µm whose nuclei reach the tail tip', timing: 'Diurnal periodicity: midday draw', src: ['pa-dpdx-loa'] },
  { org: 'Schistosoma haematobium', sites: ['urogenital'], expos: ['freshwater'], specimen: 'Urine collected between noon and 3 PM', test: 'Eggs 110 to 170 by 40 to 70 µm with a terminal spine; quantify by filtering a standard volume through a polycarbonate membrane. Eggs can also appear in stool', timing: 'Noon to 3 PM', src: ['pa-dpdx-schisto'] },
  { org: 'Trichomonas vaginalis', sites: ['urogenital'], expos: ['none'], specimen: 'Vaginal secretions in women; urethral swab, urine sediment or semen in men', test: 'Nucleic acid amplification (95 to 100% sensitive). Wet mount 44 to 68% falling to 20% an hour after collection; OSOM antigen must not be used in men (38%)', timing: 'Read a wet mount within the hour', src: ['pa-cdc-trich'] },
  { org: 'Dirofilaria species', sites: ['lung', 'skin'], expos: ['none'], specimen: 'Excised nodule', test: 'Histology of the lesion, identified by cuticle, musculature and lateral chords; no serologic or molecular test is available in the United States', timing: 'Any time', flag: 'biopsy', src: ['pa-dpdx-dirofilaria'] },
  { org: 'Toxoplasma gondii in pregnancy', sites: ['marrow', 'cns'], expos: ['none'], hosts: ['pregnant'], specimen: 'Maternal serum, amniotic fluid, newborn serum', test: 'IgG and IgM with avidity, confirmatory reference panel, amniotic fluid PCR; newborn IgG, IgM and IgA, with IgM before 5 days and IgA before 10 days possibly maternal contamination', timing: 'Avidity is most informative in the first trimester', src: ['pa-dpdx-toxo', 'pa-avidity-2022'] },
];

const SITE_OPTS: { v: Site; l: string }[] = [
  { v: 'cns', l: 'Brain and CSF' }, { v: 'eye', l: 'Eye' }, { v: 'liver', l: 'Liver or cyst' }, { v: 'muscle', l: 'Muscle' },
  { v: 'skin', l: 'Skin' }, { v: 'urogenital', l: 'Urogenital' }, { v: 'lung', l: 'Lung' }, { v: 'marrow', l: 'Marrow or spleen' },
];
const EXPO_OPTS: { v: Expo; l: string }[] = [
  { v: 'freshwater', l: 'Warm fresh water' }, { v: 'pork', l: 'Pork, endemic area' }, { v: 'sheepdog', l: 'Sheep or dogs' },
  { v: 'game', l: 'Undercooked game' }, { v: 'sandfly', l: 'Sandfly or blackfly region' }, { v: 'lens', l: 'Contact lenses' }, { v: 'none', l: 'None stated' },
];

function TissueParaPicker() {
  const [site, setSite] = useState<Site>('cns');
  const [expo, setExpo] = useState<Expo>('freshwater');
  const [host, setHost] = useState<THost>('competent');

  const hits = useMemo(() => {
    const atSite = DIFFS.filter((d) => d.sites.includes(site));
    const scored = atSite.map((d) => {
      let s = 0;
      if (d.expos.includes(expo)) s += 2;
      if (d.hosts?.includes(host)) s += 2;
      if (!d.hosts) s += 1;
      return { d, s };
    });
    return scored.sort((a, b) => b.s - a.s).map((x) => x.d);
  }, [site, expo, host]);

  const danger = hits.filter((d) => d.flag === 'danger');
  const urgent = hits.filter((d) => d.flag === 'urgent');
  const biopsy = hits.filter((d) => d.flag === 'biopsy');

  return (
    <Frame id="tissue-para-picker" title="Site and exposure to specimen and test" sub="Where the lesion is, what the patient was exposed to and which host: the differential, the specimen, the test and the timing rule for each." src={['pa-dpdx', 'pa-dpdx-fla', 'pa-dpdx-echino', 'pa-cdc-trich']}>
      <div className="grid gap-2">
        <Segmented value={site} onChange={(v) => setSite(v)} label="Site" options={SITE_OPTS} />
        <Segmented value={expo} onChange={(v) => setExpo(v)} label="Exposure" options={EXPO_OPTS} />
        <Segmented value={host} onChange={(v) => setHost(v)} label="Host" options={[{ v: 'competent', l: 'Immunocompetent' }, { v: 'immuno', l: 'Immunocompromised' }, { v: 'pregnant', l: 'Pregnant' }]} />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="In the differential" value={hits.length} />
        <Stat label="Telephone results" value={urgent.length} tone={urgent.length ? ROSE : INK} />
        <Stat label="Tissue is the answer" value={biopsy.length} tone={biopsy.length ? TEAL : INK} />
      </div>

      <ol className="mt-3 space-y-2">
        {hits.map((d, i) => (
          <li key={d.org} className={cn('rounded-xl border p-3', i === 0 && 'border-primary/60 bg-primary/5')}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">{d.org}</span>
              {d.flag && (
                <span className={cn('rounded-md px-1.5 py-0.5 text-[10px] font-semibold', d.flag === 'danger' ? 'bg-rose-500/15 text-rose-600' : d.flag === 'urgent' ? 'bg-amber-500/15 text-amber-700' : 'bg-teal-500/15 text-teal-700')}>
                  {d.flag === 'danger' ? 'Aspiration carries risk' : d.flag === 'urgent' ? 'Telephone at once' : 'Biopsy or aspirate is the answer'}
                </span>
              )}
            </div>
            <Row k="Specimen" v={d.specimen} />
            <Row k="Test" v={d.test} />
            <Row k="Timing" v={d.timing} />
          </li>
        ))}
      </ol>

      <div className="mt-3 space-y-2" aria-live="polite">
        {urgent.length > 0 && (
          <Verdict tone="stop" title="Something here cannot wait for the routine report">
            {urgent.map((d) => d.org).join('; ')}. Motile amoebae in cerebrospinal fluid and Strongyloides larvae in a respiratory specimen are telephoned the moment they are seen.
          </Verdict>
        )}
        {danger.length > 0 && (
          <Verdict tone="warn" title="Do not put a needle in blindly">
            {danger.map((d) => d.org).join('; ')}. Hydatid fluid leaking from a punctured cyst can cause an allergic reaction and secondary spread, so imaging plus serology comes first and any aspiration is done with precautions.
          </Verdict>
        )}
        {biopsy.length > 0 && (
          <Verdict tone="info" title="Here the tissue is the specimen">
            {biopsy.map((d) => d.org).join('; ')}. Serology either lags (Trichinella at 3 to 5 weeks) or does not exist (human dirofilariasis in the United States), so the lesion itself answers the question.
          </Verdict>
        )}
        <Verdict tone="ok" title="The three triggers for parasite testing in any laboratory">
          Eosinophilia above 450 eosinophils/µL, a travel or exposure history, and an unexplained cystic lesion.
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 10. toxo-serology ═══════════════════════════ */

function ToxoSerology() {
  const [igg, setIgg] = useState(true);
  const [igm, setIgm] = useState(true);
  const [avDone, setAvDone] = useState(true);
  const [av, setAv] = useState(78);
  const [weeks, setWeeks] = useState(10);
  const [newborn, setNewborn] = useState(false);
  const [dayOfLife, setDayOfLife] = useState(3);

  const code = P.toxoCode(igg, igm, avDone ? av : null, weeks);
  const band = avDone ? P.avidityBand(av) : 'none';
  const tone = code === 3 || code === 1 ? 'ok' : code === 4 ? 'stop' : code === 0 ? 'info' : 'warn';

  const next =
    code === 0
      ? 'Susceptible. Repeat serology during pregnancy as locally agreed and give prevention advice; no further testing on this sample.'
      : code === 1
        ? 'Infection at some time in the past. No further testing unless the patient becomes immunocompromised, when IgG marks the reactivation risk.'
        : code === 2
          ? 'Repeat IgG and IgM in about 2 weeks. If IgG stays negative while IgM remains positive, the IgM was a false positive.'
          : code === 3
            ? 'No further testing for this pregnancy on serological grounds: a high avidity index in the first trimester excludes infection acquired during gestation.'
            : code === 4
              ? 'Send to a reference laboratory for the confirmatory panel. Low avidity does not prove recent infection, because it can persist up to a year, but it cannot exclude it either. Amniotic fluid PCR is the next question for the fetus.'
              : code === 5
                ? 'Borderline or no avidity result: the timing is undetermined. Send the confirmatory panel rather than repeating the same assay.'
                : 'Infection more than 3 months before this sample, but a sample drawn after 16 weeks cannot place that against the date of conception. The confirmatory panel settles it if timing matters.';

  const grid: { g: boolean; m: boolean; label: string }[] = [
    { g: false, m: false, label: 'No evidence of infection' },
    { g: true, m: false, label: 'Past infection' },
    { g: false, m: true, label: 'Very early, or false IgM' },
    { g: true, m: true, label: 'Needs avidity' },
  ];

  return (
    <Frame id="toxo-serology" title="Toxoplasma serology grid" sub="IgG, IgM, avidity index and gestational week, read the way a reference laboratory reads them." src={['pa-dpdx-toxo', 'pa-avidity-2022']}>
      <div className="flex flex-wrap gap-2">
        <Toggle label="IgG positive" on={igg} onChange={setIgg} />
        <Toggle label="IgM positive" on={igm} onChange={setIgm} />
        <Toggle label="Avidity performed" on={avDone} onChange={setAvDone} />
        <Toggle label="Newborn panel" on={newborn} onChange={setNewborn} hint="Add the IgA and day-of-life rules" />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {avDone && <Slider label="IgG avidity index" value={av} min={0} max={100} unit="%" onChange={setAv} accent={VIOLET} hint="Low 50% or less, borderline 50 to 60%, high 60% or more" />}
        <Slider label="Gestational week at sampling" value={weeks} min={4} max={40} onChange={setWeeks} accent={PINK} />
        {newborn && <Slider label="Day of life when the newborn was sampled" value={dayOfLife} min={1} max={30} onChange={setDayOfLife} accent={TEAL} />}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {grid.map((row) => {
          const active = row.g === igg && row.m === igm;
          return (
            <div key={row.label} className={cn('rounded-xl border p-2 text-xs', active ? 'border-primary bg-primary/10 font-semibold' : 'text-muted-foreground')}>
              <div className="font-mono text-[11px]">IgG {row.g ? '+' : '-'} / IgM {row.m ? '+' : '-'}</div>
              <div>{row.label}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label="Avidity band" value={avDone ? (band === 'high' ? 'High' : band === 'low' ? 'Low' : 'Borderline') : 'Not done'} tone={band === 'high' ? GREEN : band === 'low' ? ROSE : AMBER} />
        <Stat label="Trimester" value={weeks <= 13 ? 'First' : weeks <= 27 ? 'Second' : 'Third'} />
      </div>

      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={tone} title={P.TOXO_WORDS[code]}>{next}</Verdict>
        {igm && (
          <Verdict tone="warn" title="Why one IgM result settles nothing">
            IgM can remain positive as long as 18 months after a newly acquired infection, so it cannot date the illness. Avidity is what dates it: an index of 60% or more means infection more than 3 months earlier, 50% or less is consistent with infection in the past 3 months, and 50 to 60% leaves it undetermined. Low avidity may persist for a year, so the test rules recent infection out rather than in. Assay cut-offs vary, and some use 30% low with 30 to 40% borderline.
          </Verdict>
        )}
        {newborn && (
          <Verdict tone={dayOfLife < 10 ? 'warn' : 'info'} title={dayOfLife < 5 ? 'IgM and IgA at this age may be maternal blood' : dayOfLife < 10 ? 'IgA at this age may be maternal blood' : 'Past the contamination window'}>
            Test the newborn for IgG, IgM and IgA. An IgM drawn before 5 days of age and an IgA before 10 days may reflect contamination with maternal blood, so a positive result at day {dayOfLife} is repeated. Maternal IgG crosses the placenta and falls over months, so serial IgG distinguishes transferred from infant antibody. Amniotic fluid PCR detects T. gondii DNA when fetal infection is in question.
          </Verdict>
        )}
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 11. eosinophil-trail ═══════════════════════════ */

interface EosEntry { org: string; peak: [number, number]; rises: boolean; test: string; src: string[] }

const EOS_LIST: EosEntry[] = [
  { org: 'Acute schistosomiasis (Katayama)', peak: [3, 10], rises: true, test: 'Serology early, then eggs in stool or in a noon to 3 PM urine once the worms mature', src: ['pa-dpdx-schisto'] },
  { org: 'Trichinella in muscle', peak: [2, 8], rises: true, test: 'Paired sera weeks apart (antibody often absent until 3 to 5 weeks) and muscle biopsy', src: ['pa-dpdx-trichinella'] },
  { org: 'Strongyloides stercoralis', peak: [2, 520], rises: true, test: 'Antigen EIA at 96% sensitivity and 98% specificity, agar plate culture; stool microscopy cannot rule it out', src: ['pa-dpdx-strongy'] },
  { org: 'Hookworm, Ascaris, Trichuris during migration', peak: [2, 10], rises: true, test: 'Concentrated stool for eggs once patency is reached, which lags the eosinophilia', src: ['pa-dpdx-hookworm', 'pa-dpdx-ascaris'] },
  { org: 'Lymphatic filariasis and loiasis', peak: [8, 300], rises: true, test: 'Timed blood film (Wuchereria at night, Loa loa at midday) or filarial antigen at any hour', src: ['pa-dpdx-filaria', 'pa-dpdx-loa'] },
  { org: 'Onchocerciasis', peak: [12, 400], rises: true, test: 'Skin snip into saline, microfilariae emerging in 30 to 60 min, at any time of day', src: ['pa-dpdx-oncho'] },
  { org: 'Angiostrongylus (eosinophilic meningitis)', peak: [1, 8], rises: true, test: 'Cerebrospinal fluid eosinophils, at least 2 mL kept cold for CDC real-time PCR', src: ['pa-dpdx-angio'] },
  { org: 'Established neurocysticercosis', peak: [0, 0], rises: false, test: 'Neuroimaging with T. solium immunoblot; the larva is walled off, so the blood count is usually normal', src: ['pa-dpdx-cysticerc'] },
  { org: 'Intact hydatid cyst', peak: [0, 0], rises: false, test: 'Ultrasonography with serology at 60 to 90% sensitivity; eosinophilia appears mainly if the cyst leaks', src: ['pa-dpdx-echino'] },
  { org: 'Toxoplasma, Leishmania, free-living amoebae and all the intestinal protozoa', peak: [0, 0], rises: false, test: 'Serology, direct detection or PCR as the site dictates: the eosinophil count is not part of the question', src: ['pa-cdc-refugee', 'pa-dpdx-toxo', 'pa-dpdx-leish'] },
];

function EosinophilTrail() {
  const [wbc, setWbc] = useState(9000);
  const [eosPct, setEosPct] = useState(12);
  const [weeks, setWeeks] = useState(5);

  const abs = P.eosAbsolute(wbc, eosPct);
  const high = P.eosinophilia(wbc, eosPct);
  const fits = EOS_LIST.filter((e) => (high ? e.rises && weeks >= e.peak[0] && weeks <= e.peak[1] : !e.rises));
  const curve: [number, number][] = [];
  for (let w = 0; w <= 52; w += 2) {
    const v = 300 + 2600 * Math.exp(-Math.pow((w - 6) / 4.5, 2)) + 500 * Math.exp(-w / 40);
    curve.push([w, v]);
  }

  return (
    <Frame id="eosinophil-trail" title="Eosinophils against the exposure timeline" sub="The absolute count, the weeks since exposure, and which parasites fit, including the ones that leave the count normal." src={['pa-cdc-refugee', 'pa-dpdx-trichinella', 'pa-dpdx-echino']}>
      <div className="grid gap-2 sm:grid-cols-3">
        <Slider label="White cell count" value={wbc} min={1000} max={30000} step={100} unit="/µL" onChange={setWbc} accent={BLUE} />
        <Slider label="Eosinophils on the differential" value={eosPct} min={0} max={60} unit="%" onChange={setEosPct} accent={PINK} />
        <Slider label="Weeks since exposure" value={weeks} min={0} max={52} onChange={setWeeks} accent={TEAL} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label="Absolute eosinophils" value={`${Math.round(abs).toLocaleString()}/µL`} tone={high ? ROSE : INK} />
        <Stat label="Against the 450/µL threshold" value={high ? 'Eosinophilia' : 'Within range'} tone={high ? ROSE : GREEN} />
      </div>

      <div className="mt-3 rounded-xl border bg-muted/30 p-2">
        <Plot w={360} h={200} x={[0, 52]} y={[0, 3500]} xLabel="Weeks since exposure" yLabel="Eosinophils/µL" xTicks={[0, 13, 26, 39, 52]} yTicks={[0, 450, 1500, 3000]} title="Typical tissue-migration eosinophil curve with the patient plotted on it">
          {(sx, sy) => (
            <g>
              <path d={pathOf(curve, sx, sy)} fill="none" stroke={PINK} strokeWidth={2} opacity={0.65} />
              <line x1={sx(0)} x2={sx(52)} y1={sy(P.EOS_THRESHOLD)} y2={sy(P.EOS_THRESHOLD)} stroke={ROSE} strokeWidth={1.4} strokeDasharray="4 3" />
              <text x={sx(52)} y={sy(P.EOS_THRESHOLD) - 4} textAnchor="end" fontSize={9} fill={ROSE}>450/µL</text>
              <circle cx={sx(Math.min(52, weeks))} cy={sy(Math.min(3500, abs))} r={5} fill={BLUE} stroke="hsl(0 0% 100%)" strokeWidth={1.5} />
              <text x={sx(Math.min(52, weeks))} y={sy(Math.min(3500, abs)) - 9} textAnchor="middle" fontSize={9} fill={BLUE} fontWeight={600}>{Math.round(abs)}</text>
            </g>
          )}
        </Plot>
        <p className="px-1 text-[11px] text-muted-foreground">The curve is a teaching schematic of larval tissue migration, not patient data: the count climbs while larvae move through tissue and settles once they encyst or the worm reaches the gut lumen.</p>
      </div>

      <ol className="mt-3 space-y-2">
        {fits.map((e) => (
          <li key={e.org} className="rounded-xl border p-3">
            <div className="text-sm font-semibold">{e.org}</div>
            <Row k="Eosinophil pattern" v={e.rises ? `Raised, typically weeks ${e.peak[0]} to ${e.peak[1] > 100 ? 'years later' : e.peak[1]}` : 'Usually normal'} />
            <Row k="Test that makes the diagnosis" v={e.test} />
          </li>
        ))}
      </ol>

      <div className="mt-3" aria-live="polite">
        <Verdict tone={high ? 'warn' : 'info'} title={high ? `${Math.round(abs)} eosinophils/µL is above the CDC screening threshold` : 'A normal eosinophil count excludes nothing'}>
          {high
            ? 'CDC refugee screening treats more than 450 eosinophils/µL as a reason to evaluate for helminth infection, because the count tracks tissue migration by worms. Pair it with the exposure history and the site of disease to pick the specimen.'
            : 'Encysted helminths (established neurocysticercosis, an intact hydatid cyst) and every tissue protozoan (Toxoplasma, Leishmania, the free-living amoebae) can leave the count normal, so the differential is driven by site and exposure rather than by the differential count.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 12. csf-amoeba ═══════════════════════════ */

function CsfAmoeba() {
  const [expo, setExpo] = useState<'dive' | 'chronic' | 'lens' | 'none'>('dive');
  const [wbc, setWbc] = useState(1900);
  const [neut, setNeut] = useState(92);
  const [glu, setGlu] = useState(26);
  const [protein, setProtein] = useState(180);
  const [seed, setSeed] = useState(2);
  const [spun, setSpun] = useState(false);

  const pxPerUm = 4.2;
  const amoebae = useMemo(() => {
    const r = P.rand(seed * 101);
    return Array.from({ length: 5 }, () => ({ x: 25 + r() * 300, y: 25 + r() * 110, d: 10 + r() * 22, w: r() }));
  }, [seed]);

  const purulent = wbc > 500 && neut > 70;
  const lowGlu = glu < 40;
  const group =
    expo === 'lens'
      ? 'keratitis'
      : expo === 'chronic'
        ? 'gae'
        : purulent && lowGlu && expo === 'dive'
          ? 'pam'
          : 'other';

  const verdict =
    group === 'pam'
      ? { tone: 'stop' as const, title: 'Primary amoebic meningoencephalitis until proved otherwise', body: 'A purulent cerebrospinal fluid with a low glucose and no organisms on Gram stain, days after warm fresh water went up the nose, is the described picture of Naegleria fowleri. The diagnosis is made by microscopic examination of cerebrospinal fluid, where motile trophozoites 10 to 35 µm may be seen on a wet mount; a Giemsa smear shows the morphology. Telephone the moment they move.' }
      : group === 'gae'
        ? { tone: 'warn' as const, title: 'Granulomatous amoebic encephalitis: Acanthamoeba or Balamuthia', body: 'A subacute course over weeks in an immunocompromised host points to Acanthamoeba (trophozoite 15 to 45 µm with acanthopodia, double-walled cyst 10 to 25 µm) or Balamuthia mandrillaris (trophozoite 15 to 60 µm), which are not reliably separable by light microscopy. Acanthamoeba grows on non-nutrient agar with an E. coli lawn; Balamuthia does not and is found in tissue by immunofluorescence or immunoperoxidase.' }
        : group === 'keratitis'
          ? { tone: 'info' as const, title: 'This is a corneal problem, not a cerebrospinal fluid problem', body: 'Acanthamoeba keratitis is diagnosed on corneal scrapings and pelleted contact lens case contents, by direct microscopy with lactophenol blue, acridine orange, silver or calcofluor white, and by culture on non-nutrient agar with Page saline and an E. coli overlay. Serology plays no part, and a lumbar puncture answers nothing here.' }
          : { tone: 'info' as const, title: 'These numbers do not fit the amoebic picture', body: 'Primary amoebic meningoencephalitis gives a neutrophilic, low-glucose fluid with no bacteria on Gram stain after warm freshwater exposure. Without that pattern, work through the bacterial, viral and mycobacterial causes first, and keep Angiostrongylus in mind when the fluid shows eosinophils.' };

  return (
    <Frame id="csf-amoeba" title="Cerebrospinal fluid and the free-living amoebae" sub="Fluid findings plus exposure, with a drawn wet mount. Decide the group, the urgent call and the reference test." src={['pa-dpdx-fla', 'pa-dpdx-angio']}>
      <Segmented
        value={expo}
        onChange={(v) => setExpo(v)}
        label="Exposure"
        options={[{ v: 'dive', l: 'Warm freshwater dive' }, { v: 'chronic', l: 'Weeks of symptoms, immunocompromised' }, { v: 'lens', l: 'Contact lens, corneal ulcer' }, { v: 'none', l: 'None stated' }]}
      />

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Slider label="CSF white cells" value={wbc} min={0} max={5000} step={50} unit="/µL" onChange={setWbc} accent={BLUE} />
        <Slider label="Neutrophils" value={neut} min={0} max={100} unit="%" onChange={setNeut} accent={PINK} />
        <Slider label="CSF glucose" value={glu} min={2} max={90} unit=" mg/dL" onChange={setGlu} accent={AMBER} />
        <Slider label="CSF protein" value={protein} min={10} max={500} step={5} unit=" mg/dL" onChange={setProtein} accent={TEAL} />
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <Toggle label="Fluid was centrifuged and fixed before looking" on={spun} onChange={setSpun} hint="See what that costs" />
        <Button variant="outline" onClick={() => setSeed((s) => s + 1)}><Shuffle className="h-4 w-4" />Shift the focal plane</Button>
      </div>

      <div className="mt-3 rounded-xl border bg-muted/30 p-2">
        <svg viewBox="0 0 360 170" className="h-auto w-full" role="img" aria-label={spun ? 'Wet mount after centrifugation and fixation: rounded, non-motile cells' : 'Fresh wet mount with motile amoebic trophozoites'}>
          <rect x={0} y={0} width={360} height={170} fill="hsl(200 25% 97%)" />
          {amoebae.map((a, i) => {
            const r = P.umToPx(a.d, pxPerUm) / 2;
            return (
              <g key={`am${i}`}>
                {spun ? (
                  <circle cx={a.x} cy={a.y} r={r} fill="hsl(150 20% 85% / 0.8)" stroke={INK} strokeWidth={1} />
                ) : (
                  <path
                    d={`M${a.x - r},${a.y} q${r * 0.3},${-r * 0.9} ${r * 0.9},${-r * 0.5} q${r * 0.6},${r * 0.1} ${r * 0.8},${r * 0.5} q${r * 0.2},${r * 0.8} ${-r * 0.7},${r * 0.7} q${-r * 0.9},${r * 0.2} ${-r},${-r * 0.7} Z`}
                    fill="hsl(150 30% 82% / 0.85)" stroke={INK} strokeWidth={1.1}
                  />
                )}
                <circle cx={a.x + r * 0.1} cy={a.y} r={Math.max(2, r * 0.3)} fill="hsl(0 0% 100% / 0.9)" stroke={VIOLET} strokeWidth={1} />
                <circle cx={a.x + r * 0.1} cy={a.y} r={Math.max(1, r * 0.14)} fill={VIOLET} />
                {!spun && <path d={`M${a.x + r * 0.8},${a.y - r * 0.2} l${r * 0.5},${-r * 0.1}`} stroke={PINK} strokeWidth={1.4} markerEnd="" />}
                <text x={a.x} y={a.y + r + 9} textAnchor="middle" fontSize={7} className="text-muted-foreground" fill="currentColor">{a.d.toFixed(0)} µm</text>
              </g>
            );
          })}
          {/* a few leucocytes for scale */}
          {[40, 150, 260, 330].map((x, i) => (
            <circle key={`l${i}`} cx={x} cy={148} r={P.umToPx(12, pxPerUm) / 2} fill="hsl(230 40% 80% / 0.8)" stroke={BLUE} strokeWidth={0.8} />
          ))}
          <text x={10} y={163} fontSize={8} className="text-muted-foreground" fill="currentColor">leucocytes, 12 µm, for scale</text>
          <ScaleBar x={290} y={163} um={10} pxPerUm={pxPerUm} />
        </svg>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Pattern" value={purulent ? 'Neutrophilic' : wbc > 50 ? 'Mononuclear' : 'Few cells'} tone={purulent ? ROSE : INK} />
        <Stat label="Glucose" value={`${glu} mg/dL`} tone={lowGlu ? ROSE : GREEN} />
        <Stat label="Protein" value={`${protein} mg/dL`} tone={protein > 45 ? AMBER : GREEN} />
        <Stat label="Gram stain" value="No organisms" />
      </div>

      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={verdict.tone} title={verdict.title}>{verdict.body}</Verdict>
        {spun && (
          <Verdict tone="stop" title="Centrifuging and fixing first destroys the finding">
            Motility on a fresh wet mount is what identifies the organism, and a fixed, rounded amoeba is easily read as a macrophage. It also kills the organism the non-nutrient agar culture needs.
          </Verdict>
        )}
        <Verdict tone="info" title="What confirms it, and where">
          Naegleria and Acanthamoeba grow on non-nutrient agar overlaid with a fine lawn of Escherichia coli in Page saline, eating visible tracks through the bacteria. Balamuthia does not grow on that plate. One CDC real-time PCR on the 18S small subunit rRNA gene identifies all three in a single reaction. Amoebae are never identified biochemically.
        </Verdict>
      </div>
    </Frame>
  );
}

export const TOOLS_PARA: Record<string, () => ReactElement> = {
  'op-workflow': () => <OpWorkflow />,
  'egg-ruler': () => <EggRuler />,
  'protozoa-cyst': () => <ProtozoaCyst />,
  'stool-test-picker': () => <StoolTestPicker />,
  'malaria-film': () => <MalariaFilm />,
  'parasitemia-calc': () => <ParasitemiaCalc />,
  'malaria-workup': () => <MalariaWorkup />,
  'blood-para-id': () => <BloodParaId />,
  'tissue-para-picker': () => <TissueParaPicker />,
  'toxo-serology': () => <ToxoSerology />,
  'eosinophil-trail': () => <EosinophilTrail />,
  'csf-amoeba': () => <CsfAmoeba />,
};
