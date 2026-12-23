/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_MOLEC alongside the tool components. */
import { useMemo, useState, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  PANELS, STEWARD_ORDERS, STEWARD_RULES, applyRules, bcidRoutes, caseCounts, copiesPerReaction,
  meltAmplitudes, meltCurve, pickMethod, poissonDetect, ppv, recommendPanel, runPcr,
  type Chemistry, type Host, type MethodNeed, type PanelKey, type RuleKey, type Setting,
  type Syndrome, type Urgency,
} from '@/lib/clinical/molec';

const TONE_OF: Record<string, Tone> = {
  detected: 'ok', 'detected-blq': 'warn', 'not-detected': 'info', invalid: 'stop', dimer: 'warn',
};

/* ═══════════════════ pcr-lab ═══════════════════ */

type PcrPreset = 'load' | 'lowpos' | 'inhibited' | 'dimer';
const PCR_PRESETS: Record<PcrPreset, { label: string; logCopies: number; effPct: number; inhibitionPct: number; chemistry: Chemistry; note: string }> = {
  load: { label: 'Quantitative viral load', logCopies: 5, effPct: 98, inhibitionPct: 0, chemistry: 'probe', note: 'A well-behaved quantitative assay on a plasma specimen with a high target.' },
  lowpos: { label: 'Low positive', logCopies: 1.5, effPct: 95, inhibitionPct: 0, chemistry: 'probe', note: 'Near the limit of detection: the crossing is late and replicates disagree.' },
  inhibited: { label: 'Inhibited specimen', logCopies: 3, effPct: 95, inhibitionPct: 85, chemistry: 'probe', note: 'Haem or heparin carried through extraction: watch the internal control fail.' },
  dimer: { label: 'Dye chemistry, no target', logCopies: 0.5, effPct: 95, inhibitionPct: 0, chemistry: 'dye', note: 'An intercalating dye with nothing to amplify: the rise is primer dimer.' },
};

function PcrLab() {
  const [logCopies, setLog] = useState(5);
  const [effPct, setEff] = useState(98);
  const [inhibitionPct, setInh] = useState(0);
  const [chemistry, setChem] = useState<Chemistry>('probe');
  const [view, setView] = useState<'amp' | 'melt'>('amp');
  const [note, setNote] = useState(PCR_PRESETS.load.note);

  const input = useMemo(() => ({ logCopies, effPct, inhibitionPct, chemistry, icCopies: 5000, cycles: 45 }), [logCopies, effPct, inhibitionPct, chemistry]);
  const r = useMemo(() => runPcr(input), [input]);
  const melt = useMemo(() => {
    const a = meltAmplitudes(input);
    return { pts: meltCurve(a.specific, a.dimer), ...a };
  }, [input]);

  const applyPreset = (k: PcrPreset) => {
    const p = PCR_PRESETS[k];
    setLog(p.logCopies); setEff(p.effPct); setInh(p.inhibitionPct); setChem(p.chemistry); setNote(p.note);
  };

  const hue = 195;
  return (
    <Frame id="pcr-lab" title="Real-time amplification bench" sub="Move the input, the efficiency and the inhibition, and watch the curve, the cycle threshold and the controls answer" src={['mo-miqe2', 'mo-cfr-1256']}>
      <div className="mb-3 flex flex-wrap gap-2">
        {(Object.keys(PCR_PRESETS) as PcrPreset[]).map((k) => (
          <button key={k} type="button" onClick={() => applyPreset(k)} className="rounded-full border px-3 py-1 text-xs font-medium transition hover:border-primary hover:bg-primary/5">
            {PCR_PRESETS[k].label}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-muted-foreground">{note}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Target copies in the reaction" value={logCopies} min={0} max={8} step={0.5} unit=" log10" onChange={(v) => setLog(v)} accent={`hsl(${hue} 70% 45%)`} hint={`${Math.round(Math.pow(10, logCopies)).toLocaleString()} copies, i.e. ${(Math.pow(10, logCopies) / (0.2 * 0.25)).toExponential(1)} copies/mL in the specimen`} />
        <Slider label="Amplification efficiency" value={effPct} min={60} max={110} step={1} unit=" %" onChange={(v) => setEff(v)} accent={`hsl(${hue} 70% 45%)`} hint="100% means a tenfold change moves the Cq by 3.32 cycles" />
        <Slider label="Inhibition carried through extraction" value={inhibitionPct} min={0} max={100} step={5} unit=" %" onChange={(v) => setInh(v)} accent="hsl(10 70% 50%)" hint="Haem, heparin, bile salts, urine urea, melanin" />
        <Segmented<Chemistry>
          label="Probe chemistry"
          value={chemistry}
          onChange={setChem}
          options={[{ v: 'probe', l: 'Hydrolysis probe' }, { v: 'dye', l: 'Intercalating dye' }]}
        />
      </div>

      <div className="mt-3">
        <Segmented<'amp' | 'melt'> value={view} onChange={setView} options={[{ v: 'amp', l: 'Amplification' }, { v: 'melt', l: 'Melting curve' }]} />
      </div>

      {view === 'amp' ? (
        <div className="mt-2">
          <Plot w={380} h={230} x={[0, 45]} y={[0, 1.15]} xLabel="Cycle" yLabel="Fluorescence" xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 0.25, 0.5, 0.75, 1]} title="Amplification plot with the threshold and the internal control">
            {(sx, sy) => (
              <g>
                <line x1={sx(0)} x2={sx(45)} y1={sy(r.threshold + 0.012)} y2={sy(r.threshold + 0.012)} stroke="currentColor" strokeDasharray="4 3" strokeOpacity={0.7} className="text-muted-foreground" />
                <text x={sx(0.6)} y={sy(r.threshold + 0.012) - 4} fontSize={9} fill="currentColor" className="text-muted-foreground">threshold</text>
                <path d={pathOf(r.icCurve, sx, sy)} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="5 3" strokeOpacity={0.55} className="text-muted-foreground" />
                <path d={pathOf(r.curve, sx, sy)} fill="none" stroke={`hsl(${hue} 70% 45%)`} strokeWidth={2.4} />
                {r.crossed && (
                  <g>
                    <line x1={sx(r.cq)} x2={sx(r.cq)} y1={sy(0)} y2={sy(r.threshold + 0.012)} stroke={`hsl(${hue} 70% 45%)`} strokeWidth={1.4} strokeDasharray="3 2" />
                    <circle cx={sx(r.cq)} cy={sy(r.threshold + 0.012)} r={3.4} fill={`hsl(${hue} 70% 45%)`} />
                    <text x={sx(r.cq) + 5} y={sy(r.threshold + 0.012) + 14} fontSize={10} fill={`hsl(${hue} 70% 35%)`}>Cq {r.cq.toFixed(1)}</text>
                  </g>
                )}
                {r.icCrossed && <circle cx={sx(r.icCq)} cy={sy(r.threshold + 0.012)} r={2.6} fill="currentColor" className="text-muted-foreground" />}
              </g>
            )}
          </Plot>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="inline-block h-0.5 w-5" style={{ background: `hsl(${hue} 70% 45%)` }} /> target</span>
            <span className="flex items-center gap-1"><span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-current" /> internal amplification control (5000 copies)</span>
          </div>
        </div>
      ) : (
        <div className="mt-2">
          <Plot w={380} h={210} x={[65, 95]} y={[0, 1.2]} xLabel="Temperature (°C)" yLabel="-dF/dT" xTicks={[65, 70, 75, 80, 85, 90, 95]} yTicks={[0, 0.5, 1]} title="Melting peak of the specific product and of primer dimer">
            {(sx, sy) => (
              <g>
                <path d={pathOf(melt.pts, sx, sy)} fill="none" stroke={`hsl(${hue} 70% 45%)`} strokeWidth={2.2} />
                <line x1={sx(82)} x2={sx(82)} y1={sy(0)} y2={sy(1.2)} stroke="currentColor" strokeOpacity={0.2} />
                <text x={sx(82) + 3} y={sy(1.12)} fontSize={9} fill="currentColor" className="text-muted-foreground">amplicon 82 °C</text>
                {melt.dimer > 0.02 && (
                  <g>
                    <line x1={sx(73)} x2={sx(73)} y1={sy(0)} y2={sy(1.2)} stroke="hsl(10 70% 50%)" strokeOpacity={0.3} />
                    <text x={sx(73) + 3} y={sy(1.02)} fontSize={9} fill="hsl(10 70% 40%)">dimer 73 °C</text>
                  </g>
                )}
              </g>
            )}
          </Plot>
          <p className="text-xs text-muted-foreground">
            {chemistry === 'probe'
              ? 'A hydrolysis probe reports only the specific product, so a melting curve is not needed to prove identity; probe-based melting shifts are used instead to report a mutation inside the probe window.'
              : 'An intercalating dye binds any double-stranded product, so a melting curve is obligatory: dimer is short and AT-rich and melts well below the amplicon.'}
          </p>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Cq (target)" value={r.crossed ? r.cq.toFixed(1) : 'no crossing'} />
        <Stat label="Cq (internal control)" value={r.icCrossed ? r.icCq.toFixed(1) : 'failed'} tone={r.icCrossed ? undefined : 'hsl(10 70% 45%)'} />
        <Stat label="Effective efficiency" value={`${r.effEffective.toFixed(0)} %`} />
        <Stat label="Curve slope" value={r.slope.toFixed(2)} />
      </div>

      <div className="mt-3">
        <Verdict tone={TONE_OF[r.call] ?? 'info'} title={r.headline}>
          <ul className="ml-4 list-disc space-y-1">
            {r.why.map((w) => <li key={w}>{w}</li>)}
          </ul>
          <p className="mt-2"><span className="font-semibold">Next: </span>{r.nextStep}</p>
          {r.call === 'detected' && (
            <p className="mt-1">Reported concentration: {(r.copiesPerMl).toExponential(1)} copies/mL, from {Math.round(Math.pow(10, logCopies)).toLocaleString()} copies per reaction, a 0.2 mL extraction and a quarter of the eluate used.</p>
          )}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════ method-picker ═══════════════════ */

function MethodPicker() {
  const [target, setTarget] = useState<MethodNeed>('rna');
  const [urgency, setUrgency] = useState<Urgency>('sameday');
  const [quantify, setQuantify] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const advice = useMemo(() => pickMethod(target, urgency, quantify, unknown), [target, urgency, quantify, unknown]);

  const lodConc = 100;
  const delivered = copiesPerReaction(lodConc, 0.2);
  return (
    <Frame id="method-picker" title="Which method, and what does it cost in time" sub="Target, urgency, quantification and whether the organism is known" src={['mo-miqe2', 'mo-cfr-1253', 'mo-kanwar-2020']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented<MethodNeed> label="Target nucleic acid" value={target} onChange={setTarget} options={[{ v: 'dna', l: 'DNA' }, { v: 'rna', l: 'RNA' }]} />
        <Segmented<Urgency> label="When is the result needed" value={urgency} onChange={setUrgency} options={[{ v: 'bedside', l: 'At the bedside' }, { v: 'sameday', l: 'Same day' }, { v: 'days', l: 'Days are acceptable' }]} />
        <Toggle label="A number is needed, not just detected" on={quantify} onChange={setQuantify} hint="Viral load for treatment monitoring" />
        <Toggle label="The organism is unknown or off every panel" on={unknown} onChange={setUnknown} hint="Culture-negative, no candidate target" />
      </div>

      <div className="mt-3 rounded-xl border p-3">
        <div className="text-base font-semibold">{advice.method}</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <Stat label="Turnaround" value={<span className="text-sm">{advice.turnaround}</span>} />
          <Stat label="Limit of detection" value={<span className="text-sm">{advice.lod}</span>} />
          <Stat label="Regulatory status" value={<span className="text-sm">{advice.regulatory}</span>} />
        </div>
        <ul className="mt-3 ml-4 list-disc space-y-1 text-sm">
          {advice.why.map((w) => <li key={w}>{w}</li>)}
        </ul>
        <p className="mt-2 text-sm font-medium">{advice.caveat}</p>
      </div>

      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
        <div className="font-semibold">What a stated limit of detection means in copies</div>
        <p className="mt-1">
          A claim of {lodConc} copies/mL with a 0.2 mL extraction delivers {delivered.toFixed(0)} copies to the reaction, well above the three-copy Poisson floor: at a mean of 3 copies a reaction receives at least one {(100 * poissonDetect(3)).toFixed(1)}% of the time, which is why no limit of detection can sit below three copies however good the chemistry.
          Drop the concentration to 10 copies/mL and the reaction receives {copiesPerReaction(10, 0.2).toFixed(0)} copies, where replicates start to disagree.
        </p>
      </div>
    </Frame>
  );
}

/* ═══════════════════ contamination-hunt ═══════════════════ */

interface RunWell { id: string; label: string; cq: string; ic: string; bad?: boolean }
interface HuntScenario {
  key: string; label: string; brief: string;
  wells: RunWell[];
  cause: string;
  options: { text: string; feedback: string; correct?: boolean }[];
  actions: { label: string; detail: string }[];
}

const HUNTS: HuntScenario[] = [
  {
    key: 'carryover', label: 'Four positives in a row', brief: 'A respiratory assay run of eight reactions. Four consecutive patient wells are positive with similar late crossings, in a week when the assay has been positive in 3% of specimens.',
    wells: [
      { id: 'w1', label: 'No-template control', cq: '34.1', ic: 'n/a', bad: true },
      { id: 'w2', label: 'Negative control (matrix)', cq: '36.8', ic: 'passed', bad: true },
      { id: 'w3', label: 'Positive control', cq: '26.0', ic: 'passed' },
      { id: 'w4', label: 'Patient 1', cq: '33.9', ic: 'passed' },
      { id: 'w5', label: 'Patient 2', cq: '34.2', ic: 'passed' },
      { id: 'w6', label: 'Patient 3', cq: '34.0', ic: 'passed' },
      { id: 'w7', label: 'Patient 4', cq: '34.4', ic: 'passed' },
      { id: 'w8', label: 'Patient 5', cq: 'no crossing', ic: 'passed' },
    ],
    cause: 'Carry-over or reagent contamination',
    options: [
      { text: 'Carry-over or reagent contamination', correct: true, feedback: 'Right. Amplification in the no-template control is the definition of reagent or cross-contamination, and the tight cluster of late, nearly identical crossings in consecutive wells is amplicon, not biology.' },
      { text: 'Inhibition across the run', feedback: 'Inhibition shows as failed or late internal controls with negative targets. Here the internal controls passed and the wells are positive.' },
      { text: 'A sample swap between two patients', feedback: 'A swap moves a result between two wells; it does not make the no-template control positive.' },
      { text: 'A true cluster during an outbreak', feedback: 'A cluster is possible, but not while the no-template control and the matrix negative are both positive: those results invalidate the run.' },
    ],
    actions: [
      { label: 'Stop reporting', detail: 'No result from this assay leaves the laboratory until the run is explained.' },
      { label: 'Decontaminate', detail: 'Hypochlorite on surfaces, racks and pipettes, then water to remove residue; change to fresh filtered tips.' },
      { label: 'Fresh reagent lots', detail: 'Open new master mix and new extraction reagents; the old lot stays quarantined.' },
      { label: 'Run blanks', detail: 'Water blanks across the pre-amplification area and each pipette, until they come back clean.' },
      { label: 'Re-run patients', detail: 'Only now re-extract and re-run the patient material, with the controls read first.' },
    ],
  },
  {
    key: 'inhibition', label: 'One negative with a failed control', brief: 'A cerebrospinal fluid and blood run. One specimen, a heavily blood-stained cerebrospinal fluid, is target-negative with no internal control signal; all other wells behave.',
    wells: [
      { id: 'w1', label: 'No-template control', cq: 'no crossing', ic: 'n/a' },
      { id: 'w2', label: 'Negative control (matrix)', cq: 'no crossing', ic: 'passed' },
      { id: 'w3', label: 'Positive control', cq: '27.4', ic: 'passed' },
      { id: 'w4', label: 'Patient 1', cq: 'no crossing', ic: '31.0 passed' },
      { id: 'w5', label: 'Patient 2 (bloody CSF)', cq: 'no crossing', ic: 'no crossing', bad: true },
      { id: 'w6', label: 'Patient 3', cq: '24.8', ic: '31.4 passed' },
      { id: 'w7', label: 'Patient 4', cq: 'no crossing', ic: '30.8 passed' },
      { id: 'w8', label: 'Extraction control', cq: '29.9', ic: 'passed' },
    ],
    cause: 'Inhibition in one specimen',
    options: [
      { text: 'A true negative in patient 2', feedback: 'With no internal control signal nothing was asked of that specimen. Reporting it as negative is the error that matters, because the clinician reads it as absence.' },
      { text: 'Inhibition in patient 2: the result is invalid, not negative', correct: true, feedback: 'Right. Haem carried through extraction is the classic inhibitor in a bloody specimen, and the signature is a failed internal control with a negative target in one well while the run is otherwise sound.' },
      { text: 'Extraction failure across the batch', feedback: 'The extraction control and the other patients recovered nucleic acid, so the batch extraction worked.' },
      { text: 'Contamination of the internal control reagent', feedback: 'That would make internal controls fail in every well, not in one.' },
    ],
    actions: [
      { label: 'Report as invalid', detail: 'The result released is "invalid, inhibition", never "not detected".' },
      { label: 'Dilute and repeat', detail: 'A tenfold dilution of the extract dilutes the inhibitor, and the target with it.' },
      { label: 'Re-extract', detail: 'A different extraction chemistry, or a column rather than magnetic beads, removes inhibitors the first did not.' },
      { label: 'Ask for another specimen', detail: 'If inhibition persists, request a fresh, less blood-stained specimen and say why.' },
    ],
  },
  {
    key: 'swap', label: 'The results fit the wrong patients', brief: 'Two specimens arrived together from the same clinic. The patient with no symptoms is strongly positive at Cq 21; the patient with classic symptoms is negative. All controls are correct.',
    wells: [
      { id: 'w1', label: 'No-template control', cq: 'no crossing', ic: 'n/a' },
      { id: 'w2', label: 'Negative control (matrix)', cq: 'no crossing', ic: 'passed' },
      { id: 'w3', label: 'Positive control', cq: '26.2', ic: 'passed' },
      { id: 'w4', label: 'Patient A (asymptomatic)', cq: '21.0', ic: 'passed', bad: true },
      { id: 'w5', label: 'Patient B (symptomatic)', cq: 'no crossing', ic: 'passed', bad: true },
      { id: 'w6', label: 'Patient C', cq: '28.7', ic: 'passed' },
      { id: 'w7', label: 'Patient D', cq: 'no crossing', ic: 'passed' },
      { id: 'w8', label: 'Extraction control', cq: '30.1', ic: 'passed' },
    ],
    cause: 'Identity error between two specimens',
    options: [
      { text: 'Asymptomatic carriage in patient A and a false negative in patient B', feedback: 'Possible, and it is the comfortable answer, which is why the identity check comes first: a swap is fully reversible before the report goes out and irreversible after.' },
      { text: 'Contamination from the positive control', feedback: 'A control-derived contamination would show in the no-template control and would not produce a crossing as early as Cq 21.' },
      { text: 'An identity error between the two specimens, to be excluded before anything is reported', correct: true, feedback: 'Right. Two specimens that arrived together with results that fit each other\'s clinical picture is the pattern that triggers an identity check, and the controls being correct does not address identity at all.' },
      { text: 'Inhibition in patient B', feedback: 'Patient B\'s internal control passed, so the reaction worked.' },
    ],
    actions: [
      { label: 'Hold both reports', detail: 'Nothing is released while the identity question is open.' },
      { label: 'Check accession and labels', detail: 'Compare tube labels, request forms and accession order against the worklist.' },
      { label: 'Re-extract from the primary tubes', detail: 'Repeat from the original containers, loading them in a different order.' },
      { label: 'Release and record', detail: 'Report only once identity is confirmed, and file the incident so the collection step is reviewed.' },
    ],
  },
  {
    key: 'true', label: 'Everything is correct and three are positive', brief: 'A gastrointestinal run during a nursery outbreak: three patient wells positive with early crossings, all controls as expected.',
    wells: [
      { id: 'w1', label: 'No-template control', cq: 'no crossing', ic: 'n/a' },
      { id: 'w2', label: 'Negative control (matrix)', cq: 'no crossing', ic: 'passed' },
      { id: 'w3', label: 'Positive control', cq: '25.8', ic: 'passed' },
      { id: 'w4', label: 'Patient 1', cq: '19.4', ic: 'passed' },
      { id: 'w5', label: 'Patient 2', cq: '22.1', ic: 'passed' },
      { id: 'w6', label: 'Patient 3', cq: 'no crossing', ic: 'passed' },
      { id: 'w7', label: 'Patient 4', cq: '20.7', ic: 'passed' },
      { id: 'w8', label: 'Extraction control', cq: '29.6', ic: 'passed' },
    ],
    cause: 'True positives',
    options: [
      { text: 'Contamination, because three positives in one run is improbable', feedback: 'Prevalence in an outbreak is not the prevalence in the quiet weeks, and every control is correct. Treating this as contamination would delay an outbreak response.' },
      { text: 'True positives: the controls are correct and the crossings are early and spread', correct: true, feedback: 'Right. Contamination clusters late and tight because the amplicon carried over is a small, uniform dose; early, variable crossings with clean controls are biology.' },
      { text: 'Invalid: an extraction control at Cq 29.6 is too late', feedback: 'The extraction control is within its expected range and proves nucleic acid was recovered.' },
      { text: 'Repeat the whole run before reporting', feedback: 'A valid run with correct controls is reported. Repeating it delays treatment and infection control for no gain.' },
    ],
    actions: [
      { label: 'Report', detail: 'Release the results with the panel comment.' },
      { label: 'Reflex culture', detail: 'Culture the bacterial targets so an isolate exists for the public health laboratory.' },
      { label: 'Tell infection prevention', detail: 'Three linked detections in one nursery is an outbreak signal, not a laboratory problem.' },
    ],
  },
];

function ContaminationHunt() {
  const [sIdx, setSIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrongTap, setWrongTap] = useState<number | null>(null);
  const sc = HUNTS[sIdx];
  const solved = pick !== null && !!sc.options[pick].correct;
  const reset = (i: number) => { setSIdx(i); setPick(null); setPlaced([]); setWrongTap(null); };

  const tap = (k: number) => {
    if (k === placed.length) { setPlaced([...placed, k]); setWrongTap(null); }
    else setWrongTap(k);
  };

  return (
    <Frame id="contamination-hunt" title="Read the controls, then act" sub="Four runs: decide what happened, then put the corrective actions in order" src={['mo-miqe2', 'mo-ung-1990', 'mo-cfr-1256']}>
      <div className="mb-3 flex flex-wrap gap-2">
        {HUNTS.map((h, i) => (
          <button key={h.key} type="button" onClick={() => reset(i)}
            className={cn('rounded-full border px-3 py-1 text-xs font-medium transition', i === sIdx ? 'border-primary bg-primary/10' : 'hover:border-primary hover:bg-primary/5')}>
            {h.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{sc.brief}</p>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="py-1 pr-2 font-medium">Well</th><th className="py-1 pr-2 font-medium">Target Cq</th><th className="py-1 font-medium">Internal control</th>
            </tr>
          </thead>
          <tbody>
            {sc.wells.map((w) => (
              <tr key={w.id} className={cn('border-t', w.bad && 'bg-rose-500/10')}>
                <td className="py-1 pr-2">{w.label}{w.bad && <span className="ml-1 text-xs font-semibold text-rose-700 dark:text-rose-300">!</span>}</td>
                <td className="py-1 pr-2 tabular-nums">{w.cq}</td>
                <td className="py-1 tabular-nums">{w.ic}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {sc.options.map((o, k) => (
          <button key={o.text} type="button" disabled={pick !== null} onClick={() => setPick(k)}
            className={cn('rounded-xl border p-2.5 text-left text-sm transition',
              pick === null && 'hover:border-primary hover:bg-primary/5',
              pick !== null && o.correct && 'border-emerald-500 bg-emerald-500/10',
              pick === k && !o.correct && 'border-rose-500 bg-rose-500/10')}>
            {o.text}
          </button>
        ))}
      </div>

      {pick !== null && (
        <div className="fade-in mt-3 space-y-3" aria-live="polite">
          <Verdict tone={sc.options[pick].correct ? 'ok' : 'warn'} title={sc.options[pick].correct ? `Correct: ${sc.cause}` : `Not quite - this run is ${sc.cause.toLowerCase()}`}>
            {sc.options[pick].feedback}
          </Verdict>
          {solved && (
            <div className="rounded-xl border p-3">
              <div className="text-sm font-semibold">Now put the corrective actions in order</div>
              <ol className="mt-2 space-y-1.5">
                {placed.map((k) => (
                  <li key={sc.actions[k].label} className="fade-in flex gap-2 rounded-xl bg-emerald-500/10 p-2 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">{k + 1}</span>
                    <span><b>{sc.actions[k].label}.</b> <span className="text-muted-foreground">{sc.actions[k].detail}</span></span>
                  </li>
                ))}
              </ol>
              {placed.length < sc.actions.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {sc.actions.map((a, k) => placed.includes(k) ? null : (
                    <button key={a.label} type="button" onClick={() => tap(k)}
                      className={cn('rounded-xl border px-3 py-1.5 text-sm transition hover:border-primary', wrongTap === k && 'border-rose-500 bg-rose-500/10')}>
                      {a.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">That is the sequence.</span>
                  <Button variant="outline" onClick={() => reset(sIdx)}><RotateCcw className="h-4 w-4" /> Again</Button>
                </div>
              )}
              {wrongTap !== null && placed.length < sc.actions.length && (
                <p className="mt-2 text-xs text-rose-700 dark:text-rose-300">Not yet: {sc.actions[placed.length].label.toLowerCase()} comes first.</p>
              )}
            </div>
          )}
          {!solved && <Button variant="outline" onClick={() => reset(sIdx)}><RotateCcw className="h-4 w-4" /> Try again</Button>}
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════ seq-ladder ═══════════════════ */

interface Rung {
  key: string; label: string; days: string; specimen: string;
  answers: string[]; cannot: string[]; figures: string; src: string[];
}

const RUNGS: Rung[] = [
  {
    key: 's16', label: '16S rRNA or ITS, Sanger, on an isolate', days: '1-2 days', specimen: 'A pure isolate that mass spectrometry and biochemicals could not place',
    answers: ['Genus, in more than 90% of cases', 'Species, when similarity exceeds 99.5% and the next hit is clearly below it', 'A name for an organism no other method could place'],
    cannot: ['Separate species pairs that share more than 99.5% similarity while sharing only 23-50% DNA relatedness', 'Resolve a mixed population: Sanger reads one consensus', 'Give susceptibility'],
    figures: 'Sequence at least 500-525 bases, ideally 1300-1500. At least 5% of searched database sequences in one audit were substantially wrong, so the closest hit is checked against the phenotype.',
    src: ['mo-janda-2007'],
  },
  {
    key: 'targeted', label: 'Targeted next-generation sequencing of a gene set', days: '2-4 days', specimen: 'Isolate or, for some assays, the specimen itself',
    answers: ['Which resistance determinants are present across a defined gene list', 'Minority variants that Sanger averages away', 'Mixed populations in one read set'],
    cannot: ['Find an organism outside the gene set', 'Prove that a gene found is expressed'],
    figures: 'A variant inside a probe or primer window can read as resistance without conferring it: an rpoB A451V substitution at codon 532 was reported as rifampicin resistance in phenotypically susceptible isolates.',
    src: ['mo-rpob-2021'],
  },
  {
    key: 'wgs', label: 'Whole-genome sequencing of an isolate', days: '3-7 days', specimen: 'A pure isolate',
    answers: ['How closely two isolates are related, which is the reference method for outbreak comparison', 'The full inventory of resistance genes in that genome', 'Species where 16S cannot separate'],
    cannot: ['Work without growth', 'Answer today: it is a days-scale method', 'Replace phenotypic susceptibility testing'],
    figures: 'This is the layer the public health laboratory needs, and the reason a molecular-only enteric result still obliges culture and isolate submission.',
    src: ['mo-cdc-stec', 'mo-idsa-diarrhea'],
  },
  {
    key: 'mcsf', label: 'Metagenomic sequencing of cerebrospinal fluid', days: '1-7 days', specimen: 'Cerebrospinal fluid, no target chosen in advance',
    answers: ['An organism nobody thought to test for', 'In 204 children and adults at 8 hospitals, 13 of 58 nervous-system infections (22%) that routine testing missed, 8 with a likely clinical effect and 7 that changed treatment'],
    cannot: ['Find everything: the same study missed 26 infections, 11 diagnosed by serology alone, 7 from tissue other than cerebrospinal fluid and 8 because titres in cerebrospinal fluid were too low', 'Beat a single-target PCR for a target you already suspect'],
    figures: 'Read against the commensal and reagent background: a hit list is the start of the interpretation, not the end.',
    src: ['mo-wilson-2019'],
  },
  {
    key: 'cfdna', label: 'Plasma microbial cell-free DNA sequencing', days: 'Usually next day after receipt', specimen: 'Plasma',
    answers: ['Up to 1250 organisms from one blood draw', '93.7% agreement with blood culture across 350 sepsis alerts, and an adjudicated cause more often than all other microbiology combined (169 against 132)'],
    cannot: ['Distinguish a commensal from a cause: in 166 patients with no adjudicated aetiology it still reported organisms in 62', 'Give an isolate or a susceptibility result'],
    figures: 'More than 85% of the first 2000 clinical results were delivered the day after sample receipt, and 53.7% named one or more organisms.',
    src: ['mo-karius-2019'],
  },
];

function SeqLadder() {
  const [sel, setSel] = useState(0);
  const r = RUNGS[sel];
  const rungY = (i: number) => 24 + i * 34;
  return (
    <Frame id="seq-ladder" title="The sequencing ladder" sub="Each rung answers a different question, at a different cost in days" src={['mo-janda-2007', 'mo-wilson-2019', 'mo-karius-2019']}>
      <svg viewBox="0 0 340 200" className="h-auto w-full" role="img" aria-label="Ladder of sequencing depths from a single gene to metagenomics">
        <line x1={28} x2={28} y1={14} y2={186} stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
        <line x1={312} x2={312} y1={14} y2={186} stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
        {RUNGS.map((rg, i) => {
          const y = rungY(i);
          const on = i === sel;
          return (
            <g key={rg.key} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
              <rect x={28} y={y - 11} width={284} height={22} rx={6}
                fill={on ? 'hsl(195 70% 50% / .25)' : 'hsl(195 70% 50% / .08)'}
                stroke={on ? 'hsl(195 70% 42%)' : 'currentColor'} strokeOpacity={on ? 1 : 0.25} />
              <text x={38} y={y + 4} fontSize={9.5} fill="currentColor" className={on ? 'font-semibold' : 'text-muted-foreground'}>
                {rg.label.length > 46 ? `${rg.label.slice(0, 44)}…` : rg.label}
              </text>
              <text x={304} y={y + 4} fontSize={8.5} textAnchor="end" fill="currentColor" className="text-muted-foreground">{rg.days}</text>
            </g>
          );
        })}
        <text x={170} y={196} fontSize={8.5} textAnchor="middle" fill="currentColor" className="text-muted-foreground">one gene at the bottom, everything in the specimen at the top</text>
      </svg>

      <div className="mt-2 flex flex-wrap gap-2">
        {RUNGS.map((rg, i) => (
          <button key={rg.key} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
            className={cn('rounded-full border px-3 py-1 text-xs font-medium transition', i === sel ? 'border-primary bg-primary/10' : 'hover:border-primary hover:bg-primary/5')}>
            {rg.key === 's16' ? '16S / ITS' : rg.key === 'targeted' ? 'Targeted NGS' : rg.key === 'wgs' ? 'Whole genome' : rg.key === 'mcsf' ? 'Metagenomic CSF' : 'Plasma cell-free DNA'}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-xl border p-3" aria-live="polite">
        <div className="font-semibold">{r.label}</div>
        <div className="mt-1 text-sm text-muted-foreground">{r.specimen} · {r.days}</div>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Answers</div>
            <ul className="ml-4 list-disc text-sm">{r.answers.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">Cannot answer</div>
            <ul className="ml-4 list-disc text-sm">{r.cannot.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        </div>
        <p className="mt-2 text-sm">{r.figures}</p>
      </div>
    </Frame>
  );
}

/* ═══════════════════ panel-picker ═══════════════════ */

const SYNDROME_PANEL: Record<Syndrome, PanelKey> = {
  respiratory: 'resp', diarrhoea: 'gi', csf: 'me', bloodstream: 'bcid', joint: 'ji', genital: 'sti',
};
const DEFAULT_PAIR: Partial<Record<PanelKey, { sens: number; spec: number; note: string }>> = {
  me: { sens: 90, spec: 97, note: 'pooled panel-wide figures, 8 studies and 3059 patients' },
  gi: { sens: 94.5, spec: 97.1, note: 'lower bounds across targets in the 1556-stool evaluation' },
  bcid: { sens: 98.2, spec: 97, note: 'Enterobacterales sensitivity and the specificity floor across subgroups' },
};

function PanelPicker() {
  const [syndrome, setSyndrome] = useState<Syndrome>('csf');
  const [host, setHost] = useState<Host>('child');
  const [setting, setSetting] = useState<Setting>('ed');
  const [day, setDay] = useState(0);
  const [prev, setPrev] = useState(8);
  const [sens, setSens] = useState(90);
  const [spec, setSpec] = useState(97);

  const advice = useMemo(() => recommendPanel(syndrome, host, setting, day), [syndrome, host, setting, day]);
  const panel = PANELS[advice.panel ?? SYNDROME_PANEL[syndrome]];
  const pair = DEFAULT_PAIR[panel.key];
  const pv = useMemo(() => ppv(sens / 100, spec / 100, prev / 100), [sens, spec, prev]);
  const counts = useMemo(() => caseCounts(1000, prev / 100, sens / 100, spec / 100), [prev, sens, spec]);

  const seedPair = () => { if (pair) { setSens(pair.sens); setSpec(pair.spec); } };

  const tone: Tone = advice.verdict === 'panel' ? 'ok' : advice.verdict === 'both' ? 'info' : advice.verdict === 'targeted' ? 'warn' : 'stop';
  return (
    <Frame id="panel-picker" title="Panel or targeted test" sub="Syndrome, host and setting decide; the target list, the misses and the predictive value decide what the result means" src={['mo-shea-dxstew', 'mo-lcd-gip', 'mo-idsa-asm-2024']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Segmented<Syndrome> label="Syndrome" value={syndrome} onChange={setSyndrome} options={[
          { v: 'csf', l: 'Meningitis' }, { v: 'respiratory', l: 'Respiratory' }, { v: 'diarrhoea', l: 'Diarrhoea' },
          { v: 'bloodstream', l: 'Positive bottle' }, { v: 'joint', l: 'Joint' }, { v: 'genital', l: 'Genital' },
        ]} />
        <Segmented<Host> label="Host" value={host} onChange={setHost} options={[{ v: 'child', l: 'Child' }, { v: 'adult', l: 'Adult' }, { v: 'immunocompromised', l: 'Immunocompromised' }]} />
        <Segmented<Setting> label="Setting" value={setting} onChange={setSetting} options={[{ v: 'outpatient', l: 'Clinic' }, { v: 'ed', l: 'Emergency' }, { v: 'inpatient', l: 'Ward' }, { v: 'icu', l: 'Intensive care' }]} />
      </div>
      {(setting === 'inpatient' || setting === 'icu') && (
        <div className="mt-3">
          <Slider label="Day of admission when the symptom started" value={day} min={0} max={10} onChange={setDay} unit=" d" hint="Diarrhoea starting after day 3 is a different question from diarrhoea on arrival" />
        </div>
      )}

      <div className="mt-3">
        <Verdict tone={tone} title={advice.title}>
          <ul className="ml-4 list-disc space-y-1">{advice.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="mt-2"><span className="font-semibold">Instead or alongside: </span>{advice.alternative}</p>
          <p className="mt-1"><span className="font-semibold">What changes today: </span>{advice.changesToday}</p>
        </Verdict>
      </div>

      <div className="mt-3 rounded-xl border p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="font-semibold">{panel.name}</div>
          <div className="text-xs text-muted-foreground">{panel.specimen}</div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Targets" value={<span className="text-sm">{panel.targets}</span>} />
          <Stat label="Run time" value={`${panel.runH < 1 ? `${Math.round(panel.runH * 60)} min` : `${panel.runH} h`}`} />
          <Stat label="Hands-on" value={`${panel.handsOnMin} min`} />
          <Stat label="Billing tier" value={<span className="text-sm">{panel.cpt}</span>} />
        </div>
        <div className="mt-3 space-y-2 text-sm">
          {panel.groups.map((g) => (
            <div key={g.label}><span className="font-semibold">{g.label}: </span><span className="text-muted-foreground">{g.items}</span></div>
          ))}
        </div>
        <div className="mt-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">What it misses or cannot settle</div>
          <ul className="ml-4 list-disc text-sm">{panel.misses.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[320px] text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 pr-2 font-medium">Published figure</th><th className="py-1 font-medium">Population and comparator</th></tr></thead>
            <tbody>
              {panel.perf.map((p) => (
                <tr key={p.target} className="border-t align-top">
                  <td className="py-1 pr-2"><span className="font-medium">{p.target}: </span>{p.value}</td>
                  <td className="py-1 text-muted-foreground">{p.comparator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm"><span className="font-semibold">Cost: </span>{panel.cost}</p>
      </div>

      <div className="mt-3 rounded-xl bg-muted/60 p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="text-sm font-semibold">What a positive would mean in this population</div>
          {pair && <button type="button" onClick={seedPair} className="rounded-full border px-2 py-0.5 text-xs hover:border-primary">Use the published pair</button>}
        </div>
        {pair && <p className="mt-1 text-xs text-muted-foreground">Published pair for this panel: sensitivity {pair.sens}%, specificity {pair.spec}% ({pair.note}).</p>}
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <Slider label="Prevalence in those tested" value={prev} min={0.1} max={60} step={0.1} unit=" %" onChange={setPrev} />
          <Slider label="Sensitivity" value={sens} min={50} max={100} step={0.1} unit=" %" onChange={setSens} />
          <Slider label="Specificity" value={spec} min={80} max={100} step={0.1} unit=" %" onChange={setSpec} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Positive predictive value" value={`${(100 * pv).toFixed(1)} %`} tone={pv < 0.5 ? 'hsl(10 70% 45%)' : undefined} />
          <Stat label="True positives / 1000" value={counts.tp} />
          <Stat label="False positives / 1000" value={counts.fp} tone={counts.fp > counts.tp ? 'hsl(10 70% 45%)' : undefined} />
          <Stat label="Missed / 1000" value={counts.fn} />
        </div>
        <p className="mt-2 text-sm" aria-live="polite">
          Of {counts.positives} positive results in 1000 tests, {counts.tp} are true and {counts.fp} are false.
          {pv < 0.5
            ? ' Most positives would be false: the population, not the assay, is the problem, and the fix is an ordering rule rather than a better cartridge.'
            : ' Most positives are true at this prevalence, which is what selecting who gets tested buys.'}
        </p>
      </div>
    </Frame>
  );
}

/* ═══════════════════ bcid-timeline ═══════════════════ */

function BcidTimeline() {
  const [flag, setFlag] = useState(16);
  const [steward, setSteward] = useState(true);
  const [sel, setSel] = useState('panel');
  const routes = useMemo(() => bcidRoutes(flag), [flag]);
  const maxH = Math.max(90, flag + 70);
  const chosen = routes.find((r) => r.key === sel) ?? routes[1];

  const W = 340, rowH = 26, top = 20;
  const sx = (h: number) => 8 + (h / maxH) * (W - 16);
  return (
    <Frame id="bcid-timeline" title="The clock on a positive blood culture" sub="Four routes out of the same bottle, and the antibiotic decision each one supports" src={['mo-peri-2022', 'mo-maldi-tat', 'mo-timbrook-2017']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Time to positivity (bottle flags)" value={flag} min={6} max={36} step={0.5} unit=" h" onChange={setFlag} hint="Staphylococcus aureus often flags at 12-18 h; a coagulase-negative contaminant later" />
        <Toggle label="A stewardship team acts on the result" on={steward} onChange={setSteward} hint="Overnight pharmacist, alert, authority to change therapy" />
      </div>

      <svg viewBox={`0 0 ${W} ${top + routes.length * rowH + 34}`} className="mt-3 h-auto w-full" role="img" aria-label="Timeline of identification routes after a blood culture flags positive">
        <line x1={sx(0)} x2={sx(maxH)} y1={top + routes.length * rowH + 6} y2={top + routes.length * rowH + 6} stroke="currentColor" strokeOpacity={0.5} />
        {[0, 24, 48, 72].filter((h) => h <= maxH).map((h) => (
          <g key={h}>
            <line x1={sx(h)} x2={sx(h)} y1={top - 8} y2={top + routes.length * rowH + 6} stroke="currentColor" strokeOpacity={0.12} />
            <text x={sx(h)} y={top + routes.length * rowH + 19} fontSize={8.5} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{h} h</text>
          </g>
        ))}
        <g>
          <line x1={sx(flag)} x2={sx(flag)} y1={top - 12} y2={top + routes.length * rowH + 6} stroke="hsl(10 70% 50%)" strokeWidth={1.4} strokeDasharray="3 2" />
          <text x={sx(flag) + 3} y={top - 13} fontSize={8.5} fill="hsl(10 70% 42%)">flag {flag.toFixed(1)} h</text>
        </g>
        {routes.map((r, i) => {
          const y = top + i * rowH;
          const on = r.key === sel;
          return (
            <g key={r.key} onClick={() => setSel(r.key)} style={{ cursor: 'pointer' }}>
              <rect x={sx(0)} y={y} width={sx(maxH) - sx(0)} height={rowH - 6} rx={4} fill="currentColor" fillOpacity={on ? 0.07 : 0.02} />
              <rect x={sx(flag)} y={y + 3} width={Math.max(2, sx(r.idAtH) - sx(flag))} height={rowH - 12} rx={3} fill={`hsl(180 65% 42% / ${on ? 0.9 : 0.5})`} />
              <rect x={sx(r.idAtH)} y={y + 6} width={Math.max(1, sx(r.finalAtH) - sx(r.idAtH))} height={rowH - 18} rx={2} fill="currentColor" fillOpacity={on ? 0.35 : 0.18} />
              <circle cx={sx(r.idAtH)} cy={y + (rowH - 6) / 2} r={3} fill="hsl(180 65% 32%)" />
              <text x={sx(0) + 4} y={y - 1} fontSize={8.5} fill="currentColor" className={on ? 'font-semibold' : 'text-muted-foreground'}>
                {r.label.length > 54 ? `${r.label.slice(0, 52)}…` : r.label} · organism at {r.idAtH.toFixed(1)} h
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-5 rounded" style={{ background: 'hsl(180 65% 42%)' }} /> to an organism name</span>
        <span className="flex items-center gap-1"><span className="inline-block h-1.5 w-5 rounded bg-current opacity-30" /> to a final report with susceptibility</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {routes.map((r) => (
          <button key={r.key} type="button" onClick={() => setSel(r.key)} aria-pressed={r.key === sel}
            className={cn('rounded-full border px-3 py-1 text-xs font-medium transition', r.key === sel ? 'border-primary bg-primary/10' : 'hover:border-primary hover:bg-primary/5')}>
            {r.key === 'gram' ? 'Gram stain' : r.key === 'panel' ? 'Identification panel' : r.key === 'maldi' ? 'Mass spectrometry' : 'Overnight subculture'}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Organism named at" value={`${chosen.idAtH.toFixed(1)} h`} />
        <Stat label="Hours after the flag" value={`${chosen.idAfterFlagH.toFixed(1)} h`} />
        <Stat label="Final report at" value={`${chosen.finalAtH.toFixed(1)} h`} />
        <Stat label="Saved against overnight" value={`${Math.max(0, routes[3].idAtH - chosen.idAtH).toFixed(1)} h`} />
      </div>

      <div className="mt-3 space-y-2">
        <Verdict tone="info" title={chosen.label}>
          <p>{chosen.gives}</p>
          <p className="mt-1"><span className="font-semibold">Decision it supports: </span>{chosen.decision}</p>
        </Verdict>
        <Verdict tone={steward ? 'ok' : 'stop'} title={steward ? 'Someone is there to act' : 'Nobody acts until the morning round'}>
          {steward
            ? 'With an antimicrobial stewardship programme the pooled mortality odds ratio for rapid molecular testing on blood cultures is 0.64 (95% CI 0.51-0.79), time to effective therapy falls by 5.03 h and stay by 2.48 days.'
            : 'Without a stewardship programme the pooled mortality odds ratio is 0.72 (0.46-1.12) and not significant. The instrument buys the hour; only the programme spends it.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════ panel-result ═══════════════════ */

type Verd = 'pathogen' | 'incidental' | 'culture';
const VERD_LABEL: Record<Verd, string> = {
  pathogen: 'Pathogen here: act on it',
  incidental: 'Colonisation or incidental: do not treat',
  culture: 'Still needs culture and public health',
};

interface ResultItem { target: string; detail: string; answer: Verd; why: string }
interface ResultCase { key: string; label: string; brief: string; items: ResultItem[]; comment: string; src: string[] }

const RESULT_CASES: ResultCase[] = [
  {
    key: 'gi-infant', label: 'Gastrointestinal panel, 11-month-old',
    brief: 'Unformed stool from an 11-month-old with 2 days of watery diarrhoea and one day of vomiting, in nursery. Three targets are reported.',
    items: [
      { target: 'Rotavirus A', detail: 'Detected', answer: 'pathogen', why: 'Fits the illness and the age, and changes isolation and cohorting in the nursery and on the ward.' },
      { target: 'Clostridioides difficile toxin A/B genes', detail: 'Detected', answer: 'incidental', why: 'Carriage exceeds 40% under 12 months, which is why testing is not recommended in this age group; the detection does not establish disease.' },
      { target: 'Enteroaggregative Escherichia coli', detail: 'Detected', answer: 'incidental', why: 'Found in 16.4% of non-diarrhoeal stools in an infant cohort; only enteropathogenic Escherichia coli was significantly commoner in diarrhoea.' },
    ],
    comment: 'Rotavirus A detected. Clostridioides difficile toxin genes detected: asymptomatic carriage of toxigenic Clostridioides difficile exceeds 40% in infants under 12 months, and this result does not establish Clostridioides difficile infection. Enteroaggregative Escherichia coli detected: frequently carried without diarrhoea; interpret with the clinical picture.',
    src: ['mo-idsa-cdi', 'mo-ochoa-2016', 'mo-buss-2015'],
  },
  {
    key: 'gi-stec', label: 'Gastrointestinal panel, 6-year-old with bloody stool',
    brief: 'Unformed bloody stool from a 6-year-old, 3 days of diarrhoea, two other children at the same nursery affected.',
    items: [
      { target: 'Shiga toxin stx2 with Escherichia coli O157', detail: 'Detected', answer: 'culture', why: 'CDC guidance pairs toxin or gene detection with culture, and asks for toxin-positive specimens or broths and all O157 isolates to be forwarded to the public health laboratory as soon as possible.' },
      { target: 'Enteropathogenic Escherichia coli', detail: 'Detected', answer: 'incidental', why: 'A frequent co-detection; it is the toxin result that explains bloody diarrhoea and drives management here.' },
      { target: 'Norovirus GII', detail: 'Not detected', answer: 'incidental', why: 'A not-detected target is not a result to act on, and it does not exclude an off-panel virus.' },
    ],
    comment: 'Shiga toxin gene stx2 detected with Escherichia coli O157. Specimen cultured for O157; isolate, or toxin-positive broth if no isolate is recovered, forwarded to the public health laboratory. Antimicrobial treatment is not indicated for Shiga toxin-producing Escherichia coli. Enteropathogenic Escherichia coli also detected: commonly carried, interpret with the clinical picture.',
    src: ['mo-cdc-stec', 'mo-idsa-diarrhea', 'mo-ochoa-2016'],
  },
  {
    key: 'bcid', label: 'Blood culture identification panel',
    brief: 'One of four bottles flags at 19 h in an adult with a tunnelled line. The Gram stain shows Gram-positive cocci in clusters; the panel is run on the aliquot.',
    items: [
      { target: 'Staphylococcus epidermidis', detail: 'Detected', answer: 'incidental', why: 'One bottle of four with a skin commensal is a contamination pattern; pooled specificity for this target is 98.1%, so the detection is real but the clinical meaning is not infection without a second positive set or a line that matches.' },
      { target: 'mecA/C', detail: 'Detected', answer: 'incidental', why: 'The gene belongs to the organism named, and reporting it as a resistance result for a probable contaminant drives unnecessary vancomycin.' },
      { target: 'Candida albicans', detail: 'Not detected', answer: 'incidental', why: 'Not-detected targets carry no action, and the panel has no mortality benefit for yeast even when positive.' },
    ],
    comment: 'Staphylococcus epidermidis with mecA/C detected from one of four bottles. A single positive set with a skin commensal is commonly contamination: correlate with a second set and with the line. Phenotypic susceptibility testing will follow on the isolate. Vancomycin is not indicated on this result alone.',
    src: ['mo-peri-2022', 'mo-timbrook-2017'],
  },
];

function PanelResult() {
  const [cIdx, setCIdx] = useState(0);
  const [picks, setPicks] = useState<Record<number, Verd>>({});
  const rc = RESULT_CASES[cIdx];
  const done = rc.items.every((_, i) => picks[i] !== undefined);
  const score = rc.items.filter((it, i) => picks[i] === it.answer).length;
  const reset = (i: number) => { setCIdx(i); setPicks({}); };

  return (
    <Frame id="panel-result" title="Read the panel report" sub="Which detections are pathogens, which are carriage, what still needs culture, and what comment goes out" src={['mo-idsa-cdi', 'mo-cdc-stec', 'mo-peri-2022']}>
      <div className="mb-3 flex flex-wrap gap-2">
        {RESULT_CASES.map((c, i) => (
          <button key={c.key} type="button" onClick={() => reset(i)}
            className={cn('rounded-full border px-3 py-1 text-xs font-medium transition', i === cIdx ? 'border-primary bg-primary/10' : 'hover:border-primary hover:bg-primary/5')}>
            {c.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{rc.brief}</p>

      <div className="mt-3 space-y-3">
        {rc.items.map((it, i) => {
          const chosen = picks[i];
          const right = chosen === it.answer;
          return (
            <div key={it.target} className="rounded-xl border p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{it.target}</span>
                <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', it.detail === 'Detected' ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200' : 'bg-muted text-muted-foreground')}>{it.detail}</span>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {(Object.keys(VERD_LABEL) as Verd[]).map((v) => (
                  <button key={v} type="button" disabled={chosen !== undefined} onClick={() => setPicks({ ...picks, [i]: v })}
                    className={cn('rounded-xl border p-2 text-left text-xs transition',
                      chosen === undefined && 'hover:border-primary hover:bg-primary/5',
                      chosen !== undefined && v === it.answer && 'border-emerald-500 bg-emerald-500/10',
                      chosen === v && v !== it.answer && 'border-rose-500 bg-rose-500/10')}>
                    {VERD_LABEL[v]}
                  </button>
                ))}
              </div>
              {chosen !== undefined && (
                <p className="fade-in mt-2 text-sm" aria-live="polite">
                  <span className="font-semibold">{right ? 'Right: ' : `It is "${VERD_LABEL[it.answer].toLowerCase()}": `}</span>{it.why}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {done && (
        <div className="fade-in mt-3 space-y-2">
          <Verdict tone={score === rc.items.length ? 'ok' : 'warn'} title={`${score} of ${rc.items.length} read correctly`}>
            The hard part of a syndromic panel is not the chemistry: it is deciding which true detection explains today\u2019s illness.
          </Verdict>
          <div className="rounded-xl bg-muted/60 p-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">The comment the laboratory adds</div>
            <p className="mt-1 text-sm italic">{rc.comment}</p>
          </div>
          <Button variant="outline" onClick={() => reset(cIdx)}><RotateCcw className="h-4 w-4" /> Again</Button>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════ steward-rules ═══════════════════ */

function StewardRules() {
  const [flags, setFlags] = useState<Partial<Record<RuleKey, boolean>>>({});
  const out = useMemo(() => applyRules(flags), [flags]);
  const base = useMemo(() => applyRules({}), []);
  const yieldPct = out.sent > 0 ? (100 * out.positives) / out.sent : 0;
  const baseYield = base.sent > 0 ? (100 * base.positives) / base.sent : 0;
  const set = (k: RuleKey, v: boolean) => setFlags({ ...flags, [k]: v });

  return (
    <Frame id="steward-rules" title="Build the ordering rules" sub="Switch rules on and watch the same twelve orders sort themselves into sent, blocked and rerouted" src={['mo-shea-dxstew', 'mo-lcd-gip', 'mo-idsa-cdi']}>
      <div className="grid gap-2 sm:grid-cols-2">
        {STEWARD_RULES.map((r) => (
          <Toggle key={r.key} label={r.label} hint={r.detail} on={!!flags[r.key]} onChange={(v) => set(r.key, v)} />
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Panels sent" value={`${out.sent} of 12`} />
        <Stat label="Blocked" value={out.blocked} />
        <Stat label="Positives found" value={out.positives} />
        <Stat label="Positive yield" value={`${yieldPct.toFixed(0)} %`} tone={yieldPct > baseYield ? 'hsl(150 60% 35%)' : undefined} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Results that changed a step" value={out.actionablePositives} />
        <Stat label="Positives that changed nothing" value={out.nonActionablePositives} tone={out.nonActionablePositives > 0 ? 'hsl(35 80% 40%)' : undefined} />
        <Stat label="Rerouted, not lost" value={out.rerouted} />
        <Stat label="Isolates to public health" value={out.isolatesForPublicHealth} />
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[340px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="py-1 pr-2 font-medium">Order</th><th className="py-1 pr-2 font-medium">Outcome</th><th className="py-1 font-medium">What the panel found, and whether it mattered</th>
            </tr>
          </thead>
          <tbody>
            {STEWARD_ORDERS.map((o, i) => {
              const p = out.perOrder[i];
              const rule = p.by ? STEWARD_RULES.find((r) => r.key === p.by) : null;
              return (
                <tr key={o.id} className={cn('border-t align-top', p.blocked && 'bg-muted/50')}>
                  <td className="py-1.5 pr-2">{o.vignette}</td>
                  <td className="py-1.5 pr-2 whitespace-nowrap">
                    {p.blocked
                      ? <span className="font-medium text-amber-700 dark:text-amber-300">Blocked<span className="block text-xs font-normal text-muted-foreground">{rule?.label}</span></span>
                      : <span className="font-medium text-emerald-700 dark:text-emerald-300">Sent{p.reflexed && <span className="block text-xs font-normal text-muted-foreground">reflexed to culture</span>}{p.commented && <span className="block text-xs font-normal text-muted-foreground">carriage comment added</span>}</span>}
                  </td>
                  <td className="py-1.5 text-muted-foreground">
                    {p.blocked && o.reroute ? `Rerouted: ${o.reroute}` : `${o.result} - ${o.why}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3">
        <Verdict tone={out.actionableBlocked > 0 ? 'stop' : out.nonActionablePositives > 1 ? 'warn' : 'ok'}
          title={out.actionableBlocked > 0
            ? `${out.actionableBlocked} order that would have changed care is blocked with nowhere to go`
            : out.nonActionablePositives > 1
              ? `${out.nonActionablePositives} positives that changed nothing still reach the clinician`
              : 'Every panel sent earned its place, and nothing useful was lost'}>
          <p>
            With no rules, 12 panels are sent, {base.positives} come back positive and {base.nonActionablePositives} of those change nothing.
            With the rules now set, {out.sent} panels are sent and the positive yield moves from {baseYield.toFixed(0)}% to {yieldPct.toFixed(0)}%.
          </p>
          <p className="mt-1">
            Blocking is not the aim: {out.rerouted} of the blocked orders are rerouted to the test the patient actually needed, which is why a rule is written with its destination.
            Reflex culture is the rule that gives the public health laboratory an isolate, and the carriage comment is the rule that stops a true detection being treated as a disease.
          </p>
        </Verdict>
      </div>
    </Frame>
  );
}

export const TOOLS_MOLEC: Record<string, () => ReactElement> = {
  'pcr-lab': () => <PcrLab />,
  'method-picker': () => <MethodPicker />,
  'contamination-hunt': () => <ContaminationHunt />,
  'seq-ladder': () => <SeqLadder />,
  'panel-picker': () => <PanelPicker />,
  'bcid-timeline': () => <BcidTimeline />,
  'panel-result': () => <PanelResult />,
  'steward-rules': () => <StewardRules />,
};
