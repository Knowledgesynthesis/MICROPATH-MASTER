/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_MYCO alongside the tool components. */
import { useMemo, useState, type ReactElement } from 'react';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Frame, Stat } from './Frame';
import {
  ABSCESSUS_LABEL, CATEGORY_LABEL, GENERATION_H, MEAN_TTD, SPECIMEN_RULES, TST_CUTOFF,
  clarithromycinCategory, contaminationBand, criticalConcentration, decontamOutcome, ermDay14Mic,
  ermFunctional, logLoad, negativeReportDay, ntmCriteria, qftAntigenThreshold, qftCall,
  resistanceCategory, tspotCall, tstPositive, turnaround,
  type AbscessusSub, type DstDrug, type GrowthModel, type Medium, type MicroEvidence,
  type ResistanceFlags, type SpecimenKind, type TstGroup,
} from '@/lib/clinical/myco';

/* ───────────────────────── shared drawing helpers ───────────────────────── */

/** Deterministic pseudo-random in [0,1) from an integer seed: plates never jitter between renders. */
function rnd(seed: number) {
  const x = Math.sin((seed + 1) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/* ═══════════════════ afb-specimen ═══════════════════ */

type Syndrome = 'pulmonary' | 'meningitis' | 'disseminated' | 'skin' | 'node';
type AgeBand = 'infant' | 'child' | 'adult';

const SYNDROME_LABEL: Record<Syndrome, string> = {
  pulmonary: 'Pulmonary disease',
  meningitis: 'Meningitis',
  disseminated: 'Disseminated or HIV-associated',
  skin: 'Skin or soft tissue nodule',
  node: 'Cervical lymph node',
};

/** The specimen set a given age and syndrome calls for, with the reason for each. */
function specimenSet(age: AgeBand, syn: Syndrome): { kind: SpecimenKind; why: string }[] {
  if (syn === 'pulmonary') {
    if (age === 'infant') return [
      { kind: 'gastric', why: 'A child who cannot expectorate swallows sputum overnight; the aspirate is taken before the child rises or eats.' },
      { kind: 'stool', why: 'WHO extended Xpert MTB/RIF Ultra to stool in children in 2022, which spares a second invasive collection.' },
      { kind: 'bal', why: 'Reserved for when aspirates and molecular tests leave the diagnosis open.' },
    ];
    if (age === 'child') return [
      { kind: 'induced', why: 'An older child can often give induced sputum; label it as induced so it is not rejected as saliva.' },
      { kind: 'gastric', why: 'The fallback when induction fails or is not tolerated.' },
      { kind: 'stool', why: 'An Ultra-validated specimen in children since 2022.' },
    ];
    return [
      { kind: 'sputum', why: 'Three consecutive specimens 8–24 h apart, at least one early morning.' },
      { kind: 'induced', why: 'When nothing is expectorated; counts as one of the three.' },
      { kind: 'bal', why: 'When sputum and induction fail, or when a nontuberculous criterion needs a wash.' },
    ];
  }
  if (syn === 'meningitis') return [
    { kind: 'csf', why: 'Volume is the single biggest determinant of yield here.' },
    { kind: 'blood', why: 'Added when disseminated disease is in question.' },
  ];
  if (syn === 'disseminated') return [
    { kind: 'blood', why: 'The specimen that answers mycobacteraemia; it is inoculated directly, never decontaminated.' },
    { kind: 'tissue', why: 'Bone marrow or liver tissue in sterile saline, homogenised and inoculated directly.' },
    { kind: age === 'adult' ? 'sputum' : 'gastric', why: 'A respiratory specimen still goes alongside, because the lung is the usual portal.' },
  ];
  if (syn === 'skin') return [
    { kind: 'tissue', why: 'Biopsy in sterile saline, with a second set of media at 25–30 °C when M. marinum or M. ulcerans is suspected.' },
    { kind: 'fluid', why: 'Aspirated pus or fluid, centrifuged and the sediment inoculated.' },
  ];
  return [
    { kind: 'tissue', why: 'Excised node or material from incision and drainage: in a reported paediatric cluster the organism grew only from incision-and-drainage or excision samples.' },
    { kind: 'fluid', why: 'Fine-needle aspirate, inoculated directly; a small sample gives a low culture yield.' },
  ];
}

function SpecimenJar({ kind, index }: { kind: SpecimenKind; index: number }) {
  const r = SPECIMEN_RULES[kind];
  const fill = kind === 'blood' ? 0.7 : kind === 'tissue' ? 0.35 : 0.55;
  const hue = r.decontaminate ? 25 : 190;
  return (
    <svg viewBox="0 0 70 96" className="h-auto w-full" role="img" aria-label={`${r.label}: ${r.decontaminate ? 'decontaminated' : 'inoculated directly'}`}>
      <rect x={18} y={6} width={34} height={10} rx={3} fill="currentColor" className="text-muted-foreground" opacity={0.45} />
      <rect x={14} y={14} width={42} height={72} rx={6} fill="none" stroke="currentColor" strokeWidth={1.6} className="text-muted-foreground" />
      <rect x={16} y={86 - 70 * fill} width={38} height={70 * fill} rx={4} fill={`hsl(${hue} 70% 50% / .35)`} />
      {kind === 'tissue' && <path d={`M28 ${72 - rnd(index) * 6} q 7 -8 15 0 q -3 9 -15 0 Z`} fill={`hsl(${hue} 60% 40% / .8)`} />}
      {[20, 40, 60].map((p) => (
        <line key={p} x1={46} x2={54} y1={86 - 0.7 * p} y2={86 - 0.7 * p} stroke="currentColor" strokeWidth={1} className="text-muted-foreground" opacity={0.6} />
      ))}
      <text x={35} y={94} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">{r.decontaminate ? 'NALC-NaOH' : 'direct'}</text>
    </svg>
  );
}

function AfbSpecimen() {
  const [age, setAge] = useState<AgeBand>('infant');
  const [syn, setSyn] = useState<Syndrome>('pulmonary');
  const [formalin, setFormalin] = useState(false);
  const set = specimenSet(age, syn);
  return (
    <Frame id="afb-specimen" title="Which specimen, how much, and does it get decontaminated?" sub="Age and syndrome decide the set; the sterile-site rule decides the processing." src={['mb-forbes', 'mb-cdc-child', 'mb-who-childx']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Age" value={age} options={[{ v: 'infant', l: 'Under 5 y' }, { v: 'child', l: '5–12 y' }, { v: 'adult', l: 'Adolescent or adult' }]} onChange={setAge} />
        <Segmented label="Syndrome" value={syn} options={[{ v: 'pulmonary', l: 'Lung' }, { v: 'meningitis', l: 'CNS' }, { v: 'disseminated', l: 'Disseminated' }, { v: 'skin', l: 'Skin' }, { v: 'node', l: 'Node' }]} onChange={setSyn} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{SYNDROME_LABEL[syn]}, {age === 'infant' ? 'child under 5 years' : age === 'child' ? 'child 5–12 years' : 'adolescent or adult'}.</p>

      <div className="mt-3 space-y-2" aria-live="polite">
        {set.map((s, i) => {
          const r = SPECIMEN_RULES[s.kind];
          return (
            <div key={s.kind + String(i)} className="flex gap-3 rounded-xl border p-2.5">
              <div className="w-12 shrink-0"><SpecimenJar kind={s.kind} index={i} /></div>
              <div className="min-w-0 text-sm">
                <div className="font-semibold">{r.label}</div>
                <div className="tabular-nums text-muted-foreground">{r.volume}</div>
                <div className="text-muted-foreground">{r.count}</div>
                <div className="mt-1">{s.why}</div>
                <div className="mt-1 flex flex-wrap gap-1 text-xs">
                  <span className="rounded-md bg-muted px-1.5 py-0.5">{r.decontaminate ? 'Digested and decontaminated' : 'Inoculated directly — sterile site'}</span>
                  <span className="rounded-md bg-muted px-1.5 py-0.5">{r.smear ? 'Smear applicable' : 'No smear'}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{r.note}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3">
        <Toggle label="The specimen arrived in formalin" on={formalin} onChange={setFormalin} hint="Tissue sent to histology and microbiology in the same pot" />
      </div>
      {formalin ? (
        <Verdict tone="stop" title="Rejected for culture">
          Formalin-fixed tissue is a rejection criterion for growth detection, though it may still be suitable for molecular detection. Offer the molecular test, ask for fresh tissue in sterile saline, and record why the culture was not set up.
        </Verdict>
      ) : (
        <Verdict tone="info" title={`What one specimen instead of ${syn === 'pulmonary' && age === 'adult' ? 'three' : 'the full set'} costs`}>
          {syn === 'pulmonary'
            ? 'Sensitivity falls with each specimen you do not collect, and a single negative specimen cannot support the nontuberculous criterion, which needs two sputa of the same species or one bronchial wash. A negative culture does not rule out tuberculosis disease.'
            : 'A single small specimen from a sterile site is often all there is, so volume is the lever: 5–10 mL of CSF, and as much tissue or fluid as the procedure yields. Under-filled containers are the commonest avoidable cause of a false negative.'}
        </Verdict>
      )}
    </Frame>
  );
}

/* ═══════════════════ decontam-lab ═══════════════════ */

function DecontamPlate({ contamination, recovery }: { contamination: number; recovery: number }) {
  const contamBlobs = Math.round((contamination / 22) * 26);
  const colonies = Math.round((recovery / 100) * 24);
  return (
    <svg viewBox="0 0 300 160" className="h-auto w-full" role="img" aria-label={`Drawn slope: ${contamBlobs} contaminant patches on the left, ${colonies} mycobacterial colonies on the right`}>
      <rect x={6} y={14} width={288} height={132} rx={14} fill="hsl(150 25% 45% / .18)" stroke="currentColor" strokeWidth={1.4} className="text-muted-foreground" />
      <line x1={150} x2={150} y1={14} y2={146} stroke="currentColor" strokeDasharray="4 4" strokeOpacity={0.4} />
      <text x={78} y={28} textAnchor="middle" fontSize={10} fill="currentColor" className="text-muted-foreground">contaminant overgrowth</text>
      <text x={224} y={28} textAnchor="middle" fontSize={10} fill="currentColor" className="text-muted-foreground">mycobacterial colonies</text>
      {Array.from({ length: contamBlobs }, (_, i) => {
        const cx = 20 + rnd(i * 3 + 1) * 118;
        const cy = 40 + rnd(i * 7 + 2) * 96;
        const rx = 7 + rnd(i * 11 + 5) * 11;
        return <ellipse key={`c${i}`} cx={cx} cy={cy} rx={rx} ry={rx * 0.72} fill="hsl(28 80% 52% / .5)" stroke="hsl(28 70% 40%)" strokeWidth={0.7} />;
      })}
      {Array.from({ length: colonies }, (_, i) => {
        const cx = 162 + rnd(i * 5 + 13) * 122;
        const cy = 40 + rnd(i * 9 + 17) * 96;
        return <circle key={`m${i}`} cx={cx} cy={cy} r={3.4} fill="hsl(45 20% 92%)" stroke="hsl(45 25% 55%)" strokeWidth={0.8} />;
      })}
      <text x={150} y={158} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">rough buff colonies drawn at 1–2 mm on a 60 mm slope</text>
    </svg>
  );
}

function DecontamLab() {
  const [naoh, setNaoh] = useState(2);
  const [minutes, setMinutes] = useState(15);
  const { contamination, recovery, harshness } = decontamOutcome(naoh, minutes);
  const band = contaminationBand(contamination);
  const overTime = minutes > 20;
  const tone = overTime ? 'stop' : band === 0 ? 'ok' : band === 1 ? 'warn' : 'stop';
  return (
    <Frame id="decontam-lab" title="Digestion and decontamination: the setting that keeps both errors small" sub="2% sodium hydroxide for 15 minutes is the reference point. Move either control and watch both failures." src={['mb-cdc-l2', 'mb-adam']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Sodium hydroxide in the digestant" value={naoh} min={1} max={6} step={0.5} unit="%" onChange={setNaoh} hint="Standard 2%; 5–6% is the rescue for a specimen that stays contaminated" accent="hsl(40 80% 45%)" />
        <Slider label="Contact time" value={minutes} min={5} max={30} step={1} unit=" min" onChange={setMinutes} hint="15 minutes, never over 20" accent="hsl(40 80% 45%)" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Contamination rate" value={`${contamination.toFixed(1)}%`} tone={band === 0 ? 'hsl(150 60% 38%)' : 'hsl(0 70% 50%)'} />
        <Stat label="Mycobacteria surviving" value={`${recovery.toFixed(0)}%`} tone={recovery >= 80 ? 'hsl(150 60% 38%)' : 'hsl(30 85% 45%)'} />
        <Stat label="Relative harshness" value={harshness.toFixed(2)} />
      </div>
      <div className="mt-3"><DecontamPlate contamination={contamination} recovery={recovery} /></div>

      <div className="mt-2">
        <Plot w={340} h={120} x={[0, 6]} y={[0, 12]} xLabel="sodium hydroxide (%)" yLabel="contamination (%)" xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[0, 3, 5, 10]} title="Contamination rate against alkali strength, with the accepted 3–5% band">
          {(sx, sy) => (
            <>
              <rect x={sx(0)} y={sy(5)} width={sx(6) - sx(0)} height={sy(3) - sy(5)} fill="hsl(150 60% 45% / .18)" />
              <path d={pathOf(Array.from({ length: 51 }, (_, i) => { const n = 1 + (i * 5) / 50; return [n, Math.min(12, decontamOutcome(n, minutes).contamination)] as [number, number]; }), sx, sy)} fill="none" stroke="hsl(28 80% 50%)" strokeWidth={2} />
              <circle cx={sx(naoh)} cy={sy(Math.min(12, contamination))} r={4} fill="hsl(28 80% 45%)" />
              <text x={sx(0.2)} y={sy(4) + 3} fontSize={9} fill="currentColor" className="text-muted-foreground">target band</text>
            </>
          )}
        </Plot>
      </div>

      <Verdict tone={tone} title={overTime ? `${minutes} minutes exceeds the 20-minute limit` : band === 0 ? `Contamination ${contamination.toFixed(1)}%: inside the accepted 3–5% band` : band === 1 ? `Contamination ${contamination.toFixed(1)}%: above the band` : `Contamination ${contamination.toFixed(1)}%: below the band`}>
        {overTime
          ? 'The digestant is left for 15 minutes and never beyond 20. Past that the alkali is killing mycobacteria without removing anything the first 15 minutes did not. Size each batch so that every tube is neutralised inside the window.'
          : band === 1
            ? 'Contaminant flora are surviving: the digestant is too weak, the contact time too short, or the batch so large that specimens wait. Raise the alkali for the individual specimen that stays overgrown, not for the whole run.'
            : band === -1
              ? `Below 3% the usual explanation is over-decontamination: only ${recovery.toFixed(0)}% of mycobacteria survive at this setting, and the cultures you lose never appear in any statistic. Return to 2% for 15 minutes.`
              : `Both errors are small here: the flora are removed and about ${recovery.toFixed(0)}% of mycobacteria survive. This is what 2% sodium hydroxide for 15 minutes is for.`}
      </Verdict>
      <p className="mt-2 text-xs text-muted-foreground">The contamination and survival curves are a teaching model fitted to the two anchors the sources give: 2% for 15 min as the standard, and 5–6% as the step for a persistently contaminated specimen. The 3–5% band is the measured quality target.</p>
    </Frame>
  );
}

/* ═══════════════════ growth-curve ═══════════════════ */

const MODEL_LABEL: Record<GrowthModel, string> = {
  rapid: 'Rapid grower (M. abscessus group)',
  mtb: 'M. tuberculosis complex',
  mac: 'M. avium complex',
};
const MODEL_HUE: Record<GrowthModel, number> = { rapid: 340, mtb: 20, mac: 50 };

type Pigment = 'photo' | 'scoto' | 'non';

function PigmentSlope({ kind, light }: { kind: Pigment; light: boolean }) {
  const pigmented = kind === 'scoto' || (kind === 'photo' && light);
  const fill = pigmented ? 'hsl(45 95% 55%)' : 'hsl(45 15% 90%)';
  const label = kind === 'photo' ? 'Photochromogen' : kind === 'scoto' ? 'Scotochromogen' : 'Non-photochromogen';
  return (
    <div className="rounded-xl border p-2">
      <svg viewBox="0 0 110 70" className="h-auto w-full" role="img" aria-label={`${label}, ${light ? 'after light exposure' : 'kept in the dark'}: colonies ${pigmented ? 'yellow-orange' : 'cream, no pigment'}`}>
        <rect x={6} y={8} width={98} height={54} rx={8} fill="hsl(150 25% 45% / .18)" stroke="currentColor" strokeWidth={1} className="text-muted-foreground" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={18 + rnd(i + (kind === 'photo' ? 1 : kind === 'scoto' ? 20 : 40)) * 78} cy={18 + rnd(i * 3 + 7) * 38} r={4} fill={fill} stroke="hsl(45 30% 45%)" strokeWidth={0.7} />
        ))}
      </svg>
      <div className="mt-1 text-xs font-semibold">{label}</div>
      <div className="text-xs text-muted-foreground">{pigmented ? 'Pigmented' : 'No pigment'} {light ? 'after light exposure' : 'in the dark'}</div>
    </div>
  );
}

function GrowthCurve() {
  const [medium, setMedium] = useState<Medium>('broth');
  const [light, setLight] = useState(false);
  const [threshold, setThreshold] = useState(6);
  const days = 30;
  const curves = useMemo(() => (['rapid', 'mtb', 'mac'] as GrowthModel[]).map((m) => ({
    model: m,
    pts: Array.from({ length: 61 }, (_, i) => { const d = (i * days) / 60; return [d, logLoad(m, d)] as [number, number]; }),
  })), []);
  return (
    <Frame id="growth-curve" title="Growth curves, detection points and the pigment groups" sub="Why a rapid grower is read in days and M. tuberculosis in weeks, and what light does to a colony." src={['mb-forbes', 'mb-zhao', 'mb-ifu-mgit']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Medium being read" value={medium} options={[{ v: 'broth', l: 'Broth (MGIT)' }, { v: 'solid', l: 'Solid (LJ, 7H11)' }]} onChange={setMedium} />
        <Slider label="Detection threshold" value={threshold} min={4} max={8} step={0.5} unit=" log₁₀ CFU/mL" onChange={setThreshold} hint="Where the system first calls growth" accent="hsl(40 80% 45%)" />
      </div>

      <div className="mt-3">
        <Plot w={360} h={240} x={[0, days]} y={[2, 9]} xLabel="days of incubation" yLabel="log₁₀ CFU/mL" xTicks={[0, 7, 14, 21, 28]} yTicks={[2, 4, 6, 8]} title="Modelled mycobacterial growth against days, with detection thresholds">
          {(sx, sy) => (
            <>
              <line x1={sx(0)} x2={sx(days)} y1={sy(threshold)} y2={sy(threshold)} stroke="hsl(200 70% 45%)" strokeWidth={1.4} strokeDasharray="5 3" />
              <text x={sx(0.4)} y={sy(threshold) - 4} fontSize={9} fill="hsl(200 70% 40%)">detection threshold</text>
              <line x1={sx(7)} x2={sx(7)} y1={sy(2)} y2={sy(9)} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" />
              <text x={sx(7) + 3} y={sy(8.7)} fontSize={9} fill="currentColor" className="text-muted-foreground">day 7: rapid / slow line</text>
              <line x1={sx(MEAN_TTD[medium])} x2={sx(MEAN_TTD[medium])} y1={sy(2)} y2={sy(9)} stroke="hsl(150 60% 38%)" strokeWidth={1.4} />
              <text x={sx(MEAN_TTD[medium]) + 3} y={sy(2.4)} fontSize={9} fill="hsl(150 55% 32%)">mean {MEAN_TTD[medium]} d</text>
              {curves.map((c) => (
                <path key={c.model} d={pathOf(c.pts, sx, sy)} fill="none" stroke={`hsl(${MODEL_HUE[c.model]} 70% 48%)`} strokeWidth={2.2} />
              ))}
            </>
          )}
        </Plot>
        <div className="mt-1 flex flex-wrap gap-2 text-xs">
          {(['rapid', 'mtb', 'mac'] as GrowthModel[]).map((m) => (
            <span key={m} className="flex items-center gap-1">
              <span className="inline-block h-2 w-4 rounded-full" style={{ background: `hsl(${MODEL_HUE[m]} 70% 48%)` }} />
              {MODEL_LABEL[m]} — model generation time {GENERATION_H[m]} h
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {(['rapid', 'mtb', 'mac'] as GrowthModel[]).map((m) => {
          const d = Array.from({ length: 601 }, (_, i) => i / 20).find((x) => logLoad(m, x) >= threshold) ?? 30;
          return <Stat key={m} label={m === 'rapid' ? 'Rapid grower' : m === 'mtb' ? 'M. tuberculosis' : 'M. avium complex'} value={`${d.toFixed(1)} d`} tone={`hsl(${MODEL_HUE[m]} 70% 42%)`} />;
        })}
      </div>

      <Verdict tone="info" title={`${medium === 'broth' ? 'Broth' : 'Solid medium'}: mean time to detection ${MEAN_TTD[medium]} days, negative reported on day ${negativeReportDay(medium)}`}>
        In 1676 sputa the mean was 11.78 ± 5.16 days in MGIT 960 against 24.17 ± 8.73 days on Lowenstein-Jensen, a difference of 12.39 days, with recovery of 48.8% against 41.3%. The definitions behind the day-7 line are the bench ones: a rapid grower makes mature colonies in 7 days or fewer on subculture, a slow grower takes more than 7 days.
      </Verdict>

      <div className="mt-3">
        <Toggle label="Expose the slopes to light" on={light} onChange={setLight} hint="Solid media are incubated protected from light; a photochromogen only shows pigment after exposure" />
        <div className="mt-2 grid grid-cols-3 gap-2">
          <PigmentSlope kind="photo" light={light} />
          <PigmentSlope kind="scoto" light={light} />
          <PigmentSlope kind="non" light={light} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Pigment is either constitutive (scotochromogenic) or induced by light (photochromogenic); species that never make it are non-photochromogenic. These groups describe a colony but no longer name a species — identification is by probe, sequencing or MALDI-TOF.</p>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Generation times here are model values chosen so the curves reproduce the measured times to detection; no species-specific doubling time was confirmed in primary text.</p>
    </Frame>
  );
}

/* ═══════════════════ afb-workflow ═══════════════════ */

const STEP_ICON: Record<string, (x: number, y: number) => ReactElement> = {
  Collection: (x, y) => <g key="i1"><rect x={x - 5} y={y - 7} width={10} height={14} rx={2} fill="none" stroke="currentColor" strokeWidth={1.3} /><rect x={x - 3.5} y={y - 1} width={7} height={7} fill="hsl(28 70% 55% / .6)" /></g>,
  Digestion: (x, y) => <g key="i2"><path d={`M${x - 5} ${y - 7} l10 0 l-3 7 l0 7 l-4 0 l0 -7 Z`} fill="none" stroke="currentColor" strokeWidth={1.3} /></g>,
  Smear: (x, y) => <g key="i3"><rect x={x - 7} y={y - 5} width={14} height={10} rx={1} fill="none" stroke="currentColor" strokeWidth={1.3} /><line x1={x - 3} x2={x + 3} y1={y - 1} y2={y + 2} stroke="hsl(0 70% 50%)" strokeWidth={1.6} /></g>,
  Xpert: (x, y) => <g key="i4"><rect x={x - 6} y={y - 7} width={12} height={14} rx={2} fill="none" stroke="currentColor" strokeWidth={1.3} /><path d={`M${x - 3} ${y + 4} q 3 -10 6 0`} fill="none" stroke="hsl(200 75% 48%)" strokeWidth={1.5} /></g>,
  Broth: (x, y) => <g key="i5"><rect x={x - 4} y={y - 8} width={8} height={16} rx={3} fill="none" stroke="currentColor" strokeWidth={1.3} /><circle cx={x} cy={y + 4} r={2.4} fill="hsl(150 70% 45%)" /></g>,
  Solid: (x, y) => <g key="i6"><ellipse cx={x} cy={y} rx={8} ry={6} fill="hsl(150 25% 45% / .3)" stroke="currentColor" strokeWidth={1.2} /><circle cx={x - 2} cy={y - 1} r={1.4} fill="hsl(45 20% 92%)" /><circle cx={x + 3} cy={y + 2} r={1.4} fill="hsl(45 20% 92%)" /></g>,
  Identified: (x, y) => <g key="i7"><circle cx={x} cy={y} r={7} fill="none" stroke="currentColor" strokeWidth={1.3} /><path d={`M${x - 3.5} ${y} l 2.5 3 l 4.5 -5.5`} fill="none" stroke="hsl(150 70% 38%)" strokeWidth={1.8} /></g>,
  Susceptibility: (x, y) => <g key="i8"><rect x={x - 8} y={y - 6} width={16} height={12} rx={1.5} fill="none" stroke="currentColor" strokeWidth={1.2} />{[-4.5, -1.5, 1.5, 4.5].map((d) => <circle key={d} cx={x + d} cy={y} r={1.5} fill="hsl(280 60% 55%)" />)}</g>,
  Negative: (x, y) => <g key="i9"><circle cx={x} cy={y} r={7} fill="none" stroke="currentColor" strokeWidth={1.3} strokeDasharray="3 2" /><line x1={x - 3.5} x2={x + 3.5} y1={y} y2={y} stroke="currentColor" strokeWidth={1.8} /></g>,
};

function iconFor(label: string) {
  if (label.startsWith('Collection')) return STEP_ICON.Collection;
  if (label.startsWith('Digestion')) return STEP_ICON.Digestion;
  if (label.startsWith('Fluorochrome')) return STEP_ICON.Smear;
  if (label.startsWith('Xpert')) return STEP_ICON.Xpert;
  if (label.startsWith('Broth')) return STEP_ICON.Broth;
  if (label.startsWith('Colonies')) return STEP_ICON.Solid;
  if (label.startsWith('Species')) return STEP_ICON.Identified;
  if (label.startsWith('First-line')) return STEP_ICON.Susceptibility;
  return STEP_ICON.Negative;
}

function AfbWorkflow() {
  const [smearPositive, setSmearPositive] = useState(true);
  const [solidToo, setSolidToo] = useState(true);
  const [rapidNaat, setRapidNaat] = useState(true);
  const [medium, setMedium] = useState<Medium>('broth');
  const t = turnaround({ smearPositive, solidToo, rapidNaat, medium });
  const maxDay = Math.max(t.negativeDay, t.dstDay) + 4;
  const rowH = 30;
  const h = t.steps.length * rowH + 46;
  const sx = (d: number) => 118 + (d / maxDay) * 212;
  return (
    <Frame id="afb-workflow" title="Collection to final report: where every day goes" sub="Each bench step with the days it adds, against the three reporting targets." src={['mb-aphl', 'mb-cdc-dx', 'mb-ifu-mgit', 'mb-ifu-ultra']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="AFB smear positive" on={smearPositive} onChange={setSmearPositive} hint="A heavy specimen flags earlier, and a negative culture is then held 2 weeks longer" />
        <Toggle label="Solid medium alongside the broth" on={solidToo} onChange={setSolidToo} hint="Every non-blood specimen also goes onto at least one solid medium" />
        <Toggle label="Rapid molecular test on arrival" on={rapidNaat} onChange={setRapidNaat} hint="Xpert MTB/RIF Ultra, under 80 min on the instrument" />
        <Segmented label="Medium that sets the negative report" value={medium} options={[{ v: 'broth', l: 'Broth: day 42' }, { v: 'solid', l: 'Solid: day 56' }]} onChange={setMedium} />
      </div>

      <div className="mt-3 overflow-x-auto">
        <svg viewBox={`0 0 340 ${h}`} className="h-auto w-full min-w-[320px]" role="img" aria-label={`Timeline of ${t.steps.length} bench steps from day 0 to day ${t.negativeDay}`}>
          {[1, 21, 28].map((d) => d <= maxDay && (
            <g key={`target${d}`}>
              <line x1={sx(d)} x2={sx(d)} y1={14} y2={h - 18} stroke="hsl(280 60% 55%)" strokeWidth={1} strokeDasharray="4 3" />
              <text x={sx(d)} y={11} textAnchor="middle" fontSize={8} fill="hsl(280 55% 50%)">{d === 1 ? 'smear 24 h' : d === 21 ? 'ID 21 d' : 'DST 28 d'}</text>
            </g>
          ))}
          {t.steps.map((s, i) => {
            const y = 26 + i * rowH;
            const late = (s.label.startsWith('Species') && s.day > 21) || (s.label.startsWith('First-line') && s.day > 28);
            return (
              <g key={s.label}>
                <line x1={118} x2={sx(s.day)} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.2} strokeWidth={1} />
                <text x={114} y={y + 3} textAnchor="end" fontSize={9} fill="currentColor" className="text-muted-foreground">{s.label.length > 26 ? `${s.label.slice(0, 25)}…` : s.label}</text>
                <g className="text-muted-foreground">{iconFor(s.label)(sx(s.day), y)}</g>
                <text x={sx(s.day) + 11} y={y + 3} fontSize={9} fontWeight={600} fill={late ? 'hsl(0 70% 50%)' : 'currentColor'}>d{s.day}</text>
              </g>
            );
          })}
          <line x1={118} x2={332} y1={h - 16} y2={h - 16} stroke="currentColor" strokeOpacity={0.5} />
          {[0, Math.round(maxDay / 2), maxDay].map((d) => (
            <text key={`ax${d}`} x={sx(d)} y={h - 5} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">day {d}</text>
          ))}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        <Stat label="Species identified" value={`day ${t.idDay}`} tone={t.idDay <= 21 ? 'hsl(150 60% 38%)' : 'hsl(0 70% 50%)'} />
        <Stat label="First-line susceptibility" value={`day ${t.dstDay}`} tone={t.dstDay <= 28 ? 'hsl(150 60% 38%)' : 'hsl(0 70% 50%)'} />
        <Stat label="Negative finalised" value={`day ${t.negativeDay}`} />
      </div>

      <ol className="mt-3 space-y-1.5 text-sm">
        {t.steps.map((s) => (
          <li key={`d-${s.label}`} className="flex gap-2">
            <span className="w-12 shrink-0 tabular-nums font-semibold">day {s.day}</span>
            <span><b>{s.label}.</b> <span className="text-muted-foreground">{s.detail}</span></span>
          </li>
        ))}
      </ol>

      <Verdict tone={t.idDay <= 21 && t.dstDay <= 28 ? 'ok' : 'warn'} title={t.idDay <= 21 && t.dstDay <= 28 ? 'Both collection-to-report targets are met' : 'A target is missed on this configuration'}>
        {rapidNaat
          ? 'The molecular result lands on day 1 and answers the isolation question, but it is the culture that gives the isolate for phenotypic susceptibility testing, which is why the 21-day and 28-day clocks still run.'
          : 'Without a rapid molecular test nothing is known until the broth flags, so the isolation decision rests on the smear alone and the identification clock runs to the wire.'}
        {smearPositive ? ' Because the smear is positive, a culture that stays negative is held an extra 2 weeks before it is finalised.' : ' A smear-negative, paucibacillary specimen takes longer to flag, which pushes identification and susceptibility to the right.'}
      </Verdict>
    </Frame>
  );
}

/* ═══════════════════ tb-algorithm ═══════════════════ */

type UltraResult = 'not-detected' | 'trace' | 'detected-rif-s' | 'detected-rif-r';

const ULTRA_TEXT: Record<UltraResult, string> = {
  'not-detected': 'MTB not detected',
  trace: 'MTB detected, trace; rifampicin indeterminate',
  'detected-rif-s': 'MTB detected, medium; rifampicin resistance not detected',
  'detected-rif-r': 'MTB detected, high; rifampicin resistance detected',
};

interface Stage { title: string; proven: string; open: string; isolation: string; report: string; tone: 'ok' | 'warn' | 'stop' | 'info' }

function algorithmStages(smearPositive: boolean, ultra: UltraResult, grew: boolean, inhResistant: boolean): Stage[] {
  const s: Stage[] = [];
  s.push({
    title: `Day 1 — fluorochrome smear: ${smearPositive ? 'acid-fast bacilli seen' : 'no acid-fast bacilli seen'}`,
    proven: smearPositive ? 'Acid-fast bacilli are present in the specimen. Nothing more: the smear never names a species, and Nocardia and other partially acid-fast organisms are in the differential.' : 'Nothing is excluded. Microscopy needs roughly 10⁴ organisms per mL, so a negative smear is routine in paucibacillary disease and in young children.',
    open: 'Whether these are M. tuberculosis complex or a nontuberculous mycobacterium; whether anything is viable.',
    isolation: smearPositive ? 'Airborne precautions, on the clinical picture plus a positive smear.' : 'Precautions rest on the clinical suspicion alone at this point.',
    report: 'Target: a positive microscopy result within 24 h of specimen receipt. A positive smear is telephoned.',
    tone: smearPositive ? 'warn' : 'info',
  });
  s.push({
    title: `Day 1 — Xpert MTB/RIF Ultra: ${ULTRA_TEXT[ultra]}`,
    proven: ultra === 'not-detected'
      ? 'The complex was not detected at a limit of detection of 12–25 CFU/mL. That lowers the probability sharply but does not exclude disease, and it says nothing about nontuberculous species.'
      : ultra === 'trace'
        ? 'The complex is present at low bacillary load. The rifampicin result is indeterminate by design, because a trace call is not based on rpoB amplification.'
        : `The complex is present, and rifampicin resistance ${ultra === 'detected-rif-r' ? 'is detected (sensitivity 95.8%, specificity 98.3% for resistance)' : 'was not detected'}.`,
    open: ultra === 'detected-rif-r'
      ? 'Isoniazid, fluoroquinolones and the Group A drugs — none of them is covered by this assay.'
      : 'Viability, species confirmation and the whole susceptibility panel. A molecular result cannot be used to judge treatment response, because it detects dead organisms too.',
    isolation: ultra === 'not-detected' ? 'Precautions may be reviewed with the clinical team; a single negative NAAT does not clear a strong clinical suspicion.' : 'Airborne precautions continue.',
    report: ultra === 'detected-rif-r' ? 'Rifampicin resistance is a critical result: telephone it, notify public health, and state that this is RR-TB, managed as MDR-TB, until isoniazid is tested.' : 'Report as detected or not detected with the semi-quantitative category; tuberculosis is notifiable.',
    tone: ultra === 'detected-rif-r' ? 'stop' : ultra === 'not-detected' ? 'info' : 'warn',
  });
  s.push({
    title: grew ? `Day ${smearPositive ? 9 : 16} — broth flags positive` : 'Day 42 — broth still negative',
    proven: grew ? 'Viable mycobacteria are present and there is now an isolate: this is what phenotypic susceptibility testing needs.' : 'No growth by the broth end point. A negative culture does not rule out tuberculosis disease.',
    open: grew ? 'Which species. The flag is oxygen consumption, not identification.' : 'Everything, if the clinical suspicion stands. A smear-positive culture-negative specimen is held an extra 2 weeks.',
    isolation: grew ? 'Unchanged: growth does not alter the clinical decision made on day 1.' : 'Reviewed with the clinical team.',
    report: grew ? 'A first positive culture is telephoned. Susceptibility testing is set up on it without waiting to be asked.' : 'Report negative at the end point, with a comment when the smear was positive.',
    tone: grew ? 'warn' : 'info',
  });
  if (grew) {
    s.push({
      title: `Day ${(smearPositive ? 9 : 16) + 2} — probe or MALDI-TOF: M. tuberculosis complex`,
      proven: 'The isolate is M. tuberculosis complex. Routine methods report the complex rather than the individual member.',
      open: 'The full susceptibility panel; any member-level question (M. bovis, for instance, is intrinsically pyrazinamide resistant) needs a reference laboratory.',
      isolation: 'Confirmed as tuberculosis; precautions follow the treatment response, not the smear grade.',
      report: 'Target: identification of the complex within 21 days of collection, in 80% of isolates. Telephone it.',
      tone: 'warn',
    });
    s.push({
      title: `Day ${(smearPositive ? 9 : 16) + 14} — MGIT first-line susceptibility`,
      proven: ultra === 'detected-rif-r' && inhResistant
        ? 'Rifampicin and isoniazid resistance confirmed phenotypically: MDR-TB.'
        : inhResistant
          ? 'Isoniazid resistance with rifampicin susceptible: mono-resistance, not MDR.'
          : ultra === 'detected-rif-r'
            ? 'Rifampicin resistance confirmed with isoniazid susceptible: RR-TB, managed as MDR-TB.'
            : 'Susceptible to the first-line drugs tested, read as under 1% growth at each critical concentration.',
      open: 'Second-line agents, unless they were requested: fluoroquinolone and Group A results are what separate MDR from pre-XDR and XDR.',
      isolation: 'Not a laboratory decision; after about 5 days of effective treatment, smear grade is no longer a useful indicator of infectiousness.',
      report: 'Target: first-line susceptibility within 28 days of collection. Any resistance is telephoned and notified.',
      tone: inhResistant || ultra === 'detected-rif-r' ? 'stop' : 'ok',
    });
  }
  return s;
}

function TbAlgorithm() {
  const [smearPositive, setSmearPositive] = useState(true);
  const [ultra, setUltra] = useState<UltraResult>('detected-rif-r');
  const [grew, setGrew] = useState(true);
  const [inhResistant, setInhResistant] = useState(true);
  const [stage, setStage] = useState(2);
  const stages = algorithmStages(smearPositive, ultra, grew, inhResistant);
  const shown = stages.slice(0, Math.min(stage, stages.length));
  return (
    <Frame id="tb-algorithm" title="A suspected case, one result at a time" sub="What each result proves, what is still open, and what the laboratory says to whom." src={['mb-cdc-dx', 'mb-ifu-ultra', 'mb-who-xdr', 'mb-aphl']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Smear" value={smearPositive ? 'pos' : 'neg'} options={[{ v: 'pos', l: 'AFB seen' }, { v: 'neg', l: 'No AFB seen' }]} onChange={(v) => setSmearPositive(v === 'pos')} />
        <Segmented label="Xpert Ultra" value={ultra} options={[{ v: 'detected-rif-r', l: 'RIF resistant' }, { v: 'detected-rif-s', l: 'RIF susceptible' }, { v: 'trace', l: 'Trace' }, { v: 'not-detected', l: 'Not detected' }]} onChange={setUltra} />
        <Toggle label="Broth flagged positive" on={grew} onChange={setGrew} hint="Turn off to follow a culture-negative specimen to its end point" />
        <Toggle label="Isoniazid resistant on MGIT" on={inhResistant} onChange={setInhResistant} hint="Growth of 1% or more at 0.1 µg/mL" />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button type="button" onClick={() => setStage((s) => Math.max(1, s - 1))} disabled={stage <= 1} className="rounded-xl border px-3 py-1.5 text-sm disabled:opacity-40">Back</button>
        <button type="button" onClick={() => setStage((s) => Math.min(stages.length, s + 1))} disabled={stage >= stages.length} className="rounded-xl border px-3 py-1.5 text-sm font-semibold disabled:opacity-40">Next result</button>
        <span className="text-xs text-muted-foreground">{Math.min(stage, stages.length)} of {stages.length} results in hand</span>
      </div>

      <div className="mt-3 space-y-2" aria-live="polite">
        {shown.map((st, i) => (
          <div key={st.title} className={`rounded-xl border p-3 ${st.tone === 'stop' ? 'border-rose-500/40 bg-rose-500/5' : st.tone === 'warn' ? 'border-amber-500/40 bg-amber-500/5' : st.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-sky-500/40 bg-sky-500/5'}`}>
            <div className="flex items-baseline gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
              <h4 className="font-semibold">{st.title}</h4>
            </div>
            <dl className="mt-1.5 space-y-1 text-sm">
              <div><dt className="inline font-semibold">Proven: </dt><dd className="inline">{st.proven}</dd></div>
              <div><dt className="inline font-semibold">Still open: </dt><dd className="inline">{st.open}</dd></div>
              <div><dt className="inline font-semibold">Isolation: </dt><dd className="inline">{st.isolation}</dd></div>
              <div><dt className="inline font-semibold">Report: </dt><dd className="inline">{st.report}</dd></div>
            </dl>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ═══════════════════ dst-panel ═══════════════════ */

type PanelDrug = { key: DstDrug; label: string; gene: string; groupA: boolean };
const PANEL: PanelDrug[] = [
  { key: 'isoniazid', label: 'Isoniazid', gene: 'katG, inhA promoter', groupA: false },
  { key: 'rifampicin', label: 'Rifampicin', gene: 'rpoB 81 bp core region', groupA: false },
  { key: 'ethambutol', label: 'Ethambutol', gene: 'embB', groupA: false },
  { key: 'pyrazinamide', label: 'Pyrazinamide', gene: 'pncA', groupA: false },
  { key: 'levofloxacin', label: 'Levofloxacin', gene: 'gyrA, gyrB', groupA: true },
  { key: 'bedaquiline', label: 'Bedaquiline', gene: 'Rv0678, atpE', groupA: true },
  { key: 'linezolid', label: 'Linezolid', gene: 'rrl, rplC', groupA: true },
];

type Geno = 'wt' | 'mut' | 'nc';
type Pheno = 'nd' | 's' | 'r';

function DstPanel() {
  const [geno, setGeno] = useState<Record<string, Geno>>({ isoniazid: 'mut', rifampicin: 'mut', ethambutol: 'wt', pyrazinamide: 'nc', levofloxacin: 'wt', bedaquiline: 'nc', linezolid: 'nc' });
  const [pheno, setPheno] = useState<Record<string, Pheno>>({ isoniazid: 'r', rifampicin: 'r', ethambutol: 's', pyrazinamide: 's', levofloxacin: 'r', bedaquiline: 's', linezolid: 's' });
  const flags: ResistanceFlags = {
    isoniazid: pheno.isoniazid === 'r' || (pheno.isoniazid === 'nd' && geno.isoniazid === 'mut'),
    rifampicin: pheno.rifampicin === 'r' || (pheno.rifampicin === 'nd' && geno.rifampicin === 'mut'),
    fluoroquinolone: pheno.levofloxacin === 'r' || (pheno.levofloxacin === 'nd' && geno.levofloxacin === 'mut'),
    bedaquiline: pheno.bedaquiline === 'r' || (pheno.bedaquiline === 'nd' && geno.bedaquiline === 'mut'),
    linezolid: pheno.linezolid === 'r' || (pheno.linezolid === 'nd' && geno.linezolid === 'mut'),
    other: ['ethambutol', 'pyrazinamide'].some((d) => pheno[d] === 'r' || (pheno[d] === 'nd' && geno[d] === 'mut')),
  };
  const code = resistanceCategory(flags);
  const discord = PANEL.filter((d) => (geno[d.key] === 'wt' && pheno[d.key] === 'r') || (geno[d.key] === 'mut' && pheno[d.key] === 's'));
  const urgent = code >= 2;
  const cycle = <T extends string>(v: T, order: T[]) => order[(order.indexOf(v) + 1) % order.length];
  return (
    <Frame id="dst-panel" title="Genotype beside phenotype" sub="Set each result and read the category under the 2021 definitions, with the discordances named." src={['mb-who-cc', 'mb-who-xdr', 'mb-who-cat']}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="py-1.5 pr-2">Drug</th>
              <th className="py-1.5 pr-2">MGIT critical conc.</th>
              <th className="py-1.5 pr-2">Genotype</th>
              <th className="py-1.5">Phenotype</th>
            </tr>
          </thead>
          <tbody>
            {PANEL.map((d) => {
              const cc = criticalConcentration(d.key, 'mgit');
              const g = geno[d.key];
              const p = pheno[d.key];
              return (
                <tr key={d.key} className="border-b last:border-0">
                  <td className="py-1.5 pr-2">
                    <span className="font-medium">{d.label}</span>
                    {d.groupA && <span className="ml-1 rounded bg-primary/15 px-1 text-[10px] font-semibold text-primary">Group A</span>}
                    <span className="block text-[11px] text-muted-foreground">{d.gene}</span>
                  </td>
                  <td className="py-1.5 pr-2 tabular-nums">{cc > 0 ? `${cc} µg/mL` : '—'}</td>
                  <td className="py-1.5 pr-2">
                    <button type="button" aria-label={`Genotype for ${d.label}`} onClick={() => setGeno({ ...geno, [d.key]: cycle(g, ['wt', 'mut', 'nc'] as Geno[]) })}
                      className={`rounded-lg border px-2 py-1 text-xs font-semibold ${g === 'mut' ? 'border-rose-500/50 bg-rose-500/10' : g === 'wt' ? 'border-emerald-500/50 bg-emerald-500/10' : 'bg-muted'}`}>
                      {g === 'mut' ? 'Mutation' : g === 'wt' ? 'Wild type' : 'Not covered'}
                    </button>
                  </td>
                  <td className="py-1.5">
                    <button type="button" aria-label={`Phenotype for ${d.label}`} onClick={() => setPheno({ ...pheno, [d.key]: cycle(p, ['s', 'r', 'nd'] as Pheno[]) })}
                      className={`rounded-lg border px-2 py-1 text-xs font-semibold ${p === 'r' ? 'border-rose-500/50 bg-rose-500/10' : p === 's' ? 'border-emerald-500/50 bg-emerald-500/10' : 'bg-muted'}`}>
                      {p === 'r' ? 'Resistant' : p === 's' ? 'Susceptible' : 'Not done'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Tap a cell to cycle it. A phenotypic result wins where both exist; where no phenotype was done, a detected mutation is taken as resistance.</p>

      <div className="mt-3"><Verdict tone={code >= 4 ? 'stop' : code >= 2 ? 'warn' : code === 1 ? 'warn' : 'ok'} title={CATEGORY_LABEL[code]}>
        {code === 5 && 'Resistance to a fluoroquinolone and to at least one additional Group A drug on top of MDR or RR disease.'}
        {code === 4 && 'MDR or RR disease plus fluoroquinolone resistance. One more Group A drug would make it XDR.'}
        {code === 3 && 'Resistance to at least isoniazid and rifampicin. Fluoroquinolone and Group A testing is what decides whether this stays MDR.'}
        {code === 2 && 'Rifampicin resistance without demonstrated isoniazid resistance; it requires similar clinical management to MDR-TB.'}
        {code === 1 && 'Resistance to a single drug. Note that isoniazid resistance alone is never MDR, however often that shorthand is used.'}
        {code === 0 && 'Under 1% growth at every critical concentration tested.'}
      </Verdict></div>

      {urgent && (
        <div className="mt-2 rounded-xl border border-rose-500/40 bg-rose-500/5 p-3 text-sm" aria-live="polite">
          <div className="font-semibold">Telephone and notify</div>
          Any resistance result is telephoned rather than filed, and tuberculosis is notifiable. State the category in current wording, list the drugs tested, and name the drugs the panel did not cover — the report should not let a reader assume that an untested drug is active.
        </div>
      )}

      <div className="mt-2 space-y-1.5 text-sm">
        <div className="font-semibold">Discordances on this panel: {discord.length === 0 ? 'none' : discord.length}</div>
        {discord.map((d) => (
          <div key={`disc-${d.key}`} className="rounded-xl bg-muted/60 p-2">
            <b>{d.label}:</b>{' '}
            {geno[d.key] === 'wt'
              ? `no mutation found in ${d.gene} but growth at the critical concentration. The isolate is resistant: a panel covers only the genes in it, and resistance can arise through a mechanism the assay never looks at.`
              : `a mutation in ${d.gene} with growth below 1% at the critical concentration. Some mutations raise the MIC only slightly and sit near the critical concentration, which is why the WHO catalogue grades mutations rather than listing them as present or absent.`}
          </div>
        ))}
        {PANEL.filter((d) => geno[d.key] === 'nc' && pheno[d.key] === 'nd').map((d) => (
          <div key={`nt-${d.key}`} className="rounded-xl bg-muted/40 p-2 text-muted-foreground"><b>{d.label}:</b> not covered molecularly and not tested phenotypically — the report must say so rather than leave it blank.</div>
        ))}
      </div>
    </Frame>
  );
}

/* ═══════════════════ tst-reader ═══════════════════ */

const TST_GROUP_LABEL: Record<TstGroup, string> = {
  high: 'HIV, recent contact, fibrotic film, transplant, prednisone ≥ 15 mg/day, TNF antagonist',
  medium: 'High-incidence birth, injection drug use, congregate setting, mycobacteriology laboratory staff, silicosis, diabetes, severe kidney disease, child under 5',
  low: 'No known risk factor',
};

function Forearm({ induration, erythema, showErythema }: { induration: number; erythema: number; showErythema: boolean }) {
  const px = 4.2; // px per mm at this viewBox
  const cx = 150;
  const cy = 62;
  return (
    <svg viewBox="0 0 300 150" className="h-auto w-full" role="img" aria-label={`Forearm with ${induration} mm of induration${showErythema ? ` inside ${erythema} mm of erythema` : ''}`}>
      <path d="M18 34 q 36 -14 96 -8 l 108 10 q 32 4 58 16 q -26 12 -58 16 l -108 10 q -60 6 -96 -8 Z" fill="hsl(28 45% 72% / .55)" stroke="currentColor" strokeWidth={1.2} className="text-muted-foreground" />
      {showErythema && <circle cx={cx} cy={cy} r={(erythema / 2) * px} fill="hsl(0 75% 55% / .28)" />}
      <circle cx={cx} cy={cy} r={Math.max(1, (induration / 2) * px)} fill="hsl(28 35% 58% / .9)" stroke="hsl(28 40% 40%)" strokeWidth={1.2} />
      <line x1={cx - (induration / 2) * px} x2={cx + (induration / 2) * px} y1={cy} y2={cy} stroke="hsl(210 80% 45%)" strokeWidth={1.6} />
      <line x1={cx - (induration / 2) * px} x2={cx - (induration / 2) * px} y1={cy - 12} y2={cy + 12} stroke="hsl(210 80% 45%)" strokeWidth={2.2} />
      <line x1={cx + (induration / 2) * px} x2={cx + (induration / 2) * px} y1={cy - 12} y2={cy + 12} stroke="hsl(210 80% 45%)" strokeWidth={2.2} />
      <text x={cx} y={cy - 18} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(210 80% 40%)">{induration} mm</text>
      <g className="text-muted-foreground">
        <line x1={40} x2={40 + 20 * px} y1={132} y2={132} stroke="currentColor" strokeWidth={1.4} />
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={40 + i * px} x2={40 + i * px} y1={132} y2={i % 5 === 0 ? 125 : 128.5} stroke="currentColor" strokeWidth={i % 5 === 0 ? 1.2 : 0.7} />
        ))}
        <text x={40 + 10 * px} y={145} textAnchor="middle" fontSize={9} fill="currentColor">ruler, 20 mm</text>
      </g>
    </svg>
  );
}

function TstReader() {
  const [mm, setMm] = useState(12);
  const [group, setGroup] = useState<TstGroup>('medium');
  const [showErythema, setShowErythema] = useState(true);
  const erythema = Math.min(40, Math.round(mm * 1.8 + 6));
  const positive = tstPositive(mm, group) === 1;
  const cut = TST_CUTOFF[group];
  return (
    <Frame id="tst-reader" title="Reading a tuberculin skin test" sub="Induration across the forearm at 48–72 h, against the cut-off for the risk group." src={['mb-cdc-tst', 'mb-cdc-child']}>
      <Segmented label="Risk group" value={group} options={[{ v: 'high', l: '5 mm group' }, { v: 'medium', l: '10 mm group' }, { v: 'low', l: '15 mm group' }]} onChange={setGroup} />
      <p className="mt-1 text-xs text-muted-foreground">{TST_GROUP_LABEL[group]}</p>
      <div className="mt-2"><Slider label="Induration measured with calipers" value={mm} min={0} max={30} step={1} unit=" mm" onChange={setMm} hint="Measured across the forearm, perpendicular to the long axis" accent="hsl(35 80% 45%)" /></div>
      <div className="mt-2"><Forearm induration={mm} erythema={erythema} showErythema={showErythema} /></div>
      <div className="mt-2"><Toggle label="Show the surrounding erythema" on={showErythema} onChange={setShowErythema} hint={`Red flare, ${erythema} mm here — measured by nobody`} /></div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Stat label="Induration" value={`${mm} mm`} />
        <Stat label="Cut-off for this group" value={`${cut} mm`} />
        <Stat label="Erythema" value={`${erythema} mm`} tone="hsl(0 70% 50%)" />
      </div>
      <Verdict tone={positive ? 'warn' : 'ok'} title={positive ? `Positive: ${mm} mm reaches the ${cut} mm cut-off` : `Negative: ${mm} mm is below the ${cut} mm cut-off`}>
        {positive
          ? 'A positive skin test means infection, not disease: the next questions are symptoms, a chest radiograph and, where relevant, specimens. BCG can cause a false positive, so in someone vaccinated an interferon-gamma release assay, which is not affected by BCG, settles it.'
          : `Only induration is measured; the ${erythema} mm of erythema drawn here counts for nothing. Read the test between 48 and 72 h — outside that window it has to be repeated. In a contact under 5 years, treatment for TB infection starts even with a negative first test if under 8–10 weeks have passed since exposure, with a repeat test at 8–10 weeks.`}
      </Verdict>
      <div className="mt-2 rounded-xl bg-muted/60 p-3 text-sm">
        <b>Two-step testing.</b> A negative test is repeated 1–3 weeks later in people who will be tested serially. A positive second test is a <i>boosted reaction</i> — remote infection recalled by the first injection — and it is recorded as a baseline positive, not as a conversion. Without the second step, the next annual test would look like a new infection.
      </div>
    </Frame>
  );
}

/* ═══════════════════ igra-reader ═══════════════════ */

function SpotWell({ count, label, hue }: { count: number; label: string; hue: number }) {
  const n = Math.min(60, Math.max(0, Math.round(count)));
  return (
    <div className="text-center">
      <svg viewBox="0 0 80 80" className="h-auto w-full" role="img" aria-label={`${label}: ${n} spots`}>
        <circle cx={40} cy={40} r={34} fill="hsl(40 30% 96%)" stroke="currentColor" strokeWidth={1.2} className="text-muted-foreground" />
        {Array.from({ length: n }, (_, i) => {
          const ang = rnd(i * 3 + 1) * Math.PI * 2;
          const rad = Math.sqrt(rnd(i * 7 + 5)) * 29;
          return <circle key={i} cx={40 + Math.cos(ang) * rad} cy={40 + Math.sin(ang) * rad} r={2.3} fill={`hsl(${hue} 60% 35%)`} />;
        })}
      </svg>
      <div className="text-xs font-semibold">{label}</div>
      <div className="tabular-nums text-xs text-muted-foreground">{n} spots</div>
    </div>
  );
}

function IgraReader() {
  const [nil, setNil] = useState(0.1);
  const [tb1, setTb1] = useState(0.55);
  const [tb2, setTb2] = useState(0.41);
  const [mitogen, setMitogen] = useState(7.8);
  const [sNil, setSNil] = useState(2);
  const [sA, setSA] = useState(8);
  const [sB, setSB] = useState(4);
  const [sPos, setSPos] = useState(60);
  const call = qftCall(nil, tb1, tb2, mitogen);
  const thr = qftAntigenThreshold(nil);
  const a1 = Math.max(0, tb1 - nil);
  const a2 = Math.max(0, tb2 - nil);
  const mit = Math.max(0, mitogen - nil);
  const sCall = tspotCall(sNil, sA, sB, sPos);
  const tone = (c: number) => (c === 1 ? 'warn' : c === 0 ? 'ok' : 'stop');
  const word = (c: number) => (c === 1 ? 'Positive' : c === 0 ? 'Negative' : 'Indeterminate');
  return (
    <Frame id="igra-reader" title="Interferon-gamma release assays: do the arithmetic" sub="QuantiFERON-TB Gold Plus in IU/mL, and the T-SPOT.TB spot count beside it." src={['mb-fl-qft', 'mb-ifu-tspot']}>
      <h4 className="text-sm font-semibold">QuantiFERON-TB Gold Plus</h4>
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        <Slider label="Nil" value={nil} min={0} max={10} step={0.01} unit=" IU/mL" onChange={setNil} hint="Must be 8.0 or less for any definite call" accent="hsl(35 80% 45%)" />
        <Slider label="Mitogen" value={mitogen} min={0} max={12} step={0.01} unit=" IU/mL" onChange={setMitogen} hint="Mitogen − nil must be 0.50 or more to call a negative" accent="hsl(35 80% 45%)" />
        <Slider label="TB1" value={tb1} min={0} max={10} step={0.01} unit=" IU/mL" onChange={setTb1} accent="hsl(35 80% 45%)" />
        <Slider label="TB2" value={tb2} min={0} max={10} step={0.01} unit=" IU/mL" onChange={setTb2} accent="hsl(35 80% 45%)" />
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[340px] text-sm tabular-nums">
          <tbody>
            <tr className="border-b"><td className="py-1">TB1 − nil</td><td className="py-1 font-semibold">{a1.toFixed(2)}</td><td className="py-1 text-muted-foreground">needs ≥ {thr.toFixed(2)} (0.35, or 25% of nil = {(0.25 * nil).toFixed(2)})</td><td className="py-1">{a1 >= thr ? '✓ qualifies' : '— no'}</td></tr>
            <tr className="border-b"><td className="py-1">TB2 − nil</td><td className="py-1 font-semibold">{a2.toFixed(2)}</td><td className="py-1 text-muted-foreground">needs ≥ {thr.toFixed(2)}</td><td className="py-1">{a2 >= thr ? '✓ qualifies' : '— no'}</td></tr>
            <tr className="border-b"><td className="py-1">Mitogen − nil</td><td className="py-1 font-semibold">{mit.toFixed(2)}</td><td className="py-1 text-muted-foreground">needs ≥ 0.50 to call a negative</td><td className="py-1">{mit >= 0.5 ? '✓ adequate' : '— inadequate'}</td></tr>
            <tr><td className="py-1">Nil</td><td className="py-1 font-semibold">{nil.toFixed(2)}</td><td className="py-1 text-muted-foreground">ceiling 8.0</td><td className="py-1">{nil <= 8 ? '✓ within' : '— above'}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="mt-2"><Verdict tone={tone(call)} title={`QFT-Plus: ${word(call)}`}>
        {call === 1 && 'At least one antigen tube cleared both 0.35 IU/mL and 25% of nil, with the nil inside its ceiling. A positive means T cells have met the antigens — infection, not disease.'}
        {call === 0 && 'Neither antigen tube qualified and the mitogen response is adequate, so the cells could have responded and did not.'}
        {call === 2 && (nil > 8 ? 'The nil tube exceeds 8.0 IU/mL: background interferon-gamma is too high to interpret anything, whatever the antigen tubes show.' : 'No antigen tube qualifies and the mitogen response is under 0.50 IU/mL, so the cells cannot be shown to be responsive. An indeterminate result carries no information either way — it is repeated, and it is commoner in young children and in immunosuppression.')}
      </Verdict></div>

      <h4 className="mt-4 text-sm font-semibold">T-SPOT.TB — 2.5 × 10⁵ viable mononuclear cells per well</h4>
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        <Slider label="Nil control" value={sNil} min={0} max={20} step={1} unit=" spots" onChange={setSNil} hint="Above 10 spots is indeterminate" accent="hsl(35 80% 45%)" />
        <Slider label="Positive control" value={sPos} min={0} max={120} step={1} unit=" spots" onChange={setSPos} hint="Under 20 spots is indeterminate unless a panel is positive" accent="hsl(35 80% 45%)" />
        <Slider label="Panel A (ESAT-6)" value={sA} min={0} max={60} step={1} unit=" spots" onChange={setSA} accent="hsl(35 80% 45%)" />
        <Slider label="Panel B (CFP10)" value={sB} min={0} max={60} step={1} unit=" spots" onChange={setSB} accent="hsl(35 80% 45%)" />
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        <SpotWell count={sNil} label="Nil" hue={210} />
        <SpotWell count={sA} label="Panel A" hue={0} />
        <SpotWell count={sB} label="Panel B" hue={0} />
        <SpotWell count={sPos} label="Positive" hue={150} />
      </div>
      <div className="mt-2"><Verdict tone={tone(sCall)} title={`T-SPOT.TB: ${word(sCall)}`}>
        Panel A − nil = {Math.max(0, sA - sNil)}, Panel B − nil = {Math.max(0, sB - sNil)}. Positive at 6 spots or more in either panel, negative when both are 5 or fewer. {sNil > 10 ? 'The nil here exceeds 10 spots, which makes the result indeterminate.' : sPos < 20 && sCall === 2 ? 'The positive control is under 20 spots, so an apparent negative cannot be trusted.' : 'Counts of 5, 6 or 7 spots sit at the edge of the method and some laboratories report them as borderline under the insert\u2019s quality-control note.'}
      </Verdict></div>
      <p className="mt-2 text-xs text-muted-foreground">Neither assay separates infection from disease, and neither is affected by BCG. CDC still recommends the skin test as the method for children under 5 years; from 5 years, a BCG-vaccinated child is better served by an IGRA.</p>
    </Frame>
  );
}

/* ═══════════════════ ntm-criteria ═══════════════════ */

const MICRO_OPTIONS: { v: MicroEvidence; l: string }[] = [
  { v: 'none', l: 'No positive culture' },
  { v: 'one-sputum', l: '1 sputum' },
  { v: 'two-sputa', l: '2 sputa, same species' },
  { v: 'two-sputa-different', l: '2 sputa, different species' },
  { v: 'bal', l: 'Bronchial wash or lavage' },
  { v: 'biopsy-culture', l: 'Biopsy histology + culture' },
];

function ChestSchematic({ pattern }: { pattern: 'nodular' | 'none' }) {
  return (
    <svg viewBox="0 0 160 110" className="h-auto w-full" role="img" aria-label={pattern === 'nodular' ? 'Chest schematic: bronchiectasis with multiple small nodules and an upper-lobe cavity' : 'Chest schematic: no nodular or cavitary change'}>
      <path d="M30 14 q -16 34 -12 80 q 20 8 34 0 q 4 -46 -4 -80 Z" fill="currentColor" className="text-muted-foreground" opacity={0.12} stroke="currentColor" strokeWidth={1} />
      <path d="M130 14 q 16 34 12 80 q -20 8 -34 0 q -4 -46 4 -80 Z" fill="currentColor" className="text-muted-foreground" opacity={0.12} stroke="currentColor" strokeWidth={1} />
      <rect x={76} y={10} width={8} height={88} rx={3} fill="currentColor" className="text-muted-foreground" opacity={0.25} />
      {pattern === 'nodular' && (
        <>
          {Array.from({ length: 16 }, (_, i) => {
            const left = i % 2 === 0;
            const cx = left ? 24 + rnd(i) * 32 : 106 + rnd(i + 9) * 32;
            const cy = 30 + rnd(i * 3 + 2) * 58;
            return <circle key={i} cx={cx} cy={cy} r={2.4} fill="hsl(50 80% 45%)" />;
          })}
          {[0, 1, 2].map((k) => (
            <path key={`br${k}`} d={`M${112 + k * 7} ${34 + k * 10} q 10 4 16 1`} fill="none" stroke="hsl(50 70% 40%)" strokeWidth={2.4} strokeLinecap="round" />
          ))}
          <circle cx={42} cy={32} r={9} fill="none" stroke="hsl(20 80% 50%)" strokeWidth={2} />
          <text x={80} y={107} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">nodules, dilated airways, upper-lobe cavity</text>
        </>
      )}
      {pattern === 'none' && <text x={80} y={107} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">no qualifying radiographic change</text>}
    </svg>
  );
}

function NtmCriteria() {
  const [symptoms, setSymptoms] = useState(true);
  const [excluded, setExcluded] = useState(true);
  const [imaging, setImaging] = useState(true);
  const [micro, setMicro] = useState<MicroEvidence>('one-sputum');
  const v = ntmCriteria({ symptoms, otherDiagnosesExcluded: excluded, imaging, micro });
  const gates = [
    { label: 'Clinical', ok: symptoms && excluded, detail: 'Pulmonary or systemic symptoms, other diagnoses excluded' },
    { label: 'Radiographic', ok: imaging, detail: 'Nodular or cavitary opacities, or bronchiectasis with multiple small nodules on HRCT' },
    { label: 'Microbiological', ok: !v.missing.includes('A microbiological criterion'), detail: MICRO_OPTIONS.find((o) => o.v === micro)?.l ?? '' },
  ];
  return (
    <Frame id="ntm-criteria" title="Do the 2020 criteria hold?" sub="Three domains, all required. The tool names the one that is missing and the specimen that would answer it." src={['mb-daley']}>
      <div className="grid gap-2 sm:grid-cols-3">
        <Toggle label="Symptoms present" on={symptoms} onChange={setSymptoms} hint="Pulmonary or systemic" />
        <Toggle label="Other diagnoses excluded" on={excluded} onChange={setExcluded} hint="Part of the clinical criterion, not a formality" />
        <Toggle label="Qualifying imaging" on={imaging} onChange={setImaging} hint="Nodules, cavity, or bronchiectasis with nodules" />
      </div>
      <div className="mt-3"><Segmented label="Microbiological evidence so far" value={micro} options={MICRO_OPTIONS} onChange={setMicro} /></div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.3fr]">
        <div className="rounded-xl border p-2"><ChestSchematic pattern={imaging ? 'nodular' : 'none'} /></div>
        <div className="space-y-2">
          {gates.map((g) => (
            <div key={g.label} className={`flex gap-2 rounded-xl border p-2 text-sm ${g.ok ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-rose-500/50 bg-rose-500/10'}`}>
              <span aria-hidden className="font-bold">{g.ok ? '✓' : '✗'}</span>
              <span><b>{g.label}: {g.ok ? 'met' : 'not met'}</b><span className="block text-xs opacity-80">{g.detail}</span></span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3"><Verdict tone={v.met ? 'warn' : 'info'} title={v.met ? 'The 2020 criteria are met' : `Criteria not met — missing: ${v.missing.length}`}>
        {v.met
          ? 'All three domains are satisfied. Meeting the criteria is not by itself a reason to start treatment: it is the threshold at which treatment becomes a discussion, weighing the species, the extent of disease and the length of the regimen.'
          : v.missing.join('; ')}
      </Verdict></div>
      <div className="mt-2 rounded-xl bg-muted/60 p-3 text-sm">
        <b>Next bench step.</b> {v.advice}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Colonisation against disease: the airway meets these organisms continuously from water and soil, so recovery records exposure as readily as it records disease. That is why the criteria ask the patient, the radiograph and the laboratory the same question and require all three to agree.</p>
    </Frame>
  );
}

/* ═══════════════════ ntm-id ═══════════════════ */

type TempPref = 'cool' | 'mid' | 'warm';
type PigmentPick = 'photo' | 'scoto' | 'none';

interface IdResult { group: string; members: string; test: string; tone: 'ok' | 'warn' | 'info' }

function narrowSpecies(rate: 'rapid' | 'slow', temp: TempPref, pig: PigmentPick): IdResult {
  if (rate === 'rapid') {
    return {
      group: 'Rapidly growing mycobacteria',
      members: 'M. abscessus complex (subsp. abscessus, massiliense, bolletii), M. chelonae, M. fortuitum. Mature colonies in 7 days or fewer on subculture, and they grow on routine bacteriological media.',
      test: 'Broth microdilution. For M. abscessus the drugs tied to susceptibility-based treatment are a macrolide — read at 14 days and/or with erm(41) sequencing — and amikacin. Subspecies identification is part of the result.',
      tone: 'warn',
    };
  }
  if (temp === 'cool') {
    return {
      group: 'Slow grower with a low optimal temperature',
      members: 'M. marinum (optimally 30–33 °C), M. ulcerans (29–33 °C with 2.5% oxygen; refer to a reference laboratory), M. haemophilum (28–30 °C, needs hemin or haemoglobin).',
      test: 'No species-drug pair here is tied to susceptibility-based treatment in the 2020 guideline. The actionable laboratory step is the culture conditions themselves: a second set of media at 25–30 °C, with hemin where M. haemophilum is suspected, and an extra 2 weeks of incubation.',
      tone: 'info',
    };
  }
  if (pig === 'photo') {
    return {
      group: 'Slow-growing photochromogen',
      members: 'M. kansasii is the clinically important one; M. marinum is also photochromogenic but prefers 30–33 °C.',
      test: 'Rifampicin: the guideline suggests susceptibility-based treatment for rifampicin in M. kansasii over empirical treatment.',
      tone: 'warn',
    };
  }
  if (pig === 'scoto') {
    return {
      group: 'Slow-growing scotochromogen',
      members: 'M. gordonae heads this group — the usual tap-water organism and the usual species in a pseudo-outbreak. M. szulgai and M. scrofulaceum also sit here.',
      test: 'Before any drug is tested, ask whether the patient meets the diagnostic criteria at all. A cluster of M. gordonae isolates from one specimen type, with no patient who is ill, is a plumbing question.',
      tone: 'info',
    };
  }
  return {
    group: 'Slow-growing non-photochromogen',
    members: 'M. avium complex (the commonest cause of nontuberculous lung disease and of paediatric cervicofacial lymphadenitis), M. xenopi, M. genavense (needs mycobactin J at pH 5.5).',
    test: 'Macrolide and amikacin for M. avium complex. For M. xenopi the guideline found insufficient data to recommend susceptibility-based treatment.',
    tone: 'warn',
  };
}

function NtmId() {
  const [rate, setRate] = useState<'rapid' | 'slow'>('slow');
  const [temp, setTemp] = useState<TempPref>('warm');
  const [pig, setPig] = useState<PigmentPick>('none');
  const r = narrowSpecies(rate, temp, pig);
  return (
    <Frame id="ntm-id" title="Narrowing a nontuberculous isolate" sub="Growth rate, temperature and pigment set the group; a probe, sequence or spectrum gives the name." src={['mb-forbes', 'mb-daley', 'mb-rubio']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Segmented label="Days to mature colonies" value={rate} options={[{ v: 'rapid', l: '≤ 7 d' }, { v: 'slow', l: '> 7 d' }]} onChange={setRate} />
        <Segmented label="Optimal temperature" value={temp} options={[{ v: 'cool', l: '28–33 °C' }, { v: 'mid', l: '30–35 °C' }, { v: 'warm', l: '35–37 °C' }]} onChange={setTemp} />
        <Segmented label="Pigment" value={pig} options={[{ v: 'photo', l: 'After light' }, { v: 'scoto', l: 'In the dark too' }, { v: 'none', l: 'None' }]} onChange={setPig} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <PigmentSlope kind={pig === 'photo' ? 'photo' : pig === 'scoto' ? 'scoto' : 'non'} light={false} />
        <PigmentSlope kind={pig === 'photo' ? 'photo' : pig === 'scoto' ? 'scoto' : 'non'} light />
        <div className="rounded-xl border p-2 text-xs">
          <div className="font-semibold">Reading the pair</div>
          <p className="mt-1 text-muted-foreground">The left slope was kept in the dark, the right one exposed to light. A photochromogen differs between them; a scotochromogen is pigmented in both; a non-photochromogen in neither. Solid media are incubated protected from light, so the dark slope is the default.</p>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={r.tone} title={r.group}>{r.members}</Verdict></div>
      <div className="mt-2 rounded-xl bg-muted/60 p-3 text-sm"><b>Worth testing here.</b> {r.test}</div>
      <p className="mt-2 text-xs text-muted-foreground">These three readings describe a colony; they do not name a species, because the traditional phenotypic methods are no longer discriminative enough for the current nomenclature. The name comes from sequencing, a DNA probe, a lateral flow assay, HPLC or MALDI-TOF.</p>
    </Frame>
  );
}

/* ═══════════════════ erm-lab ═══════════════════ */

const DILUTIONS = [0.06, 0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64, 128];

function MicPanel({ mic, label }: { mic: number; label: string }) {
  const cat = clarithromycinCategory(mic);
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums">MIC {mic} µg/mL — {cat === 0 ? 'susceptible' : cat === 1 ? 'intermediate' : 'resistant'}</span>
      </div>
      <svg viewBox="0 0 360 60" className="h-auto w-full" role="img" aria-label={`${label}: growth up to ${mic} µg/mL, minimum inhibitory concentration ${mic}, ${cat === 0 ? 'susceptible' : cat === 1 ? 'intermediate' : 'resistant'}`}>
        {DILUTIONS.map((d, i) => {
          const grew = d < mic;
          const isMic = d === mic;
          return (
            <g key={d}>
              <circle cx={18 + i * 29} cy={24} r={11} fill={grew ? 'hsl(40 55% 60% / .85)' : 'hsl(200 15% 96%)'} stroke={isMic ? 'hsl(150 65% 35%)' : 'currentColor'} strokeWidth={isMic ? 2.6 : 1} className={isMic ? '' : 'text-muted-foreground'} />
              {grew && <circle cx={18 + i * 29} cy={24} r={4} fill="hsl(40 60% 42%)" />}
              <text x={18 + i * 29} y={48} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">{d < 1 ? d.toFixed(d < 0.1 ? 2 : 3).replace(/0+$/, '') : d}</text>
              {isMic && <text x={18 + i * 29} y={58} textAnchor="middle" fontSize={8} fontWeight={700} fill="hsl(150 55% 32%)">MIC</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ErmLab() {
  const [sub, setSub] = useState<AbscessusSub>('abscessus-T28');
  const [day3, setDay3] = useState(0.5);
  const [acquired, setAcquired] = useState(false);
  const day14 = ermDay14Mic(sub, day3, acquired);
  const effectiveDay3 = acquired ? 128 : day3;
  const c3 = clarithromycinCategory(effectiveDay3);
  const c14 = clarithromycinCategory(day14);
  const functional = ermFunctional(sub) === 1;
  const idx = DILUTIONS.indexOf(day3);
  return (
    <Frame id="erm-lab" title="erm(41) and the 14-day clarithromycin read" sub="The same isolate, read at day 3 and after extended incubation." src={['mb-rubio', 'mb-daley', 'mb-floto']}>
      <Segmented label="Subspecies and sequevar" value={sub} options={[{ v: 'abscessus-T28', l: 'abscessus T28' }, { v: 'abscessus-C28', l: 'abscessus C28' }, { v: 'massiliense', l: 'massiliense' }, { v: 'bolletii', l: 'bolletii' }]} onChange={setSub} />
      <p className="mt-1 text-xs text-muted-foreground">{ABSCESSUS_LABEL[sub]} — erm(41) {functional ? 'functional: inducible resistance possible' : 'non-functional: no inducible resistance'}</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <Slider label="Clarithromycin MIC at day 3" value={idx < 0 ? 3 : idx} min={0} max={9} step={1} unit="" onChange={(i) => setDay3(DILUTIONS[i])} hint={`${day3} µg/mL (doubling dilutions)`} accent="hsl(50 80% 45%)" />
        <Toggle label="Acquired 23S rRNA (rrl) mutation" on={acquired} onChange={setAcquired} hint="Acquired resistance is present from day 3 and is not inducible" />
      </div>

      <div className="mt-3 space-y-3">
        <MicPanel mic={effectiveDay3} label="Day 3 read" />
        <MicPanel mic={day14} label="Day 14 read (extended incubation)" />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Day 3" value={`${effectiveDay3} µg/mL`} tone={c3 === 0 ? 'hsl(150 60% 38%)' : 'hsl(0 70% 50%)'} />
        <Stat label="Day 14" value={`${day14} µg/mL`} tone={c14 === 0 ? 'hsl(150 60% 38%)' : 'hsl(0 70% 50%)'} />
        <Stat label="Dilutions moved" value={`${Math.round(Math.log2(day14 / effectiveDay3))}`} />
      </div>

      <div className="mt-3"><Verdict tone={c14 === 2 ? 'stop' : c14 === 1 ? 'warn' : 'ok'} title={`Report: clarithromycin ${c14 === 0 ? 'susceptible' : c14 === 1 ? 'intermediate' : 'resistant'} on the 14-day read`}>
        {acquired
          ? 'An acquired 23S rRNA mutation gives resistance that is already present at day 3 and does not need induction, so both reads are resistant. That is a different mechanism from erm(41) and it is not reversed by subspecies.'
          : functional && c14 === 2
            ? 'A functional erm(41) with the T28 sequevar encodes a methylase switched on by macrolide exposure, so the MIC rises during extended incubation. Every strain in the reference series read susceptible at day 3, and all inducible-resistant strains were detected only after a 14-day culture, 6 of 7 by day 7.'
            : functional
              ? 'The gene is functional, so a rise is expected; at this starting MIC the 14-day value still sits below the resistant band. Report the extended read, and state the subspecies and erm(41) result beside it.'
              : 'A non-functional erm(41) cannot methylate the ribosome, so the MIC does not move with incubation. In subsp. massiliense the two deletions are what prevent inducible macrolide resistance, which is why this subspecies responds better to macrolide-containing regimens.'}
      </Verdict></div>
      <div className="mt-2 rounded-xl bg-muted/60 p-3 text-sm">
        <b>The reporting rule.</b> For macrolides in <i>M. abscessus</i>, a 14-day incubation and/or sequencing of the erm(41) gene is required. The report carries the subspecies, the erm(41) status, and the day the MIC was read — a bare number invites the day-3 value to be used. Broth microdilution categories for rapidly growing mycobacteria: susceptible 2 µg/mL or less, intermediate 4, resistant 8 or more (a gradient strip reads 1 and 4).
      </div>
    </Frame>
  );
}

/* ═══════════════════ pseudo-outbreak ═══════════════════ */

interface ClusterRow { id: string; patient: string; specimen: string; day: number; species: string; criteria: string }
const CLUSTER: ClusterRow[] = [
  { id: 'A', patient: '71 y, lung nodule for work-up', specimen: 'Bronchoalveolar lavage', day: 3, species: 'M. gordonae', criteria: 'No symptoms, no qualifying imaging' },
  { id: 'B', patient: '64 y, haemoptysis', specimen: 'Bronchoalveolar lavage', day: 9, species: 'M. gordonae', criteria: 'Symptoms present, imaging not qualifying' },
  { id: 'C', patient: '55 y, staging bronchoscopy', specimen: 'Bronchoalveolar lavage', day: 9, species: 'M. gordonae', criteria: 'No symptoms' },
  { id: 'D', patient: '38 y, cough after travel', specimen: 'Bronchoalveolar lavage', day: 17, species: 'M. gordonae', criteria: 'No qualifying imaging' },
  { id: 'E', patient: '80 y, interstitial change', specimen: 'Bronchoalveolar lavage', day: 24, species: 'M. gordonae', criteria: 'No symptoms attributable' },
  { id: 'F', patient: '47 y, bronchiectasis', specimen: 'Expectorated sputum × 2', day: 12, species: 'M. avium complex', criteria: 'Symptoms, nodular HRCT, two sputa of the same species' },
];

const SOURCES_MAP: { id: string; label: string; x: number; y: number; correct: boolean; why: string }[] = [
  { id: 'wd', label: 'Washer-disinfector water channel', x: 232, y: 44, correct: true, why: 'This is where the reported investigation found the organism, alongside the tap water: every scope passing through the unit meets the same water.' },
  { id: 'tap', label: 'Procedure-room tap', x: 96, y: 40, correct: true, why: 'Tap water grew the organism too. Rinsing a scope, a container or a hand in tap water seeds the next specimen.' },
  { id: 'ice', label: 'Ice machine', x: 60, y: 104, correct: false, why: 'A real reservoir in other clusters, but nothing here passes through ice. Worth culturing if the first two are negative.' },
  { id: 'ward', label: 'Ward hand basin', x: 262, y: 112, correct: false, why: 'Too far from the specimen pathway to explain a cluster confined to lavage fluid from one suite.' },
];

function UnitMap({ picked, onPick }: { picked: string[]; onPick: (id: string) => void }) {
  return (
    <svg viewBox="0 0 320 150" className="h-auto w-full" role="group" aria-label="Unit map: tap on a candidate source">
      <rect x={6} y={14} width={160} height={82} rx={6} fill="currentColor" className="text-muted-foreground" opacity={0.08} stroke="currentColor" strokeWidth={1} />
      <text x={86} y={28} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">bronchoscopy suite</text>
      <rect x={176} y={14} width={138} height={82} rx={6} fill="currentColor" className="text-muted-foreground" opacity={0.08} stroke="currentColor" strokeWidth={1} />
      <text x={245} y={28} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">reprocessing room</text>
      <rect x={6} y={104} width={308} height={40} rx={6} fill="currentColor" className="text-muted-foreground" opacity={0.05} stroke="currentColor" strokeWidth={1} />
      <text x={160} y={140} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">ward corridor</text>
      {SOURCES_MAP.map((s) => {
        const on = picked.includes(s.id);
        return (
          <g key={s.id} role="button" tabIndex={0} aria-label={s.label} style={{ cursor: 'pointer' }}
            onClick={() => onPick(s.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onPick(s.id); }}>
            <circle cx={s.x} cy={s.y} r={13} fill={on ? (s.correct ? 'hsl(150 65% 45% / .7)' : 'hsl(0 70% 55% / .6)') : 'hsl(200 70% 55% / .3)'} stroke="currentColor" strokeWidth={1.2} />
            <path d={`M${s.x - 4} ${s.y - 5} q 4 9 4 11 q 0 4 -4 4 q -4 0 -4 -4 q 0 -2 4 -11 Z`} fill="hsl(200 75% 45%)" transform={`translate(4 -1)`} />
            <text x={s.x} y={s.y + 26} textAnchor="middle" fontSize={7.5} fill="currentColor" className="text-muted-foreground">{s.label.split(' ')[0]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function PseudoOutbreak() {
  const [verdict, setVerdict] = useState<'none' | 'outbreak' | 'pseudo'>('none');
  const [picked, setPicked] = useState<string[]>([]);
  const pick = (id: string) => setPicked((p) => (p.includes(id) ? p : [...p, id]));
  const found = SOURCES_MAP.filter((s) => s.correct).every((s) => picked.includes(s.id));
  return (
    <Frame id="pseudo-outbreak" title="Six isolates in four weeks: outbreak or pseudo-outbreak?" sub="Read the cluster by species, specimen type and date, then ask who is actually ill." src={['mb-scorzolini', 'mb-daley', 'mb-cdc-fp']}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="py-1.5 pr-2">#</th><th className="py-1.5 pr-2">Patient</th><th className="py-1.5 pr-2">Specimen</th><th className="py-1.5 pr-2">Day</th><th className="py-1.5 pr-2">Species</th><th className="py-1.5">2020 criteria</th>
            </tr>
          </thead>
          <tbody>
            {CLUSTER.map((r) => (
              <tr key={r.id} className={`border-b last:border-0 ${r.species === 'M. avium complex' ? 'bg-amber-500/5' : ''}`}>
                <td className="py-1.5 pr-2 font-semibold">{r.id}</td>
                <td className="py-1.5 pr-2">{r.patient}</td>
                <td className="py-1.5 pr-2">{r.specimen}</td>
                <td className="py-1.5 pr-2 tabular-nums">{r.day}</td>
                <td className="py-1.5 pr-2 italic">{r.species}</td>
                <td className="py-1.5 text-muted-foreground">{r.criteria}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Denominator for the period: 497 bronchoalveolar lavages processed.</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => setVerdict('outbreak')} className="rounded-xl border p-2.5 text-left text-sm transition hover:border-primary">An outbreak of nontuberculous infection</button>
        <button type="button" onClick={() => setVerdict('pseudo')} className="rounded-xl border p-2.5 text-left text-sm transition hover:border-primary">A pseudo-outbreak, plus one genuine case</button>
      </div>

      {verdict !== 'none' && (
        <div className="mt-2" aria-live="polite">
          <Verdict tone={verdict === 'pseudo' ? 'ok' : 'stop'} title={verdict === 'pseudo' ? 'Right: a pseudo-outbreak around one real diagnosis' : 'Not an outbreak'}>
            Five isolates are <i>M. gordonae</i>, all from bronchoalveolar lavage, clustered over four weeks, in patients none of whom meets the 2020 criteria — 5 of 497 lavages. That is the shape of a pseudo-outbreak: "clusters of false infections or artefactual clusters of real infections". Patient F is the exception and is a genuine case: two sputa of the same species with symptoms and nodular HRCT. Note also that these organisms are environmental, not transmitted person to person in routine practice, so person-to-person spread is the wrong frame.
          </Verdict>
          <div className="mt-3 text-sm font-semibold">Now find the source. Tap the candidates.</div>
          <UnitMap picked={picked} onPick={pick} />
          <div className="mt-2 space-y-1.5 text-sm">
            {picked.map((id) => {
              const s = SOURCES_MAP.find((x) => x.id === id)!;
              return (
                <div key={id} className={`rounded-xl p-2 ${s.correct ? 'bg-emerald-500/10' : 'bg-muted/60'}`}>
                  <b>{s.label}: {s.correct ? 'positive' : 'not the source here'}.</b> {s.why}
                </div>
              );
            })}
          </div>
          {found && (
            <div className="mt-2 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3 text-sm">
              <b>Both water sources found.</b> In the reported investigation the organism was recovered from tap water and from the water channel of the washer-disinfector, no patient had signs or symptoms indicative of mycobacterial lung disease, and the isolates shared a single pulsed-field pattern. The laboratory also checks its own side: a negative control in each inoculated batch, and quality-control strains processed separately, are what separate a water pseudo-outbreak from laboratory cross-contamination.
            </div>
          )}
          <button type="button" onClick={() => { setVerdict('none'); setPicked([]); }} className="mt-3 rounded-xl border px-3 py-1.5 text-sm">Start over</button>
        </div>
      )}
    </Frame>
  );
}

/* ───────────────────────── registry ───────────────────────── */

export const TOOLS_MYCO: Record<string, () => ReactElement> = {
  'afb-specimen': () => <AfbSpecimen />,
  'decontam-lab': () => <DecontamLab />,
  'growth-curve': () => <GrowthCurve />,
  'afb-workflow': () => <AfbWorkflow />,
  'tb-algorithm': () => <TbAlgorithm />,
  'dst-panel': () => <DstPanel />,
  'tst-reader': () => <TstReader />,
  'igra-reader': () => <IgraReader />,
  'ntm-criteria': () => <NtmCriteria />,
  'ntm-id': () => <NtmId />,
  'erm-lab': () => <ErmLab />,
  'pseudo-outbreak': () => <PseudoOutbreak />,
};
