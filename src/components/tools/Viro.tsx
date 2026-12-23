/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_VIRO alongside the tool components. */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  DETECTION_FLOOR, ampCurve, cmvWindowDaysLeft, cmvWindowState, copiesFromCt, copiesPerMl,
  ctOfCurve, cyclesPerLog, ebvState, expected2x2, foldChange, hbvDecider,
  hbvInfectivity, hbvState, hcvPerinatalTest, hcvState, heterophileUseful, hivAlgorithm,
  hivExclusionMet, infantNatSchedule, iuFromCopies, log10Change, npv, ppv, serialSensitivity, sheddingCurve,
  sheddingLoad, slopeFromEfficiency,
  type HbvMarkers, type SheddingVirus,
} from '@/lib/clinical/viro';

/* ───────────────────────── shared pieces ───────────────────────── */

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const sci = (v: number) => {
  if (!Number.isFinite(v) || v <= 0) return '0';
  const e = Math.floor(Math.log10(v));
  if (e < 4 && e >= 0) return v.toFixed(e >= 2 ? 0 : 1);
  return `${(v / Math.pow(10, e)).toFixed(1)} x 10^${e}`;
};

/** A labelled row of key/value lines inside a result card. */
function Lines({ items }: { items: { k: string; v: ReactNode }[] }) {
  return (
    <dl className="mt-2 grid gap-x-3 gap-y-1 text-sm sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.k} className="min-w-0">
          <dt className="text-xs uppercase tracking-wide text-muted-foreground">{i.k}</dt>
          <dd className="font-medium">{i.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ═══════════════ 1. virus-test-picker ═══════════════ */

type Syndrome = 'resp' | 'vesicle' | 'gastro' | 'cns' | 'neofever' | 'mono';
type Host = 'normal' | 'immuno';
type AgeBand = 'neonate' | 'infant' | 'child' | 'adult';

interface TestOption {
  name: string;
  specimen: string;
  medium: string;
  tat: string;
  sens: (day: number, age: AgeBand) => string;
  negative: string;
  changes: string;
  rank: (day: number, age: AgeBand, host: Host) => number;
  src: string[];
}

const PICKER: Record<Syndrome, { label: string; tests: TestOption[]; note: string }> = {
  resp: {
    label: 'Acute respiratory illness',
    note: 'Collect within 4 days of onset. Nasopharyngeal swab is the optimal upper respiratory specimen; a nasopharyngeal aspirate is often easier in a small child.',
    tests: [
      {
        name: 'Respiratory virus NAAT (RT-PCR or rapid molecular)',
        specimen: 'Nasopharyngeal swab, depth = nostril to the outer opening of the ear; or NP aspirate/wash',
        medium: 'Viral transport medium, 2 to 8 degrees C; freeze at -70 degrees C beyond 3 to 4 days',
        tat: 'Rapid molecular 15 to 30 min; laboratory RT-PCR 1 to 8 h',
        sens: (d) => (d <= 4 ? 'Rapid molecular 66 to 100%; highest in the first 4 days' : 'Falling after day 4 to 5 as shedding declines'),
        negative: 'A late or shallow swab. If the illness is lower respiratory, a negative upper respiratory specimen does not exclude it.',
        changes: 'Antiviral decisions, cohorting, stopping antibacterials, and the influenza A subtyping pathway.',
        rank: (d) => 100 - Math.max(0, d - 4) * 3,
        src: ['vi-cdc-flu-molecular', 'vi-cdc-flu-specimen'],
      },
      {
        name: 'Rapid antigen test',
        specimen: 'Nasal or nasopharyngeal swab, throat swab for some influenza assays',
        medium: 'Direct to the device, per the insert',
        tat: 'Under 15 min, often CLIA-waived',
        sens: (d) => (d <= 3 ? 'Influenza 50 to 70% against RT-PCR; best at peak shedding, days 1 to 3' : 'Well below 50 to 70% once shedding has fallen'),
        negative: 'Almost everything. CDC: false negatives are common during periods of high community activity.',
        changes: 'A positive starts treatment now. A negative changes nothing and needs a molecular test when the answer matters.',
        rank: (d, _a, h) => (h === 'immuno' ? 30 : 70 - Math.max(0, d - 3) * 8),
        src: ['vi-cdc-flu-rapidclin'],
      },
      {
        name: 'Lower respiratory NAAT',
        specimen: 'Sputum, tracheal aspirate or bronchoalveolar lavage fluid',
        medium: 'Sterile container; viral transport medium for culture',
        tat: '1 to 8 h',
        sens: () => 'Higher than an upper respiratory specimen once disease is in the lower tract',
        negative: 'Little, if the specimen is a true lower respiratory one taken while still shedding.',
        changes: 'The diagnosis in an intubated or immunocompromised patient whose upper respiratory specimen was negative.',
        rank: (d, _a, h) => (h === 'immuno' ? 92 : 40) + (d > 5 ? 10 : 0),
        src: ['vi-cdc-flu-methods', 'vi-cdc-covid-spec'],
      },
      {
        name: 'Viral culture',
        specimen: 'Respiratory specimen in viral transport medium',
        medium: 'Viral transport medium, cold chain',
        tat: 'Shell vial 1 to 3 days; conventional 3 to 10 days',
        sens: () => 'Not quoted as a clinical sensitivity: it is a characterisation tool, not a diagnostic one',
        negative: 'Nothing useful at this turnaround.',
        changes: 'Nothing today. It yields an isolate for susceptibility work or strain characterisation.',
        rank: () => 10,
        src: ['vi-cdc-flu-methods'],
      },
    ],
  },
  vesicle: {
    label: 'Vesicular rash',
    note: 'Unroof a vesicle and swab the base, where infected cells are. Scabs and vesicle fluid both work for varicella-zoster.',
    tests: [
      {
        name: 'Lesion NAAT for HSV and VZV',
        specimen: 'Swab of the base of an unroofed vesicle; scabs or vesicle fluid for VZV',
        medium: 'Viral transport medium or the assay transport tube',
        tat: 'Same day to 24 h',
        sens: () => 'The most sensitive method; VZV lesion NAAT is the most helpful test for confirming varicella and zoster',
        negative: 'A crusted or healing lesion, or a swab that took only fluid and no cells.',
        changes: 'Isolation, contact tracing, vaccine-strain genotyping, and antiviral decisions.',
        rank: () => 100,
        src: ['vi-cdc-sti-herpes', 'vi-cdc-vzv-lab'],
      },
      {
        name: 'Lesion culture',
        specimen: 'Swab of the lesion base in viral transport medium',
        medium: 'Viral transport medium, cold chain',
        tat: 'Median 7.6 days in the neonatal comparison',
        sens: () => 'Low, and it falls rapidly as lesions heal',
        negative: 'Nothing, especially from a recurrent or healing lesion.',
        changes: 'Only the availability of an isolate for phenotypic antiviral susceptibility testing.',
        rank: () => 25,
        src: ['vi-cdc-sti-herpes', 'vi-dominguez-2018'],
      },
      {
        name: 'Type-specific serology',
        specimen: 'Serum',
        medium: 'Clotted tube',
        tat: '1 to 3 days',
        sens: () => 'Measures past exposure only. The common HSV-2 assay is often falsely positive at index 1.1 to 3.0',
        negative: 'Does not exclude the lesion in front of you; early primary infection is seronegative.',
        changes: 'Counselling about an established anogenital HSV-2 infection, once confirmed on a second assay. Not the acute diagnosis.',
        rank: () => 12,
        src: ['vi-cdc-sti-herpes'],
      },
    ],
  },
  gastro: {
    label: 'Acute gastroenteritis',
    note: 'Detection in stool does not prove causation: norovirus is frequently found in asymptomatic people and shedding continues for weeks.',
    tests: [
      {
        name: 'Stool RT-PCR (norovirus, rotavirus, enteric adenovirus)',
        specimen: 'Whole stool, 5 mL or 5 g, within 48 to 72 h of onset where possible',
        medium: 'Clean leak-proof container, no fixative, 2 to 8 degrees C',
        tat: 'Same day to 24 h',
        sens: (d) => (d <= 7 ? 'Highest while symptomatic; peak shedding is in the first days' : 'Still often positive: shedding may last at least 2 to 3 weeks'),
        negative: 'An alternative cause, or a specimen taken from an incompletely mixed stool.',
        changes: 'Outbreak control and cohorting. It rarely changes the treatment of an individual patient.',
        rank: () => 100,
        src: ['vi-cdc-noro'],
      },
      {
        name: 'Rotavirus antigen test',
        specimen: 'Stool',
        medium: 'Clean container',
        tat: 'Under 1 h',
        sens: () => 'Reasonable for rotavirus in young children; no CDC sensitivity figure was read for this build',
        negative: 'Does not exclude other enteric viruses, which this test does not look for.',
        changes: 'Cohorting and reassurance in a vaccinated child with diarrhoea.',
        rank: (_d, a) => (a === 'infant' || a === 'child' ? 60 : 25),
        src: ['vi-cdc-noro'],
      },
      {
        name: 'Repeat testing to prove clearance',
        specimen: 'Stool',
        medium: 'Clean container',
        tat: 'Same day',
        sens: () => 'Not applicable: genome persists for weeks after recovery',
        negative: 'Nothing, because the question itself is wrong.',
        changes: 'Nothing. Do not do it: shedding may continue at least 2 to 3 weeks after symptoms resolve.',
        rank: () => 2,
        src: ['vi-cdc-noro'],
      },
    ],
  },
  cns: {
    label: 'Encephalitis or meningitis',
    note: 'A negative cerebrospinal fluid HSV result very early, or with under 10 white cells/mm3, does not exclude herpes simplex encephalitis.',
    tests: [
      {
        name: 'Cerebrospinal fluid HSV NAAT',
        specimen: 'Cerebrospinal fluid, 0.5 to 1 mL for the assay',
        medium: 'Sterile tube, no gel; avoid a bloody tube where possible',
        tat: 'Same day to 24 h',
        sens: (_d, a) => (a === 'neonate' ? 'Neonates and infants 75 to 100%' : 'Adults 96 to 98%, specificity 95 to 99%'),
        negative: 'Early sampling, a cell count under 10/mm3, or inhibitors such as haemoglobin. Repeat on a second specimen 3 to 7 days later.',
        changes: 'Continuing or stopping intravenous antiviral treatment, and the length of the course.',
        rank: () => 100,
        src: ['vi-tunkel-2008'],
      },
      {
        name: 'Cerebrospinal fluid VZV NAAT with VZV antibody index',
        specimen: 'Cerebrospinal fluid and paired serum',
        medium: 'Sterile tube plus a clotted tube',
        tat: '1 to 3 days',
        sens: () => 'A negative cerebrospinal fluid result does not exclude varicella-zoster encephalitis',
        negative: 'Rather a lot. Intrathecal antibody can be the only evidence.',
        changes: 'The diagnosis in a patient with zoster and central nervous system signs.',
        rank: () => 70,
        src: ['vi-tunkel-2008'],
      },
      {
        name: 'Enterovirus and parechovirus NAAT',
        specimen: 'Cerebrospinal fluid, plus a throat swab and stool to support it',
        medium: 'Sterile tube; viral transport medium for the swab',
        tat: 'Same day to 24 h',
        sens: (_d, a) => (a === 'neonate' || a === 'infant' ? 'The commonest viral cause at this age; parechovirus needs its own target' : 'Lower yield outside the enterovirus season'),
        negative: 'Little in a well infant with a typical picture, but a panel may not include parechovirus.',
        changes: 'Stopping antibacterials and shortening admission in an infant with aseptic meningitis.',
        rank: (_d, a) => (a === 'neonate' || a === 'infant' ? 95 : 55),
        src: ['vi-tunkel-2008'],
      },
    ],
  },
  neofever: {
    label: 'Febrile or ill neonate',
    note: 'Herpes simplex in a neonate is a specimen set, not a test. Most follows unrecognised parental infection, so no history argues against it.',
    tests: [
      {
        name: 'HSV NAAT set: surface swabs, cerebrospinal fluid, whole blood',
        specimen: 'Conjunctivae, mouth, nasopharynx and rectum; cerebrospinal fluid; whole blood; any vesicle',
        medium: 'Viral transport medium for swabs; sterile tube; EDTA blood',
        tat: 'Median 0.8 days for amplification against 7.6 days for culture',
        sens: () => 'Amplification is the standard method on cerebrospinal fluid and blood',
        negative: 'A single negative site. Each site answers a different question, which is why they go together.',
        changes: 'Classification as skin-eye-mouth, central nervous system or disseminated disease, and the length of treatment.',
        rank: () => 100,
        src: ['vi-dominguez-2018'],
      },
      {
        name: 'Enterovirus and parechovirus NAAT',
        specimen: 'Cerebrospinal fluid, blood, throat swab, stool',
        medium: 'Sterile tube and viral transport medium',
        tat: 'Same day to 24 h',
        sens: () => 'The commonest viral cause of neonatal sepsis-like illness',
        negative: 'Does not exclude herpes simplex, which is the time-critical diagnosis.',
        changes: 'Stopping antibacterials once bacterial cultures are negative.',
        rank: () => 85,
        src: ['vi-tunkel-2008'],
      },
      {
        name: 'Congenital CMV: saliva NAAT with urine confirmation',
        specimen: 'Saliva swab more than 1 h after a breastfeed, within 21 days of birth; urine to confirm',
        medium: 'Assay transport tube; sterile urine container',
        tat: 'Same day to 48 h',
        sens: () => 'Liquid saliva 100% (95% CI 95.8 to 100), dried saliva 97.4%, each about 99.9% specific',
        negative: 'Little inside the window, but the window is the point: after 21 days a positive cannot prove congenital infection.',
        changes: 'Hearing and developmental follow-up, and the decision to assess for treatment.',
        rank: (d) => (d <= 21 ? 90 : 35),
        src: ['vi-cdc-cmv-lab', 'vi-boppana-2011'],
      },
      {
        name: 'Serology (any agent) in a neonate',
        specimen: 'Serum',
        medium: 'Clotted tube',
        tat: '1 to 3 days',
        sens: () => 'Confounded by transplacental maternal IgG at every target',
        negative: 'Does not exclude anything; a positive IgG is often the parental result.',
        changes: 'Almost nothing on its own. No IgM result may be dismissed as a false positive without confirmatory testing.',
        rank: () => 8,
        src: ['vi-hse-torch', 'vi-cdc-cmv-lab'],
      },
    ],
  },
  mono: {
    label: 'Mononucleosis-like illness',
    note: 'Fever, pharyngitis and lymphadenopathy with atypical lymphocytes. Epstein-Barr virus, cytomegalovirus and acute HIV all present this way.',
    tests: [
      {
        name: 'EBV VCA IgM, VCA IgG and EBNA IgG',
        specimen: 'Serum',
        medium: 'Clotted tube',
        tat: '1 to 3 days',
        sens: (_d, a) => (a === 'child' || a === 'infant' ? 'The panel to use in a child, because heterophile antibodies are often absent' : 'Interprets the stage: IgM without EBNA means primary infection'),
        negative: 'Very early illness, before VCA IgM has risen.',
        changes: 'The diagnosis, and it stops a search for bacterial causes.',
        rank: (_d, a) => (a === 'child' || a === 'infant' ? 100 : 80),
        src: ['vi-cdc-ebv-lab'],
      },
      {
        name: 'HIV antigen/antibody immunoassay with HIV-1 NAT if reactive',
        specimen: 'Venous blood (plasma for the nucleic acid test)',
        medium: 'As the assay insert requires; EDTA plasma for quantitative work',
        tat: 'Same day to 24 h',
        sens: (d) => (d <= 14 ? 'Nucleic acid testing detects HIV 10 to 33 days after exposure; antigen/antibody 18 to 45 days on venous blood' : 'Antigen/antibody on venous blood is reliable from 18 to 45 days after exposure'),
        negative: 'An exposure inside the window period. Repeat at the far edge of it.',
        changes: 'Everything: acute HIV is the most transmissible phase and the most missed.',
        rank: () => 95,
        src: ['vi-cdc-hiv-window', 'vi-cdc-hiv-algo'],
      },
      {
        name: 'Heterophile antibody test',
        specimen: 'Whole blood or serum',
        medium: 'Device cartridge',
        tat: 'Under 15 min',
        sens: (_d, a) => (a === 'child' || a === 'infant' ? 'Often negative in children with infectious mononucleosis; a negative does not exclude it' : 'Produces both false positive and false negative results'),
        negative: 'Little in an adult and nothing in a young child.',
        changes: 'A positive can end the work-up in an adolescent or adult. A negative does not.',
        rank: (_d, a) => (a === 'child' || a === 'infant' ? 20 : 60),
        src: ['vi-cdc-ebv-lab'],
      },
      {
        name: 'Quantitative EBV DNA',
        specimen: 'Whole blood or plasma',
        medium: 'EDTA tube',
        tat: '1 to 3 days',
        sens: () => 'A transplant surveillance tool. Assays are still not reliably comparable between laboratories',
        negative: 'Not interpretable as a diagnostic test for mononucleosis.',
        changes: 'Nothing in an immunocompetent patient. In a transplant recipient it drives surveillance, not a diagnosis of lymphoproliferative disease, which needs histology.',
        rank: (_d, _a, h) => (h === 'immuno' ? 75 : 10),
        src: ['vi-yamada-2024'],
      },
    ],
  },
};

function VirusTestPicker() {
  const [syn, setSyn] = useState<Syndrome>('resp');
  const [day, setDay] = useState(2);
  const [age, setAge] = useState<AgeBand>('child');
  const [host, setHost] = useState<Host>('normal');
  const block = PICKER[syn];
  const ranked = useMemo(
    () => [...block.tests].sort((a, b) => b.rank(day, age, host) - a.rank(day, age, host)),
    [block, day, age, host],
  );
  const effectiveAge: AgeBand = syn === 'neofever' ? 'neonate' : age;
  return (
    <Frame id="virus-test-picker" title="Which viral test, and what will it tell you" sub="Syndrome, day of illness, age and host rank the tests. Each one carries its specimen, medium, turnaround, sensitivity today and what a negative still leaves open." src={['vi-cdc-flu-molecular', 'vi-cdc-flu-specimen', 'vi-cdc-sti-herpes', 'vi-dominguez-2018']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented<Syndrome> label="Syndrome" value={syn} onChange={setSyn} options={[
          { v: 'resp', l: 'Respiratory' }, { v: 'vesicle', l: 'Vesicles' }, { v: 'gastro', l: 'Gastro' },
          { v: 'cns', l: 'CNS' }, { v: 'neofever', l: 'Ill neonate' }, { v: 'mono', l: 'Mono-like' },
        ]} />
        <Segmented<AgeBand> label="Age" value={effectiveAge} onChange={setAge} options={[
          { v: 'neonate', l: 'Neonate' }, { v: 'infant', l: 'Infant' }, { v: 'child', l: 'Child' }, { v: 'adult', l: 'Adult' },
        ]} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Day of illness (or of life for a neonate)" value={day} min={0} max={21} unit=" d" onChange={setDay} accent="hsl(190 70% 45%)" hint="Sensitivity and the right specimen both move with this." />
        <Segmented<Host> label="Host" value={host} onChange={setHost} options={[{ v: 'normal', l: 'Immunocompetent' }, { v: 'immuno', l: 'Immunocompromised' }]} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => { setSyn('resp'); setDay(2); setAge('child'); setHost('normal'); }}>Preset: day 2 influenza-like, child</Button>
        <Button variant="soft" onClick={() => { setSyn('neofever'); setDay(8); setAge('neonate'); setHost('normal'); }}>Preset: ill 8-day-old</Button>
        <Button variant="soft" onClick={() => { setSyn('resp'); setDay(9); setAge('adult'); setHost('immuno'); }}>Preset: day 9, transplant recipient</Button>
      </div>
      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm" aria-live="polite">
        <span className="font-semibold">{block.label}, day {day}.</span> {block.note}
      </div>
      <ol className="mt-3 space-y-2">
        {ranked.map((t, i) => (
          <li key={t.name} className={cn('rounded-xl border p-3', i === 0 && 'border-primary bg-primary/5')}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold">{i + 1}. {t.name}</span>
              {i === 0 && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">First choice here</span>}
            </div>
            <Lines items={[
              { k: 'Specimen', v: t.specimen },
              { k: 'Medium and handling', v: t.medium },
              { k: 'Turnaround', v: t.tat },
              { k: `Sensitivity at day ${day}`, v: t.sens(day, effectiveAge) },
              { k: 'A negative still leaves open', v: t.negative },
              { k: 'What it changes', v: t.changes },
            ]} />
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/* ═══════════════ 2. shedding-curve ═══════════════ */

const VIRUS_LABEL: Record<SheddingVirus, string> = {
  influenza: 'Influenza',
  rsv: 'Respiratory syncytial virus',
  sars2: 'SARS-CoV-2',
  norovirus: 'Norovirus (stool)',
};
const VIRUS_NOTE: Record<SheddingVirus, string> = {
  influenza: 'Incubation usually 2 days (1 to 4). Shed 5 to 10 days with a peak 1 to 3 days after onset; adults transmit from the day before onset to about 5 to 7 days after, children for 10 or more days.',
  rsv: 'Usually contagious 3 to 8 days, but some infants and immunocompromised people shed for 4 weeks or longer, after symptoms stop.',
  sars2: 'Antigen tests turn negative while nucleic acid remains detectable, which is why the at-home rule is to repeat 48 h after a negative.',
  norovirus: 'Shedding may last at least 2 to 3 weeks and continues after symptoms resolve; the virus is frequently detected in asymptomatic people.',
};

function SheddingCurve() {
  const [virus, setVirus] = useState<SheddingVirus>('influenza');
  const [day, setDay] = useState(3);
  const [child, setChild] = useState(false);
  const [paused, setPaused] = useState(true);
  const pts = useMemo(() => sheddingCurve(virus, child), [virus, child]);
  const load = sheddingLoad(virus, day, child);
  const hits = (['naat', 'antigen', 'culture'] as const).map((m) => ({ m, on: load >= DETECTION_FLOOR[m] }));
  const floorLabel: Record<string, string> = { naat: 'Nucleic acid amplification', antigen: 'Antigen test', culture: 'Culture' };
  return (
    <Frame id="shedding-curve" title="Shedding against the day of illness" sub="Move the day and watch which method is still above its detection floor. The load axis is schematic; the peak days and the duration come from CDC text." src={['vi-cdc-pinkbook-flu', 'vi-cdc-rsv-spread', 'vi-cdc-noro', 'vi-fda-athome']}>
      <Segmented<SheddingVirus> label="Virus" value={virus} onChange={setVirus} options={[
        { v: 'influenza', l: 'Influenza' }, { v: 'rsv', l: 'RSV' }, { v: 'sars2', l: 'SARS-CoV-2' }, { v: 'norovirus', l: 'Norovirus' },
      ]} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Day of illness" value={day} min={-3} max={28} unit=" d" onChange={setDay} accent="hsl(190 70% 45%)" hint="Negative days are before symptom onset." />
        <Toggle label="Young child or immunocompromised" on={child} onChange={setChild} hint="Stretches the tail: children shed influenza for 10 or more days; some infants shed RSV for 4 weeks or longer." />
      </div>
      <Plot w={380} h={250} x={[-3, 28]} y={[0, 10]} xLabel="Day of illness" yLabel="log10 units/mL (schematic)"
        xTicks={[-3, 0, 5, 10, 15, 20, 25]} yTicks={[0, 2, 4, 6, 8, 10]} title={`${VIRUS_LABEL[virus]} shedding against day of illness`}>
        {(sx, sy) => (
          <g>
            {(['naat', 'antigen', 'culture'] as const).map((m, i) => (
              <g key={m}>
                <line x1={sx(-3)} x2={sx(28)} y1={sy(DETECTION_FLOOR[m])} y2={sy(DETECTION_FLOOR[m])}
                  stroke={`hsl(${[150, 20, 280][i]} 70% 45%)`} strokeWidth={1.2} strokeDasharray="5 3" />
                <text x={sx(28)} y={sy(DETECTION_FLOOR[m]) - 3} textAnchor="end" fontSize={9} fill={`hsl(${[150, 20, 280][i]} 70% 40%)`}>
                  {m === 'naat' ? 'NAAT floor' : m === 'antigen' ? 'Antigen floor' : 'Culture floor'}
                </text>
              </g>
            ))}
            <line x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(10)} stroke="currentColor" strokeOpacity={0.35} />
            <text x={sx(0) + 3} y={sy(9.6)} fontSize={9} fill="currentColor" className="text-muted-foreground">onset</text>
            <path d={pathOf(pts, sx, sy)} fill="none" stroke={`hsl(190 70% 45%)`} strokeWidth={2.4} />
            <line x1={sx(day)} x2={sx(day)} y1={sy(0)} y2={sy(10)} stroke="hsl(340 75% 50%)" strokeWidth={1.6} />
            <circle cx={sx(day)} cy={sy(load)} r={5} fill="hsl(340 75% 50%)" />
            <text x={sx(day) + 6} y={sy(load) - 6} fontSize={10} fill="hsl(340 75% 40%)">{load.toFixed(1)}</text>
          </g>
        )}
      </Plot>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {hits.map((h) => (
          <div key={h.m} className={cn('rounded-xl border p-2 text-center text-xs', h.on ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10')}>
            <div className="font-semibold">{floorLabel[h.m]}</div>
            <div>{h.on ? 'Positive' : 'Below its floor'}</div>
          </div>
        ))}
      </div>
      <Verdict tone={hits[0].on ? 'info' : 'warn'} title={`Day ${day}: load about ${load.toFixed(1)} log10 units/mL`}>
        {VIRUS_NOTE[virus]} {hits[0].on && !hits[1].on ? ' At this point nucleic acid amplification is positive while an antigen test is not: that gap is where "my test was negative yesterday" comes from.' : ''}
        {!hits[0].on ? ' Below the amplification floor: a negative result here does not date the illness, it only says the specimen was taken too late.' : ''}
      </Verdict>
      <p className="mt-2 text-xs text-muted-foreground">
        The detection floors drawn here are illustrative, chosen to show the order in which methods fall silent. No primary source read gives a copies/mL curve against day of illness.
      </p>
      <div className="mt-2 flex justify-end">
        <Button variant="outline" onClick={() => setPaused((p) => !p)} aria-pressed={!paused}>{paused ? 'Step through days' : 'Stop stepping'}</Button>
      </div>
      {!paused && (
        <div className="mt-2 flex flex-wrap gap-1">
          {[-1, 0, 1, 2, 3, 5, 7, 10, 14, 21, 28].map((d) => (
            <Button key={d} variant={d === day ? 'primary' : 'soft'} className="px-2 py-1 text-xs" onClick={() => setDay(d)}>{`d${d}`}</Button>
          ))}
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════ 3. ct-lab ═══════════════ */

function CtLab() {
  const [logCopies, setLogCopies] = useState(4);
  const [eff, setEff] = useState(100);
  const [thresh, setThresh] = useState(2);
  const [eluate, setEluate] = useState(100);
  const [aliquot, setAliquot] = useState(5);
  const [specimen, setSpecimen] = useState(0.5);
  const e = eff / 100;
  const copies = Math.pow(10, logCopies);
  const ct = ctOfCurve(copies, e, thresh / 100);
  const slope = slopeFromEfficiency(e);
  const curve = useMemo(() => ampCurve(copies, e), [copies, e]);
  const curve2 = useMemo(() => ampCurve(copies / 3, 0.95), [copies]);
  // a second assay: same specimen, 95% efficiency and a target 1.5 log less abundant in its extraction
  const ct2 = ctOfCurve(copies / 3, 0.95, thresh / 100);
  const perMl = copiesPerMl(copies, aliquot, eluate, specimen);
  const backCalc = copiesFromCt(ct, ctOfCurve(1, e, thresh / 100), slope);
  return (
    <Frame id="ct-lab" title="The amplification curve and its cycle threshold" sub="Change the input copies and the efficiency, read the cycle threshold off the curve, then convert back to copies/mL through the extraction." src={['vi-svec-2015', 'vi-amp-ct']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Target in the reaction" value={logCopies} min={0} max={8} step={0.5} unit=" log10 copies" onChange={setLogCopies} accent="hsl(190 70% 45%)" />
        <Slider label="Amplification efficiency" value={eff} min={60} max={110} step={1} unit="%" onChange={setEff} accent="hsl(260 70% 50%)" hint="An assay should amplify with at least 90% efficiency." />
        <Slider label="Threshold line (% of plateau)" value={thresh} min={1} max={20} unit="%" onChange={setThresh} hint="Where the threshold sits changes the Ct, which is one reason Ct is not comparable between runs." />
        <Slider label="Specimen extracted" value={specimen} min={0.1} max={2} step={0.1} unit=" mL" onChange={setSpecimen} />
        <Slider label="Eluate volume" value={eluate} min={20} max={200} step={10} unit=" µL" onChange={setEluate} />
        <Slider label="Eluate into the reaction" value={aliquot} min={1} max={25} unit=" µL" onChange={setAliquot} />
      </div>
      <Plot w={380} h={240} x={[0, 45]} y={[0, 1]} xLabel="Cycle" yLabel="Normalised fluorescence"
        xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 0.25, 0.5, 0.75, 1]} title="Real-time amplification curve with the threshold line">
        {(sx, sy) => (
          <g>
            <line x1={sx(0)} x2={sx(45)} y1={sy(thresh / 100)} y2={sy(thresh / 100)} stroke="hsl(340 75% 50%)" strokeDasharray="5 3" strokeWidth={1.3} />
            <text x={sx(1)} y={sy(thresh / 100) - 4} fontSize={9} fill="hsl(340 75% 45%)">threshold</text>
            <path d={pathOf(curve2, sx, sy)} fill="none" stroke="hsl(260 60% 55%)" strokeWidth={1.6} strokeDasharray="4 2" />
            <path d={pathOf(curve, sx, sy)} fill="none" stroke="hsl(190 70% 45%)" strokeWidth={2.4} />
            {ct > 0 && (
              <g>
                <line x1={sx(ct)} x2={sx(ct)} y1={sy(0)} y2={sy(thresh / 100)} stroke="hsl(190 70% 40%)" strokeWidth={1.4} />
                <circle cx={sx(ct)} cy={sy(thresh / 100)} r={4.5} fill="hsl(190 70% 40%)" />
                <text x={sx(ct) + 5} y={sy(thresh / 100) + 14} fontSize={10} fill="hsl(190 70% 35%)">Ct {ct.toFixed(1)}</text>
              </g>
            )}
            {ct2 > 0 && <circle cx={sx(ct2)} cy={sy(thresh / 100)} r={3.5} fill="hsl(260 60% 55%)" />}
          </g>
        )}
      </Plot>
      <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span><span className="inline-block h-2 w-5 align-middle" style={{ background: 'hsl(190 70% 45%)' }} /> this assay</span>
        <span><span className="inline-block h-2 w-5 align-middle" style={{ background: 'hsl(260 60% 55%)' }} /> a second assay, 95% efficiency, 3-fold lower recovery of the same specimen</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Cycle threshold" value={ct > 0 ? ct.toFixed(1) : 'no crossing'} />
        <Stat label="Standard-curve slope" value={slope.toFixed(2)} />
        <Stat label="Cycles per log10" value={cyclesPerLog(e).toFixed(2)} />
        <Stat label="Same specimen, assay 2" value={ct2 > 0 ? ct2.toFixed(1) : 'no crossing'} />
      </div>
      <Verdict tone={ct > 0 ? 'info' : 'warn'} title={ct > 0 ? `Ct ${ct.toFixed(1)} here, Ct ${ct2 > 0 ? ct2.toFixed(1) : 'none'} on the other assay, from one specimen` : 'No crossing within 45 cycles'}>
        <div>
          At {eff}% efficiency the slope of a 10-fold dilution series is {slope.toFixed(2)}, so one log10 of template costs {cyclesPerLog(e).toFixed(2)} cycles.
          Reading back off that curve gives about {sci(backCalc)} copies in the reaction, and the extraction then gives{' '}
          <b>{sci(perMl)} copies/mL</b> of specimen ({eluate} µL eluate from {specimen} mL, {aliquot} µL into the reaction).
        </div>
        <div className="mt-1">
          The two curves came from the same specimen. Routine use of Ct values to inform clinical decisions is not advised: there is no commutability between platforms and no universally applicable threshold.
          Report a Ct only with an interpretive comment, or report copies/mL from a quantitative assay.
        </div>
      </Verdict>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => { setLogCopies(5); setEff(100); setThresh(2); }}>Preset: 1e5 copies at 100% efficiency</Button>
        <Button variant="soft" onClick={() => { setLogCopies(2); setEff(78); setThresh(2); }}>Preset: low target, inhibited reaction</Button>
      </div>
    </Frame>
  );
}

/* ═══════════════ 4. antigen-vs-naat ═══════════════ */

type TestPreset = 'antigen' | 'rapidmol' | 'custom';

function AntigenVsNaat() {
  const [preset, setPreset] = useState<TestPreset>('antigen');
  const [sens, setSens] = useState(60);
  const [spec, setSpec] = useState(97);
  const [prev, setPrev] = useState(20);
  const [repeats, setRepeats] = useState(1);
  const applyPreset = (p: TestPreset) => {
    setPreset(p);
    if (p === 'antigen') { setSens(60); setSpec(97); }
    if (p === 'rapidmol') { setSens(83); setSpec(99); }
  };
  const se = sens / 100;
  const sp = spec / 100;
  const pr = prev / 100;
  const t = expected2x2(se, sp, pr, 100);
  const cells = useMemo(() => {
    const out: ('tp' | 'fn' | 'fp' | 'tn')[] = [];
    const tp = Math.round(t.tp), fn = Math.round(t.fn), fp = Math.round(t.fp);
    for (let i = 0; i < tp; i++) out.push('tp');
    for (let i = 0; i < fn; i++) out.push('fn');
    for (let i = 0; i < fp; i++) out.push('fp');
    while (out.length < 100) out.push('tn');
    return out.slice(0, 100);
  }, [t.tp, t.fn, t.fp]);
  const COLOUR = { tp: 'hsl(150 65% 40%)', fn: 'hsl(340 75% 50%)', fp: 'hsl(35 85% 45%)', tn: 'hsl(210 12% 70%)' };
  const serial = serialSensitivity(se, repeats);
  return (
    <Frame id="antigen-vs-naat" title="Antigen against amplification: what a result is worth" sub="One hundred patients at the prevalence you set. Shape and label carry the meaning, not colour alone." src={['vi-cdc-flu-rapidclin', 'vi-cdc-flu-molecular', 'vi-fda-athome']}>
      <Segmented<TestPreset> label="Test" value={preset} onChange={applyPreset} options={[
        { v: 'antigen', l: 'Influenza antigen (60/97)' }, { v: 'rapidmol', l: 'Rapid molecular (83/99)' }, { v: 'custom', l: 'Set my own' },
      ]} />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Slider label="Sensitivity" value={sens} min={30} max={100} unit="%" onChange={(v) => { setSens(v); setPreset('custom'); }} accent="hsl(150 65% 40%)" hint="CDC: antigen 50 to 70%, rapid molecular 66 to 100%." />
        <Slider label="Specificity" value={spec} min={80} max={100} unit="%" onChange={(v) => { setSpec(v); setPreset('custom'); }} accent="hsl(35 85% 45%)" hint="Antigen specificity 95 to 99%." />
        <Slider label="Prevalence in this population" value={prev} min={1} max={60} unit="%" onChange={setPrev} accent="hsl(190 70% 45%)" hint="Community activity: 1 to 5% out of season, 20 to 40% at a seasonal peak." />
      </div>
      <svg viewBox="0 0 220 230" className="mt-3 h-auto w-full max-w-sm" role="img" aria-label={`Icon array of 100 patients: ${Math.round(t.tp)} true positives, ${Math.round(t.fn)} false negatives, ${Math.round(t.fp)} false positives`}>
        {cells.map((c, i) => {
          const x = 12 + (i % 10) * 20;
          const y = 14 + Math.floor(i / 10) * 20;
          if (c === 'tp') return <circle key={i} cx={x} cy={y} r={7} fill={COLOUR.tp} />;
          if (c === 'fn') return (
            <g key={i}>
              <circle cx={x} cy={y} r={7} fill="none" stroke={COLOUR.fn} strokeWidth={2.4} />
              <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} stroke={COLOUR.fn} strokeWidth={2.4} />
            </g>
          );
          if (c === 'fp') return <rect key={i} x={x - 6} y={y - 6} width={12} height={12} fill={COLOUR.fp} />;
          return <circle key={i} cx={x} cy={y} r={2.6} fill={COLOUR.tn} />;
        })}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span>● filled circle: true positive ({Math.round(t.tp)})</span>
        <span>⊘ crossed ring: false negative ({Math.round(t.fn)})</span>
        <span>■ square: false positive ({Math.round(t.fp)})</span>
        <span>· dot: true negative ({Math.round(t.tn)})</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Positive predictive value" value={pct(ppv(se, sp, pr))} tone="hsl(150 65% 35%)" />
        <Stat label="Negative predictive value" value={pct(npv(se, sp, pr))} />
        <Stat label="Infected people missed" value={`${Math.round(t.fn)} of ${Math.round(t.tp + t.fn)}`} tone="hsl(340 75% 45%)" />
        <Stat label="Chance of infection after a negative" value={pct(1 - npv(se, sp, pr))} />
      </div>
      <div className="mt-3">
        <Slider label="Serial tests, 48 h apart" value={repeats} min={1} max={3} onChange={setRepeats} hint="FDA: if symptomatic, test again 48 h after a negative, at least two tests; if asymptomatic, a third 48 h after the second negative." />
      </div>
      <Verdict tone={ppv(se, sp, pr) > 0.9 ? 'ok' : 'warn'} title={`At ${prev}% prevalence: PPV ${pct(ppv(se, sp, pr))}, NPV ${pct(npv(se, sp, pr))}`}>
        <div>
          Of {Math.round(t.tp + t.fp)} positive results, {Math.round(t.fp)} are false. Of {Math.round(t.tn + t.fn)} negative results, {Math.round(t.fn)} are falsely reassuring.
          {repeats > 1 && ` Repeating to ${repeats} independent tests lifts the sensitivity for the course from ${pct(se)} to about ${pct(serial)}, treating the repeats as independent, which overstates the gain because real repeats are correlated.`}
        </div>
        <div className="mt-1">
          {prev >= 15
            ? 'At a seasonal peak a positive antigen result is usually true, so it can start treatment; a negative is the problem, and CDC notes that false negatives are common precisely when activity is high.'
            : 'Out of season the same antigen test produces mostly false positives: confirm a positive with a molecular assay before acting on it.'}
        </div>
      </Verdict>
    </Frame>
  );
}

/* ═══════════════ 5. hiv-algorithm ═══════════════ */

type Track = 'adult' | 'infant';
type S1 = 'reactive' | 'nonreactive';
type S2 = 'hiv1' | 'hiv2' | 'both' | 'indeterminate' | 'negative' | 'notdone';
type NatR = 'pos' | 'neg' | 'notdone';

const HIV_WINDOWS = [
  { label: 'Nucleic acid test', lo: 10, hi: 33, hue: 150 },
  { label: 'Antigen/antibody, venous blood', lo: 18, hi: 45, hue: 190 },
  { label: 'Antigen/antibody, finger-stick', lo: 18, hi: 90, hue: 35 },
  { label: 'Antibody only, most self-tests', lo: 23, hi: 90, hue: 340 },
];

const HIV_OUT: Record<string, { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; body: string; next: string }> = {
  negative: { tone: 'ok', title: 'No laboratory evidence of HIV infection', body: 'A nonreactive antigen/antibody immunoassay ends the algorithm.', next: 'If an exposure falls inside the window period, repeat at the far edge of it: 18 to 45 days for a venous antigen/antibody test.' },
  hiv1: { tone: 'stop', title: 'HIV-1 infection', body: 'Reactive immunoassay with HIV-1 antibody on the differentiation assay. No nucleic acid test is needed to make the diagnosis.', next: 'Baseline quantitative HIV RNA on plasma, CD4 count and a genotypic resistance test covering reverse transcriptase and protease.' },
  hiv2: { tone: 'stop', title: 'HIV-2 infection', body: 'The differentiation assay named HIV-2. This is why the second step differentiates rather than confirms: HIV-2 does not respond to all antiretroviral classes.', next: 'An HIV-2 specific quantitative assay, usually at a reference laboratory. An HIV-1 RNA test will be undetectable and must not be read as suppression.' },
  undifferentiated: { tone: 'warn', title: 'HIV antibodies present, undifferentiated', body: 'The differentiation assay was reactive for both. Dual infection, cross-reactivity and early seroconversion all do this.', next: 'HIV-1 nucleic acid testing, and discussion with a reference laboratory about HIV-2 nucleic acid testing before any treatment is chosen.' },
  'acute-hiv1': { tone: 'stop', title: 'Acute HIV-1 infection', body: 'Reactive immunoassay, negative or indeterminate differentiation assay, reactive HIV-1 nucleic acid test. The p24 antigen turned the screen before antibody appeared.', next: 'Report at once: this is the most transmissible phase. Baseline viral load on plasma and a genotype; repeat serology will seroconvert over the following weeks.' },
  'false-positive': { tone: 'ok', title: 'False positive on the initial immunoassay', body: 'Reactive screen, negative or indeterminate differentiation assay, negative HIV-1 nucleic acid test.', next: 'Report as negative for HIV with the pattern spelled out, so the reactive screen is not rediscovered and repeated next year.' },
  'nat-needed': { tone: 'warn', title: 'Nucleic acid test outstanding', body: 'A reactive screen with a negative or indeterminate differentiation assay is the acute-infection pattern. Nothing can be reported until step 3 runs.', next: 'Send an FDA-approved nucleic acid test with a diagnostic claim. A quantitative viral load qualifies only if it carries a dual claim.' },
  repeat: { tone: 'info', title: 'Differentiation assay outstanding', body: 'A reactive screen is a reactive screen. The virus has not been named.', next: 'Run the HIV-1/HIV-2 antibody differentiation immunoassay on the same specimen. The algorithm does not repeat step 1.' },
};

function HivAlgorithm() {
  const [track, setTrack] = useState<Track>('adult');
  const [s1, setS1] = useState<S1>('reactive');
  const [s2, setS2] = useState<S2>('negative');
  const [nat, setNat] = useState<NatR>('notdone');
  const [risk, setRisk] = useState<'low' | 'high'>('low');
  const [done, setDone] = useState<number[]>([]);
  const out = HIV_OUT[hivAlgorithm(s1, s2, nat)];
  const schedule = infantNatSchedule(risk);
  const negAges = schedule.filter((_, i) => done.includes(i)).map((x) => x.day);
  const excluded = hivExclusionMet(negAges);
  return (
    <Frame id="hiv-algorithm" title="The HIV laboratory algorithm, walked" sub="Pick a result at each step and see what may be reported. The infant track replaces serology with nucleic acid testing." src={['vi-cdc-hiv-algo', 'vi-cdc-hiv-nat', 'vi-cdc-hiv-window', 'vi-hhs-peds-hiv']}>
      <Segmented<Track> label="Patient" value={track} onChange={setTrack} options={[{ v: 'adult', l: 'Adult or child over 18 months' }, { v: 'infant', l: 'Infant under 18 months' }]} />
      {track === 'adult' ? (
        <>
          <div className="mt-3 space-y-3">
            <div>
              <div className="text-sm font-medium">Step 1. Antigen/antibody combination immunoassay (HIV-1 and HIV-2 antibody plus HIV-1 p24 antigen)</div>
              <Segmented<S1> value={s1} onChange={(v) => { setS1(v); if (v === 'nonreactive') { setS2('notdone'); setNat('notdone'); } }} options={[{ v: 'reactive', l: 'Reactive' }, { v: 'nonreactive', l: 'Nonreactive' }]} />
            </div>
            <div className={cn(s1 === 'nonreactive' && 'opacity-40')}>
              <div className="text-sm font-medium">Step 2. HIV-1/HIV-2 antibody differentiation immunoassay</div>
              <Segmented<S2> value={s2} onChange={setS2} options={[
                { v: 'notdone', l: 'Not yet run' }, { v: 'hiv1', l: 'HIV-1 ab' }, { v: 'hiv2', l: 'HIV-2 ab' },
                { v: 'both', l: 'Undifferentiated' }, { v: 'indeterminate', l: 'Indeterminate' }, { v: 'negative', l: 'Negative' },
              ]} />
            </div>
            <div className={cn(!(s1 === 'reactive' && (s2 === 'negative' || s2 === 'indeterminate' || s2 === 'both')) && 'opacity-40')}>
              <div className="text-sm font-medium">Step 3. HIV-1 nucleic acid test with a diagnostic claim</div>
              <Segmented<NatR> value={nat} onChange={setNat} options={[{ v: 'notdone', l: 'Not yet run' }, { v: 'pos', l: 'Reactive' }, { v: 'neg', l: 'Not detected' }]} />
            </div>
          </div>
          <div className="mt-3">
            <Verdict tone={out.tone} title={out.title}>
              <div>{out.body}</div>
              <div className="mt-1"><b>Next:</b> {out.next}</div>
            </Verdict>
          </div>
          <div className="mt-4 text-sm font-medium">Window period by test type, days after exposure</div>
          <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label="Window periods: nucleic acid test 10 to 33 days, antigen/antibody venous 18 to 45, finger-stick 18 to 90, antibody only 23 to 90">
            {[0, 30, 60, 90].map((d) => (
              <g key={d}>
                <line x1={110 + (d / 90) * 230} x2={110 + (d / 90) * 230} y1={16} y2={122} stroke="currentColor" strokeOpacity={0.15} />
                <text x={110 + (d / 90) * 230} y={138} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{d} d</text>
              </g>
            ))}
            {HIV_WINDOWS.map((w, i) => (
              <g key={w.label}>
                <text x={0} y={30 + i * 25} fontSize={8.5} fill="currentColor" className="text-muted-foreground">{w.label.length > 26 ? `${w.label.slice(0, 25)}…` : w.label}</text>
                <rect x={110 + (w.lo / 90) * 230} y={22 + i * 25} width={((w.hi - w.lo) / 90) * 230} height={12} rx={6} fill={`hsl(${w.hue} 70% 50% / .35)`} stroke={`hsl(${w.hue} 70% 42%)`} />
                <text x={112 + (w.lo / 90) * 230} y={31.5 + i * 25} fontSize={8} fill={`hsl(${w.hue} 70% 30%)`}>{w.lo} to {w.hi}</text>
              </g>
            ))}
          </svg>
          <p className="text-xs text-muted-foreground">A finger-stick carries less plasma antigen than a venous draw, which is why the same chemistry has a longer window.</p>
        </>
      ) : (
        <>
          <div className="mt-3">
            <Segmented<'low' | 'high'> label="Perinatal transmission risk" value={risk} onChange={(v) => { setRisk(v); setDone([]); }} options={[
              { v: 'low', l: 'Low: suppressed below 50 copies/mL from 20 weeks' }, { v: 'high', l: 'High' },
            ]} />
          </div>
          <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
            Antibody tests are not used for diagnosis under 18 months of age: transplacental maternal IgG is detected whatever the infant status. HIV RNA and HIV DNA nucleic acid tests are generally equally recommended; DNA may be more sensitive while the infant is taking antiretroviral drugs.
          </div>
          <div className="mt-3 space-y-2">
            {schedule.map((st, i) => (
              <button key={st.label} type="button" onClick={() => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))}
                className={cn('flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-sm transition', done.includes(i) ? 'border-emerald-500/50 bg-emerald-500/10' : 'hover:border-primary')}
                aria-pressed={done.includes(i)}>
                <span><b>{st.label}</b> <span className="text-muted-foreground">(about day {st.day})</span></span>
                <span className="text-xs font-semibold">{done.includes(i) ? 'NAT not detected' : 'tap when negative'}</span>
              </button>
            ))}
          </div>
          <div className="mt-3">
            <Verdict tone={excluded ? 'ok' : 'info'} title={excluded ? 'Definitive exclusion met' : 'Exclusion not yet met'}>
              {excluded
                ? 'Two or more negative nucleic acid tests, one at age 1 month or older and one at age 4 months or older, in a non-breastfed infant. Antibody can be checked later to document seroreversion, but it is not the diagnostic test.'
                : 'Definitive exclusion in a non-breastfed infant needs two or more negative nucleic acid tests, one at age 1 month or older and one at age 4 months or older. Breastfeeding restarts the clock, because exposure continues.'}
            </Verdict>
          </div>
          {risk === 'high' && (
            <p className="mt-2 text-xs text-muted-foreground">High risk adds a test at birth and one 2 to 6 weeks after infant antiretroviral drugs stop. Cord blood is not used: it can be contaminated with parental blood.</p>
          )}
        </>
      )}
    </Frame>
  );
}

/* ═══════════════ 6. hbv-panel ═══════════════ */

const HBV_TEXT: Record<string, { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; body: string; next: string; infect: string }> = {
  susceptible: { tone: 'info', title: 'Susceptible, never infected', body: 'All three screening markers negative, with no documented vaccine series.', next: 'Offer hepatitis B vaccine per ACIP.', infect: 'Not infectious.' },
  vaccinated: { tone: 'ok', title: 'Immune from vaccination', body: 'Anti-HBs alone, with no anti-HBc at all. Vaccine contains surface antigen only, so it never produces core antibody.', next: 'No further testing if the series is documented. Protective above 10 mIU/mL after a completed series.', infect: 'Not infectious.' },
  resolved: { tone: 'ok', title: 'Resolved infection, immune', body: 'HBsAg negative with both total anti-HBc and anti-HBs positive: the virus was met and cleared.', next: 'Counsel about reactivation risk before immunosuppression or chemotherapy.', infect: 'Not infectious now; the genome persists in the liver and can reactivate.' },
  acute: { tone: 'stop', title: 'Acute infection', body: 'HBsAg positive with total and IgM anti-HBc. IgM indicates infection within the last 6 months, but it is also positive in a severe chronic flare or reactivation.', next: 'Link to hepatitis B care. Repeat HBsAg at 6 months to see whether infection becomes chronic.', infect: 'Infectious.' },
  chronic: { tone: 'stop', title: 'Chronic infection', body: 'HBsAg positive with total anti-HBc and no IgM anti-HBc. HBsAg persisting beyond 6 months defines chronic infection.', next: 'Link to care; HBV DNA, HBeAg and anti-HBe characterise the phase, and liver assessment follows.', infect: 'Infectious.' },
  'isolated-core': { tone: 'warn', title: 'Isolated total anti-HBc: five possible readings', body: 'Resolved infection with waned anti-HBs; occult infection; passive transfer in an infant of an HBsAg-positive parent; a false positive; or an HBsAg mutant the assay misses.', next: 'HBV DNA separates them, not more serology. Offer vaccine if a false positive is most likely.', infect: 'Unknown until HBV DNA is back.' },
  occult: { tone: 'warn', title: 'Occult hepatitis B infection', body: 'Detectable HBV DNA with a negative HBsAg, on a background of isolated total anti-HBc.', next: 'Link to hepatitis B care; reactivation risk matters before any immunosuppression.', infect: 'Potentially infectious, including through blood donation and transplantation.' },
  window: { tone: 'warn', title: 'Window: HBsAg gone, anti-HBs not yet made', body: 'IgM anti-HBc with HBsAg already cleared and anti-HBs not yet detectable. CDC tables do not name this state; it is read from the markers themselves.', next: 'Repeat the panel in 4 to 8 weeks to document anti-HBs, and check HBV DNA if the illness is recent and severe.', infect: 'Treat as potentially infectious until the panel settles.' },
  flare: { tone: 'warn', title: 'Flare of chronic infection', body: 'IgM anti-HBc can reappear during a severe flare or reactivation of chronic infection.', next: 'HBV DNA and liver tests; link to care.', infect: 'Infectious.' },
  unusual: { tone: 'warn', title: 'Pattern does not fit a standard row', body: 'HBsAg positive without any anti-HBc happens very early in infection, before core antibody has risen, or as a laboratory or transcription error.', next: 'Repeat on a fresh specimen with HBV DNA before acting.', infect: 'Unknown until repeated.' },
};

function HbvPanel() {
  const [m, setM] = useState<HbvMarkers>({ hbsag: true, antiHbs: false, totalCore: true, igmCore: true, hbeag: true, antiHbe: false, dna: 5 });
  const [dnaDone, setDnaDone] = useState(true);
  const markers: HbvMarkers = { ...m, dna: dnaDone ? Math.pow(10, m.dna) : -1 };
  const state = hbvState(markers);
  const txt = HBV_TEXT[state] ?? HBV_TEXT.unusual;
  const infect = hbvInfectivity(markers);
  const set = (k: keyof HbvMarkers) => (v: boolean) => setM((o) => ({ ...o, [k]: v }));
  const preset = (p: HbvMarkers, dd: boolean) => { setM(p); setDnaDone(dd); };
  return (
    <Frame id="hbv-panel" title="Read the hepatitis B panel as a pattern" sub="Six markers and a DNA level. The tool names the state, says which marker decided it, and gives the next test and the infectivity line." src={['vi-cdc-hbv-dx', 'vi-cdc-pinkbook-hbv']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="HBsAg" on={m.hbsag} onChange={set('hbsag')} hint="Surface antigen: the virus is present." />
        <Toggle label="Anti-HBs" on={m.antiHbs} onChange={set('antiHbs')} hint="Surface antibody: protection, above 10 mIU/mL after a series." />
        <Toggle label="Total anti-HBc" on={m.totalCore} onChange={set('totalCore')} hint="Core antibody: the virus was met. Vaccine never produces it." />
        <Toggle label="IgM anti-HBc" on={m.igmCore} onChange={set('igmCore')} hint="Infection within less than 6 months, or a severe flare." />
        <Toggle label="HBeAg" on={m.hbeag} onChange={set('hbeag')} hint="Replication, high HBV DNA and high infectivity." />
        <Toggle label="Anti-HBe" on={m.antiHbe} onChange={set('antiHbe')} hint="Falling replication and lower infectivity; reversion can occur." />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Toggle label="HBV DNA performed" on={dnaDone} onChange={setDnaDone} />
        <Slider label="HBV DNA" value={m.dna} min={0} max={9} step={0.5} unit=" log10 IU/mL" onChange={(v) => setM((o) => ({ ...o, dna: v }))} accent="hsl(185 70% 42%)" hint={dnaDone ? `About ${sci(Math.pow(10, m.dna))} IU/mL` : 'Not performed'} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => preset({ hbsag: true, antiHbs: false, totalCore: true, igmCore: true, hbeag: true, antiHbe: false, dna: 7 }, true)}>Acute</Button>
        <Button variant="soft" onClick={() => preset({ hbsag: true, antiHbs: false, totalCore: true, igmCore: false, hbeag: false, antiHbe: true, dna: 3 }, true)}>Chronic, HBeAg negative</Button>
        <Button variant="soft" onClick={() => preset({ hbsag: false, antiHbs: true, totalCore: true, igmCore: false, hbeag: false, antiHbe: false, dna: 0 }, false)}>Resolved</Button>
        <Button variant="soft" onClick={() => preset({ hbsag: false, antiHbs: true, totalCore: false, igmCore: false, hbeag: false, antiHbe: false, dna: 0 }, false)}>Vaccinated</Button>
        <Button variant="soft" onClick={() => preset({ hbsag: false, antiHbs: false, totalCore: true, igmCore: false, hbeag: false, antiHbe: false, dna: 2 }, true)}>Occult</Button>
        <Button variant="soft" onClick={() => preset({ hbsag: false, antiHbs: false, totalCore: true, igmCore: false, hbeag: false, antiHbe: false, dna: 0 }, false)}>Core alone</Button>
      </div>
      <svg viewBox="0 0 340 64" className="mt-3 h-auto w-full" role="img" aria-label="Panel summary strip">
        {([['HBsAg', m.hbsag], ['Anti-HBs', m.antiHbs], ['Total core', m.totalCore], ['IgM core', m.igmCore], ['HBeAg', m.hbeag], ['Anti-HBe', m.antiHbe]] as [string, boolean][]).map((pair, i) => (
          <g key={pair[0]}>
            <rect x={4 + i * 56} y={8} width={50} height={26} rx={6} fill={pair[1] ? 'hsl(185 70% 45% / .3)' : 'transparent'} stroke={pair[1] ? 'hsl(185 70% 40%)' : 'currentColor'} strokeOpacity={pair[1] ? 1 : 0.3} />
            <text x={29 + i * 56} y={25} textAnchor="middle" fontSize={11} fontWeight={700} fill="currentColor">{pair[1] ? '+' : '–'}</text>
            <text x={29 + i * 56} y={47} textAnchor="middle" fontSize={7.5} fill="currentColor" className="text-muted-foreground">{pair[0]}</text>
          </g>
        ))}
      </svg>
      <Verdict tone={txt.tone} title={txt.title}>
        <div>{txt.body}</div>
        <div className="mt-1"><b>What decided it:</b> {hbvDecider(markers)}.</div>
        <div className="mt-1"><b>Infectivity:</b> {txt.infect} {infect === 'high' ? 'The markers here point to high infectivity.' : infect === 'lower' ? 'The markers here point to lower infectivity.' : infect === 'unknown' ? 'HBV DNA has not been measured, so the degree is unknown.' : ''}</div>
        <div className="mt-1"><b>Next test:</b> {txt.next}</div>
      </Verdict>
      {m.igmCore && !m.hbsag && (
        <p className="mt-2 text-xs text-muted-foreground">CDC hepatitis B pages do not name an HBsAg-negative, IgM anti-HBc-positive row and never use the phrase window period; this reading comes from the markers themselves.</p>
      )}
      <div className="mt-2 rounded-xl bg-muted/60 p-3 text-xs">
        An infant born to an HBsAg-positive parent is tested for HBsAg and anti-HBs at 9 to 12 months, never anti-HBc: passive maternal anti-HBc persists and would be read as infection. Up to 90% of infections acquired at birth or in infancy become chronic, against about 5% of adult infections.
      </div>
    </Frame>
  );
}

/* ═══════════════ 7. hcv-reflex ═══════════════ */

const HCV_TEXT: Record<string, { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; body: string; next: string }> = {
  'no-evidence': { tone: 'ok', title: 'No HCV antibody detected', body: 'Nonreactive anti-HCV: no evidence of infection, past or present.', next: 'If exposure was within the last 6 months, repeat: RNA appears at 1 to 2 weeks and antibody at 8 to 11 weeks.' },
  current: { tone: 'stop', title: 'Current HCV infection', body: 'Reactive antibody with detectable RNA. This is the only pattern that means the virus is there today.', next: 'Link to care. Genotype only where a genotype-specific regimen or a resistance question arises.' },
  'past-or-cleared': { tone: 'ok', title: 'No current HCV infection', body: 'Reactive antibody with undetectable RNA: past infection that resolved, treated and cured infection, or biological false positivity. Antibody persists for life after any of them.', next: 'No treatment. Repeat RNA if exposure continues or the result was taken during the window after treatment.' },
  early: { tone: 'warn', title: 'Early acute infection', body: 'RNA detectable with antibody not yet reactive. HCV RNA appears about 1 to 2 weeks after exposure; antibody takes 8 to 11 weeks.', next: 'Repeat antibody to document seroconversion, and link to care.' },
  'repeat-needed': { tone: 'info', title: 'Reflex RNA outstanding', body: 'A reactive antibody alone cannot separate current infection, resolved infection and false positivity.', next: 'The laboratory should reflex automatically to a nucleic acid test for HCV RNA on the same specimen.' },
};

function HcvReflex() {
  const [ab, setAb] = useState(true);
  const [rna, setRna] = useState<NatR>('pos');
  const [months, setMonths] = useState(4);
  const state = hcvState(ab, rna);
  const txt = HCV_TEXT[state];
  const peds = hcvPerinatalTest(months);
  return (
    <Frame id="hcv-reflex" title="Hepatitis C: antibody with reflex RNA" sub="Antibody is a lifetime scar; only RNA speaks for today. The perinatal track has its own ages." src={['vi-cdc-hcv-dx', 'vi-cdc-hcv-care', 'vi-cdc-hcv-peds']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Anti-HCV reactive" on={ab} onChange={setAb} hint="The screening test, reflexed automatically to RNA when reactive." />
        <Segmented<NatR> label="HCV RNA (NAT)" value={rna} onChange={setRna} options={[{ v: 'notdone', l: 'Not done' }, { v: 'pos', l: 'Detected' }, { v: 'neg', l: 'Not detected' }]} />
      </div>
      <svg viewBox="0 0 360 120" className="mt-3 h-auto w-full" role="img" aria-label="Timeline: HCV RNA detectable from 1 to 2 weeks, antibody from 8 to 11 weeks after exposure">
        {[0, 4, 8, 12, 16].map((w) => (
          <g key={w}>
            <line x1={30 + (w / 16) * 310} x2={30 + (w / 16) * 310} y1={14} y2={88} stroke="currentColor" strokeOpacity={0.15} />
            <text x={30 + (w / 16) * 310} y={104} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{w} wk</text>
          </g>
        ))}
        <rect x={30 + (1 / 16) * 310} y={22} width={((16 - 1) / 16) * 310 - 2} height={13} rx={6} fill="hsl(150 70% 45% / .3)" stroke="hsl(150 70% 40%)" />
        <text x={34 + (1 / 16) * 310} y={32} fontSize={8} fill="hsl(150 70% 28%)">HCV RNA detectable from 1 to 2 weeks</text>
        <rect x={30 + (8 / 16) * 310} y={46} width={((16 - 8) / 16) * 310 - 2} height={13} rx={6} fill="hsl(340 70% 50% / .3)" stroke="hsl(340 70% 45%)" />
        <text x={34 + (8 / 16) * 310} y={56} fontSize={8} fill="hsl(340 70% 32%)">anti-HCV from 8 to 11 weeks</text>
        <rect x={30} y={70} width={((8 - 0) / 16) * 310} height={13} rx={6} fill="hsl(35 85% 50% / .25)" stroke="hsl(35 85% 42%)" strokeDasharray="3 2" />
        <text x={34} y={80} fontSize={8} fill="hsl(35 85% 30%)">antibody-negative window</text>
        <text x={2} y={31} fontSize={8} fill="currentColor" className="text-muted-foreground">RNA</text>
        <text x={2} y={55} fontSize={8} fill="currentColor" className="text-muted-foreground">IgG</text>
      </svg>
      <Verdict tone={txt.tone} title={txt.title}>
        <div>{txt.body}</div>
        <div className="mt-1"><b>Next:</b> {txt.next}</div>
        <div className="mt-1"><b>Cure:</b> no detectable HCV RNA 12 weeks after treatment ends, a sustained virological response. CDC wording on its clinical page is looser; the measurement point is 12 weeks after the end of treatment.</div>
      </Verdict>
      <div className="mt-4 rounded-xl border p-3">
        <div className="text-sm font-medium">Perinatally exposed child</div>
        <Slider label="Age of the child" value={months} min={0} max={30} unit=" months" onChange={setMonths} accent="hsl(185 70% 42%)" />
        <div className="mt-2 rounded-xl bg-muted/60 p-2 text-sm" aria-live="polite">
          <b>{peds.test}</b>
          <div className="text-muted-foreground">{peds.note}</div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          A positive child is retested with a nucleic acid test before treatment, which can begin as early as age 3 years. Screening in every pregnancy, except where positivity is under 0.1%, is how the exposure is found in the first place.
        </p>
      </div>
    </Frame>
  );
}

/* ═══════════════ 8. load-plot ═══════════════ */

type LoadVirus = 'hiv' | 'hbv' | 'hcv';
const LOAD_CFG: Record<LoadVirus, { label: string; units: string; start: number; lloq: number; fall: number; floorLabel: string; note: string; src: string[] }> = {
  hiv: { label: 'HIV-1 RNA', units: 'copies/mL', start: 5.2, lloq: 20, fall: 1.1, floorLabel: 'LLOQ 20 copies/mL', note: 'Virologic failure is the inability to achieve or maintain HIV RNA below 200 copies/mL. Viral load on treatment is typically measured every 3 to 6 months.', src: ['vi-hhs-adult-arv', 'vi-cdc-hiv-nat'] },
  hbv: { label: 'HBV DNA', units: 'IU/mL', start: 7.5, lloq: 10, fall: 0.8, floorLabel: 'LLOQ 10 IU/mL', note: 'HBV DNA monitors treatment response and assesses the likelihood of perinatal transmission. Loss of HBsAg, not a DNA number, is the functional end point.', src: ['vi-cdc-pinkbook-hbv'] },
  hcv: { label: 'HCV RNA', units: 'IU/mL', start: 6.3, lloq: 15, fall: 2.2, floorLabel: 'LLOQ 15 IU/mL', note: 'Cure is a sustained virological response: no detectable HCV RNA 12 weeks after treatment ends. The point of measurement is after treatment, not during it.', src: ['vi-cdc-hcv-care'] },
};

function LoadPlot() {
  const [virus, setVirus] = useState<LoadVirus>('hiv');
  const [txWeek, setTxWeek] = useState(4);
  const [weekA, setWeekA] = useState(0);
  const [weekB, setWeekB] = useState(12);
  const cfg = LOAD_CFG[virus];
  const at = (w: number) => {
    if (w < txWeek) return cfg.start;
    const v = cfg.start - (w - txWeek) * cfg.fall * 0.5;
    return Math.max(0, v);
  };
  const pts = useMemo(() => {
    const out: [number, number][] = [];
    for (let w = 0; w <= 36; w += 1) out.push([w, at(w)]);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virus, txWeek]);
  const loadA = Math.pow(10, at(weekA));
  const loadB = Math.pow(10, at(weekB));
  const dLog = log10Change(loadA, loadB);
  const detectedB = at(weekB) > 0;
  const quantB = loadB >= cfg.lloq && detectedB;
  const lloqLog = Math.log10(cfg.lloq);
  return (
    <Frame id="load-plot" title="Viral load on a log axis, with the assay floor" sub="Pick two weeks and read the log10 change. Below the limit of quantification is not the same result as not detected." src={cfg.src}>
      <Segmented<LoadVirus> label="Assay" value={virus} onChange={setVirus} options={[{ v: 'hiv', l: 'HIV-1 RNA' }, { v: 'hbv', l: 'HBV DNA' }, { v: 'hcv', l: 'HCV RNA' }]} />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Slider label="Treatment starts" value={txWeek} min={0} max={20} unit=" wk" onChange={setTxWeek} accent="hsl(150 65% 40%)" />
        <Slider label="First sample" value={weekA} min={0} max={36} unit=" wk" onChange={setWeekA} accent="hsl(190 70% 45%)" />
        <Slider label="Second sample" value={weekB} min={0} max={36} unit=" wk" onChange={setWeekB} accent="hsl(340 75% 50%)" />
      </div>
      <Plot w={380} h={250} x={[0, 36]} y={[0, 8]} xLabel="Weeks" yLabel={`log10 ${cfg.units}`} xTicks={[0, 6, 12, 18, 24, 30, 36]} yTicks={[0, 2, 4, 6, 8]} title={`${cfg.label} over time with the limit of quantification`}>
        {(sx, sy) => (
          <g>
            <rect x={sx(0)} y={sy(lloqLog)} width={sx(36) - sx(0)} height={Math.max(0, sy(0) - sy(lloqLog))} fill="hsl(210 12% 60% / .18)" />
            <line x1={sx(0)} x2={sx(36)} y1={sy(lloqLog)} y2={sy(lloqLog)} stroke="hsl(210 12% 45%)" strokeDasharray="4 3" />
            <text x={sx(36)} y={sy(lloqLog) - 3} textAnchor="end" fontSize={9} fill="currentColor" className="text-muted-foreground">{cfg.floorLabel}</text>
            <line x1={sx(txWeek)} x2={sx(txWeek)} y1={sy(0)} y2={sy(8)} stroke="hsl(150 65% 40%)" strokeWidth={1.4} strokeDasharray="5 3" />
            <text x={sx(txWeek) + 4} y={sy(7.6)} fontSize={9} fill="hsl(150 65% 32%)">treatment starts</text>
            <path d={pathOf(pts, sx, sy)} fill="none" stroke="hsl(185 70% 42%)" strokeWidth={2.4} />
            <circle cx={sx(weekA)} cy={sy(at(weekA))} r={5} fill="hsl(190 70% 45%)" />
            <circle cx={sx(weekB)} cy={sy(at(weekB))} r={5} fill="hsl(340 75% 50%)" />
          </g>
        )}
      </Plot>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={`Week ${weekA}`} value={`${sci(loadA)} ${cfg.units}`} />
        <Stat label={`Week ${weekB}`} value={quantB ? `${sci(loadB)} ${cfg.units}` : detectedB ? 'detected, below LLOQ' : 'not detected'} />
        <Stat label="log10 change" value={`${dLog >= 0 ? '+' : ''}${dLog.toFixed(2)}`} tone={Math.abs(dLog) >= 0.5 ? 'hsl(340 75% 45%)' : undefined} />
        <Stat label="Fold change" value={`${foldChange(loadA, loadB).toFixed(2)}x`} />
      </div>
      <Verdict tone={Math.abs(dLog) >= 0.5 ? 'info' : 'warn'} title={Math.abs(dLog) >= 0.5 ? `A ${Math.abs(dLog).toFixed(2)} log10 ${dLog < 0 ? 'fall' : 'rise'}: a real change` : `A ${Math.abs(dLog).toFixed(2)} log10 difference: within assay variation`}>
        <div>{cfg.note}</div>
        <div className="mt-1">
          About 0.5 log10, roughly 3-fold, is the practical threshold for a real change within one laboratory on one assay, taken from pediatric herpesvirus guidance. Results from two platforms are not comparable in copies/mL even when both look precise.
        </div>
        <div className="mt-1">
          <b>Reporting:</b> {quantB ? 'give the number with its units and the lower limit of quantification.' : detectedB ? 'report "detected, below the limit of quantification", never as a number and never as negative.' : 'report "not detected", which is a different result from detected below the limit.'}
        </div>
      </Verdict>
    </Frame>
  );
}

/* ═══════════════ 9. hsv-vzv-picker ═══════════════ */

type Pres = 'muco' | 'cns' | 'newborn' | 'eye' | 'dissem' | 'zoster';

const HSV_PICK: Record<Pres, { label: string; specimen: string; test: string; tat: string; sens: string; repeat: string; pitfall: string; src: string[] }> = {
  muco: {
    label: 'Mucocutaneous lesion',
    specimen: 'Swab of the base of an unroofed vesicle or ulcer; for varicella-zoster, scabs or vesicle fluid also work',
    test: 'HSV or VZV nucleic acid amplification, with typing',
    tat: 'Same day to 24 h',
    sens: 'The most sensitive test available for a lesion. Culture sensitivity is low and falls rapidly as lesions heal.',
    repeat: 'If the lesion is crusted and the test is negative but the history fits, repeat from a fresh lesion rather than sending serology.',
    pitfall: 'Serology cannot diagnose the lesion. HSV IgM is not type-specific and can be positive in recurrence.',
    src: ['vi-cdc-sti-herpes', 'vi-cdc-vzv-lab'],
  },
  cns: {
    label: 'Encephalitis or meningitis',
    specimen: 'Cerebrospinal fluid, 0.5 to 1 mL; paired serum if varicella-zoster is in question',
    test: 'HSV nucleic acid amplification; add VZV amplification and a VZV antibody index',
    tat: 'Same day to 24 h; antibody index 1 to 3 days',
    sens: 'CSF HSV amplification: 96 to 98% sensitivity and 95 to 99% specificity in adults; 75 to 100% in neonates and infants.',
    repeat: 'A negative first test with a compatible syndrome: repeat the amplification on a second cerebrospinal fluid specimen 3 to 7 days later.',
    pitfall: 'False negatives cluster where the fluid was taken very early, where there are fewer than 10 white cells/mm3, or where inhibitors such as haemoglobin are present. A negative VZV result does not exclude varicella-zoster encephalitis.',
    src: ['vi-tunkel-2008'],
  },
  newborn: {
    label: 'Newborn, possible neonatal herpes',
    specimen: 'Surface swabs from conjunctivae, mouth, nasopharynx and rectum, plus cerebrospinal fluid, whole blood and a swab of any vesicle',
    test: 'HSV nucleic acid amplification on every specimen; culture if an isolate may be needed',
    tat: 'Median 0.8 days for amplification against 7.6 days for culture',
    sens: 'Amplification is the standard method on cerebrospinal fluid and blood; CSF sensitivity in neonates and infants is 75 to 100%.',
    repeat: 'Repeat cerebrospinal fluid amplification near the end of intravenous treatment to document clearance; a persistently positive result extends the course.',
    pitfall: 'Surface swabs are conventionally taken after about 24 hours of age, so that a positive reflects replication rather than contamination acquired during delivery. That timing is standard teaching and was not confirmed in primary text for this build. No parental history of herpes argues nothing: most neonatal disease follows unrecognised infection.',
    src: ['vi-dominguez-2018', 'vi-tunkel-2008'],
  },
  eye: {
    label: 'Keratitis or conjunctivitis',
    specimen: 'Conjunctival or corneal swab taken by the ophthalmology team; vesicle swab if periocular lesions are present',
    test: 'HSV or VZV nucleic acid amplification',
    tat: 'Same day to 24 h',
    sens: 'Amplification on an ocular specimen is the test of choice; dendritic keratitis is often diagnosed clinically at the slit lamp first.',
    repeat: 'A negative result in a progressing lesion is repeated on a deeper specimen taken by the ophthalmology team.',
    pitfall: 'A conjunctival swab in a newborn is part of the surface-swab set, not a substitute for it.',
    src: ['vi-cdc-sti-herpes', 'vi-dominguez-2018'],
  },
  dissem: {
    label: 'Disseminated or visceral disease',
    specimen: 'Whole blood (EDTA) for amplification, plus the involved site; cerebrospinal fluid where there are central nervous system signs',
    test: 'HSV or VZV nucleic acid amplification on blood and tissue; histopathology of biopsied tissue',
    tat: 'Same day to 24 h; histopathology 1 to 3 days',
    sens: 'Blood amplification supports disseminated disease; inclusion bodies on histopathology confirm tissue invasion.',
    repeat: 'Follow the load on the same assay to judge response, not the cycle threshold.',
    pitfall: 'Raised transaminases in a newborn or an immunocompromised patient may be the only clue before vesicles appear, and half of neonates with disseminated disease never have a rash.',
    src: ['vi-dominguez-2018', 'vi-cdc-vzv-lab'],
  },
  zoster: {
    label: 'Rash after varicella vaccination',
    specimen: 'Scabs, vesicle fluid or cells from the base of a lesion',
    test: 'VZV nucleic acid amplification with genotyping to separate wild-type from the Oka vaccine strain',
    tat: '1 to 3 days including genotyping',
    sens: 'Lesion amplification is the most helpful test for confirming varicella and zoster. Serology is considerably less sensitive.',
    repeat: 'If no lesion can be sampled, say so: nasopharyngeal, saliva, urine and cerebrospinal fluid specimens often give false negatives.',
    pitfall: 'Varicella IgM has poor specificity and cannot separate primary infection from reinfection or reactivation, let alone strain.',
    src: ['vi-cdc-vzv-lab'],
  },
};

const NEO_SITES = [
  { k: 'conj', label: 'Conjunctivae', x: 86, y: 38, why: 'Surface swab: colonisation or replication at the eye.' },
  { k: 'mouth', label: 'Mouth', x: 86, y: 60, why: 'Surface swab: the commonest positive site in skin-eye-mouth disease.' },
  { k: 'naso', label: 'Nasopharynx', x: 150, y: 48, why: 'Surface swab: acquired during passage through the birth canal, or replicating.' },
  { k: 'rectum', label: 'Rectum', x: 150, y: 150, why: 'Surface swab: completes the four-site set.' },
  { k: 'csf', label: 'Cerebrospinal fluid', x: 40, y: 92, why: 'Nucleic acid test: separates central nervous system disease, which changes the length of treatment.' },
  { k: 'blood', label: 'Whole blood', x: 40, y: 124, why: 'Nucleic acid test: documents dissemination; send alanine aminotransferase with it.' },
];

function HsvVzvPicker() {
  const [pres, setPres] = useState<Pres>('newborn');
  const [picked, setPicked] = useState<string[]>([]);
  const p = HSV_PICK[pres];
  const complete = NEO_SITES.every((s) => picked.includes(s.k));
  return (
    <Frame id="hsv-vzv-picker" title="Herpes simplex and varicella-zoster: which specimen answers it" sub="Pick the presentation. The newborn set is a collection checklist, because each site answers a different question." src={['vi-cdc-sti-herpes', 'vi-cdc-vzv-lab', 'vi-tunkel-2008', 'vi-dominguez-2018']}>
      <Segmented<Pres> label="Presentation" value={pres} onChange={setPres} options={[
        { v: 'muco', l: 'Mucocutaneous' }, { v: 'cns', l: 'CNS' }, { v: 'newborn', l: 'Newborn' },
        { v: 'eye', l: 'Eye' }, { v: 'dissem', l: 'Disseminated' }, { v: 'zoster', l: 'Post-vaccine rash' },
      ]} />
      <div className="mt-3 rounded-xl border p-3">
        <div className="font-semibold">{p.label}</div>
        <Lines items={[
          { k: 'Specimen', v: p.specimen },
          { k: 'Test', v: p.test },
          { k: 'Turnaround', v: p.tat },
          { k: 'Sensitivity', v: p.sens },
          { k: 'Repeat rule', v: p.repeat },
          { k: 'Pitfall', v: p.pitfall },
        ]} />
      </div>
      {pres === 'newborn' && (
        <div className="mt-3">
          <div className="mb-1 text-sm font-medium">Tap each specimen as you collect it</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <svg viewBox="0 0 200 200" className="h-auto w-full max-w-[220px]" role="img" aria-label="Collection map for the neonatal herpes simplex specimen set">
              <ellipse cx={118} cy={52} rx={30} ry={34} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} />
              <path d="M104 86 q14 10 28 0 l16 8 q10 6 10 20 l0 52 q0 10 -10 10 l-60 0 q-10 0 -10 -10 l0 -52 q0 -14 10 -20 z" fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} />
              {NEO_SITES.map((s) => {
                const on = picked.includes(s.k);
                return (
                  <g key={s.k}>
                    <line x1={s.x} y1={s.y} x2={s.x < 100 ? 74 : 134} y2={s.y} stroke="currentColor" strokeOpacity={0.25} />
                    <circle cx={s.x < 100 ? 74 : 134} cy={s.y} r={4} fill={on ? 'hsl(150 65% 40%)' : 'hsl(200 15% 60%)'} />
                    <text x={s.x} y={s.y + 3} textAnchor={s.x < 100 ? 'end' : 'start'} fontSize={7.5} fill="currentColor" className={on ? '' : 'text-muted-foreground'}>{on ? '✓ ' : ''}{s.label}</text>
                  </g>
                );
              })}
            </svg>
            <div className="space-y-1.5">
              {NEO_SITES.map((s) => (
                <button key={s.k} type="button" aria-pressed={picked.includes(s.k)}
                  onClick={() => setPicked((q) => (q.includes(s.k) ? q.filter((x) => x !== s.k) : [...q, s.k]))}
                  className={cn('w-full rounded-xl border p-2 text-left text-xs transition', picked.includes(s.k) ? 'border-emerald-500/50 bg-emerald-500/10' : 'hover:border-primary')}>
                  <b>{s.label}</b> <span className="text-muted-foreground">{s.why}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2">
            <Verdict tone={complete ? 'ok' : 'warn'} title={complete ? 'Full set collected' : `${picked.length} of 6 collected`}>
              {complete
                ? 'Surface swabs, cerebrospinal fluid and whole blood together classify the disease as skin-eye-mouth, central nervous system or disseminated, and the classification sets the length of treatment. Amplification returns in a median of 0.8 days; keep culture only for an isolate if susceptibility work is wanted.'
                : 'A partial set cannot classify the disease. A positive surface swab does not say whether the central nervous system is involved, and a negative surface swab does not exclude disseminated disease.'}
            </Verdict>
          </div>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════ 10. cmv-congenital ═══════════════ */

type CmvSpec = 'saliva' | 'urine' | 'dbs' | 'serology';
const CMV_SPEC: Record<CmvSpec, { label: string; sens: string; note: string }> = {
  saliva: { label: 'Saliva NAAT', sens: 'Liquid saliva 100% (95% CI 95.8 to 100), dried saliva 97.4% (90.8 to 99.7), each about 99.9% specific, against saliva rapid culture in 34,989 newborns', note: 'The standard test. Collect more than 1 hour after a breastfeed; confirm a positive on urine, because cytomegalovirus in breast milk can contaminate the mouth.' },
  urine: { label: 'Urine NAAT', sens: 'The confirmatory specimen for a positive saliva result; not contaminated by breast milk', note: 'Collect by bag or clean catch. Urine is also the practical first specimen where a saliva swab cannot be taken clear of a feed.' },
  dbs: { label: 'Dried blood spot NAAT', sens: 'Sensitivity 28.3% with a single primer set (11,422 newborns) and 34.4% with two primer sets (9,026 newborns), specificity about 99.9%', note: 'A positive is informative and can rescue a late diagnosis. A negative cannot exclude: the authors concluded dried blood spot assays are not suitable for newborn screening.' },
  serology: { label: 'CMV IgG or IgM', sens: 'Not valid: congenital cytomegalovirus cannot be diagnosed with antibody testing', note: 'Maternal IgG crosses the placenta and infant IgM is neither sensitive nor specific. No IgM result may be dismissed as a false positive without confirmatory testing either.' },
};

function CmvCongenital() {
  const [day, setDay] = useState(10);
  const [spec, setSpec] = useState<CmvSpec>('saliva');
  const [fed, setFed] = useState(true);
  const [minsSinceFeed, setMins] = useState(20);
  const left = cmvWindowDaysLeft(day);
  const st = cmvWindowState(day);
  const sc = CMV_SPEC[spec];
  const contaminationRisk = spec === 'saliva' && fed && minsSinceFeed < 60;
  const tone = spec === 'serology' ? 'stop' : st === 'closed' ? 'warn' : contaminationRisk ? 'warn' : st === 'last-chance' ? 'warn' : 'ok';
  return (
    <Frame id="cmv-congenital" title="The 21-day window for congenital cytomegalovirus" sub="Move the day of life and choose the specimen. The window is what makes a positive mean congenital infection." src={['vi-cdc-cmv-lab', 'vi-boppana-2011', 'vi-boppana-2010']}>
      <Slider label="Day of life at collection" value={day} min={0} max={45} unit=" d" onChange={setDay} accent="hsl(200 70% 45%)" hint="Within 3 weeks of birth a positive proves congenital infection." />
      <svg viewBox="0 0 360 86" className="mt-2 h-auto w-full" role="img" aria-label={`Day ${day} of life; the congenital window closes at day 21, ${left} days remaining`}>
        <rect x={10} y={22} width={(21 / 45) * 340} height={20} rx={8} fill="hsl(150 65% 45% / .28)" stroke="hsl(150 65% 38%)" />
        <rect x={10 + (21 / 45) * 340} y={22} width={(24 / 45) * 340} height={20} rx={8} fill="hsl(35 85% 50% / .22)" stroke="hsl(35 85% 42%)" strokeDasharray="4 3" />
        <text x={14} y={36} fontSize={8.5} fill="hsl(150 65% 26%)">congenital infection provable: day 0 to 21</text>
        <text x={14 + (21 / 45) * 340} y={36} fontSize={8.5} fill="hsl(35 85% 28%)">timing no longer provable</text>
        <line x1={10 + (day / 45) * 340} x2={10 + (day / 45) * 340} y1={14} y2={50} stroke="hsl(340 75% 50%)" strokeWidth={2} />
        <circle cx={10 + (day / 45) * 340} cy={14} r={4} fill="hsl(340 75% 50%)" />
        <text x={10 + (day / 45) * 340} y={62} textAnchor="middle" fontSize={9} fill="hsl(340 75% 40%)">day {day}</text>
        {[0, 7, 14, 21, 28, 35, 45].map((d) => (
          <text key={d} x={10 + (d / 45) * 340} y={78} textAnchor="middle" fontSize={8} fill="currentColor" className="text-muted-foreground">{d}</text>
        ))}
      </svg>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Segmented<CmvSpec> label="Specimen" value={spec} onChange={setSpec} options={[
          { v: 'saliva', l: 'Saliva' }, { v: 'urine', l: 'Urine' }, { v: 'dbs', l: 'Dried blood spot' }, { v: 'serology', l: 'Serology' },
        ]} />
        <div className="space-y-2">
          <Toggle label="Breastfed" on={fed} onChange={setFed} hint="Cytomegalovirus in breast milk contaminates the mouth." />
          <Slider label="Time since the last feed" value={minsSinceFeed} min={0} max={180} step={10} unit=" min" onChange={setMins} accent="hsl(185 70% 42%)" hint="Collect saliva more than 60 min after a feed." />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Days of window left" value={left} tone={left === 0 ? 'hsl(35 85% 42%)' : undefined} />
        <Stat label="Specimen" value={sc.label} />
        <Stat label="Saliva timing" value={spec === 'saliva' ? (contaminationRisk ? 'too soon after a feed' : 'acceptable') : 'not applicable'} />
      </div>
      <Verdict tone={tone as 'ok' | 'warn' | 'stop' | 'info'} title={
        spec === 'serology' ? 'Serology cannot diagnose congenital cytomegalovirus'
          : st === 'closed' ? `Day ${day}: outside the 21-day window`
            : contaminationRisk ? 'Right test, wrong moment'
              : st === 'last-chance' ? `Day ${day}: ${left} day${left === 1 ? '' : 's'} of the window left` : `Day ${day}: inside the window`}>
        <div>{sc.note}</div>
        <div className="mt-1"><b>Performance:</b> {sc.sens}.</div>
        <div className="mt-1">
          {st === 'closed'
            ? 'A positive result now is a true positive for cytomegalovirus and says nothing about when it was acquired: detection after 3 weeks could be the result of post-partum infection. Retrospective testing of the stored newborn dried blood spot is the remaining route, and only a positive settles it.'
            : contaminationRisk
              ? `Collected ${minsSinceFeed} min after a feed, a positive saliva result may be breast milk. Either wait past 60 min or send urine, which breast milk does not contaminate.`
              : 'A positive proves congenital infection, which carries the hearing and developmental follow-up. Confirm a positive saliva result on urine.'}
        </div>
      </Verdict>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => { setDay(3); setSpec('saliva'); setFed(true); setMins(90); }}>Preset: day 3, screen correctly</Button>
        <Button variant="soft" onClick={() => { setDay(22); setSpec('saliva'); setFed(true); setMins(20); }}>Preset: day 22, referred positive</Button>
        <Button variant="soft" onClick={() => { setDay(35); setSpec('dbs'); }}>Preset: day 35, dried blood spot</Button>
      </div>
    </Frame>
  );
}

/* ═══════════════ 11. ebv-pattern ═══════════════ */

const EBV_TEXT: Record<string, { tone: 'ok' | 'warn' | 'stop' | 'info'; title: string; body: string }> = {
  susceptible: { tone: 'info', title: 'Susceptible: no Epstein-Barr virus antibody', body: 'No VCA antibody at all. The illness is something else, unless it is very early: VCA IgM takes days to rise.' },
  primary: { tone: 'stop', title: 'Primary (acute) infection', body: 'VCA IgM present with EBNA IgG absent. EBNA IgG appears only 2 to 4 months after onset, so its absence places the infection in the last few months. VCA IgM itself clears in 4 to 6 weeks.' },
  past: { tone: 'ok', title: 'Past infection', body: 'VCA IgG with EBNA IgG and no IgM: infection months to years ago. EBNA IgG persists for life.' },
  'reactivation-possible': { tone: 'warn', title: 'Possible reactivation, or a persisting IgM', body: 'VCA IgM alongside VCA IgG and EBNA IgG. Reactivation does this, and so does a long-persisting or cross-reacting IgM. The serology cannot settle it alone.' },
  indeterminate: { tone: 'warn', title: 'Indeterminate pattern', body: 'The combination does not fit a standard stage: an isolated EBNA, or VCA IgG without IgM or EBNA, needs a repeat in 2 to 4 weeks rather than an interpretation.' },
};

function EbvPattern() {
  const [het, setHet] = useState(false);
  const [igm, setIgm] = useState(true);
  const [igg, setIgg] = useState(true);
  const [ebna, setEbna] = useState(false);
  const [age, setAge] = useState(4);
  const [immuno, setImmuno] = useState(false);
  const state = ebvState(igm, igg, ebna);
  const txt = EBV_TEXT[state];
  const hetOk = heterophileUseful(age);
  return (
    <Frame id="ebv-pattern" title="Epstein-Barr virus serology by pattern" sub="Heterophile, VCA IgM, VCA IgG and EBNA IgG, read against the age of the patient." src={['vi-cdc-ebv-lab', 'vi-yamada-2024']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="Heterophile antibody (Monospot)" on={het} onChange={setHet} hint="Produces both false positive and false negative results." />
        <Toggle label="VCA IgM" on={igm} onChange={setIgm} hint="Rises early, clears in 4 to 6 weeks." />
        <Toggle label="VCA IgG" on={igg} onChange={setIgg} hint="Peaks 2 to 4 weeks after onset, then persists." />
        <Toggle label="EBNA IgG" on={ebna} onChange={setEbna} hint="Appears only 2 to 4 months after onset; persists for life." />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Age" value={age} min={0} max={40} unit=" years" onChange={setAge} accent="hsl(200 70% 45%)" />
        <Toggle label="Transplant recipient or otherwise immunocompromised" on={immuno} onChange={setImmuno} />
      </div>
      <svg viewBox="0 0 360 120" className="mt-3 h-auto w-full" role="img" aria-label="Epstein-Barr virus antibody timing: VCA IgM weeks 0 to 6, VCA IgG from week 2 onward, EBNA IgG from about month 2 to 4">
        {[0, 4, 8, 12, 16, 20, 24].map((w) => (
          <g key={w}>
            <line x1={34 + (w / 24) * 310} x2={34 + (w / 24) * 310} y1={12} y2={88} stroke="currentColor" strokeOpacity={0.14} />
            <text x={34 + (w / 24) * 310} y={104} textAnchor="middle" fontSize={8.5} fill="currentColor" className="text-muted-foreground">{w} wk</text>
          </g>
        ))}
        <rect x={34} y={18} width={(6 / 24) * 310} height={12} rx={6} fill={igm ? 'hsl(340 70% 50% / .5)' : 'hsl(340 70% 50% / .12)'} stroke="hsl(340 70% 45%)" />
        <text x={38} y={27.5} fontSize={7.5} fill="hsl(340 70% 28%)">VCA IgM</text>
        <rect x={34 + (2 / 24) * 310} y={40} width={(22 / 24) * 310 - 2} height={12} rx={6} fill={igg ? 'hsl(190 70% 45% / .5)' : 'hsl(190 70% 45% / .12)'} stroke="hsl(190 70% 40%)" />
        <text x={38 + (2 / 24) * 310} y={49.5} fontSize={7.5} fill="hsl(190 70% 26%)">VCA IgG, lifelong</text>
        <rect x={34 + (9 / 24) * 310} y={62} width={(15 / 24) * 310 - 2} height={12} rx={6} fill={ebna ? 'hsl(150 65% 42% / .5)' : 'hsl(150 65% 42% / .12)'} stroke="hsl(150 65% 36%)" />
        <text x={38 + (9 / 24) * 310} y={71.5} fontSize={7.5} fill="hsl(150 65% 24%)">EBNA IgG, from 2 to 4 months, lifelong</text>
        <text x={2} y={27} fontSize={7.5} fill="currentColor" className="text-muted-foreground">IgM</text>
        <text x={2} y={49} fontSize={7.5} fill="currentColor" className="text-muted-foreground">IgG</text>
        <text x={2} y={71} fontSize={7.5} fill="currentColor" className="text-muted-foreground">EBNA</text>
      </svg>
      <Verdict tone={txt.tone} title={txt.title}>
        <div>{txt.body}</div>
        <div className="mt-1">
          <b>Heterophile at {age} year{age === 1 ? '' : 's'}:</b>{' '}
          {hetOk
            ? `${het ? 'A positive can end the work-up in an adolescent or adult' : 'A negative here still carries both false positive and false negative risk'}, but the specific panel is what stages the infection.`
            : `heterophile antibodies are often not present in children with infectious mononucleosis, so ${het ? 'a positive at this age deserves confirmation on the specific panel' : 'a negative at this age does not exclude the diagnosis'}.`}
        </div>
        {immuno && (
          <div className="mt-1">
            <b>In a transplant recipient:</b> serology is unreliable and quantitative Epstein-Barr virus DNA in blood is the surveillance tool. Whole blood is more sensitive, plasma more specific, no universal pre-emptive threshold exists, and post-transplant lymphoproliferative disease still needs a histological diagnosis.
          </div>
        )}
      </Verdict>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button variant="soft" onClick={() => { setHet(false); setIgm(true); setIgg(true); setEbna(false); setAge(4); setImmuno(false); }}>Preset: 4-year-old, heterophile negative</Button>
        <Button variant="soft" onClick={() => { setHet(true); setIgm(false); setIgg(true); setEbna(true); setAge(19); setImmuno(false); }}>Preset: past infection</Button>
        <Button variant="soft" onClick={() => { setHet(false); setIgm(false); setIgg(true); setEbna(true); setAge(9); setImmuno(true); }}>Preset: transplant surveillance</Button>
      </div>
    </Frame>
  );
}

/* ═══════════════ 12. vl-standard ═══════════════ */

function VlStandard() {
  const [logIu, setLogIu] = useState(4);
  const [factorA, setFactorA] = useState(1);
  const [factorB, setFactorB] = useState(2.5);
  const [thresholdLog, setThresholdLog] = useState(3);
  const [logFirst, setLogFirst] = useState(3.2);
  const [logSecond, setLogSecond] = useState(4.1);
  const iu = Math.pow(10, logIu);
  const copiesA = iu * factorA;
  const copiesB = iu * factorB;
  const backIuB = iuFromCopies(copiesB, factorB);
  const first = Math.pow(10, logFirst);
  const second = Math.pow(10, logSecond);
  const d = log10Change(first, second);
  const real = Math.abs(d) >= 0.5;
  const series = useMemo(() => {
    const out: [number, number][] = [];
    for (let w = 0; w <= 12; w++) {
      const v = logFirst + ((logSecond - logFirst) * w) / 12;
      out.push([w, v]);
    }
    return out;
  }, [logFirst, logSecond]);
  return (
    <Frame id="vl-standard" title="International units, copies, and what counts as a change" sub="One specimen, two assays with different conversion factors. The monitoring plot carries a local pre-emptive threshold." src={['vi-hirsch-2013', 'vi-yamada-2024']}>
      <Slider label="True load against the WHO standard" value={logIu} min={1} max={7} step={0.1} unit=" log10 IU/mL" onChange={setLogIu} accent="hsl(200 70% 45%)" hint="Cytomegalovirus loads are calibrated to the WHO First International Standard, NIBSC 09/162." />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Assay A: copies per IU" value={factorA} min={0.5} max={5} step={0.1} onChange={setFactorA} accent="hsl(190 70% 45%)" />
        <Slider label="Assay B: copies per IU" value={factorB} min={0.5} max={5} step={0.1} onChange={setFactorB} accent="hsl(260 65% 55%)" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="In IU/mL" value={`${sci(iu)}`} />
        <Stat label="Assay A, copies/mL" value={sci(copiesA)} tone="hsl(190 70% 38%)" />
        <Stat label="Assay B, copies/mL" value={sci(copiesB)} tone="hsl(260 65% 48%)" />
        <Stat label="Assay B back to IU/mL" value={sci(backIuB)} />
      </div>
      <Verdict tone="info" title={`Same specimen, ${sci(copiesA)} against ${sci(copiesB)} copies/mL`}>
        <div>
          The conversion factor is a property of the assay, taken from its insert, not of the virus. That is why loads are reported in international units: before standardisation, 95% confidence intervals between assays spanned about 0.52 to 1.5 log10 copies/mL across panel levels, against 0.14 to 0.21 log10 for a standardised assay. Assays also target different genes, one cleared assay using UL54, the viral DNA polymerase, and others UL111a or the pp65 gene.
        </div>
      </Verdict>
      <div className="mt-4 rounded-xl border p-3">
        <div className="text-sm font-medium">Is this change real?</div>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <Slider label="First result" value={logFirst} min={1} max={7} step={0.1} unit=" log10 IU/mL" onChange={setLogFirst} accent="hsl(190 70% 45%)" />
          <Slider label="Second result" value={logSecond} min={1} max={7} step={0.1} unit=" log10 IU/mL" onChange={setLogSecond} accent="hsl(340 75% 50%)" />
          <Slider label="Local pre-emptive threshold" value={thresholdLog} min={1} max={6} step={0.1} unit=" log10 IU/mL" onChange={setThresholdLog} accent="hsl(35 85% 45%)" hint="Set locally: no universal cut-off exists." />
        </div>
        <Plot w={380} h={210} x={[0, 12]} y={[1, 7]} xLabel="Weeks of monitoring" yLabel="log10 IU/mL" xTicks={[0, 3, 6, 9, 12]} yTicks={[1, 2, 3, 4, 5, 6, 7]} title="Monitoring plot with the local pre-emptive threshold">
          {(sx, sy) => (
            <g>
              <line x1={sx(0)} x2={sx(12)} y1={sy(thresholdLog)} y2={sy(thresholdLog)} stroke="hsl(35 85% 45%)" strokeDasharray="5 3" strokeWidth={1.4} />
              <text x={sx(12)} y={sy(thresholdLog) - 3} textAnchor="end" fontSize={9} fill="hsl(35 85% 35%)">local threshold</text>
              <path d={pathOf(series, sx, sy)} fill="none" stroke="hsl(200 70% 45%)" strokeWidth={2.4} />
              <circle cx={sx(0)} cy={sy(logFirst)} r={5} fill="hsl(190 70% 45%)" />
              <circle cx={sx(12)} cy={sy(logSecond)} r={5} fill="hsl(340 75% 50%)" />
            </g>
          )}
        </Plot>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Stat label="log10 change" value={`${d >= 0 ? '+' : ''}${d.toFixed(2)}`} tone={real ? 'hsl(340 75% 45%)' : undefined} />
          <Stat label="Fold change" value={`${foldChange(first, second).toFixed(2)}x`} />
          <Stat label="Crosses the local threshold" value={logSecond >= thresholdLog ? 'yes' : 'no'} />
        </div>
        <Verdict tone={real ? 'warn' : 'ok'} title={real ? `A ${Math.abs(d).toFixed(2)} log10 ${d > 0 ? 'rise' : 'fall'}: treat it as real` : `A ${Math.abs(d).toFixed(2)} log10 difference: assay noise`}>
          A change of at least 0.5 log10 IU/mL, about 3-fold, within one laboratory on one assay is the practical definition of a real change; published guidance gives no universal threshold or rate of rise at which to intervene, and the burden of defining a cut-off falls on individual laboratories. A persistent whole-blood herpesvirus 6 load above about 5.5 log10 copies/mL that never moves is the signature of chromosomal integration, not of infection.
        </Verdict>
      </div>
    </Frame>
  );
}

export const TOOLS_VIRO: Record<string, () => ReactElement> = {
  'virus-test-picker': () => <VirusTestPicker />,
  'shedding-curve': () => <SheddingCurve />,
  'ct-lab': () => <CtLab />,
  'antigen-vs-naat': () => <AntigenVsNaat />,
  'hiv-algorithm': () => <HivAlgorithm />,
  'hbv-panel': () => <HbvPanel />,
  'hcv-reflex': () => <HcvReflex />,
  'load-plot': () => <LoadPlot />,
  'hsv-vzv-picker': () => <HsvVzvPicker />,
  'cmv-congenital': () => <CmvCongenital />,
  'ebv-pattern': () => <EbvPattern />,
  'vl-standard': () => <VlStandard />,
};
