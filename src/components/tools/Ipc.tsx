/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_IPC alongside the tool components. */
import { useMemo, useState, type ReactElement } from 'react';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { Cite } from '@/components/ui/Cite';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  AGENTS, CATEGORY_HUE, CATEGORY_LABEL, DEDUPE_DEMO, INTERVENTIONS, PRECAUTIONS, SNP_RULES, SNP_VERDICT_LABEL, TARGETS,
  agentCall, attackRatePct, binCases, curveShape, dedupe, devicePer1000, deviceUtilization, exposureWindowHours,
  hoursSaved, pctChange, pfgeCall, resolvePrecautions, snpVerdict, yearsFromSnps,
  type AgeBand, type AgentId, type Category, type Setting, type TargetId, type TypeOrganism,
} from '@/lib/clinical/ipc';

/* ───────────────────────── shared drawing helpers ───────────────────────── */

/** A front-facing worker with the protective items the categories demand, numbered in donning order. */
function PpeFigure({ gown, mask, respirator, eye, gloves, numbers, contaminated }: {
  gown?: boolean; mask?: boolean; respirator?: boolean; eye?: boolean; gloves?: boolean; numbers?: Record<string, number>; contaminated?: boolean;
}) {
  const tag = (x: number, y: number, k: string) => (numbers?.[k] ? (
    <g>
      <circle cx={x} cy={y} r={7.5} fill="hsl(150 60% 35%)" />
      <text x={x} y={y + 3.4} textAnchor="middle" fontSize={9} fontWeight={700} fill="#fff">{numbers[k]}</text>
    </g>
  ) : null);
  return (
    <svg viewBox="0 0 160 190" className="h-auto w-full max-w-[200px]" role="img" aria-label={`Protective equipment: ${[gown && 'gown', (respirator || mask) && (respirator ? 'respirator' : 'mask'), eye && 'eye protection', gloves && 'gloves'].filter(Boolean).join(', ') || 'none'}`}>
      {/* body */}
      <circle cx={80} cy={32} r={19} fill="none" stroke="currentColor" strokeWidth={2} className="text-muted-foreground" />
      <path d="M58 60 L58 130 L102 130 L102 60 Z" fill="none" stroke="currentColor" strokeWidth={2} className="text-muted-foreground" />
      <path d="M58 64 L36 120 M102 64 L124 120" fill="none" stroke="currentColor" strokeWidth={2} className="text-muted-foreground" />
      <path d="M66 130 L64 178 M94 130 L96 178" fill="none" stroke="currentColor" strokeWidth={2} className="text-muted-foreground" />
      {gown && (
        <>
          <path d="M56 58 L52 134 L108 134 L104 58 Z" fill="hsl(200 70% 50% / .25)" stroke="hsl(200 70% 45%)" strokeWidth={2} />
          <path d="M56 62 L32 122 L42 128 L60 80 M104 62 L128 122 L118 128 L100 80" fill="hsl(200 70% 50% / .25)" stroke="hsl(200 70% 45%)" strokeWidth={2} />
          <text x={80} y={98} textAnchor="middle" fontSize={8} fill="hsl(200 70% 35%)" fontWeight={700}>GOWN</text>
        </>
      )}
      {(mask || respirator) && (
        <>
          <path d={respirator ? 'M62 34 Q80 24 98 34 Q96 50 80 52 Q64 50 62 34 Z' : 'M62 36 h36 v12 h-36 Z'} fill={respirator ? 'hsl(350 65% 50% / .3)' : 'hsl(275 60% 55% / .3)'} stroke={respirator ? 'hsl(350 65% 45%)' : 'hsl(275 60% 45%)'} strokeWidth={2} />
          <path d="M62 38 L48 30 M98 38 L112 30" stroke={respirator ? 'hsl(350 65% 45%)' : 'hsl(275 60% 45%)'} strokeWidth={1.6} />
          <text x={80} y={45} textAnchor="middle" fontSize={7} fontWeight={700} fill={respirator ? 'hsl(350 65% 35%)' : 'hsl(275 60% 35%)'}>{respirator ? 'N95' : 'MASK'}</text>
        </>
      )}
      {eye && <path d="M60 24 h40 v9 h-40 Z" fill="hsl(190 80% 55% / .35)" stroke="hsl(190 70% 40%)" strokeWidth={1.8} />}
      {gloves && (
        <>
          <ellipse cx={34} cy={126} rx={9} ry={11} fill="hsl(150 60% 45% / .35)" stroke="hsl(150 55% 35%)" strokeWidth={1.8} />
          <ellipse cx={126} cy={126} rx={9} ry={11} fill="hsl(150 60% 45% / .35)" stroke="hsl(150 55% 35%)" strokeWidth={1.8} />
        </>
      )}
      {contaminated && (
        <g>
          <path d="M52 58 L52 134 L108 134 L108 58 Z" fill="hsl(350 80% 55% / .18)" />
          <text x={80} y={150} textAnchor="middle" fontSize={8} fontWeight={700} fill="hsl(350 70% 45%)">outside front = contaminated</text>
        </g>
      )}
      {tag(52, 100, 'gown')}
      {tag(80, 20, 'mask')}
      {tag(108, 24, 'eye')}
      {tag(126, 140, 'gloves')}
    </svg>
  );
}

/** The room the category needs, drawn: airborne isolation, single room with a caddy, or an unrestricted resident room. */
function RoomDiagram({ categories }: { categories: Category[] }) {
  const air = categories.includes('airborne');
  const droplet = categories.includes('droplet');
  const contact = categories.includes('contact');
  const ebp = categories.includes('ebp');
  return (
    <svg viewBox="0 0 320 170" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label="Room layout for the chosen precautions">
      <rect x={8} y={14} width={200} height={120} rx={6} fill="none" stroke="currentColor" strokeWidth={2} className="text-muted-foreground" />
      <rect x={216} y={14} width={96} height={120} rx={6} fill="currentColor" fillOpacity={0.05} stroke="currentColor" strokeWidth={1.4} strokeDasharray="4 3" className="text-muted-foreground" />
      <text x={264} y={78} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">corridor</text>
      {/* bed */}
      <rect x={28} y={44} width={70} height={30} rx={4} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeWidth={1.4} className="text-muted-foreground" />
      <circle cx={38} cy={59} r={6} fill="currentColor" fillOpacity={0.3} className="text-muted-foreground" />
      <text x={63} y={88} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">patient</text>
      {/* door */}
      <path d="M208 54 L208 94" stroke="currentColor" strokeWidth={4} className="text-muted-foreground" />
      {air && (
        <>
          <path d="M232 74 L212 74 M220 68 L212 74 L220 80" stroke="hsl(350 70% 50%)" strokeWidth={2.4} fill="none" />
          <path d="M14 26 L14 50 M8 40 L14 50 L20 40" stroke="hsl(200 70% 45%)" strokeWidth={2.2} fill="none" />
          <text x={30} y={30} fontSize={8.5} fontWeight={700} fill="hsl(350 70% 42%)">AIIR: air flows IN from the corridor</text>
          <text x={30} y={108} fontSize={8.5} fill="currentColor" className="text-muted-foreground">more than 2.5 Pa negative · ≥12 air changes/h (6 existing)</text>
          <text x={30} y={122} fontSize={8.5} fill="currentColor" className="text-muted-foreground">exhausted outdoors or HEPA filtered · door shut</text>
          <text x={14} y={64} fontSize={7.5} fill="hsl(200 70% 40%)">exhaust</text>
        </>
      )}
      {!air && droplet && (
        <>
          <rect x={118} y={44} width={70} height={30} rx={4} fill="currentColor" fillOpacity={0.08} stroke="currentColor" strokeWidth={1.2} strokeDasharray="3 3" className="text-muted-foreground" />
          <path d="M108 30 L108 92" stroke="hsl(275 60% 50%)" strokeWidth={2} strokeDasharray="5 4" />
          <text x={108} y={104} textAnchor="middle" fontSize={8} fill="hsl(275 60% 42%)">curtain drawn</text>
          <path d="M98 36 L118 36" stroke="hsl(275 60% 50%)" strokeWidth={1.6} markerStart="" />
          <text x={152} y={30} textAnchor="middle" fontSize={8.5} fill="currentColor" className="text-muted-foreground">more than 3 ft between beds</text>
          <text x={30} y={122} fontSize={8.5} fill="hsl(275 60% 42%)" fontWeight={700}>Surgical mask donned at the door · no special air handling</text>
        </>
      )}
      {!air && !droplet && (
        <text x={30} y={122} fontSize={8.5} fill="currentColor" className="text-muted-foreground">{ebp ? 'No room restriction: the resident uses communal areas' : 'Single room preferred; keep the door as policy requires'}</text>
      )}
      {(contact || ebp) && (
        <>
          <rect x={222} y={96} width={54} height={30} rx={4} fill="hsl(30 80% 50% / .18)" stroke="hsl(30 70% 45%)" strokeWidth={1.6} />
          <text x={249} y={108} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="hsl(30 70% 38%)">PPE caddy</text>
          <text x={249} y={119} textAnchor="middle" fontSize={7} fill="hsl(30 70% 38%)">{ebp ? 'high-contact care' : 'gown + gloves'}</text>
        </>
      )}
      {contact && <text x={30} y={148} fontSize={8.5} fill="hsl(30 70% 40%)">Dedicated equipment stays in the room; PPE off before leaving it</text>}
      {air && <text x={30} y={148} fontSize={8.5} fill="hsl(350 70% 42%)">Respirator on BEFORE entry, off AFTER leaving</text>}
    </svg>
  );
}

const GROUP_HUE: Record<string, number> = { viral: 275, bacterial: 210, enteric: 30, mdro: 350, fungal: 160 };

/* ══════════════════ 1. precaution picker (showpiece) ══════════════════ */

function PrecautionPicker() {
  const [id, setId] = useState('varicella');
  const [age, setAge] = useState<AgeBand>('child');
  const [setting, setSetting] = useState<Setting>('acute');
  const r = useMemo(() => resolvePrecautions(id, age, setting), [id, age, setting]);
  const cats = r.categories;
  const donOrder: Record<string, number> = { gown: 1, mask: 2, eye: 3, gloves: 4 };

  return (
    <Frame id="precaution-picker" title="Precaution picker" sub="Organism, age and setting decide the category, the room, the duration and the telephone call." src={['ip-cdc-precautions', 'ip-cdc-appendixa']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Patient" value={age} onChange={setAge} options={[{ v: 'infant', l: 'Infant' }, { v: 'child', l: 'Child, diapered' }, { v: 'adult', l: 'Adult, continent' }]} />
        <Segmented label="Setting" value={setting} onChange={setSetting} options={[{ v: 'acute', l: 'Acute ward' }, { v: 'ltc', l: 'Nursing home' }, { v: 'clinic', l: 'Clinic' }]} />
      </div>
      <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border p-1.5">
        <div className="grid gap-1.5 sm:grid-cols-2">
          {PRECAUTIONS.map((p) => (
            <button key={p.id} type="button" onClick={() => setId(p.id)} aria-pressed={id === p.id}
              className={cn('rounded-lg border px-2 py-1.5 text-left text-xs leading-tight transition hover:border-primary', id === p.id && 'ring-2 ring-primary')}
              style={{ background: `hsl(${GROUP_HUE[p.group]} 70% 50% / .08)`, borderColor: `hsl(${GROUP_HUE[p.group]} 60% 50% / .35)` }}>
              <span className="font-semibold">{p.label}</span>
              <span className="mt-0.5 block text-muted-foreground">{p.suspicion}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" aria-live="polite">
        {cats.map((c) => (
          <span key={c} className="rounded-full border px-2.5 py-1 text-xs font-semibold" style={{ background: `hsl(${CATEGORY_HUE[c]} 70% 50% / .15)`, borderColor: `hsl(${CATEGORY_HUE[c]} 60% 50% / .5)` }}>{CATEGORY_LABEL[c]}</span>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="flex flex-col items-center gap-1">
          <PpeFigure gown={cats.includes('contact') || cats.includes('ebp')} mask={cats.includes('droplet') && !cats.includes('airborne')} respirator={cats.includes('airborne')} eye={cats.length > 1} gloves={cats.includes('contact') || cats.includes('ebp')} numbers={donOrder} />
          <div className="text-center text-[11px] text-muted-foreground">Numbers are the donning order. Removal runs the other way, gloves first.</div>
        </div>
        <ol className="space-y-1 text-sm">
          {r.ppe.map((p, i) => (
            <li key={p} className="flex gap-2"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-bold">{i + 1}</span><span>{p}</span></li>
          ))}
        </ol>
      </div>

      <div className="mt-3"><RoomDiagram categories={cats} /></div>

      <div className="mt-3 grid gap-2 text-sm">
        <div className="rounded-xl bg-muted/60 p-3"><span className="font-semibold">Duration. </span>{r.duration}</div>
        <div className="rounded-xl bg-muted/60 p-3"><span className="font-semibold">What ends it. </span>{r.release}</div>
        <Verdict tone="warn" title="The laboratory's call">{r.labCall}</Verdict>
        {r.publicHealth && <Verdict tone="stop" title="Public health">{r.publicHealth}</Verdict>}
        {r.modifiers.map((m) => <Verdict key={m} tone="info" title="Because of the age or the setting">{m}</Verdict>)}
        {(r.entry.notes ?? []).map((n) => <div key={n} className="rounded-xl border p-3">{n}</div>)}
      </div>
      <Cite ids={r.src} className="mt-2" />
    </Frame>
  );
}

/* ══════════════════════ 2. PPE donning and doffing ══════════════════════ */

const DON_STEPS = [
  { k: 'gown', label: 'Gown', detail: 'Tie at the neck and waist, covering the torso from neck to knees and the arms to the wrist.' },
  { k: 'mask', label: 'Mask or respirator', detail: 'Secure the ties or elastic, fit the nose piece, and for a respirator do a user seal check every time.' },
  { k: 'eye', label: 'Goggles or face shield', detail: 'Over the face and eyes, adjusted to fit.' },
  { k: 'gloves', label: 'Gloves', detail: 'Last, pulled over the cuff of the gown. "Gloves are often the last item to be put on".' },
];
const DOFF_STEPS = [
  { k: 'gloves', label: 'Gloves', detail: 'First: the outside is contaminated. Peel one off against the other, then slide a bare finger under the second.' },
  { k: 'eye', label: 'Goggles or face shield', detail: 'Handle by the headband or ear pieces; the front is contaminated.' },
  { k: 'gown', label: 'Gown', detail: 'Unfasten, pull away from the neck and shoulders touching the inside only, roll inside out. Off before leaving the patient environment.' },
  { k: 'mask', label: 'Mask or respirator', detail: 'Last, after leaving the room, by the ties or elastic without touching the front. Hand hygiene follows.' },
];

function PpeOrder() {
  const [mode, setMode] = useState<'don' | 'doff'>('don');
  const steps = mode === 'don' ? DON_STEPS : DOFF_STEPS;
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const reset = (m?: 'don' | 'doff') => { if (m) setMode(m); setPlaced([]); setWrong(null); setErrors(0); };
  const tap = (k: number) => {
    if (k === placed.length) { setPlaced([...placed, k]); setWrong(null); }
    else { setWrong(k); setErrors((e) => e + 1); }
  };
  const done = placed.length === steps.length;
  const worn = (key: string) => (mode === 'don' ? placed.some((i) => steps[i].k === key) : !placed.some((i) => steps[i].k === key));

  return (
    <Frame id="ppe-order" title="Putting it on, taking it off" sub="Tap the items in order. A wrong tap shows you where the contamination goes." src={['ip-cdc-ppe101']}>
      <Segmented value={mode} onChange={(m) => reset(m)} options={[{ v: 'don', l: 'Donning' }, { v: 'doff', l: 'Doffing' }]} label="Sequence" />
      <div className="mt-3 grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
        <div className="flex justify-center">
          <PpeFigure gown={worn('gown')} mask={worn('mask')} eye={worn('eye')} gloves={worn('gloves')} contaminated={mode === 'doff' && wrong !== null} />
        </div>
        <div>
          <ol className="space-y-1.5">
            {placed.map((k) => (
              <li key={k} className="fade-in flex gap-2 rounded-xl bg-emerald-500/10 p-2 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">{k + 1}</span>
                <span><b>{steps[k].label}.</b> <span className="text-muted-foreground">{steps[k].detail}</span></span>
              </li>
            ))}
          </ol>
          {!done ? (
            <>
              <div className="mb-2 mt-3 text-sm text-muted-foreground">Tap item {placed.length + 1} to {mode === 'don' ? 'put on' : 'take off'}:</div>
              <div className="flex flex-wrap gap-2">
                {steps.map((s, k) => placed.includes(k) ? null : (
                  <button key={s.k} type="button" onClick={() => tap(k)} className={cn('rounded-xl border px-3 py-1.5 text-sm transition hover:border-primary', wrong === k && 'border-rose-500 bg-rose-500/10')}>{s.label}</button>
                ))}
              </div>
              {wrong !== null && (
                <div className="mt-3" aria-live="polite">
                  <Verdict tone="stop" title={mode === 'don' ? 'Out of order' : 'That is where people get contaminated'}>
                    {mode === 'don'
                      ? `${steps[wrong].label} does not come next. Donning runs gown, mask or respirator, eye protection, gloves, with gloves pulled over the gown cuff.`
                      : `Taking the ${steps[wrong].label.toLowerCase()} off now means touching it, or your face, with the dirtiest surface in the room still on your hands. "Outside front of the PPE is the area most likely to be contaminated." Gloves come off first.`}
                  </Verdict>
                </div>
              )}
            </>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm" aria-live="polite">
              <span className="font-semibold">{mode === 'don' ? 'Donned' : 'Doffed'} with {errors} wrong tap{errors === 1 ? '' : 's'}. {mode === 'doff' ? 'Hand hygiene now, and again after the mask.' : 'Hands are clean inside the gloves: nothing else is.'}</span>
              <Button variant="outline" onClick={() => reset()}>Again</Button>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 rounded-xl border p-3 text-sm text-muted-foreground">
        The gown comes off inside the patient's environment, near the point of exit; the respirator comes off after the door is shut behind you. For an airborne room that order is not a nicety: the respirator is the only item still protecting you while you are in the air space.
      </div>
    </Frame>
  );
}

/* ══════════════ 3. hands and surfaces: the claim names the organism ══════════════ */

const SCORE_MARK = ['✗', '~', '✓'];
const SCORE_HUE = [350, 40, 150];

function SporeClean() {
  const [cell, setCell] = useState<{ a: AgentId; t: TargetId }>({ a: 'alcohol', t: 'cdiff' });
  const call = agentCall(cell.a, cell.t);
  const agent = AGENTS.find((a) => a.id === cell.a)!;
  const target = TARGETS.find((t) => t.id === cell.t)!;
  return (
    <Frame id="spore-clean" title="Hands and surfaces: does the claim name the organism?" sub="Tap any square. Colour carries a mark and a word as well, so the panel reads without colour." src={['ip-cdc-hands', 'ip-shea-cdi-2022', 'ip-cdc-cauris', 'ip-cdc-norovirus']}>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full border-separate border-spacing-1 text-xs">
          <caption className="sr-only">Efficacy of hand and surface agents against five organisms</caption>
          <thead>
            <tr>
              <th scope="col" className="text-left font-semibold">Agent</th>
              {TARGETS.map((t) => <th key={t.id} scope="col" className="px-1 text-center font-semibold leading-tight">{t.label}<span className="block font-normal text-muted-foreground">{t.kind}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {AGENTS.map((a) => (
              <tr key={a.id}>
                <th scope="row" className="max-w-[9rem] text-left align-middle font-medium leading-tight">
                  {a.label}
                  <span className="block font-normal text-muted-foreground">{a.where === 'hands' ? 'hands' : 'surfaces'}</span>
                </th>
                {TARGETS.map((t) => {
                  const c = agentCall(a.id, t.id);
                  const on = cell.a === a.id && cell.t === t.id;
                  return (
                    <td key={t.id} className="p-0">
                      <button type="button" onClick={() => setCell({ a: a.id, t: t.id })} aria-pressed={on}
                        aria-label={`${a.label} against ${t.label}: ${c.label}`}
                        className={cn('h-full w-full rounded-lg border px-1 py-2 text-center transition hover:brightness-105', on && 'ring-2 ring-primary')}
                        style={{ background: `hsl(${SCORE_HUE[c.score]} 70% 50% / .16)`, borderColor: `hsl(${SCORE_HUE[c.score]} 60% 50% / .45)` }}>
                        <span className="block text-sm font-bold" style={{ color: `hsl(${SCORE_HUE[c.score]} 65% 38%)` }}>{SCORE_MARK[c.score]}</span>
                        <span className="block leading-tight" style={{ color: `hsl(${SCORE_HUE[c.score]} 65% 32%)` }}>{c.label}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3" aria-live="polite">
        <Verdict tone={call.score === 2 ? 'ok' : call.score === 1 ? 'warn' : 'stop'} title={`${agent.label} against ${target.label}: ${call.label}`}>
          {call.why}
          <div className="mt-1 text-xs opacity-80">Contact time: {agent.contact}.</div>
        </Verdict>
        <Cite ids={call.src} className="mt-2" />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border p-3 text-sm">
          <div className="font-semibold">The C. difficile room, spelled out</div>
          <ul className="mt-1 space-y-1 text-muted-foreground">
            <li>Gloves on at the door: this is the step that keeps spores off hands.</li>
            <li>Soap and water after care during an outbreak; a 60-second wash still removes under 1 log10 of spores.</li>
            <li>Surfaces: an EPA List K sporicide, 1:10 sodium hypochlorite being the named example.</li>
            <li>Contact precautions at least 48 h after diarrhoea resolves, on the NAAT result whatever the toxin immunoassay says.</li>
          </ul>
        </div>
        <div className="rounded-xl border p-3 text-sm">
          <div className="font-semibold">The C. auris room, spelled out</div>
          <ul className="mt-1 space-y-1 text-muted-foreground">
            <li>Alcohol rub is fine for hands when they are not visibly soiled.</li>
            <li>Surfaces need an EPA List P product naming C. auris. Quaternary ammonium alone is not effective, and a C. albicans claim does not transfer.</li>
            <li>Contact precautions for the whole inpatient stay, single room where possible.</li>
            <li>Colonisation persists for months and probably indefinitely, so the record flag, not a clearance culture, is what protects the readmission.</li>
          </ul>
        </div>
      </div>
    </Frame>
  );
}

/* ══════════════════════ 4. alert triage ══════════════════════ */

type Route = 'routine' | 'ward' | 'ipc' | 'ph';
const ROUTES: { v: Route; l: string; when: string }[] = [
  { v: 'routine', l: 'Routine report', when: 'Into the record with the usual turnaround, with a comment where it steers the reader' },
  { v: 'ward', l: 'Telephone the ward now', when: 'Critical result: read back and recorded' },
  { v: 'ipc', l: 'Telephone infection prevention', when: 'Same working day; the same day the pattern is seen' },
  { v: 'ph', l: 'Notify public health', when: 'Immediate urgent conditions by telephone within 24 h; containment MDROs promptly, within 24 h; standard conditions in the next reporting cycle' },
];

interface AlertItem { id: string; text: string; right: Route; why: string; src: string[] }
const ALERTS: AlertItem[] = [
  { id: 'a1', text: 'Blood culture, bottle 1 of 2, flagged at 11 h: Gram-positive cocci in clusters. The patient is on no antimicrobial.', right: 'ward', why: 'A positive blood culture Gram stain is a critical result: telephone it, with read-back, before any identification. Infection prevention does not need this one; the organism is not yet known and nothing about it is unusual.', src: ['ip-cdc-labsteward'] },
  { id: 'a2', text: 'Cerebrospinal fluid from a 17-year-old: Gram-negative diplococci on the direct smear.', right: 'ward', why: 'Telephone the ward first: droplet precautions go on at once and chemoprophylaxis is needed for household contacts and for staff with unprotected airway exposure. Meningococcal disease is also notifiable, standard timeframe, with the isolate submitted for serogrouping, but the telephone call to the ward is the first move.', src: ['ip-cdc-appendixa', 'ip-nndss-timeframe'] },
  { id: 'a3', text: 'Sputum from a man admitted 3 days ago to an open bay with weight loss and cough: acid-fast bacilli seen, 2+.', right: 'ward', why: 'Telephone immediately: the patient is in the wrong room and everyone in the bay has been exposed. Infection prevention is the next call, and tuberculosis is notifiable in the standard timeframe with the isolate going to the public health laboratory. Waiting for the culture would waste weeks.', src: ['ip-cdc-tb-2005'] },
  { id: 'a4', text: 'Axillary and groin screening swab from a patient transferred from a long-term acute care hospital: Candidozyma auris. The first in this hospital.', right: 'ipc', why: 'A first isolate of a targeted organism is an infection prevention emergency, not a report: contact precautions, single room, a point prevalence survey of room and bathroom sharers. Public health follows promptly, within 24 h, under the containment strategy. The patient is colonised, not ill, so there is nothing for the ward to act on clinically.', src: ['ip-cdc-cauris', 'ip-cdc-mdro'] },
  { id: 'a5', text: 'Klebsiella pneumoniae from urine: meropenem non-susceptible, modified carbapenem inactivation method positive, PCR negative for KPC, NDM, OXA-48, VIM and IMP.', right: 'ipc', why: 'A phenotype-positive, PCR-negative isolate is still a confirmed carbapenemase producer under the 2018 case definition, and the isolate goes to a regional Antibiotic Resistance Laboratory Network laboratory for characterisation. Reporting it routinely because the gene panel was negative is the error.', src: ['ip-cste-cpcre', 'ip-cdc-mdro'] },
  { id: 'a6', text: 'Measles IgM positive with a positive throat swab RT-PCR in an unvaccinated 2-year-old seen in clinic yesterday.', right: 'ph', why: 'Measles is an immediately notifiable, urgent condition: telephone within 24 hours, then the electronic notification, and send the specimen for genotyping. Infection prevention works in parallel on the clinic exposure list, including everyone who used that air space for 2 hours after the child left it.', src: ['ip-nndss-timeframe', 'ip-cdc-hcp'] },
  { id: 'a7', text: 'Three blood cultures in eight days from one surgical ward, each a single bottle growing Staphylococcus epidermidis with an identical antibiogram.', right: 'ipc', why: 'This is a pattern, not a patient: an identical phenotype appearing repeatedly in single bottles from one area points at a collection practice or a shared skin-antisepsis problem. Telephone infection prevention with the contamination rate for that ward; treating each as a routine contaminant hides the cluster.', src: ['ip-cdc-labsteward'] },
  { id: 'a8', text: 'Bag urine from a 9-month-old: three organisms, each about 10^4 CFU/mL.', right: 'routine', why: 'Mixed growth from a bag specimen is a collection artefact. Report it with the comment that a bag specimen cannot establish urinary infection in an infant and that a catheter or suprapubic specimen is needed. No call: the finding is about the specimen, not the patient or the ward.', src: ['ip-cdc-labsteward'] },
  { id: 'a9', text: 'Bordetella pertussis PCR positive on a 6-week-old admitted with apnoea.', right: 'ward', why: 'Telephone: droplet precautions until 5 days of effective therapy, and the household and exposed infants need prophylaxis now. Pertussis is notifiable in the standard timeframe, so public health comes through the usual electronic route rather than a telephone call.', src: ['ip-cdc-appendixa', 'ip-nndss-timeframe'] },
  { id: 'a10', text: 'MRSA from a chronic wound swab in a patient whose record already carries an MRSA flag and who is already in contact precautions.', right: 'routine', why: 'Nothing changed: the flag is on, the precautions are on, the result goes into the record. Telephoning known colonisation trains the ward to ignore your calls.', src: ['ip-cdc-appendixa'] },
  { id: 'a11', text: 'Legionella pneumophila urinary antigen positive in a patient whose pneumonia began on hospital day 9.', right: 'ipc', why: 'Onset after admission points at the building: infection prevention has to look at the water system, and other cases need seeking. Legionellosis is notifiable in the standard timeframe as well, and a lower respiratory specimen should be cultured so an isolate exists to compare with environmental isolates.', src: ['ip-nndss-timeframe', 'ip-cdc-labsteward'] },
  { id: 'a12', text: 'Anaerobic bottle positive at 118 h with Cutibacterium acnes (formerly Propionibacterium acnes), 1 of 4 bottles, from a patient with no device and no fever.', right: 'routine', why: 'One late anaerobic bottle of a skin anaerobe in a patient with no prosthesis is a contaminant. Report it with a comment that says so; the point of the comment is to stop the vancomycin that a bare "Gram-positive bacilli" would start.', src: ['ip-cdc-labsteward'] },
];

function AlertTriage() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<Route | null>(null);
  const [score, setScore] = useState(0);
  const it = ALERTS[i];
  const done = i >= ALERTS.length;
  const choose = (r: Route) => { if (pick) return; setPick(r); if (r === it.right) setScore((s) => s + 1); };
  return (
    <Frame id="alert-triage" title="Which results get a telephone call?" sub="A morning's results. Decide what each one needs first." src={['ip-cdc-labsteward', 'ip-cdc-mdro', 'ip-nndss-timeframe']}>
      {done ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <div className="text-lg font-semibold">{score} / {ALERTS.length} routed correctly</div>
          <p className="max-w-md text-sm text-muted-foreground">Three rules carry most of it: a sterile-site finding is telephoned to the ward, a pattern or a targeted organism is telephoned to infection prevention, and a notifiable condition goes to public health on its own clock.</p>
          <Button variant="outline" onClick={() => { setI(0); setPick(null); setScore(0); }}>Again</Button>
        </div>
      ) : (
        <>
          <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground"><span>Result {i + 1} of {ALERTS.length}</span><span>{score} right</span></div>
          <div className="rounded-xl border-2 border-dashed p-3 text-sm font-medium">{it.text}</div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {ROUTES.map((r) => {
              const right = pick && r.v === it.right;
              const wrong = pick === r.v && r.v !== it.right;
              return (
                <button key={r.v} type="button" disabled={!!pick} onClick={() => choose(r.v)}
                  className={cn('rounded-xl border p-2.5 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5', right && 'ring-2 ring-emerald-500', wrong && 'opacity-80 ring-2 ring-rose-500')}>
                  <span className="font-semibold">{r.l}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{r.when}</span>
                </button>
              );
            })}
          </div>
          {pick && (
            <div className="fade-in mt-3" aria-live="polite">
              <Verdict tone={pick === it.right ? 'ok' : 'warn'} title={pick === it.right ? 'Right' : `It is: ${ROUTES.find((r) => r.v === it.right)!.l}`}>{it.why}</Verdict>
              <div className="mt-2 flex items-center justify-between">
                <Cite ids={it.src} />
                <Button onClick={() => { setI(i + 1); setPick(null); }}>{i + 1 === ALERTS.length ? 'Score' : 'Next result'}</Button>
              </div>
            </div>
          )}
        </>
      )}
    </Frame>
  );
}

/* ══════════════════ 5. outbreak board (showpiece) ══════════════════ */

interface OCase { n: number; room: number; onsetH: number; specimen: string; who: string }
interface Scenario {
  id: string; label: string; brief: string;
  cases: OCase[]; population: number; incubationMean: number; incubationMin: number; incubationNote: string;
  truth: 'point' | 'propagated' | 'pseudo';
  shared: string; typing: string; verdict: string; src: string[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'noro', label: 'Vomiting on a paediatric ward', brief: 'Eight children and two nurses on a 24-bed paediatric ward have vomiting and diarrhoea over five days. Stool from two children is positive for norovirus.',
    cases: [
      { n: 1, room: 1, onsetH: 0, specimen: 'Stool: norovirus RNA detected', who: 'Child, bay 1' },
      { n: 2, room: 1, onsetH: 10, specimen: 'Clinical only', who: 'Child, bay 1' },
      { n: 3, room: 2, onsetH: 34, specimen: 'Clinical only', who: 'Nurse, bay 1-2' },
      { n: 4, room: 3, onsetH: 40, specimen: 'Stool: norovirus RNA detected', who: 'Child, bay 2' },
      { n: 5, room: 3, onsetH: 46, specimen: 'Clinical only', who: 'Child, bay 2' },
      { n: 6, room: 4, onsetH: 70, specimen: 'Clinical only', who: 'Child, side room' },
      { n: 7, room: 5, onsetH: 78, specimen: 'Clinical only', who: 'Nurse, bay 3' },
      { n: 8, room: 6, onsetH: 84, specimen: 'Clinical only', who: 'Child, bay 3' },
      { n: 9, room: 7, onsetH: 108, specimen: 'Clinical only', who: 'Child, bay 4' },
      { n: 10, room: 8, onsetH: 116, specimen: 'Clinical only', who: 'Child, bay 4' },
    ],
    population: 34, incubationMean: 30, incubationMin: 12,
    incubationNote: 'Norovirus incubation is 12-48 h, most recover after 12-72 h, and shedding continues for at least 2-3 weeks after symptoms stop.',
    truth: 'propagated', shared: 'A shared playroom and two shared bathrooms; no common meal or procedure.',
    typing: 'Sequencing report: all five sequenced specimens are genogroup II, genotype GII.4, indistinguishable. The typing cannot separate person-to-person spread from a shared source, because the whole ward is one chain.',
    verdict: 'Waves about one incubation period apart, spreading room by room away from bay 1, with staff cases interleaved: person-to-person spread. Contact precautions to 48 h after symptoms resolve, soap and water after patient contact, symptomatic patients cohorted, ill staff off for 48 h after symptoms stop, and cleaning stepped up to twice daily with high-touch surfaces three times daily.',
    src: ['ip-cdc-norovirus', 'ip-cdc-epi6'],
  },
  {
    id: 'serratia', label: 'Four neonatal bacteraemias in 36 hours', brief: 'Four infants in a 20-cot neonatal unit have Serratia marcescens bacteraemia within 36 hours. All four received lipid emulsion drawn in the unit\u2019s preparation area on the same evening. None of the other infants is unwell.',
    cases: [
      { n: 1, room: 2, onsetH: 0, specimen: 'Blood culture: S. marcescens', who: 'Infant, 980 g' },
      { n: 2, room: 3, onsetH: 7, specimen: 'Blood culture: S. marcescens', who: 'Infant, 1240 g' },
      { n: 3, room: 5, onsetH: 16, specimen: 'Blood culture: S. marcescens', who: 'Infant, 2100 g' },
      { n: 4, room: 6, onsetH: 31, specimen: 'Blood culture: S. marcescens', who: 'Infant, 1510 g' },
    ],
    population: 20, incubationMean: 24, incubationMin: 8,
    incubationNote: 'For an intravenous inoculum the interval from exposure to the first positive culture is short and tight, which is what makes the curve so narrow.',
    truth: 'point', shared: 'One preparation area, one multi-dose vial batch, one evening.',
    typing: 'Sequencing report: all four blood isolates and the isolate from the opened vial are the same sequence type and differ by 0-1 SNPs. The environmental match closes it.',
    verdict: 'Every case inside one short exposure window, no spread afterwards, one shared product: a common point source. Quarantine the batch, stop drawing from multi-dose vials for more than one patient, and culture the product rather than the staff.',
    src: ['ip-cdc-epi6', 'ip-cdc-field'],
  },
  {
    id: 'scope', label: 'Pseudomonas in six bronchoalveolar lavages', brief: 'Six bronchoalveolar lavage specimens over three weeks grow Pseudomonas aeruginosa with an identical antibiogram. All six patients had bronchoscopy in the same suite. None has fever, a new infiltrate or a rising white cell count, and none was treated.',
    cases: [
      { n: 1, room: 1, onsetH: 0, specimen: 'BAL: P. aeruginosa 10^3 CFU/mL', who: 'Outpatient, suite A' },
      { n: 2, room: 1, onsetH: 96, specimen: 'BAL: P. aeruginosa 10^3 CFU/mL', who: 'Outpatient, suite A' },
      { n: 3, room: 1, onsetH: 168, specimen: 'BAL: P. aeruginosa 10^2 CFU/mL', who: 'Inpatient, suite A' },
      { n: 4, room: 1, onsetH: 288, specimen: 'BAL: P. aeruginosa 10^3 CFU/mL', who: 'Outpatient, suite A' },
      { n: 5, room: 1, onsetH: 384, specimen: 'BAL: P. aeruginosa 10^2 CFU/mL', who: 'Inpatient, suite A' },
      { n: 6, room: 1, onsetH: 480, specimen: 'BAL: P. aeruginosa 10^3 CFU/mL', who: 'Outpatient, suite A' },
    ],
    population: 61, incubationMean: 48, incubationMin: 12,
    incubationNote: 'There is no incubation period to count back from, because nobody is infected. The dates are procedure dates, not onset dates.',
    truth: 'pseudo', shared: 'One bronchoscope, one automated reprocessor, and the tap water used to rinse the channels.',
    typing: 'Sequencing report: all six isolates and the rinse water from the reprocessor are one sequence type, 0-2 SNPs apart. The scope has a damaged channel.',
    verdict: 'Specimens are infected, patients are not: a pseudo-outbreak from the instrument or its rinse water. In a systematic review of bronchoscopy-related clusters there were 23 outbreaks and 52 pseudo-outbreaks; scope defects tracked with P. aeruginosa and contaminated water with nontuberculous mycobacteria and Legionella. Quarantine the scope, culture the channels and the rinse water, and do not treat the patients.',
    src: ['ip-kakoullis-2024'],
  },
];

function UnitMap({ sc }: { sc: Scenario }) {
  const rooms = sc.id === 'scope' ? 1 : 8;
  const byRoom = new Map<number, OCase[]>();
  for (const c of sc.cases) byRoom.set(c.room, [...(byRoom.get(c.room) ?? []), c]);
  return (
    <svg viewBox="0 0 340 150" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label={`Unit map with ${sc.cases.length} cases marked`}>
      <rect x={10} y={66} width={320} height={20} fill="currentColor" fillOpacity={0.06} className="text-muted-foreground" />
      <text x={170} y={80} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">corridor</text>
      {Array.from({ length: rooms }, (_, k) => k + 1).map((rm) => {
        const top = rm <= Math.ceil(rooms / 2);
        const col = top ? rm - 1 : rm - Math.ceil(rooms / 2) - 1;
        const w = rooms === 1 ? 150 : 76;
        const x = 12 + col * (w + 3);
        const y = top ? 12 : 90;
        const cs = byRoom.get(rm) ?? [];
        return (
          <g key={rm}>
            <rect x={x} y={y} width={w} height={50} rx={4} fill={cs.length ? 'hsl(350 70% 50% / .14)' : 'currentColor'} fillOpacity={cs.length ? undefined : 0.04} stroke={cs.length ? 'hsl(350 60% 50% / .6)' : 'currentColor'} strokeOpacity={cs.length ? 1 : 0.4} strokeWidth={1.4} className={cs.length ? undefined : 'text-muted-foreground'} />
            <text x={x + 4} y={y + 12} fontSize={8} fill="currentColor" className="text-muted-foreground">{rooms === 1 ? 'Bronchoscopy suite A' : `Bay ${rm}`}</text>
            {cs.map((c, k) => (
              <g key={c.n}>
                <circle cx={x + 12 + k * 17} cy={y + 30} r={7} fill="hsl(350 70% 48%)" />
                <text x={x + 12 + k * 17} y={y + 33} textAnchor="middle" fontSize={8} fontWeight={700} fill="#fff">{c.n}</text>
                <text x={x + 12 + k * 17} y={y + 45} textAnchor="middle" fontSize={6.5} fill="currentColor" className="text-muted-foreground">{Math.round(c.onsetH / 24)}d</text>
              </g>
            ))}
          </g>
        );
      })}
      <text x={12} y={146} fontSize={8} fill="currentColor" className="text-muted-foreground">Shared: {sc.shared}</text>
    </svg>
  );
}

function OutbreakBoard() {
  const [sid, setSid] = useState('noro');
  const sc = SCENARIOS.find((s) => s.id === sid)!;
  const [bin, setBin] = useState(24);
  const [inc, setInc] = useState(30);
  const [pick, setPick] = useState<'point' | 'propagated' | 'pseudo' | null>(null);
  const [typing, setTyping] = useState(false);
  const pickScenario = (v: string) => { const s = SCENARIOS.find((x) => x.id === v)!; setSid(v); setPick(null); setTyping(false); setInc(s.incubationMean); setBin(24); };

  const hours = sc.cases.map((c) => c.onsetH);
  const bins = useMemo(() => binCases(hours, bin), [hours, bin]);
  const maxN = Math.max(1, ...bins.map((b) => b.n));
  const peak = bins.reduce((best, b) => (b.n > best.n ? b : best), bins[0] ?? { bin: 0, n: 0 });
  const win = exposureWindowHours(peak.bin + bin / 2, Math.min(...hours), inc, Math.max(1, Math.round(inc * 0.4)));
  const shape = curveShape(hours, inc);
  const ar = attackRatePct(sc.cases.length, sc.population);
  const span = Math.max(bin, Math.max(...hours) + bin);

  return (
    <Frame id="outbreak-board" title="Outbreak board" sub="Read the map and the line list, build the curve, name the hypothesis, then open the sequencing report." src={['ip-cdc-epi6', 'ip-cdc-field']}>
      <Segmented label="Scenario" value={sid} onChange={pickScenario} options={SCENARIOS.map((s) => ({ v: s.id, l: s.label }))} />
      <p className="mt-2 text-sm text-muted-foreground">{sc.brief}</p>
      <div className="mt-3"><UnitMap sc={sc} /></div>

      <div className="mt-3 min-w-0 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Line list</caption>
          <thead className="text-muted-foreground"><tr><th scope="col" className="py-1 pr-2">#</th><th scope="col" className="pr-2">Day, hour</th><th scope="col" className="pr-2">Place</th><th scope="col" className="pr-2">Who</th><th scope="col">Specimen</th></tr></thead>
          <tbody>
            {sc.cases.map((c) => (
              <tr key={c.n} className="border-t">
                <td className="py-1 pr-2 font-semibold tabular-nums">{c.n}</td>
                <td className="pr-2 tabular-nums">d{Math.floor(c.onsetH / 24) + 1}, {String(c.onsetH % 24).padStart(2, '0')}:00</td>
                <td className="pr-2">{sc.id === 'scope' ? 'Suite A' : `Bay ${c.room}`}</td>
                <td className="pr-2">{c.who}</td>
                <td>{c.specimen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Curve interval" value={bin} min={6} max={48} step={6} unit=" h" onChange={setBin} hint="Use intervals of half an incubation period or less" />
        <Slider label="Average incubation period" value={inc} min={6} max={96} step={6} unit=" h" onChange={setInc} hint={sc.incubationNote} />
      </div>

      <div className="mt-2">
        <Plot w={360} h={190} x={[0, span]} y={[0, maxN + 1]} xLabel="hours from the first case" yLabel="cases" xTicks={[0, Math.round(span / 3), Math.round((2 * span) / 3), span]} yTicks={Array.from({ length: maxN + 2 }, (_, k) => k)} title="Epidemic curve">
          {(sx, sy) => (
            <g>
              {sc.truth !== 'pseudo' && (
                <rect x={sx(Math.max(0, win.lo))} width={Math.max(2, sx(win.hi) - sx(Math.max(0, win.lo)))} y={sy(maxN + 1)} height={sy(0) - sy(maxN + 1)} fill="hsl(40 80% 50% / .16)" />
              )}
              {bins.map((b) => (
                <rect key={b.bin} x={sx(b.bin) + 1} width={Math.max(2, sx(b.bin + bin) - sx(b.bin) - 2)} y={sy(b.n)} height={Math.max(0, sy(0) - sy(b.n))} fill="hsl(200 70% 45%)" fillOpacity={0.75} />
              ))}
              <path d={pathOf([[0, 0], [span, 0]], sx, sy)} stroke="currentColor" strokeOpacity={0.3} fill="none" />
            </g>
          )}
        </Plot>
        <div className="text-center text-[11px] text-muted-foreground">{sc.truth !== 'pseudo' ? 'The shaded band is the estimated exposure period: one average incubation back from the peak, the minimum incubation back from the first case, widened 25% either side.' : 'No exposure band is drawn: these are procedure dates, not onsets.'}</div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Cases" value={sc.cases.length} />
        <Stat label="At risk" value={sc.population} />
        <Stat label="Attack rate" value={`${ar.toFixed(1)}%`} />
        <Stat label="Curve reads as" value={shape === 'point' ? 'point source' : shape === 'propagated' ? 'propagated' : shape === 'continuous' ? 'continuous' : 'too few cases'} />
      </div>
      {sc.truth !== 'pseudo' && (
        <div className="mt-2 rounded-xl bg-muted/60 p-3 text-sm">
          Exposure estimate: {win.fromPeak.toFixed(0)} h from the peak, {win.fromFirst.toFixed(0)} h from the first case — {win.agree ? 'the two agree' : 'the two disagree, so treat the window as wide and keep looking'}. Probable exposure period {win.lo.toFixed(0)} h to {win.hi.toFixed(0)} h from the first onset.
        </div>
      )}

      <div className="mt-3">
        <div className="mb-1 text-sm font-medium">Your hypothesis</div>
        <div className="grid gap-2 sm:grid-cols-3">
          {([['point', 'Common point source'], ['propagated', 'Person to person'], ['pseudo', 'Pseudo-outbreak']] as const).map(([v, l]) => (
            <button key={v} type="button" disabled={!!pick} onClick={() => setPick(v)}
              className={cn('rounded-xl border p-2.5 text-sm font-medium transition', !pick && 'hover:border-primary hover:bg-primary/5', pick === v && v === sc.truth && 'ring-2 ring-emerald-500', pick === v && v !== sc.truth && 'ring-2 ring-rose-500', pick && v === sc.truth && 'ring-2 ring-emerald-500')}>{l}</button>
          ))}
        </div>
      </div>
      {pick && (
        <div className="fade-in mt-3 space-y-2" aria-live="polite">
          <Verdict tone={pick === sc.truth ? 'ok' : 'warn'} title={pick === sc.truth ? 'That is what the data say' : 'Not quite'}>{sc.verdict}</Verdict>
          {!typing ? <Button variant="outline" onClick={() => setTyping(true)}>Open the sequencing report</Button> : <Verdict tone="info" title="Typing, which arrives last">{sc.typing}</Verdict>}
          <div className="flex items-center justify-between"><Cite ids={sc.src} /><Button variant="outline" onClick={() => { setPick(null); setTyping(false); }}>Reset</Button></div>
        </div>
      )}
    </Frame>
  );
}

/* ══════════════════════ 6. typing laboratory ══════════════════════ */

interface Isolate { id: string; who: string; phenotype: string; bands: number[]; st: string; snps: number; lesson: string }

/** Five isolates from one surgical unit, four weeks apart end to end. Band positions are kb on the drawn gel. */
const ISOLATES: Isolate[] = [
  { id: 'A', who: 'Index case, bay 2, day 0', phenotype: 'OXA-R, ERY-R, CLI-R (inducible), GEN-S, SXT-S', bands: [630, 450, 310, 240, 170, 120, 85, 55], st: 'ST22', snps: 0, lesson: 'The index. Everything else is measured against this one.' },
  { id: 'B', who: 'Bay 2, day 6', phenotype: 'OXA-R, ERY-R, CLI-R (inducible), GEN-S, SXT-S', bands: [680, 430, 330, 240, 155, 120, 70, 48], st: 'ST36', snps: 84, lesson: 'Identical antibiogram, different organism. A phenotype has only a handful of states, so two unrelated strains match by chance all the time. This is the trap the ward falls into when it calls an outbreak off the susceptibility report.' },
  { id: 'C', who: 'Bay 3, day 11', phenotype: 'OXA-R, ERY-S, CLI-S, GEN-S, SXT-S', bands: [630, 450, 310, 240, 170, 120, 85, 60], st: 'ST22', snps: 2, lesson: 'Different antibiogram, same strain: the macrolide determinant sits on a mobile element that this isolate has lost. Two SNPs is transmission; the phenotype difference is noise.' },
  { id: 'D', who: 'Bay 5, day 19', phenotype: 'OXA-R, ERY-R, CLI-R, GEN-R, SXT-S', bands: [630, 420, 310, 225, 170, 110, 85, 55], st: 'ST22', snps: 61, lesson: 'Same sequence type, not the same strain. MLST reads seven housekeeping genes, so it resolves lineages, not transmission. ST22 is a whole epidemic lineage in Europe.' },
  { id: 'E', who: 'Bay 1, day 26', phenotype: 'OXA-R, ERY-R, CLI-R (inducible), GEN-S, SXT-R', bands: [630, 450, 310, 240, 170, 120, 85, 55], st: 'ST22', snps: 48, lesson: 'Indistinguishable gel pattern, same ST, and still above the cut-off: 48 whole-genome SNPs rules out transmission within the previous 6 months. A gel cannot see 48 changes spread across 2.8 Mb.' },
];

function Gel({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const ladder = [700, 600, 500, 400, 300, 200, 100, 50];
  const yOf = (kb: number) => 18 + (1 - (Math.log10(kb) - Math.log10(40)) / (Math.log10(750) - Math.log10(40))) * 128;
  return (
    <svg viewBox="0 0 300 165" className="h-auto w-full rounded-xl bg-muted/40" role="img" aria-label="Pulsed-field gel with a ladder and five isolate lanes">
      {ladder.map((kb) => (
        <g key={kb}>
          <line x1={34} x2={46} y1={yOf(kb)} y2={yOf(kb)} stroke="currentColor" strokeWidth={2} className="text-muted-foreground" />
          <text x={30} y={yOf(kb) + 3} textAnchor="end" fontSize={7} fill="currentColor" className="text-muted-foreground">{kb}</text>
        </g>
      ))}
      <text x={40} y={160} textAnchor="middle" fontSize={7} fill="currentColor" className="text-muted-foreground">kb</text>
      {ISOLATES.map((iso, k) => {
        const x = 62 + k * 46;
        const on = iso.id === selected;
        return (
          <g key={iso.id} onClick={() => onSelect(iso.id)} style={{ cursor: 'pointer' }}>
            <rect x={x} y={14} width={38} height={134} rx={3} fill={on ? 'hsl(200 70% 50% / .12)' : 'transparent'} stroke={on ? 'hsl(200 70% 45%)' : 'currentColor'} strokeOpacity={on ? 1 : 0.2} strokeWidth={1.2} className={on ? undefined : 'text-muted-foreground'} />
            {iso.bands.map((kb) => <line key={kb} x1={x + 4} x2={x + 34} y1={yOf(kb)} y2={yOf(kb)} stroke="currentColor" strokeWidth={3} strokeOpacity={0.85} />)}
            <text x={x + 19} y={160} textAnchor="middle" fontSize={9} fontWeight={on ? 700 : 500} fill="currentColor">{iso.id}</text>
          </g>
        );
      })}
    </svg>
  );
}

function bandDiff(a: number[], b: number[]) {
  const tol = 8;
  const unmatched = (x: number[], y: number[]) => x.filter((v) => !y.some((w) => Math.abs(w - v) <= tol)).length;
  return Math.max(unmatched(a, b), unmatched(b, a));
}

function TypingLab() {
  const [sel, setSel] = useState('B');
  const [org, setOrg] = useState<TypeOrganism>('mrsa');
  const iso = ISOLATES.find((i) => i.id === sel)!;
  const index = ISOLATES[0];
  const rule = SNP_RULES[org];
  const diff = bandDiff(index.bands, iso.bands);
  const pf = pfgeCall(diff);
  const v = snpVerdict(org, iso.snps);
  const years = rule.ratePerYear ? yearsFromSnps(iso.snps, rule.ratePerYear) : null;
  const agree = [
    { method: 'Phenotype (antibiogram)', same: iso.phenotype === index.phenotype, note: 'Same resistance pattern' },
    { method: 'PFGE', same: diff <= 3, note: `${diff} band difference${diff === 1 ? '' : 's'}: ${pf.label}` },
    { method: 'MLST', same: iso.st === index.st, note: `${iso.st} against ${index.st}` },
    { method: `WGS (${rule.unit})`, same: v === 0, note: `${iso.snps} against a cut-off of ${rule.lower} and ${rule.upper}` },
  ];
  return (
    <Frame id="typing-lab" title="Four methods, five isolates" sub="Tap a lane. The methods disagree on purpose: that is the lesson." src={['ip-tenover-1995', 'ip-davis-2003', 'ip-maiden-1998', 'ip-coll-2020']}>
      <Gel selected={sel} onSelect={setSel} />
      <div className="mt-2 flex flex-wrap gap-1.5">
        {ISOLATES.map((i) => (
          <button key={i.id} type="button" onClick={() => setSel(i.id)} aria-pressed={sel === i.id}
            className={cn('rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:border-primary', sel === i.id && 'ring-2 ring-primary')}>Isolate {i.id}</button>
        ))}
      </div>
      <div className="mt-3"><Segmented label="Which organism's genomic cut-off are you applying?" value={org} onChange={setOrg} options={[{ v: 'mrsa', l: 'MRSA' }, { v: 'tb', l: 'M. tuberculosis' }, { v: 'cdiff', l: 'C. difficile' }]} /></div>

      <div className="mt-3 text-sm text-muted-foreground">{iso.who} · {iso.phenotype}</div>
      <div className="mt-2 min-w-0 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Does each method call isolate {sel} the same strain as the index?</caption>
          <thead className="text-muted-foreground"><tr><th scope="col" className="py-1 pr-2">Method</th><th scope="col" className="pr-2">Same strain?</th><th scope="col">What it saw</th></tr></thead>
          <tbody>
            {agree.map((a) => (
              <tr key={a.method} className="border-t">
                <td className="py-1 pr-2 font-medium">{a.method}</td>
                <td className="pr-2 font-semibold" style={{ color: a.same ? 'hsl(150 65% 32%)' : 'hsl(350 65% 42%)' }}>{a.same ? 'yes' : 'no'}</td>
                <td className="text-muted-foreground">{a.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={v === 0 ? 'stop' : v === 1 ? 'warn' : 'ok'} title={`${rule.label} rule: ${SNP_VERDICT_LABEL[v]}`}>
          At or below {rule.lower} {rule.unit} linkage is consistent with transmission; above {rule.upper} it is not supported. Isolate {iso.id} sits at {iso.snps}.
          {years !== null && <div className="mt-1">At the published rate of {rule.ratePerYear} per genome per year, {iso.snps} differences imply about {years.toFixed(1)} years of divergence along the two branches — arithmetic on the rate, not a published threshold.</div>}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm"><span className="font-semibold">Isolate {iso.id}. </span>{iso.lesson}</div>
        <div className="rounded-xl bg-muted/60 p-3 text-sm"><span className="font-semibold">Caveat that travels with the number. </span>{rule.caveat}</div>
        <div className="rounded-xl bg-muted/60 p-3 text-sm"><span className="font-semibold">On the gel. </span>{pf.why} MLST reads about 470 bp of each of seven housekeeping genes and names the allele combination a sequence type; its point is portability, since "sequence data are truly portable between laboratories" while a gel image is not.</div>
      </div>
      <Cite ids={rule.src} className="mt-2" />
    </Frame>
  );
}

/* ══════════════════════ 7. surveillance rate ══════════════════════ */

function RateCalc() {
  const [events, setEvents] = useState(5);
  const [deviceDays, setDeviceDays] = useState(1240);
  const [patientDays, setPatientDays] = useState(2480);
  const [windowDays, setWindowDays] = useState(14);
  const rate = devicePer1000(events, deviceDays);
  const util = deviceUtilization(deviceDays, patientDays);
  const kept = useMemo(() => dedupe(DEDUPE_DEMO, windowDays), [windowDays]);
  const keptKeys = new Set(kept.map((r) => `${r.patient}|${r.organism}|${r.day}`));
  const halfDays = devicePer1000(events, Math.max(1, Math.round(deviceDays / 2)));
  const curve = useMemo(() => {
    const pts: [number, number][] = [];
    for (let d = 200; d <= 2600; d += 100) pts.push([d, devicePer1000(events, d)]);
    return pts;
  }, [events]);
  const yMax = Math.max(5, devicePer1000(events, 200));

  return (
    <Frame id="rate-calc" title="The rate, and what moves it" sub="Events over device days, times 1000. Then the rules that decide what counts as an event and as a day." src={['ip-nhsn-clabsi', 'ip-nhsn-cauti', 'ip-nhsn-psc']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="Events" value={events} min={0} max={30} onChange={setEvents} hint="CLABSI or CAUTI meeting the full criteria" />
        <Slider label="Device days" value={deviceDays} min={100} max={3000} step={20} onChange={setDeviceDays} hint="One device per patient per calendar day" />
        <Slider label="Patient days" value={patientDays} min={100} max={4000} step={20} onChange={setPatientDays} hint="Denominator for the utilisation ratio" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Rate per 1000 device days" value={rate.toFixed(2)} tone="hsl(200 70% 40%)" />
        <Stat label="Device utilisation" value={util.toFixed(2)} />
        <Stat label="Same events, half the days" value={halfDays.toFixed(2)} tone="hsl(350 65% 45%)" />
        <Stat label="Events per 1000 patient days" value={devicePer1000(events, patientDays).toFixed(2)} />
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{events} ÷ {deviceDays} × 1000 = {rate.toFixed(2)}. Halving the denominator doubles the rate without a single extra infection, which is why a unit that counts device days sloppily looks unsafe.</div>

      <div className="mt-3">
        <Plot w={360} h={180} x={[200, 2600]} y={[0, yMax]} xLabel="device days" yLabel="per 1000 device days" xTicks={[200, 1000, 1800, 2600]} yTicks={[0, 1, 2, 3, 4].map((k) => Math.round((yMax / 4) * k * 10) / 10)} title="Rate against the denominator">
          {(sx, sy) => (
            <g>
              <path d={pathOf(curve, sx, sy)} fill="none" stroke="hsl(200 70% 45%)" strokeWidth={2.2} />
              <circle cx={sx(deviceDays)} cy={sy(rate)} r={4.5} fill="hsl(350 65% 48%)" />
              <text x={sx(deviceDays)} y={sy(rate) - 8} textAnchor="middle" fontSize={9} fill="hsl(350 65% 42%)">{rate.toFixed(2)}</text>
            </g>
          )}
        </Plot>
      </div>

      <div className="mt-3">
        <Slider label="Repeat infection timeframe" value={windowDays} min={7} max={30} step={7} unit=" days" onChange={setWindowDays} hint="NHSN uses 14 days: within it, a further isolate joins the existing event" />
        <div className="mt-2 min-w-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Deduplicating seven isolates</caption>
            <thead className="text-muted-foreground"><tr><th scope="col" className="py-1 pr-2">Day</th><th scope="col" className="pr-2">Patient</th><th scope="col" className="pr-2">Organism</th><th scope="col">Counts?</th></tr></thead>
            <tbody>
              {DEDUPE_DEMO.map((r) => {
                const on = keptKeys.has(`${r.patient}|${r.organism}|${r.day}`);
                return (
                  <tr key={`${r.patient}-${r.organism}-${r.day}`} className="border-t">
                    <td className="py-1 pr-2 tabular-nums">d{r.day}</td>
                    <td className="pr-2">{r.patient}</td>
                    <td className="pr-2 italic">{r.organism}</td>
                    <td className="font-semibold" style={{ color: on ? 'hsl(150 65% 32%)' : 'hsl(30 70% 40%)' }}>{on ? 'new event' : 'added to the open event'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-1 text-xs text-muted-foreground" aria-live="polite">Seven isolates, {kept.length} event{kept.length === 1 ? '' : 's'} at a {windowDays}-day window. Deduplication is why a ward\u2019s isolate count is never its event count.</div>
      </div>

      <div className="mt-3 grid gap-2 text-sm">
        <div className="rounded-xl border p-3"><span className="font-semibold">What counts as device associated. </span>The line or catheter must have been in place more than two consecutive calendar days, with the day of placement as day 1, and be present on the date of event or the day before. Eligibility runs until the day after removal.</div>
        <div className="rounded-xl border p-3"><span className="font-semibold">What counts as a device day. </span>Counting begins on the first day the device is present, whether or not it is accessed, and only one device per patient per calendar day is counted whatever the number of lumens or catheters. Device days are calendar days, "not to be mistaken as 24-hours", collected at the same time daily.</div>
        <div className="rounded-xl border p-3"><span className="font-semibold">Whose rate it is. </span>An event with a date of event on the day of transfer or discharge, or the next day, is attributed to the transferring location. The bloodstream infection declared on the ward can belong to the intensive care unit.</div>
        <div className="rounded-xl border p-3"><span className="font-semibold">Two windows, not one. </span>The infection window period is "the 7-days during which all site-specific infection criteria must be met" — the first positive test plus three days either side. The repeat infection timeframe is the 14 days in which no new infection of the same type is reported.</div>
        <div className="rounded-xl bg-muted/60 p-3"><span className="font-semibold">A surveillance definition is not a diagnosis. </span>SUTI 1a needs no more than two species with at least one bacterium at ≥10<sup>5</sup> CFU/mL, and dysuria, urgency and frequency cannot be used while the catheter is in; a patient under 1 year qualifies on fever above 38.0 °C, hypothermia below 36.0 °C, apnoea, bradycardia, lethargy, vomiting or suprapubic tenderness. A patient can have an infection and no event, or an event and no infection. Pool the rate across units from summed events over summed device days, never as a mean of each unit\u2019s rate.</div>
      </div>
    </Frame>
  );
}

/* ══════════════════════ 8. stewardship impact ══════════════════════ */

function StewardImpact() {
  const [on, setOn] = useState<Record<string, boolean>>({ 'rapid-panel': true });
  const [cohort, setCohort] = useState(100);
  const chosen = INTERVENTIONS.filter((i) => on[i.id]);
  const best = chosen.reduce((m, i) => Math.max(m, i.deltaEffectiveH ?? 0), 0);
  const bestOne = chosen.find((i) => (i.deltaEffectiveH ?? 0) === best && best > 0);
  return (
    <Frame id="steward-impact" title="What each laboratory intervention actually bought" sub="Every figure is the published point estimate, with the setting it came from. Nothing here is extrapolated." src={['ip-timbrook-2017', 'ip-banerjee-2015', 'ip-huang-2013', 'ip-wang-2023', 'ip-hurst-2016', 'ip-shea-cdi-2022']}>
      <div className="grid gap-2 sm:grid-cols-2">
        {INTERVENTIONS.map((i) => (
          <Toggle key={i.id} label={i.label} hint={i.setting} on={!!on[i.id]} onChange={(v) => setOn((s) => ({ ...s, [i.id]: v }))} />
        ))}
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        {chosen.length === 0 && <Verdict tone="info" title="Nothing selected">Turn on an intervention to see what it did, where, and to whom.</Verdict>}
        {chosen.map((i) => (
          <div key={i.id} className="rounded-xl border p-3 text-sm">
            <div className="font-semibold">{i.label}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{i.setting}</div>
            <div className="mt-1">{i.effect}</div>
            <div className="mt-1 text-muted-foreground">{i.note}</div>
            <Cite ids={i.src} className="mt-2" />
          </div>
        ))}
      </div>
      {best > 0 && bestOne && (
        <div className="mt-3">
          <Slider label="Patients with bloodstream infection per year" value={cohort} min={20} max={600} step={20} onChange={setCohort} />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Stat label="Hours of ineffective therapy avoided" value={hoursSaved(best, 0, cohort).toFixed(0)} tone="hsl(150 60% 32%)" />
            <Stat label="Best single published reduction" value={`${best.toFixed(2)} h`} />
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {cohort} patients × {best.toFixed(2)} h, taken from the largest single reduction among the interventions you selected ({bestOne.label.toLowerCase()}). The effects are not additive: these are separate studies in separate populations, and stacking them would manufacture a number no one has measured.
          </div>
        </div>
      )}
      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
        <span className="font-semibold">The through line. </span>A faster result changes nothing on its own. Paired with someone who acts on it, the same panel moved mortality (odds ratio 0.64 against 0.72 unpaired) and de-escalation (21 h against 34 h). The laboratory\u2019s stewardship work is therefore delivery as much as testing: notify the programme of every positive sterile-site culture, report only formulary drugs, suppress the broad agent at the information-system level without ever hiding a resistant or intermediate result, keep the comment library current, and refuse the test that should not have been sent.
        <div className="mt-1">Selective and cascade reporting and the antibiogram itself are built in Reporting rules and the antibiogram; screening and surveillance cultures and their thresholds sit in Sterile sites, wounds and stool. Here they are the levers, not the method.</div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Days of therapy, before" value="942" />
        <Stat label="After handshake stewardship" value="839" />
        <Stat label="Change" value={`${pctChange(942, 839).toFixed(1)}%`} tone="hsl(150 60% 32%)" />
        <Stat label="Per 1000 patient days" value="DOT" />
      </div>
    </Frame>
  );
}

/* REGISTRY */
export const TOOLS_IPC: Record<string, () => ReactElement> = {
  'precaution-picker': () => <PrecautionPicker />,
  'ppe-order': () => <PpeOrder />,
  'spore-clean': () => <SporeClean />,
  'alert-triage': () => <AlertTriage />,
  'outbreak-board': () => <OutbreakBoard />,
  'typing-lab': () => <TypingLab />,
  'rate-calc': () => <RateCalc />,
  'steward-impact': () => <StewardImpact />,
};
