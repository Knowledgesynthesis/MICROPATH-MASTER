/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_FOUND alongside the tool components. */
import { useState, type ReactElement } from 'react';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { Frame, Stat } from './Frame';
import { Sorter } from './Kit';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import {
  KELLOGG_BANDS, LOOPS, SPUTUM_VERDICT, TAT_ROUTES,
  cfuPerMl, cfuText, containment, containmentVerdict, detectProb, firstCallHour, inflowLfpm,
  kelloggBand, maxOutOfRange, qcSeries, qcVerdict, routeCum, routeHours,
  sharePct, sputumGrade, sputumRatio, streakCounts, streakQuality, totalBloodVolume, urineBand,
} from '@/lib/clinical/found';

/* ───────────────────────── shared helpers ───────────────────────── */

/** Deterministic pseudo-random in [0,1) from an integer seed: every field and plate redraws the same. */
function rnd(seed: number) {
  const x = Math.sin((seed + 1) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Rank = 'best' | 'ok' | 'bad';
const RANK_TONE: Record<Rank, 'ok' | 'warn' | 'stop'> = { best: 'ok', ok: 'warn', bad: 'stop' };
const RANK_WORD: Record<Rank, string> = { best: 'Specimen of choice', ok: 'Acceptable', bad: 'Rejected' };
const RANK_CLS: Record<Rank, string> = {
  best: 'border-emerald-500/60 bg-emerald-500/10',
  ok: 'border-amber-500/60 bg-amber-500/10',
  bad: 'border-rose-500/60 bg-rose-500/10',
};
const worst = (rs: Rank[]): Rank => (rs.includes('bad') ? 'bad' : rs.includes('ok') ? 'ok' : 'best');

/** A pick row: the choice, its rank word and the reason. */
function PickRow({ heading, label, rank, note }: { heading: string; label: string; rank: Rank; note: string }) {
  return (
    <div className={`rounded-xl border p-2.5 text-sm ${RANK_CLS[rank]}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="font-semibold">{heading}: {label}</span>
        <span className="text-xs font-semibold uppercase tracking-wide">{RANK_WORD[rank]}</span>
      </div>
      <div className="mt-0.5 opacity-90">{note}</div>
    </div>
  );
}

/** Small option button grid. */
function Opts({ options, value, onPick, name }: { options: { id: string; label: string }[]; value: string | null; onPick: (id: string) => void; name: string }) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-2" role="radiogroup" aria-label={name}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onPick(o.id)}
          className={`rounded-xl border p-2 text-left text-sm transition hover:border-primary ${value === o.id ? 'border-primary bg-primary/10 font-medium' : ''}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── 1. specimen-picker ───────────────────────── */

interface Opt { id: string; label: string; rank: Rank; note: string }
interface SiteOpt extends Opt { x: number; y: number }
interface Scenario {
  id: string; tab: string; who: string; question: string;
  volume: string; medium: string; limit: string; comment: string;
  sites: SiteOpt[]; containers: Opt[]; transports: Opt[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'infant', tab: 'Infant fever',
    who: '6-week-old, 4.8 kg, fever 38.6 °C, feeding poorly',
    question: 'A urine is needed before antibiotics start. Which specimen, container and transport?',
    volume: 'Any volume that fills the container to its mark; a catheter specimen needs only a few millilitres.',
    medium: 'Sterile universal container, or a correctly filled boric acid container.',
    limit: 'Transport and process within 4 h; boric acid extends this to 96 h; refrigerate at 4 °C if processing is delayed up to 48 h.',
    comment: 'Report the colony count against the collection method: 5 x 10^4 CFU/mL or more of a single uropathogen from a catheter specimen.',
    sites: [
      { id: 'cath', label: 'Catheter specimen of urine', rank: 'best', note: 'The practical specimen in a child not toilet trained: it reads against 5 x 10^4 CFU/mL of a single uropathogen. Never taken from the drainage bag.', x: 100, y: 186 },
      { id: 'spa', label: 'Suprapubic aspirate', rank: 'best', note: 'Samples bladder urine directly, so any colony count of a single uropathogen is significant. More invasive, usually after a failed catheterisation.', x: 100, y: 172 },
      { id: 'cc', label: 'Clean catch held by a parent', rank: 'ok', note: 'Valid but hard to obtain at 6 weeks, and the 10^5 CFU/mL threshold assumes a true midstream specimen.', x: 112, y: 199 },
      { id: 'bag', label: 'Adhesive perineal bag urine', rank: 'bad', note: 'Inappropriate for culture: the perineal microbiota grows in the bag. A negative can exclude infection, a positive cannot diagnose it.', x: 88, y: 199 },
      { id: 'nose', label: 'Nasal swab', rank: 'bad', note: 'Answers a colonisation question nobody asked. It cannot address bacteraemia, meningitis or urinary infection.', x: 100, y: 38 },
    ],
    containers: [
      { id: 'sterile', label: 'Sterile universal container', rank: 'best', note: 'Correct for immediate processing.' },
      { id: 'boric', label: 'Boric acid container, filled to the line', rank: 'best', note: 'Holds the count steady for up to 96 h. It must be filled to the mark, and it is not suitable if virology is also wanted.' },
      { id: 'boric-part', label: 'Boric acid container, a third full', rank: 'bad', note: 'Underfilled boric acid is too concentrated for the urine present and inhibits growth: a false-negative risk, not just a volume problem.' },
      { id: 'formalin', label: 'Formalin pot', rank: 'bad', note: 'Formalin kills bacteria. A fixed specimen can never be cultured.' },
    ],
    transports: [
      { id: 'now', label: 'Straight to the laboratory at room temperature', rank: 'best', note: 'Inside the 4 h limit for an unpreserved specimen.' },
      { id: 'fridge', label: 'Refrigerated at 4 °C, processed next morning', rank: 'ok', note: 'Acceptable where processing is delayed up to 48 h; refrigeration is essential rather than optional.' },
      { id: 'bench', label: 'Left at room temperature overnight', rank: 'bad', note: 'Unpreserved urine is a culture medium: counts rise and contaminants overtake the pathogen.' },
    ],
  },
  {
    id: 'meningitis', tab: 'Meningitis',
    who: '24-year-old, headache, fever and neck stiffness; lumbar puncture performed',
    question: 'Which specimen, container and transport give the laboratory its best chance?',
    volume: 'At least 1 mL in each of tubes 1 and 3 for microscopy in an adult; at least 10 mL where mycobacteria are sought.',
    medium: 'Three or more numbered sterile containers; first and last to microbiology, second to protein, fluoride glucose tube filled last.',
    limit: 'Collection to microscopy and culture within a maximum of 2 h. Not refrigerated until after microscopy and bacterial culture.',
    comment: 'Cell count and Gram film are alert values and are telephoned at once, whatever the hour.',
    sites: [
      { id: 'csf', label: 'Cerebrospinal fluid, tubes 1 and 3', rank: 'best', note: 'The specimen that answers the question. Sequential numbered tubes also let a traumatic tap be judged.', x: 110, y: 148 },
      { id: 'blood', label: 'Blood cultures, two sets', rank: 'ok', note: 'A valuable adjunct, since the organism is often recovered from blood when the fluid has been partly treated, but not a substitute.', x: 150, y: 132 },
      { id: 'throat', label: 'Throat swab', rank: 'bad', note: 'Carriage of Neisseria meningitidis is common and says nothing about this illness.', x: 100, y: 58 },
      { id: 'nose', label: 'Nasopharyngeal swab', rank: 'bad', note: 'A colonisation specimen. It cannot diagnose meningitis.', x: 100, y: 42 },
    ],
    containers: [
      { id: 'numbered', label: 'Three numbered sterile containers', rank: 'best', note: 'First and last to microbiology; the second goes to protein.' },
      { id: 'pooled', label: 'One container, all fluid pooled', rank: 'ok', note: 'Small volumes may be pooled when there is no alternative, but the sequential information is lost.' },
      { id: 'fluoride', label: 'Fluoride glucose tube', rank: 'bad', note: 'That tube is for glucose and is filled last. Fluoride is an enzyme inhibitor, not a culture container.' },
      { id: 'swabhub', label: 'Swab of the needle hub', rank: 'bad', note: 'A swab holds about 0.05 mL and adds skin organisms to a sterile-site specimen.' },
    ],
    transports: [
      { id: 'walk', label: 'Hand-carried to the bench now', rank: 'best', note: 'Within the 2 h limit, and the bench can be warned to expect it.' },
      { id: 'tube', label: 'Air tube system, arrives within the hour', rank: 'ok', note: 'Fast enough, but fluid specimens can be disturbed; a telephone call that it is coming matters more than the route.' },
      { id: 'fridge', label: 'Refrigerated until the morning run', rank: 'bad', note: 'The fastidious organisms that cause meningitis lose viability in the cold. This is the classic avoidable loss.' },
      { id: 'bench', label: 'Left on the ward bench overnight', rank: 'bad', note: 'Outside the 2 h limit, and the cell count degrades as well.' },
    ],
  },
  {
    id: 'pneumonia', tab: 'Pneumonia',
    who: '68-year-old, community-acquired pneumonia, self-ventilating, no antibiotics yet',
    question: 'Which respiratory specimen, container and transport?',
    volume: 'A deep-cough specimen, not saliva. Quality is judged on the Gram film at x100 before the culture is read.',
    medium: 'Sterile wide-mouth container, no transport medium.',
    limit: 'Process promptly; if delay is unavoidable up to 24 h, refrigeration is preferable to ambient storage.',
    comment: 'If the film shows a ratio below 2:1 white cells to squamous cells: "Poor quality specimen/salivary specimen received. Please repeat if clinically indicated", telephoned to the requester.',
    sites: [
      { id: 'sputum', label: 'Expectorated sputum after a deep cough', rank: 'best', note: 'The right specimen in a self-ventilating patient, taken before antibiotics and judged on its Gram film.', x: 82, y: 102 },
      { id: 'induced', label: 'Induced sputum with nebulised saline', rank: 'ok', note: 'Useful where nothing is expectorated, but it is an aerosol-generating procedure and the specimen is more dilute.', x: 118, y: 102 },
      { id: 'blood', label: 'Blood cultures, two sets', rank: 'ok', note: 'Standard adjunct in pneumonia needing admission: low yield, high value when positive.', x: 150, y: 132 },
      { id: 'throat', label: 'Throat swab', rank: 'bad', note: 'Samples the upper airway microbiota. It cannot represent the lower respiratory tract.', x: 100, y: 58 },
    ],
    containers: [
      { id: 'pot', label: 'Sterile wide-mouth container', rank: 'best', note: 'Correct: no medium, and wide enough to collect a deep-cough specimen.' },
      { id: 'amies', label: 'Flocked swab in Amies gel', rank: 'bad', note: 'A swab cannot hold a respiratory specimen, and its medium changes what grows.' },
      { id: 'anaerobic', label: 'Anaerobic transport vial', rank: 'bad', note: 'Expectorated sputum carries mouth anaerobes, so anaerobic culture of it is uninterpretable.' },
      { id: 'formalin', label: 'Universal container with formalin', rank: 'bad', note: 'Fixative. Nothing will be cultured from it.' },
    ],
    transports: [
      { id: 'now', label: 'To the laboratory within 2 h', rank: 'best', note: 'Prompt processing, as the method expects.' },
      { id: 'fridge', label: 'Refrigerated, processed within 24 h', rank: 'ok', note: 'Where delay is unavoidable, refrigeration is preferable to ambient storage.' },
      { id: 'bench', label: 'Room temperature overnight', rank: 'bad', note: 'Oropharyngeal organisms overgrow, and the quality film becomes harder to read.' },
    ],
  },
  {
    id: 'wound', tab: 'Surgical wound',
    who: '54-year-old, surgical site infection, being debrided in theatre now',
    question: 'The surgeon asks what to send. Which specimen, container and transport?',
    volume: 'A swab holds about 0.05 mL; tissue and aspirated pus hold enough for a smear, a culture and a send-out if one is needed.',
    medium: 'Sterile leak-proof container, filled so little air sits above the specimen.',
    limit: 'To the bench without delay: recovery of anaerobes in particular is compromised when transport is delayed. If processing must wait, refrigeration is preferable to ambient storage.',
    comment: 'Where only a swab was available, say so on the report and state that anaerobes cannot be excluded.',
    sites: [
      { id: 'tissue', label: 'Deep tissue taken at debridement', rank: 'best', note: 'The specimen of choice, especially from surgery: it answers "what is infecting this tissue?" rather than "what is on this surface?".', x: 86, y: 232 },
      { id: 'pus', label: 'Aspirated pus in a sterile container', rank: 'best', note: 'Pus is preferred to a swab, and a syringe aspirate protects anaerobes better than a swab does.', x: 100, y: 232 },
      { id: 'swab', label: 'Flocked swab well soaked in pus', rank: 'ok', note: 'Acceptable where nothing else can be obtained, and a flocked swab releases more of what it collected.', x: 114, y: 232 },
      { id: 'dry', label: 'Dry swab of slough at the margin', rank: 'bad', note: 'Dry, superficial and unpreserved: surface organisms, with the anaerobes already lost.', x: 126, y: 244 },
      { id: 'drain', label: 'Drain tip', rank: 'bad', note: 'Grows what colonised the drain. It has no established relationship with deep infection.', x: 120, y: 206 },
    ],
    containers: [
      { id: 'sterile', label: 'Sterile leak-proof container', rank: 'best', note: 'Correct for tissue and pus, with minimal headspace.' },
      { id: 'amies', label: 'Flocked swab in Amies gel', rank: 'ok', note: 'The right container for a swab, if a swab is all there is.' },
      { id: 'dry', label: 'Dry swab in a plain tube', rank: 'bad', note: 'No medium: the organisms dry out, and the anaerobes go first.' },
      { id: 'formalin', label: 'Formalin pot from the histology trolley', rank: 'bad', note: 'The histology container. Tissue in formalin cannot be cultured.' },
    ],
    transports: [
      { id: 'now', label: 'Straight to the laboratory', rank: 'best', note: 'Anaerobes punish delay more than any other group.' },
      { id: 'fridge', label: 'Refrigerated if processing is delayed', rank: 'ok', note: 'Preferable to ambient storage for most specimens, though it is not kind to anaerobes either.' },
      { id: 'bench', label: 'Specimen room overnight', rank: 'bad', note: 'Eighteen hours at room temperature loses the anaerobes and lets aerobes multiply unevenly.' },
    ],
  },
  {
    id: 'stool', tab: 'Diarrhoea',
    who: '3-year-old, bloody diarrhoea for two days, admitted today',
    question: 'Which stool specimen, container and transport? Hospital day 1, so the three-day rule does not apply.',
    volume: 'A walnut-sized portion, or 5-10 mL of liquid stool, filled to the line of a transport container.',
    medium: 'Cary-Blair or equivalent for culture; a parasite preservative for ova and parasites, and the two cannot be swapped.',
    limit: 'To the laboratory promptly: a specimen in transport medium tolerates longer, an unpreserved one does not.',
    comment: 'Blood in a child\u2019s stool: test for Salmonella, Shigella, Campylobacter, Yersinia and Shiga toxin-producing Escherichia coli, and take blood cultures in an infant under 3 months.',
    sites: [
      { id: 'cary', label: 'Stool into Cary-Blair transport medium', rank: 'best', note: 'The standard bacterial culture specimen: the medium holds the enteric pathogens without letting them overgrow.', x: 100, y: 166 },
      { id: 'fresh', label: 'Fresh stool straight to the laboratory', rank: 'ok', note: 'Fine when the laboratory is minutes away; beyond that the yield for fastidious enteric pathogens falls.', x: 112, y: 166 },
      { id: 'rectal', label: 'Rectal swab in transport medium', rank: 'ok', note: 'Acceptable in a small child who cannot produce a specimen, and better than waiting, but it holds far less material.', x: 100, y: 190 },
      { id: 'nappy', label: 'Stool scraped from a nappy left since the morning', rank: 'bad', note: 'Hours at room temperature against absorbent gel: the pathogens are outgrown and the specimen is not representative.', x: 88, y: 180 },
      { id: 'formalin', label: 'Stool in formalin, sent for culture', rank: 'bad', note: 'Formalin fixes parasites and kills bacteria. This container answers a parasitology question only.', x: 76, y: 166 },
    ],
    containers: [
      { id: 'cary', label: 'Cary-Blair container, filled to the line', rank: 'best', note: 'Correct for bacterial culture.' },
      { id: 'plain', label: 'Plain sterile pot, processed within 2 h', rank: 'ok', note: 'Workable for a prompt specimen; it protects nothing if the specimen waits.' },
      { id: 'para', label: 'Parasite preservative container', rank: 'ok', note: 'Right container, different question: it preserves ova and parasites and precludes culture.' },
      { id: 'formalin', label: 'Formalin pot labelled for culture', rank: 'bad', note: 'The request and the container contradict each other. Do the parasitology, decline the culture, and explain why.' },
    ],
    transports: [
      { id: 'now', label: 'To the laboratory the same session', rank: 'best', note: 'Best for every stool pathogen, preserved or not.' },
      { id: 'fridge', label: 'Refrigerated overnight in Cary-Blair', rank: 'ok', note: 'Tolerated in transport medium, though the yield for Shigella in particular still falls with delay.' },
      { id: 'bench', label: 'Unpreserved, room temperature overnight', rank: 'bad', note: 'Faecal flora overgrow the pathogen, and Shigella is the first to be lost.' },
    ],
  },
];

/** A body map: the picked site is ringed. Picking itself is done with the buttons beside it. */
function BodyMap({ sites, pick }: { sites: SiteOpt[]; pick: string | null }) {
  return (
    <svg viewBox="0 0 200 300" className="h-auto w-full" role="img" aria-label="Body map of the candidate collection sites">
      <title>Candidate collection sites</title>
      <g className="text-muted-foreground" fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.4}>
        <circle cx={100} cy={32} r={18} />
        <path d="M100 50 L100 62 M78 70 Q100 62 122 70 L128 150 Q100 158 72 150 Z" />
        <path d="M78 72 L56 86 L46 140 M122 72 L144 86 L154 140" />
        <path d="M84 156 L80 240 L78 282 M116 156 L120 240 L122 282" />
      </g>
      {sites.map((s) => {
        const on = pick === s.id;
        return (
          <g key={s.id}>
            <circle cx={s.x} cy={s.y} r={on ? 7 : 4.5} fill={on ? 'hsl(205 70% 45%)' : 'hsl(205 60% 50% / .45)'} stroke="hsl(205 70% 35%)" strokeWidth={on ? 2 : 1} />
            {on && <circle cx={s.x} cy={s.y} r={12} fill="none" stroke="hsl(205 70% 45%)" strokeWidth={1.2} strokeDasharray="3 2" />}
          </g>
        );
      })}
    </svg>
  );
}

function SpecimenPicker() {
  const [sc, setSc] = useState(0);
  const [site, setSite] = useState<string | null>(null);
  const [cont, setCont] = useState<string | null>(null);
  const [trans, setTrans] = useState<string | null>(null);
  const s = SCENARIOS[sc];
  const reset = (i: number) => { setSc(i); setSite(null); setCont(null); setTrans(null); };

  const pSite = s.sites.find((o) => o.id === site) ?? null;
  const pCont = s.containers.find((o) => o.id === cont) ?? null;
  const pTrans = s.transports.find((o) => o.id === trans) ?? null;
  const complete = !!(pSite && pCont && pTrans);
  const overall: Rank = complete ? worst([pSite!.rank, pCont!.rank, pTrans!.rank]) : 'best';

  return (
    <Frame id="specimen-picker" title="Specimen picker" sub="A clinical question, a body map, and the three choices that decide the result" src={['fo-asm-idsa-2018', 'fo-smi-b41', 'fo-smi-b27', 'fo-smi-b14']}>
      <Segmented
        label="Clinical scenario"
        value={String(sc)}
        onChange={(v) => reset(Number(v))}
        options={SCENARIOS.map((x, i) => ({ v: String(i), l: x.tab }))}
      />
      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
        <div className="font-semibold">{s.who}</div>
        <div className="mt-0.5 text-muted-foreground">{s.question}</div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[140px_1fr]">
        <div className="mx-auto w-full max-w-[140px]"><BodyMap sites={s.sites} pick={site} /></div>
        <div className="min-w-0 space-y-3">
          <div>
            <div className="mb-1 text-sm font-medium">1. Specimen</div>
            <Opts options={s.sites} value={site} onPick={setSite} name="Specimen" />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium">2. Container</div>
            <Opts options={s.containers} value={cont} onPick={setCont} name="Container" />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium">3. Transport</div>
            <Opts options={s.transports} value={trans} onPick={setTrans} name="Transport" />
          </div>
        </div>
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        {complete ? (
          <>
            <Verdict
              tone={RANK_TONE[overall]}
              title={overall === 'best' ? 'Correct chain: the laboratory can answer the question asked' : overall === 'ok' ? 'Workable chain, with a limitation to report' : 'This chain would be rejected, or reported with a caveat'}
            >
              The weakest of the three choices decides the result. A perfect specimen in the wrong container, or the right container left out overnight, gives the same wrong answer.
            </Verdict>
            <PickRow heading="Specimen" label={pSite!.label} rank={pSite!.rank} note={pSite!.note} />
            <PickRow heading="Container" label={pCont!.label} rank={pCont!.rank} note={pCont!.note} />
            <PickRow heading="Transport" label={pTrans!.label} rank={pTrans!.rank} note={pTrans!.note} />
            <div className="rounded-xl border p-3 text-sm">
              <div className="font-semibold">What the laboratory needs, and what it will say</div>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                <li><b>Volume:</b> {s.volume}</li>
                <li><b>Container or medium:</b> {s.medium}</li>
                <li><b>Time and temperature:</b> {s.limit}</li>
                <li><b>Report comment:</b> {s.comment}</li>
              </ul>
            </div>
            <Button variant="outline" onClick={() => reset(sc)}>Clear the picks</Button>
          </>
        ) : (
          <div className="rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">Pick a specimen, a container and a transport. The map rings the site you choose, and the ranking appears here.</div>
        )}
      </div>
    </Frame>
  );
}

/* ───────────────────────── 2. reject-engine ───────────────────────── */

type ContainerKind = 'sterile' | 'boric' | 'dryswab' | 'swabgel' | 'formalin' | 'foley';
type SpecKind = 'urine' | 'csf' | 'sputum' | 'tissue' | 'stool';

const CONTAINER_LABEL: Record<ContainerKind, string> = {
  sterile: 'sterile universal or leak-proof pot',
  boric: 'boric acid urine container',
  dryswab: 'dry swab with no medium',
  swabgel: 'flocked swab in Amies gel',
  formalin: 'formalin-fixed container',
  foley: 'Foley catheter tip',
};

interface RejectCall { rank: Rank; rule: string; action: string; wording: string }

/** The rules an acceptance policy fires, in the order they are applied. */
function rejectCall(o: {
  spec: SpecKind; container: ContainerKind; labelled: boolean; oneBag: boolean;
  leaking: boolean; hours: number; fridge: boolean; volumeOk: boolean; duplicate: boolean; day: number;
}): RejectCall {
  const critical = o.spec === 'csf' || o.spec === 'tissue';
  if (!o.labelled) return { rank: 'bad', rule: 'Minimum patient identifiers not met', action: 'Decline and request a repeat. Nothing in the policy outranks identification: a result filed to the wrong patient is worse than no result at all.', wording: 'Specimen declined: patient identification incomplete. Please repeat.' };
  if (o.oneBag) return { rank: 'bad', rule: 'Several patients\u2019 specimens in one transport bag', action: 'Reject the set: the specimens can no longer be matched to their requests with confidence. Telephone the ward and explain why everything is being repeated.', wording: 'Specimens declined: multiple patients\u2019 samples received in one transport bag.' };
  if (o.leaking) return { rank: 'bad', rule: 'Leaking or externally contaminated container', action: 'Decline: it is an exposure risk to everyone handling it and the contents can no longer be trusted. Decontaminate, dispose, and ask for a repeat.', wording: 'Specimen declined: container leaking on receipt.' };
  if (o.container === 'formalin') return { rank: 'bad', rule: 'Formalin-fixed material received for culture', action: 'Decline the culture. If the request also asks for parasites or histology, do that part and say clearly which request cannot be met.', wording: 'Culture not performed: specimen received in formalin. Parasitological examination can be performed on this container.' };
  if (o.container === 'foley') return { rank: 'bad', rule: 'Catheter tip submitted for culture', action: 'Decline: a Foley tip grows what colonised the catheter and has no established relationship with urinary infection. Ask for a catheter specimen of urine instead.', wording: 'Catheter tips are not cultured. Please send a catheter specimen of urine.' };
  if (o.container === 'dryswab') return { rank: 'bad', rule: 'Dry swab without transport medium', action: 'Decline where a repeat is possible: the organisms dry out and the anaerobes are lost first. Where the site cannot be resampled, process with a caveat instead.', wording: 'Dry swab received without transport medium; anaerobes cannot be excluded.' };
  if (o.spec === 'urine' && o.container !== 'boric' && o.container !== 'sterile') return { rank: 'bad', rule: 'Container unsuitable for a quantitative urine culture', action: 'Decline and ask for a sterile or boric acid container: a colony count needs a container that neither inhibits the organisms nor feeds them.', wording: 'Specimen declined: container unsuitable for quantitative urine culture.' };
  if (o.spec === 'stool' && o.day > 3) return { rank: 'bad', rule: 'Three-day rule: stool culture or parasitology after hospital day 3', action: 'Decline and suggest testing for Clostridioides difficile. Keep a bypass for age 65 or over, neutropenia and HIV infection, and for a telephoned override.', wording: 'Stool culture not performed: diarrhoea beginning after hospital day 3. Testing for Clostridioides difficile is advised.' };
  if (o.duplicate) return { rank: 'bad', rule: 'Duplicate request within 24 h', action: 'Decline the repeat and point to the pending result: a second specimen taken inside the incubation period of the first answers nothing and consumes a workup.', wording: 'Duplicate request: a specimen from this site is already in progress.' };
  if (o.spec === 'csf' && o.fridge) return { rank: 'ok', rule: 'Cerebrospinal fluid refrigerated before microscopy and culture', action: 'Process it, because this specimen cannot be retaken, but telephone the requester and report that refrigeration may have reduced the recovery of fastidious organisms.', wording: 'Specimen refrigerated before culture; a negative culture does not exclude a fastidious organism.' };
  const limit = o.spec === 'urine' ? (o.container === 'boric' ? 96 : o.fridge ? 48 : 4) : o.spec === 'csf' ? 2 : o.fridge ? 24 : 4;
  if (o.hours > limit) {
    return critical
      ? { rank: 'ok', rule: `Outside the transport limit: ${o.hours} h against ${limit} h`, action: 'Irreplaceable or clinically critical specimen: process it and add a report comment rather than rejecting it. Telephone the requester so the limitation is known before anyone acts on the result.', wording: 'Specimen did not meet transport criteria; interpret with caution.' }
      : { rank: 'ok', rule: `Outside the transport limit: ${o.hours} h against ${limit} h`, action: 'A late or wrongly transported specimen that meets every other mandatory requirement is analysed with a comment. Say so on the report, and ask for a properly transported repeat if the result will drive treatment.', wording: 'Specimen received outside the recommended transport time; counts and recovery may be affected.' };
  }
  if (!o.volumeOk) return { rank: 'ok', rule: 'Insufficient volume for the tests requested', action: 'A registered scientist reviews the specimen and decides which tests can be done, with a comment added for each that cannot. Telephone if the test being dropped is the one the clinical question needed.', wording: 'Insufficient sample for all requested tests; tests not performed are listed on this report.' };
  return { rank: 'best', rule: 'Meets the acceptance criteria', action: 'Accession and process. Record the collection time, the container and the condition on receipt: the audit trail is what makes a later query answerable.', wording: 'No report comment needed.' };
}

function RejectEngine() {
  const [spec, setSpec] = useState<SpecKind>('urine');
  const [container, setContainer] = useState<ContainerKind>('sterile');
  const [labelled, setLabelled] = useState(true);
  const [oneBag, setOneBag] = useState(false);
  const [leaking, setLeaking] = useState(false);
  const [hours, setHours] = useState(3);
  const [fridge, setFridge] = useState(false);
  const [volumeOk, setVolumeOk] = useState(true);
  const [duplicate, setDuplicate] = useState(false);
  const [day, setDay] = useState(1);

  const call = rejectCall({ spec, container, labelled, oneBag, leaking, hours, fridge, volumeOk, duplicate, day });
  const preset = (p: 'clean' | 'late' | 'unlabelled' | 'csf') => {
    setOneBag(false); setLeaking(false); setDuplicate(false); setDay(1);
    if (p === 'clean') { setSpec('urine'); setContainer('boric'); setLabelled(true); setHours(6); setFridge(false); setVolumeOk(true); }
    if (p === 'late') { setSpec('urine'); setContainer('sterile'); setLabelled(true); setHours(17); setFridge(false); setVolumeOk(true); }
    if (p === 'unlabelled') { setSpec('sputum'); setContainer('sterile'); setLabelled(false); setHours(2); setFridge(false); setVolumeOk(true); }
    if (p === 'csf') { setSpec('csf'); setContainer('sterile'); setLabelled(true); setHours(9); setFridge(true); setVolumeOk(false); }
  };

  return (
    <Frame id="reject-engine" title="Acceptance and rejection engine" sub="The request, the container and the clock: accept, accept with a comment, or reject" src={['fo-alderhey-sap', 'fo-smi-b41', 'fo-nikolic-2017']}>
      <div className="flex flex-wrap gap-1.5">
        <Button variant="soft" onClick={() => preset('clean')}>Urine in boric acid, 6 h</Button>
        <Button variant="soft" onClick={() => preset('late')}>Plain urine, 17 h</Button>
        <Button variant="soft" onClick={() => preset('unlabelled')}>Unlabelled sputum</Button>
        <Button variant="soft" onClick={() => preset('csf')}>Refrigerated CSF, low volume</Button>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Segmented label="Specimen" value={spec} onChange={setSpec} options={[{ v: 'urine', l: 'Urine' }, { v: 'csf', l: 'CSF' }, { v: 'sputum', l: 'Sputum' }, { v: 'tissue', l: 'Tissue' }, { v: 'stool', l: 'Stool' }]} />
          <Segmented label="Container" value={container} onChange={setContainer} options={[{ v: 'sterile', l: 'Sterile pot' }, { v: 'boric', l: 'Boric acid' }, { v: 'swabgel', l: 'Swab in gel' }, { v: 'dryswab', l: 'Dry swab' }, { v: 'formalin', l: 'Formalin' }, { v: 'foley', l: 'Foley tip' }]} />
          <Slider label="Hours since collection" value={hours} min={0} max={48} step={1} unit=" h" onChange={setHours} accent="hsl(205 70% 50%)" hint="The limit depends on the specimen and the preservative." />
          <Slider label="Hospital day at collection" value={day} min={1} max={10} step={1} onChange={setDay} accent="hsl(205 70% 50%)" hint="Stool culture and parasitology lose their value after day 3." />
        </div>
        <div className="space-y-2">
          <Toggle label="Patient identifiers complete" on={labelled} onChange={setLabelled} hint="Name, identifier, site, and collection date and time." />
          <Toggle label="Enough volume for every test requested" on={volumeOk} onChange={setVolumeOk} />
          <Toggle label="Refrigerated during transport" on={fridge} onChange={setFridge} />
          <Toggle label="Container leaking or contaminated outside" on={leaking} onChange={setLeaking} />
          <Toggle label="Several patients in one transport bag" on={oneBag} onChange={setOneBag} />
          <Toggle label="Duplicate request within 24 h" on={duplicate} onChange={setDuplicate} />
        </div>
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={RANK_TONE[call.rank]} title={call.rank === 'best' ? 'Accept and process' : call.rank === 'ok' ? 'Accept with a report comment' : 'Reject, and telephone'}>
          <b>Rule that fired:</b> {call.rule}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm">
          <div className="font-semibold">What the bench does</div>
          <p className="mt-0.5 text-muted-foreground">{call.action}</p>
          <div className="mt-2 rounded-lg bg-muted/60 p-2 font-mono text-xs">{call.wording}</div>
          <p className="mt-2 text-xs text-muted-foreground">This request carries a {CONTAINER_LABEL[container]}. Irreplaceable specimens - cerebrospinal fluid, bone marrow, fluid from an invasive procedure, post-mortem material, a sterile-site culture taken after antibiotics - are processed with a caveat rather than rejected, which is why the same fault gives a different answer for cerebrospinal fluid and tissue than for urine.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. blood-volume ───────────────────────── */

function BloodVolume() {
  const [kg, setKg] = useState(10);
  const [neonate, setNeonate] = useState(false);
  const [drawn, setDrawn] = useState(6);
  const [load, setLoad] = useState(1);

  const band = kelloggBand(kg);
  const tbv = totalBloodVolume(kg, neonate);
  const share = sharePct(drawn, kg, neonate);
  const ideal = detectProb(load, band.ml);
  const actual = detectProb(load, Math.min(drawn, band.ml));
  const lost = Math.max(0, ideal - actual);
  const fill = Math.max(0, Math.min(1, drawn / Math.max(0.5, band.ml)));

  return (
    <Frame id="blood-volume" title="Blood culture volume by weight" sub="How much to draw, what share of the circulation it costs, and the yield given away by underfilling" src={['fo-kellogg-2000', 'fo-cdc-bc-collect', 'fo-smi-s12', 'fo-huber-2020']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Weight" value={kg} min={0.5} max={70} step={0.1} unit=" kg" onChange={(v) => { setKg(v); setDrawn(Math.min(drawn, kelloggBand(v).ml)); }} accent="hsl(205 70% 50%)" />
          <Toggle label="Neonate: blood volume 100 mL/kg" on={neonate} onChange={setNeonate} hint="Older infants and children: about 80 mL/kg." />
          <Slider label="Volume actually drawn" value={Math.min(drawn, band.ml)} min={0.2} max={Math.max(1, band.ml)} step={0.1} unit=" mL" onChange={setDrawn} accent="hsl(355 70% 50%)" hint={`Target for this weight band: ${band.ml} mL in total.`} />
          <Slider label="Organisms in the blood" value={load} min={0.2} max={20} step={0.2} unit=" CFU/mL" onChange={setLoad} accent="hsl(265 60% 55%)" hint="60.3% of paediatric septic episodes were at 10 CFU/mL or below, and 23.1% at 1 CFU/mL or below." />
        </div>
        <div className="min-w-0">
          <svg viewBox="0 0 220 150" className="h-auto w-full" role="img" aria-label={`Syringe and bottle filled to ${Math.min(drawn, band.ml).toFixed(1)} millilitres of a ${band.ml} millilitre target`}>
            <title>Culture bottle fill against the weight-band target</title>
            <g className="text-muted-foreground" stroke="currentColor" strokeOpacity={0.6} fill="none" strokeWidth={1.3}>
              <rect x={14} y={30} width={74} height={20} rx={3} />
              <path d="M88 40 L104 40 M14 34 L4 34 L4 46 L14 46" />
            </g>
            <rect x={15} y={31} width={Math.max(1, 72 * fill)} height={18} rx={2} fill="hsl(355 65% 50% / .75)" />
            <text x={14} y={24} fontSize={8} fill="currentColor" className="text-muted-foreground">{Math.min(drawn, band.ml).toFixed(1)} mL drawn</text>
            <g transform="translate(132 18)">
              <clipPath id="fo-bottle-clip"><path d="M14 0 h22 v10 q0 4 6 8 v76 a10 10 0 0 1 -10 10 h-14 a10 10 0 0 1 -10 -10 v-76 q6 -4 6 -8 z" /></clipPath>
              <path d="M14 0 h22 v10 q0 4 6 8 v76 a10 10 0 0 1 -10 10 h-14 a10 10 0 0 1 -10 -10 v-76 q6 -4 6 -8 z" fill="hsl(205 40% 60% / .12)" stroke="currentColor" strokeOpacity={0.6} strokeWidth={1.3} className="text-muted-foreground" />
              <g clipPath="url(#fo-bottle-clip)"><rect x={0} y={104 - 86 * fill} width={50} height={130} fill="hsl(355 65% 50% / .55)" /></g>
              <line x1={2} x2={48} y1={18} y2={18} stroke="hsl(205 70% 45%)" strokeDasharray="3 2" strokeWidth={1.2} />
              <text x={-128} y={21} fontSize={7.5} fill="hsl(205 70% 45%)" textAnchor="start">band target {band.ml} mL</text>
              <text x={-10} y={118} fontSize={8} fill="currentColor" className="text-muted-foreground">{band.bottles}</text>
            </g>
          </svg>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Weight band" value={band.label} />
        <Stat label="Total blood volume" value={`${Math.round(tbv)} mL`} />
        <Stat label="Share drawn" value={`${share.toFixed(2)}%`} tone={share > band.maxSharePct ? 'hsl(355 70% 45%)' : undefined} />
        <Stat label="Chance of a positive bottle" value={`${(actual * 100).toFixed(1)}%`} />
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict
          tone={share > band.maxSharePct ? 'stop' : drawn < band.ml * 0.8 ? 'warn' : 'ok'}
          title={share > band.maxSharePct ? `Above the ${band.maxSharePct}% ceiling for this weight band` : drawn < band.ml * 0.8 ? 'Underfilled: yield is being given away' : 'Volume and share are both acceptable'}
        >
          At {load.toFixed(1)} CFU/mL, {band.ml} mL catches an organism {(ideal * 100).toFixed(1)}% of the time and {Math.min(drawn, band.ml).toFixed(1)} mL catches it {(actual * 100).toFixed(1)}% of the time{lost > 0.005 ? `: ${(lost * 100).toFixed(1)} percentage points of yield lost to underfilling.` : ', so no meaningful yield is lost.'}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm text-muted-foreground">
          <b className="text-foreground">Where these numbers come from.</b> Adults: 10 mL per bottle, a set of 20-30 mL, and 40-60 mL in total across two to four sets, because the volume collected and not the timing is the critical variable. Children: reliable detection needed up to 4 to 4.5% of total blood volume, since 60.3% of paediatric septic episodes carried 10 CFU/mL or less. UK guidance instead caps a paediatric draw at 1% of total blood volume, {(tbv * 0.01).toFixed(1)} mL at this weight, so protocols differ and the ceiling your laboratory uses is the one to follow.
        </div>
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[360px] text-left text-xs">
          <caption className="sr-only">Blood culture volume by weight band</caption>
          <thead className="text-muted-foreground"><tr><th scope="col" className="py-1">Weight</th><th scope="col">Total volume</th><th scope="col">Max share</th><th scope="col">Bottles</th></tr></thead>
          <tbody>
            {KELLOGG_BANDS.map((b) => (
              <tr key={b.id} className={b.id === band.id ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                <td className="py-0.5">{b.label}</td><td>{b.ml} mL</td><td>{b.maxSharePct}%</td><td>{b.bottles}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 4. sputum-quality ───────────────────────── */

/** One low-power Gram film field: squamous cells as large pale plates, neutrophils as small lobed cells. */
function SputumField({ squamous, polys, seed }: { squamous: number; polys: number; seed: number }) {
  const sq: ReactElement[] = [];
  for (let i = 0; i < Math.min(40, squamous); i++) {
    const x = 22 + rnd(seed + i * 3) * 196;
    const y = 20 + rnd(seed + i * 7 + 11) * 96;
    const r = 13 + rnd(seed + i + 31) * 4;
    sq.push(
      <g key={`s${i}`}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.78} fill="hsl(300 35% 60% / .20)" stroke="hsl(300 35% 50% / .55)" strokeWidth={0.9} />
        <circle cx={x} cy={y} r={2.4} fill="hsl(300 40% 45% / .6)" />
      </g>,
    );
  }
  const pm: ReactElement[] = [];
  for (let i = 0; i < Math.min(90, polys); i++) {
    const x = 16 + rnd(seed + 500 + i * 5) * 208;
    const y = 16 + rnd(seed + 900 + i * 11) * 104;
    pm.push(
      <g key={`p${i}`}>
        <circle cx={x} cy={y} r={4.2} fill="hsl(210 45% 55% / .28)" stroke="hsl(210 50% 40% / .8)" strokeWidth={0.8} />
        <circle cx={x - 1.4} cy={y - 1} r={1.3} fill="hsl(275 45% 40% / .85)" />
        <circle cx={x + 1.5} cy={y + 1.1} r={1.3} fill="hsl(275 45% 40% / .85)" />
        <circle cx={x + 0.2} cy={y - 1.8} r={1.1} fill="hsl(275 45% 40% / .85)" />
      </g>,
    );
  }
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full rounded-xl" role="img" aria-label={`Gram film field with ${squamous} squamous epithelial cells and ${polys} neutrophils`}>
      <title>Gram film at x100: one low-power field</title>
      <rect x={0} y={0} width={240} height={140} rx={10} fill="hsl(25 30% 70% / .18)" />
      {sq}{pm}
      <g fontSize={7.5} className="text-muted-foreground" fill="currentColor">
        <rect x={150} y={122} width={34} height={3} fill="currentColor" opacity={0.7} />
        <text x={188} y={127}>50 µm</text>
        <text x={8} y={134}>large pale plates: squamous cells. Small lobed cells: neutrophils.</text>
      </g>
    </svg>
  );
}

function SputumQuality() {
  const [squamous, setSquamous] = useState(8);
  const [polys, setPolys] = useState(30);
  const [host, setHost] = useState(false);
  const [seed, setSeed] = useState(4);

  const ratio = sputumRatio(squamous, polys);
  const grade = sputumGrade(squamous, polys, host);
  const v = SPUTUM_VERDICT[grade];

  return (
    <Frame id="sputum-quality" title="Sputum quality: count the field, make the call" sub="Squamous cells and neutrophils per low-power field, the ratio, and the accept-or-reject decision" src={['fo-smi-b57', 'fo-martin-1978']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Squamous epithelial cells per low-power field" value={squamous} min={0} max={40} step={1} onChange={setSquamous} accent="hsl(300 50% 50%)" hint="Fewer than 10 per field marked an acceptable specimen in the original screening study." />
          <Slider label="Neutrophils per low-power field" value={polys} min={0} max={90} step={1} onChange={setPolys} accent="hsl(210 60% 50%)" hint="Polymorph counts used on their own over-rejected valid specimens." />
          <Toggle label="Immunocompromised, neutropenic or intubated" on={host} onChange={setHost} hint="These specimens are not rejected on quality." />
          <div className="flex flex-wrap gap-1.5">
            <Button variant="soft" onClick={() => { setSquamous(8); setPolys(30); setHost(false); setSeed(4); }}>Good specimen</Button>
            <Button variant="soft" onClick={() => { setSquamous(25); setPolys(15); setHost(false); setSeed(9); }}>Salivary</Button>
            <Button variant="soft" onClick={() => { setSquamous(25); setPolys(15); setHost(true); setSeed(9); }}>Salivary, neutropenic</Button>
            <Button variant="outline" onClick={() => setSeed((s) => (s % 97) + 7)}>Redraw field</Button>
          </div>
        </div>
        <div className="min-w-0"><SputumField squamous={squamous} polys={polys} seed={seed} /></div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="White cells : squamous" value={`${ratio.toFixed(2)} : 1`} tone={ratio < 2 ? 'hsl(355 70% 45%)' : 'hsl(150 60% 32%)'} />
        <Stat label="Squamous per field" value={squamous} tone={squamous >= 10 ? 'hsl(35 85% 38%)' : undefined} />
        <Stat label="Grade" value={`${grade} of 2`} />
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={v.tone} title={v.title}>
          {grade === 0
            ? 'A ratio below 2:1 white cells to squamous cells may be rejected as salivary before homogenisation, and the rejection is telephoned to the requester immediately.'
            : host
              ? 'Specimens from immunocompromised, neutropenic or intubated patients are not rejected on quality: process it, and let the quality comment carry the limitation.'
              : 'Enough neutrophils and few enough squamous cells: this film represents lower respiratory tract material.'}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm">
          <div className="font-semibold">Report wording</div>
          <div className="mt-1 rounded-lg bg-muted/60 p-2 font-mono text-xs">{v.report}</div>
          <p className="mt-2 text-xs text-muted-foreground">Read at x100 on a Gram film, before homogenisation. The ratio rather than the neutrophil count alone makes the call: a differential system using both cell types salvaged specimens that a polymorph-only rule had rejected.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 5. bench-timeline ───────────────────────── */

const KIND_HUE: Record<'pre' | 'lab' | 'report', number> = { pre: 20, lab: 200, report: 150 };
const KIND_WORD: Record<'pre' | 'lab' | 'report', string> = { pre: 'pre-analytical', lab: 'laboratory', report: 'report' };

function GanttRow({ routeIndex, maxHours, onPick, picked }: { routeIndex: number; maxHours: number; onPick: (i: number | null) => void; picked: number | null }) {
  const route = TAT_ROUTES[routeIndex];
  const cum = routeCum(route);
  const W = 320;
  const rowH = 17;
  const H = route.steps.length * rowH + 26;
  const sx = (h: number) => 4 + (h / Math.max(1, maxHours)) * (W - 10);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Timeline for ${route.name}, ${routeHours(route)} hours in total`}>
      <title>{`${route.name}: collection to final report`}</title>
      <g className="text-muted-foreground" fontSize={7} fill="currentColor">
        {[0, 12, 24, 36, 48, 60, 72].filter((h) => h <= maxHours).map((h) => (
          <g key={h}>
            <line x1={sx(h)} x2={sx(h)} y1={10} y2={H - 16} stroke="currentColor" strokeOpacity={0.15} />
            <text x={sx(h)} y={H - 6} textAnchor="middle">{h} h</text>
          </g>
        ))}
      </g>
      {route.steps.map((st, i) => {
        const x0 = sx(i === 0 ? 0 : cum[i - 1]);
        const x1 = sx(cum[i]);
        const y = 12 + i * rowH;
        const on = picked === i;
        return (
          <g
            key={st.label}
            role="button"
            tabIndex={0}
            aria-label={`${st.label}, ${st.hours} hours`}
            onPointerDown={() => onPick(on ? null : i)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(on ? null : i); } }}
            style={{ cursor: 'pointer' }}
          >
            <rect x={4} y={y} width={W - 10} height={rowH - 3} fill={on ? 'hsl(205 60% 50% / .08)' : 'transparent'} />
            <rect x={x0} y={y + 1} width={Math.max(2.5, x1 - x0)} height={rowH - 6} rx={2.5} fill={`hsl(${KIND_HUE[st.kind]} 65% 48% / ${on ? '.95' : '.75'})`} />
            {st.kind === 'report' && <circle cx={x1} cy={y + (rowH - 4) / 2} r={3.2} fill="hsl(150 70% 30%)" stroke="white" strokeWidth={0.8} />}
            <text x={x1 + 6} y={y + rowH - 6} fontSize={7} fill="currentColor" className="text-muted-foreground">{st.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function BenchTimeline() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(1);
  const [compare, setCompare] = useState(true);
  const [pickA, setPickA] = useState<number | null>(null);
  const [pickB, setPickB] = useState<number | null>(null);

  const rA = TAT_ROUTES[a];
  const rB = TAT_ROUTES[b];
  const maxHours = Math.max(routeHours(rA), compare ? routeHours(rB) : 0);
  const stepA = pickA === null ? null : rA.steps[pickA];
  const stepB = pickB === null ? null : rB.steps[pickB];
  const gain = routeHours(rA) - routeHours(rB);
  const callGain = firstCallHour(rA) - firstCallHour(rB);

  return (
    <Frame id="bench-timeline" title="Collection to report: the timeline" sub="Where every hour goes, which hours are biology, and what a rapid method actually cuts" src={['fo-smi-s12', 'fo-smi-b41', 'fo-peri-2022', 'fo-cfr-1291']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Segmented label="Route" value={String(a)} onChange={(v) => { setA(Number(v)); setPickA(null); }} options={TAT_ROUTES.map((r, i) => ({ v: String(i), l: r.id === 'bc-classic' ? 'Blood, classic' : r.id === 'bc-rapid' ? 'Blood, rapid' : r.id === 'urine' ? 'Urine' : 'CSF' }))} />
        {compare && <Segmented label="Compare with" value={String(b)} onChange={(v) => { setB(Number(v)); setPickB(null); }} options={TAT_ROUTES.map((r, i) => ({ v: String(i), l: r.id === 'bc-classic' ? 'Blood, classic' : r.id === 'bc-rapid' ? 'Blood, rapid' : r.id === 'urine' ? 'Urine' : 'CSF' }))} />}
      </div>
      <div className="mt-2"><Toggle label="Compare two routes side by side" on={compare} onChange={setCompare} hint="Tap any bar to read what happens in that step." /></div>

      <div className="mt-3 space-y-3">
        <div className="rounded-xl border p-2">
          <div className="text-sm font-semibold">{rA.name} <span className="font-normal text-muted-foreground">- {rA.sub}</span></div>
          <GanttRow routeIndex={a} maxHours={maxHours} onPick={setPickA} picked={pickA} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Stat label="First result to the clinician" value={`${firstCallHour(rA)} h`} />
            <Stat label="Final report" value={`${routeHours(rA)} h`} />
            <Stat label="Pre-analytical share" value={`${Math.round((rA.steps.filter((s) => s.kind === 'pre').reduce((t, s) => t + s.hours, 0) / routeHours(rA)) * 100)}%`} />
          </div>
          {stepA && (
            <div className="mt-2 rounded-lg bg-muted/60 p-2 text-sm" aria-live="polite">
              <b>{stepA.label}</b> <span className="text-xs uppercase tracking-wide text-muted-foreground">{stepA.hours} h, {KIND_WORD[stepA.kind]}</span>
              <div className="mt-0.5 text-muted-foreground">{stepA.note}</div>
            </div>
          )}
        </div>
        {compare && (
          <div className="rounded-xl border p-2">
            <div className="text-sm font-semibold">{rB.name} <span className="font-normal text-muted-foreground">- {rB.sub}</span></div>
            <GanttRow routeIndex={b} maxHours={maxHours} onPick={setPickB} picked={pickB} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Stat label="First result to the clinician" value={`${firstCallHour(rB)} h`} />
              <Stat label="Final report" value={`${routeHours(rB)} h`} />
              <Stat label="Pre-analytical share" value={`${Math.round((rB.steps.filter((s) => s.kind === 'pre').reduce((t, s) => t + s.hours, 0) / routeHours(rB)) * 100)}%`} />
            </div>
            {stepB && (
              <div className="mt-2 rounded-lg bg-muted/60 p-2 text-sm" aria-live="polite">
                <b>{stepB.label}</b> <span className="text-xs uppercase tracking-wide text-muted-foreground">{stepB.hours} h, {KIND_WORD[stepB.kind]}</span>
                <div className="mt-0.5 text-muted-foreground">{stepB.note}</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
        {(['pre', 'lab', 'report'] as const).map((k) => (
          <span key={k} className="flex items-center gap-1"><span className="inline-block h-2.5 w-4 rounded" style={{ background: `hsl(${KIND_HUE[k]} 65% 48%)` }} />{KIND_WORD[k]}</span>
        ))}
        <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: 'hsl(150 70% 30%)' }} />a result reaches the clinician</span>
      </div>

      {compare && a !== b && (
        <div className="mt-3" aria-live="polite">
          <Verdict tone={callGain > 0 ? 'ok' : callGain < 0 ? 'warn' : 'info'} title={callGain > 0 ? `${rB.name} reaches the clinician ${callGain} h sooner` : callGain < 0 ? `${rA.name} reaches the clinician ${-callGain} h sooner` : 'Both routes reach the clinician at the same hour'}>
            Final reports differ by {Math.abs(gain)} h. What no route changes is the pre-analytical block: the hours before the specimen is loaded or plated belong to collection and transport, and no instrument recovers them.
          </Verdict>
        </div>
      )}
    </Frame>
  );
}

/* ───────────────────────── 6. streak-lab ───────────────────────── */

/** Four-quadrant streak plate. Colonies are drawn along the streak lines of each quadrant, to the count. */
function StreakPlate({ counts, flames }: { counts: number[]; flames: number }) {
  const cx = 110; const cy = 110; const R = 96;
  const quadPaths = [
    'M110 110 L110 14 A96 96 0 0 1 206 110 Z',
    'M110 110 L206 110 A96 96 0 0 1 110 206 Z',
    'M110 110 L110 206 A96 96 0 0 1 14 110 Z',
    'M110 110 L14 110 A96 96 0 0 1 110 14 Z',
  ];
  const marks: ReactElement[] = [];
  counts.forEach((n, q) => {
    const drawn = Math.max(0, Math.min(44, Math.round(n >= 1 ? Math.min(44, n) : 0)));
    const a0 = (-Math.PI / 2) + q * (Math.PI / 2) + 0.12;
    const a1 = a0 + (Math.PI / 2) - 0.24;
    const confluent = n > 3000;
    for (let i = 0; i < drawn; i++) {
      const t = drawn === 1 ? 0.5 : i / (drawn - 1);
      const a = a0 + t * (a1 - a0) + (rnd(q * 50 + i) - 0.5) * 0.22;
      const rr = 26 + rnd(q * 90 + i * 3) * (R - 36);
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      marks.push(<circle key={`c${q}-${i}`} cx={x} cy={y} r={2.6} fill="hsl(45 60% 60%)" stroke="hsl(35 45% 40%)" strokeWidth={0.6} />);
    }
    if (confluent) marks.push(<path key={`lawn${q}`} d={quadPaths[q]} fill="hsl(45 55% 60% / .75)" />);
  });
  const streaks: ReactElement[] = [];
  for (let q = 0; q < 4; q++) {
    const a0 = (-Math.PI / 2) + q * (Math.PI / 2) + 0.1;
    const a1 = a0 + (Math.PI / 2) - 0.2;
    for (let k = 0; k < 4; k++) {
      const rr = 30 + k * 16;
      const x0 = cx + Math.cos(a0) * rr; const y0 = cy + Math.sin(a0) * rr;
      const x1 = cx + Math.cos(a1) * (rr + 8); const y1 = cy + Math.sin(a1) * (rr + 8);
      streaks.push(<path key={`s${q}-${k}`} d={`M${x0.toFixed(1)},${y0.toFixed(1)} Q${cx},${cy} ${x1.toFixed(1)},${y1.toFixed(1)}`} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />);
    }
  }
  return (
    <svg viewBox="0 0 220 230" className="h-auto w-full" role="img" aria-label={`Four-quadrant streak plate: ${counts.map((n, i) => `quadrant ${i + 1} about ${Math.round(n)} organisms`).join(', ')}`}>
      <title>Quadrant streak with the colonies each quadrant yields</title>
      <circle cx={cx} cy={cy} r={R + 6} fill="hsl(0 0% 50% / .08)" stroke="currentColor" strokeOpacity={0.3} />
      <circle cx={cx} cy={cy} r={R} fill="hsl(350 40% 55% / .13)" />
      <g className="text-muted-foreground">{streaks}</g>
      {marks}
      <g className="text-muted-foreground" fontSize={9} fill="currentColor">
        <text x={150} y={46}>1</text><text x={150} y={176}>2</text><text x={64} y={176}>3</text><text x={64} y={46}>4</text>
        <text x={6} y={222} fontSize={8}>{flames} flaming{flames === 1 ? '' : 's'}; each one carries about 1% forward, an unflamed loop about 10%.</text>
      </g>
    </svg>
  );
}

function StreakLab() {
  const [logIn, setLogIn] = useState(6);
  const [flames, setFlames] = useState(3);
  const inoculum = 10 ** logIn;
  const counts = streakCounts(inoculum, flames);
  const q4 = streakQuality(counts[3]);
  const best = counts.findIndex((n) => streakQuality(n) === 2);

  return (
    <Frame id="streak-lab" title="Quadrant streak laboratory" sub="Set the inoculum and the number of flamings, and watch the dilution work" src={['fo-smi-b41', 'fo-smi-b14']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Organisms in the inoculum (log10)" value={logIn} min={3} max={9} step={1} onChange={setLogIn} accent="hsl(200 70% 50%)" hint={`10^${logIn} organisms on the loop that touches quadrant 1.`} />
          <Slider label="Flamings between quadrants" value={flames} min={0} max={3} step={1} onChange={setFlames} accent="hsl(20 75% 50%)" hint="A flamed or fresh loop carries about 1% forward; an unflamed one about 10%." />
          <div className="flex flex-wrap gap-1.5">
            <Button variant="soft" onClick={() => { setLogIn(6); setFlames(3); }}>Textbook streak</Button>
            <Button variant="soft" onClick={() => { setLogIn(8); setFlames(0); }}>Never flamed</Button>
            <Button variant="soft" onClick={() => { setLogIn(3); setFlames(3); }}>Scanty specimen</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[260px] text-left text-xs">
              <caption className="sr-only">Organisms remaining in each quadrant</caption>
              <thead className="text-muted-foreground"><tr><th scope="col" className="py-1">Quadrant</th><th scope="col">Organisms</th><th scope="col">What you see</th></tr></thead>
              <tbody>
                {counts.map((n, i) => {
                  const g = streakQuality(n);
                  return (
                    <tr key={i} className={g === 2 ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}>
                      <td className="py-0.5">{i + 1}</td>
                      <td>{n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : n < 1 ? n.toFixed(2) : Math.round(n)}</td>
                      <td>{g === 2 ? 'countable single colonies' : n > 400 ? 'crowded to confluent' : 'too few to pick'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="min-w-0"><StreakPlate counts={counts} flames={flames} /></div>
      </div>
      <div className="mt-3" aria-live="polite">
        <Verdict
          tone={best >= 0 ? (q4 === 2 ? 'ok' : 'warn') : 'stop'}
          title={best < 0 ? 'No quadrant gives a workable colony' : q4 === 2 ? 'Single colonies in quadrant 4: the plate is workable' : `Single colonies appear in quadrant ${best + 1}, not quadrant 4`}
        >
          {best < 0
            ? counts[0] < 20
              ? 'The inoculum is too small: even quadrant 1 holds too few organisms to give a pickable colony. A scanty specimen needs a larger inoculum or an enrichment step, not a better streak.'
              : 'Every quadrant is crowded or confluent. Without flamings the carry-over is about a tenth per quadrant, so the plate grows as a lawn: identifiable growth, nothing pickable.'
            : `Identification and susceptibility are performed on a pure isolate, so the workup needs a quadrant holding roughly 20 to 400 organisms. Semiquantitative reporting reads straight off this plate: growth reaching quadrant ${counts.filter((n) => n >= 1).length} is reported as ${counts.filter((n) => n >= 1).length >= 4 ? 'heavy' : counts.filter((n) => n >= 1).length === 3 ? 'moderate' : counts.filter((n) => n >= 1).length === 2 ? 'light' : 'scanty'} growth.`}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 7. cfu-calc ───────────────────────── */

function CfuCalc() {
  const [loopId, setLoopId] = useState('l1');
  const [colonies, setColonies] = useState(68);
  const [dilution, setDilution] = useState(1);
  const [route, setRoute] = useState<'clean' | 'catheter' | 'spa'>('clean');

  const loop = LOOPS.find((l) => l.id === loopId) ?? LOOPS[0];
  const cfu = cfuPerMl(colonies, loop.ml, dilution);
  const band = urineBand(cfu, route);
  const drawn = Math.min(70, colonies);

  const marks: ReactElement[] = [];
  for (let i = 0; i < drawn; i++) {
    const a = rnd(i * 7 + 3) * Math.PI * 2;
    const rr = Math.sqrt(rnd(i * 13 + 5)) * 62;
    marks.push(<circle key={i} cx={78 + Math.cos(a) * rr} cy={78 + Math.sin(a) * rr} r={2.4} fill="hsl(195 55% 55%)" stroke="hsl(195 45% 35%)" strokeWidth={0.6} />);
  }

  return (
    <Frame id="cfu-calc" title="Colony count to CFU/mL" sub="The loop volume, the count, the dilution, and the band a laboratory reports" src={['fo-smi-b41', 'fo-cps-uti-2026', 'fo-vumc-uti-2026']}>
      <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
        <div className="space-y-2">
          <Segmented label="Calibrated loop" value={loopId} onChange={setLoopId} options={LOOPS.map((l) => ({ v: l.id, l: l.short }))} />
          <Slider label="Colonies counted on the plate" value={colonies} min={0} max={400} step={1} onChange={setColonies} accent="hsl(195 65% 45%)" />
          <Slider label="Dilution factor" value={dilution} min={1} max={100} step={1} unit="x" onChange={setDilution} accent="hsl(265 55% 55%)" hint="1 for an undiluted specimen; a dilution multiplies the count." />
          <Segmented label="Collection method" value={route} onChange={setRoute} options={[{ v: 'clean', l: 'Clean catch' }, { v: 'catheter', l: 'Catheter' }, { v: 'spa', l: 'Suprapubic' }]} />
        </div>
        <div className="min-w-0">
          <svg viewBox="0 0 160 170" className="h-auto w-full" role="img" aria-label={`Plate with ${colonies} colonies`}>
            <title>Plate as counted</title>
            <circle cx={78} cy={78} r={70} fill="hsl(0 0% 50% / .07)" stroke="currentColor" strokeOpacity={0.3} />
            <circle cx={78} cy={78} r={64} fill="hsl(195 40% 55% / .1)" />
            {marks}
            <g className="text-muted-foreground" fontSize={8} fill="currentColor">
              <text x={4} y={160}>{colonies} colonies{colonies > 70 ? ' (70 drawn)' : ''}</text>
            </g>
          </svg>
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-muted/60 p-3 font-mono text-xs" aria-live="polite">
        CFU/mL = colonies x dilution / volume plated<br />
        CFU/mL = {colonies} x {dilution} / {loop.ml} mL = <b>{Math.round(cfu).toLocaleString('en-GB')}</b>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Count" value={cfuText(cfu)} />
        <Stat label="One colony is worth" value={`${Math.round(1 / loop.ml).toLocaleString('en-GB')} CFU/mL`} />
        <Stat label="In CFU/L" value={cfuText(cfu * 1000).replace('CFU/mL', 'CFU/L')} />
        <Stat label="Band" value={band.label} />
      </div>
      <div className="mt-3 space-y-2">
        <Verdict tone={band.tone} title={band.label}>{band.note}</Verdict>
        <div className="rounded-xl border p-3 text-sm text-muted-foreground">
          <b className="text-foreground">Reporting convention.</b> The count is reported as a power of ten rather than as a raw number, because a plate count carries a sampling error of its own: {Math.round(cfu).toLocaleString('en-GB')} CFU/mL is reported as {cfuText(cfu)}. With this loop, 10^4 CFU/mL is reached at {Math.max(1, Math.round(1e4 * loop.ml))} colonies and 10^5 CFU/mL at {Math.max(1, Math.round(1e5 * loop.ml))}. Thresholds differ by collection method and by guideline, and the interpretation of a count belongs with the pyuria and the symptoms, not with the number alone.
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 8. call-list ───────────────────────── */

type CallAction = 'phone' | 'next' | 'report';
interface CallItem { id: string; text: string; answer: CallAction; rule: string; script: string }

const CALL_ITEMS: CallItem[] = [
  { id: 'bc-gram', text: 'Gram-negative rods seen in a blood culture bottle that flagged twenty minutes ago', answer: 'phone', rule: 'A positive blood culture Gram stain indicates an imminently life-threatening condition, so the requester is alerted immediately.', script: '"Blood culture from bed 7, collected 02:00, flagged at 12:30. Gram-negative rods on the film from the bottle. Subculture is going up now, identification expected tonight, susceptibility tomorrow. Are you happy with current cover?"' },
  { id: 'csf-film', text: 'Cerebrospinal fluid with 1800 white cells per µL and Gram-positive diplococci on the film', answer: 'phone', rule: 'The cell count and Gram film of cerebrospinal fluid are alert values and are telephoned at once, whatever the hour.', script: '"CSF taken at 23:10: 1800 white cells per microlitre, predominantly neutrophils, and Gram-positive diplococci on the film. Culture is set up. I am telephoning this now."' },
  { id: 'afb', text: 'Acid-fast bacilli seen on a respiratory smear from a new admission', answer: 'phone', rule: 'A positive acid-fast smear changes isolation as well as treatment, so it is telephoned and the infection control team is informed.', script: '"Acid-fast bacilli seen on the smear from this morning\u2019s sputum. Please place the patient in a negative-pressure room; molecular confirmation and culture follow, and I am informing infection prevention."' },
  { id: 'sterile-growth', text: 'Growth on the plate from a joint aspirate taken in theatre yesterday', answer: 'phone', rule: 'Any growth from a normally sterile site is telephoned: the site makes the finding significant whatever the organism turns out to be.', script: '"Joint aspirate from yesterday is growing on blood agar at 18 h. Gram film of the colony shows Gram-positive cocci in clusters; identification and susceptibility follow today."' },
  { id: 'new-resistance', text: 'A carbapenem-resistant Enterobacterales isolate in a patient already on a carbapenem', answer: 'phone', rule: 'An unexpected resistance that rules out the current treatment is telephoned, and the infection prevention team is told because it changes precautions.', script: '"The Klebsiella from the urine is carbapenem resistant, so the meropenem will not be covering it. The isolate is going to the reference laboratory for mechanism confirmation and I have informed infection prevention."' },
  { id: 'notifiable', text: 'Shiga toxin-producing Escherichia coli from a child\u2019s stool', answer: 'phone', rule: 'A notifiable organism is telephoned to the clinical team and reported to the public health authority on the statutory timescale.', script: '"Shiga toxin genes detected in the stool from the 3-year-old on ward 4. Please avoid antimotility agents, watch the renal function, and I am notifying public health now."' },
  { id: 'cns-single', text: 'Coagulase-negative staphylococci in one of two blood culture sets, flagged at 62 h', answer: 'next', rule: 'A single set growing a skin organism late is reported through the usual route with a contamination comment; it is discussed on the next working day unless the patient has a prosthesis or a line.', script: '"One of two sets grew a coagulase-negative staphylococcus at 62 h; the report carries a probable-contaminant comment. Worth a conversation if there is a central line."' },
  { id: 'urine-50k', text: 'Urine from a clinic patient growing 5 x 10^4 CFU/mL of Escherichia coli', answer: 'report', rule: 'A routine quantitative result is released on the report with the count and the collection method; nothing about it is time critical.', script: 'No telephone call. The report gives the count, the organism and the susceptibility.' },
  { id: 'mixed-wound', text: 'Mixed skin flora from a superficial wound swab at 48 h', answer: 'report', rule: 'Expected mixed growth from a non-sterile site is reported as such; telephoning it trains clinicians to stop answering the telephone.', script: 'No telephone call. "Mixed skin flora, no predominant pathogen" on the report.' },
  { id: 'throat-neg', text: 'No growth at 48 h from a routine throat swab', answer: 'report', rule: 'A negative culture held its full incubation is a final report, not a call.', script: 'No telephone call. The report states no growth after 48 h.' },
  { id: 'cdiff-pos', text: 'Clostridioides difficile toxin detected in a patient who began diarrhoea on hospital day 6', answer: 'phone', rule: 'The result changes isolation and treatment the same day, so it is telephoned and infection prevention is told.', script: '"Clostridioides difficile toxin detected. Please isolate with contact precautions, review the current antibiotics, and I have informed infection prevention."' },
  { id: 'bc-neg-5d', text: 'Blood cultures negative after five days in an afebrile patient', answer: 'report', rule: 'A negative blood culture that has completed its 5 to 7 day incubation is released as a final report.', script: 'No telephone call. The report states no growth after five days of incubation.' },
];

const ACTION_LABEL: Record<CallAction, string> = { phone: 'Telephone now', next: 'Report, discuss next working day', report: 'Report, no call' };

function CallList() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<CallAction | null>(null);
  const [score, setScore] = useState(0);
  const it = CALL_ITEMS[i];
  const done = i >= CALL_ITEMS.length;

  const choose = (a: CallAction) => {
    if (pick) return;
    setPick(a);
    if (a === it.answer) setScore((s) => s + 1);
  };

  return (
    <Frame id="call-list" title="Who gets telephoned, and what you say" sub="A result arrives: report it, flag it for the next working day, or pick up the telephone" src={['fo-cfr-1291', 'fo-smi-s12']}>
      {done ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <div className="text-lg font-semibold">{score} of {CALL_ITEMS.length} called correctly</div>
          <p className="max-w-md text-sm text-muted-foreground">The test is not "is this abnormal?" but "does this change what happens to the patient in the next few hours?". That is what an alert value means, and it is why a negative culture and an expected contaminant are never calls.</p>
          <Button variant="outline" onClick={() => { setI(0); setPick(null); setScore(0); }}>Again</Button>
        </div>
      ) : (
        <>
          <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground"><span>Result {i + 1} of {CALL_ITEMS.length}</span><span>{score} right</span></div>
          <div className="rounded-xl border-2 border-dashed p-3 font-medium">{it.text}</div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {(['phone', 'next', 'report'] as const).map((a) => {
              const right = pick && a === it.answer;
              const wrong = pick === a && a !== it.answer;
              return (
                <button
                  key={a}
                  type="button"
                  disabled={!!pick}
                  onClick={() => choose(a)}
                  className={`rounded-xl border p-2 text-left text-sm transition ${!pick ? 'hover:border-primary hover:bg-primary/5' : ''} ${right ? 'border-emerald-500 bg-emerald-500/10' : ''} ${wrong ? 'border-rose-500 bg-rose-500/10' : ''}`}
                >
                  {ACTION_LABEL[a]}
                </button>
              );
            })}
          </div>
          {pick && (
            <div className="fade-in mt-3 space-y-2" aria-live="polite">
              <Verdict tone={pick === it.answer ? 'ok' : 'warn'} title={pick === it.answer ? 'Correct' : `This one is: ${ACTION_LABEL[it.answer]}`}>{it.rule}</Verdict>
              <div className="rounded-xl border p-3 text-sm">
                <div className="font-semibold">What the call sounds like</div>
                <div className="mt-1 rounded-lg bg-muted/60 p-2 text-xs">{it.script}</div>
                <p className="mt-2 text-xs text-muted-foreground">A good call carries the specimen and its collection time, the finding, the time it was seen, what is coming next, and one question that lets the clinician act.</p>
              </div>
              <div className="flex justify-end"><Button onClick={() => { setI(i + 1); setPick(null); }}>{i + 1 === CALL_ITEMS.length ? 'Score' : 'Next result'}</Button></div>
            </div>
          )}
        </>
      )}
    </Frame>
  );
}

/* ───────────────────────── 9. qc-planner ───────────────────────── */

type QcCat = 'medium' | 'stain' | 'ast' | 'instrument';
interface QcPlan {
  id: string; cat: QcCat; name: string; what: string; strain: string; freq: string; accept: string; fail: string[]; src: string[];
}

const QC_PLANS: QcPlan[] = [
  {
    id: 'bap', cat: 'medium', name: 'Blood agar, new batch',
    what: 'Sterility where sterility is required, and the ability to support growth of the organisms the plate is used for. Inspect on receipt and before use for cracking, drying, haemolysis of the blood, contamination and colour change.',
    strain: 'A reference strain of known behaviour on that medium - a streptococcus for haemolysis, a fastidious organism for enrichment.',
    freq: 'Each batch, before or alongside first use. Store as the manufacturer directs and check again if plates have been held near their expiry.',
    accept: 'Expected growth and the expected haemolysis pattern, and no growth on the uninoculated sterility plate. A plate that under-grows a fastidious organism is a failure even when everything else looks normal.',
    fail: ['Quarantine the batch and stop issuing it to the bench.', 'Repeat on plates from a different part of the same batch to separate a storage fault from a manufacturing one.', 'Revert to the previous batch for patient work.', 'Inform the manufacturer and keep the lot numbers.', 'Review which patient results were produced on the suspect batch and decide whether any culture needs repeating.'],
    src: ['fo-cfr-1256', 'fo-cfr-1261'],
  },
  {
    id: 'selective', cat: 'medium', name: 'Selective medium, new batch',
    what: 'Growth of the target organism and, just as important, inhibition of what the medium is meant to suppress. A selective plate that has lost its selectivity reads as a mixed culture.',
    strain: 'One strain that must grow and one that must be inhibited, each with known behaviour on that medium.',
    freq: 'Each batch, before or alongside first use.',
    accept: 'Target grows, non-target is inhibited. Partial inhibition of the target is a failure: the colony count will be wrong even if the organism appears.',
    fail: ['Quarantine the batch.', 'Check storage: a selective agent degrades with heat and light.', 'Repeat with both control strains before any conclusion.', 'Revert to the previous batch and document the corrective action.'],
    src: ['fo-cfr-1256'],
  },
  {
    id: 'gram', cat: 'stain', name: 'Gram stain',
    what: 'A control slide carrying a Gram-positive and a Gram-negative organism, stained and read alongside patient slides.',
    strain: 'A known Gram-positive coccus and a known Gram-negative rod, as a commercial control slide or a laboratory-prepared one.',
    freq: 'Each week of use. This is the frequency learners most often get wrong - it is weekly for stains and daily for susceptibility controls.',
    accept: 'Both organisms show their expected reaction and morphology. Over-decolourised Gram-positive cells are the commonest failure and make every patient film suspect.',
    fail: ['Stop reporting Gram films from that run.', 'Check the decolouriser contact time first, then the reagent ages and the water supply.', 'Restain the control, and the patient slides, with fresh reagents.', 'Document the failure and the corrective action.'],
    src: ['fo-cfr-1261'],
  },
  {
    id: 'reagents', cat: 'stain', name: 'Catalase, oxidase and coagulase',
    what: 'A positive and a negative control organism for each reagent, run as the method requires, with the result recorded.',
    strain: 'For catalase, a catalase-positive and a catalase-negative organism; for oxidase, an oxidase-positive and an oxidase-negative organism; for coagulase, a coagulase-positive and a coagulase-negative staphylococcus.',
    freq: 'As the method and the manufacturer require, and whenever a new lot is opened. Oxidase reagent oxidises on storage and is the shortest-lived of the three.',
    accept: 'Both controls read as expected within the stated reading time. A reaction read late is not a valid result.',
    fail: ['Discard the reagent lot and open a fresh one.', 'Repeat both controls before any patient identification is reported.', 'Review identifications made since the last acceptable control.'],
    src: ['fo-cfr-1261'],
  },
  {
    id: 'antisera', cat: 'stain', name: 'Antisera',
    what: 'Reactivity against a homologous control and absence of reactivity against a heterologous one.',
    strain: 'A strain of the type the antiserum identifies, plus a strain it should not react with.',
    freq: 'When each batch, lot or shipment is prepared or opened, and every six months thereafter.',
    accept: 'Expected agglutination with the homologous strain and none with the heterologous strain. Weak or granular agglutination is not a positive.',
    fail: ['Stop typing with that lot.', 'Check storage temperature and whether the vial has been frozen or left out.', 'Open a new lot and repeat both controls.', 'Hold typing results produced since the last acceptable control.'],
    src: ['fo-cfr-1261'],
  },
  {
    id: 'disk', cat: 'ast', name: 'Disk diffusion panel',
    what: 'Zone diameters for the control strain against each agent on the panel, read and recorded like a patient plate. Media and each antimicrobial lot or shipment are also checked before or with first use.',
    strain: 'Escherichia coli ATCC 25922, Pseudomonas aeruginosa ATCC 27853, Staphylococcus aureus ATCC 29213, Enterococcus faecalis ATCC 29212, Streptococcus pneumoniae ATCC 49619, Haemophilus influenzae ATCC 49766, and the anaerobe and campylobacter strains where those are tested.',
    freq: 'A control organism each day tests are performed. EUCAST sets up control daily or at least four times per week, with extended control at any change to the testing system and/or monthly; the other major scheme allows a move to weekly testing after a successful 20- or 30-day run.',
    accept: 'Zones within the published range for that strain and agent. No more than 1 in 20 outside the limits; patient results are not reported until the controls meet the acceptability criteria.',
    fail: ['Two non-consecutive out of range: report patient results and investigate.', 'Two consecutive out of range: hold patient results and investigate before reporting.', 'Check inoculum density, agar depth and lot, disk lot and storage, incubator temperature and atmosphere, and the control strain itself.', 'Subculture a fresh control strain from frozen stock: a strain passaged repeatedly drifts and stops being a control.', 'Document the investigation and the corrective action before the next run.'],
    src: ['fo-cfr-1261', 'fo-eucast-qc15', 'fo-eqasia-qc'],
  },
  {
    id: 'mic', cat: 'ast', name: 'Broth or gradient MIC panel',
    what: 'The minimum inhibitory concentration for the control strain against each agent, plus a growth control well and a sterility well on every panel.',
    strain: 'The same reference strains as disk diffusion, with beta-lactamase producers and defined resistant strains added for extended control.',
    freq: 'Each day tests are performed, on the same schedule as disk diffusion.',
    accept: 'The control MIC within its published range. A value at the extreme end of the range on several consecutive days is a shift, even while each value passes.',
    fail: ['Hold results if two consecutive controls are out of range.', 'Check the inoculum, the panel lot and its storage, the reading time and the reader.', 'Repeat with a fresh panel and a freshly subcultured control.', 'Document and, where the cause is a lot, verify the replacement lot before use.'],
    src: ['fo-cfr-1261', 'fo-eucast-qc15'],
  },
  {
    id: 'incubator', cat: 'instrument', name: 'Incubators, refrigerators and freezers',
    what: 'Temperature, and for a CO2 incubator the gas concentration, recorded against an acceptable range.',
    strain: 'Not applicable: a calibrated thermometer or probe traceable to a standard.',
    freq: 'Each day of use. An incubator with no record for a weekend cannot support the cultures that sat in it.',
    accept: 'Within the range the method requires - routine bacterial culture at 35-37 °C, CO2 at 5-10% where the medium needs it.',
    fail: ['Move the cultures to a working incubator at once.', 'Record how long the deviation lasted and which cultures were affected.', 'Decide for each culture whether it must be repeated or reported with a comment.', 'Have the instrument serviced and verify it before returning it to use.'],
    src: ['fo-cfr-1256', 'fo-smi-b41'],
  },
  {
    id: 'autoclave', cat: 'instrument', name: 'Autoclave',
    what: 'A biological indicator carrying highly resistant spores, run in a representative load, alongside the cycle records.',
    strain: 'Geobacillus stearothermophilus, as a commercial biological indicator.',
    freq: 'At least monthly, more often if a risk assessment requires it, on receipt of a new batch of indicators, and after maintenance or repair.',
    accept: 'No growth from the processed indicator and growth from the unprocessed control. Chemical tape shows only that a load was processed, not that it was sterilised.',
    fail: ['Take the autoclave out of service and label it.', 'Treat every load since the last acceptable indicator as not sterilised, and reprocess or dispose of the material.', 'Have the autoclave serviced, then run indicators until performance is demonstrated.', 'Document the failure, the affected loads and the action taken.'],
    src: ['fo-cdc-autoclave'],
  },
  {
    id: 'cabinet', cat: 'instrument', name: 'Biological safety cabinet',
    what: 'Field certification of containment: inflow velocity, downflow, filter integrity and airflow smoke pattern.',
    strain: 'Not applicable: instrument testing by a certified engineer.',
    freq: 'At least annually, and after any move, filter change or repair. Daily user checks of the airflow indicator and the sash position sit on top of that.',
    accept: 'Average inflow velocity at least 75 linear feet per minute, HEPA filters intact at 99.97% efficiency for 0.3 µm particles, and an uninterrupted smoke pattern at the face.',
    fail: ['Stop using the cabinet and label it out of service.', 'Move the work to another certified cabinet; do not continue at the open bench.', 'Have the cabinet repaired and recertified before use.', 'Review what was handled in it since the last certification and whether anyone needs occupational health advice.'],
    src: ['fo-cdc-bsc-2000'],
  },
  {
    id: 'maldi', cat: 'instrument', name: 'Mass spectrometry identification',
    what: 'The calibrant spot run with each batch or as the manufacturer specifies, plus a positive control organism for the whole process.',
    strain: 'The manufacturer\u2019s calibrant, and a well-characterised organism as a process control.',
    freq: 'With each batch or on the manufacturer\u2019s schedule. The database version and any update are recorded, because an update changes what the instrument will call.',
    accept: 'Calibration within specification and the control organism identified to the expected level of confidence. Low-confidence results are not reported as identifications.',
    fail: ['Recalibrate and repeat the control before reporting any identification from that batch.', 'Check target plate cleaning, matrix age and the extraction step.', 'Fall back to conventional identification for urgent isolates.', 'Document the failure and the identifications held.'],
    src: ['fo-cfr-1253', 'fo-cfr-1256'],
  },
  {
    id: 'pt', cat: 'instrument', name: 'Proficiency testing event',
    what: 'External specimens tested exactly like patient specimens, by the staff who normally do the work, on the normal method.',
    strain: 'Not applicable: the provider\u2019s specimens, whose answers the laboratory does not know.',
    freq: 'On the provider\u2019s schedule, usually three events a year in bacteriology.',
    accept: 'An overall testing event score of at least 80%. Failing to participate scores 0; two consecutive unsatisfactory events, or two of three, is unsuccessful performance.',
    fail: ['Identify whether the failure was clerical, methodological or interpretive.', 'Document the investigation and the corrective action.', 'Retrain or re-verify as the cause requires, and record competency.', 'Never refer a proficiency specimen to another laboratory for the answer: that is graded as a failure and is a regulatory violation in itself.'],
    src: ['fo-cfr-823'],
  },
];

const QC_CAT_LABEL: Record<QcCat, string> = { medium: 'Media', stain: 'Stains and reagents', ast: 'Susceptibility', instrument: 'Instruments and external' };

function QcPlanner() {
  const [cat, setCat] = useState<QcCat>('ast');
  const list = QC_PLANS.filter((p) => p.cat === cat);
  const [id, setId] = useState('disk');
  const plan = QC_PLANS.find((p) => p.id === id) ?? list[0];

  return (
    <Frame id="qc-planner" title="Quality control planner" sub="For any item on the bench: what to test, with which strain, how often, and what to do when it fails" src={['fo-cfr-1261', 'fo-cfr-1256', 'fo-eucast-qc15', 'fo-cdc-autoclave']}>
      <Segmented
        label="Category"
        value={cat}
        onChange={(v) => { setCat(v); const first = QC_PLANS.find((p) => p.cat === v); if (first) setId(first.id); }}
        options={(['medium', 'stain', 'ast', 'instrument'] as const).map((c) => ({ v: c, l: QC_CAT_LABEL[c] }))}
      />
      <div className="mt-2">
        <Opts options={list.map((p) => ({ id: p.id, label: p.name }))} value={plan.id} onPick={setId} name="Item" />
      </div>
      <div className="mt-3 space-y-2 text-sm" aria-live="polite">
        <div className="rounded-xl border p-3">
          <div className="text-base font-semibold">{plan.name}</div>
          <dl className="mt-1 space-y-1.5">
            <div><dt className="inline font-semibold">What is tested: </dt><dd className="inline text-muted-foreground">{plan.what}</dd></div>
            <div><dt className="inline font-semibold">Control material: </dt><dd className="inline text-muted-foreground">{plan.strain}</dd></div>
            <div><dt className="inline font-semibold">How often: </dt><dd className="inline text-muted-foreground">{plan.freq}</dd></div>
            <div><dt className="inline font-semibold">What acceptance means: </dt><dd className="inline text-muted-foreground">{plan.accept}</dd></div>
          </dl>
        </div>
        <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3">
          <div className="font-semibold">When it fails, in this order</div>
          <ol className="mt-1 list-decimal space-y-1 pl-5">
            {plan.fail.map((f) => <li key={f}>{f}</li>)}
          </ol>
        </div>
        <p className="text-xs text-muted-foreground">Every control procedure performed must be documented, and patient results are not reported until the controls meet the acceptability criteria the laboratory has set. Frequencies quoted here are the regulatory minima; a method or an accreditation checklist can require more, never less.</p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 10. qc-chart ───────────────────────── */

function QcChart() {
  const [seed, setSeed] = useState(11);
  const [bias, setBias] = useState(0);
  const [sd, setSd] = useState(1.1);
  const [centre, setCentre] = useState(30);
  const [halfWidth, setHalfWidth] = useState(4);

  const days = 30;
  const lo = centre - halfWidth;
  const hi = centre + halfWidth;
  const values = qcSeries(seed, days, centre, bias, sd);
  const v = qcVerdict(values, lo, hi, centre);
  const pts: [number, number][] = values.map((y, i) => [i + 1, y]);
  const yLo = Math.min(lo - 2, ...values) - 1;
  const yHi = Math.max(hi + 2, ...values) + 1;

  return (
    <Frame id="qc-chart" title="Control chart over 30 days" sub="Set the bias and the scatter, see which run rule fires, and decide whether results go out" src={['fo-eqasia-qc', 'fo-cfr-1261', 'fo-eucast-qc15']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Drift per day" value={bias} min={-0.4} max={0.4} step={0.02} unit=" mm" onChange={setBias} accent="hsl(355 70% 50%)" hint="A new medium or disk lot usually shows as a steady drift, not as a sudden failure." />
          <Slider label="Day-to-day scatter (SD)" value={sd} min={0.3} max={3} step={0.1} unit=" mm" onChange={setSd} accent="hsl(205 70% 50%)" hint="Reading technique and inoculum consistency set the scatter." />
          <Slider label="Centre of the published range" value={centre} min={18} max={38} step={1} unit=" mm" onChange={setCentre} accent="hsl(150 60% 40%)" />
          <Slider label="Half-width of the published range" value={halfWidth} min={2} max={7} step={1} unit=" mm" onChange={setHalfWidth} accent="hsl(150 60% 40%)" hint="Illustrative: take the real limits from the current quality control table for your strain and agent." />
          <div className="flex flex-wrap gap-1.5">
            <Button variant="soft" onClick={() => { setSeed(11); setBias(0); setSd(1.1); }}>In control</Button>
            <Button variant="soft" onClick={() => { setSeed(23); setBias(-0.25); setSd(1); }}>New lot, drifting</Button>
            <Button variant="soft" onClick={() => { setSeed(5); setBias(0); setSd(2.8); }}>Sloppy reading</Button>
            <Button variant="outline" onClick={() => setSeed((x) => (x * 7 + 3) % 500)}>New month</Button>
          </div>
        </div>
        <div className="min-w-0">
          <Plot w={360} h={230} x={[1, days]} y={[yLo, yHi]} xLabel="day" yLabel="zone diameter (mm)" xTicks={[1, 10, 20, 30]} yTicks={[lo, centre, hi]} title="Control zone diameters over 30 days">
            {(sx, sy) => (
              <g>
                <rect x={sx(1)} y={sy(hi)} width={sx(days) - sx(1)} height={Math.max(1, sy(lo) - sy(hi))} fill="hsl(150 60% 45% / .08)" />
                <line x1={sx(1)} x2={sx(days)} y1={sy(centre)} y2={sy(centre)} stroke="hsl(150 60% 40%)" strokeWidth={1.2} />
                <line x1={sx(1)} x2={sx(days)} y1={sy(lo)} y2={sy(lo)} stroke="hsl(355 70% 50%)" strokeDasharray="4 3" strokeWidth={1.1} />
                <line x1={sx(1)} x2={sx(days)} y1={sy(hi)} y2={sy(hi)} stroke="hsl(355 70% 50%)" strokeDasharray="4 3" strokeWidth={1.1} />
                <path d={pathOf(pts, sx, sy)} fill="none" stroke="hsl(205 70% 50%)" strokeWidth={1.3} />
                {pts.map(([d, y]) => {
                  const out = y < lo || y > hi;
                  return <circle key={d} cx={sx(d)} cy={sy(y)} r={out ? 3.4 : 2.4} fill={out ? 'hsl(355 70% 50%)' : 'hsl(205 70% 45%)'} stroke={out ? 'white' : 'none'} strokeWidth={0.7} />;
                })}
                <text x={sx(days) - 2} y={sy(hi) - 3} fontSize={8} textAnchor="end" fill="hsl(355 70% 45%)">upper limit {hi} mm</text>
                <text x={sx(days) - 2} y={sy(lo) + 10} fontSize={8} textAnchor="end" fill="hsl(355 70% 45%)">lower limit {lo} mm</text>
              </g>
            )}
          </Plot>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Out of range" value={`${v.out} of ${days}`} tone={v.out > v.allowed ? 'hsl(355 70% 45%)' : undefined} />
        <Stat label="Allowed at 1 in 20" value={maxOutOfRange(days)} />
        <Stat label="Longest run out of range" value={v.consecutive} tone={v.consecutive >= 2 ? 'hsl(355 70% 45%)' : undefined} />
        <Stat label="Longest run on one side" value={v.shift} tone={v.shift >= 10 ? 'hsl(35 85% 38%)' : undefined} />
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={v.release ? (v.out > 0 || v.shift >= 10 ? 'warn' : 'ok') : 'stop'} title={v.release ? 'Patient results may be released' : 'Hold patient results'}>
          <b>Rule:</b> {v.rule}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm">
          <div className="font-semibold">Corrective action</div>
          <p className="mt-0.5 text-muted-foreground">{v.action}</p>
          <p className="mt-2 text-xs text-muted-foreground">A run of ten or more on one side of the centre is a shift even when every value is in range: it is the earliest warning that a lot, a reader or a control strain has changed. Control limits are published, not local - adjusting them to fit a failing system is how a laboratory stops being able to detect anything.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 11. cabinet-lab ───────────────────────── */

function CabinetLab() {
  const [sash, setSash] = useState(20);
  const [depth, setDepth] = useState(18);
  const [flame, setFlame] = useState(false);
  const [grille, setGrille] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [door, setDoor] = useState(false);

  const state = { sashCm: sash, workDepthCm: depth, flame, grilleBlocked: grille, sweeping, doorOpen: door };
  const score = containment(state);
  const verdict = containmentVerdict(score);
  const inflow = inflowLfpm(sash);
  const sashPx = 24 + (sash / 45) * 58;
  const workX = 44 + (1 - Math.min(1, depth / 40)) * 92;

  return (
    <Frame id="cabinet-lab" title="Class II cabinet in cross-section" sub="Move the sash, the work, the burner and your arms, and watch the air curtain hold or break" src={['fo-cdc-bsc-2000', 'fo-cdc-mmwr-2012']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Sash height" value={sash} min={8} max={45} step={1} unit=" cm" onChange={setSash} accent="hsl(205 70% 50%)" hint="The marked working height is about 20 cm; inflow falls as the opening grows." />
          <Slider label="Work placed this far back from the front grille" value={depth} min={2} max={40} step={1} unit=" cm" onChange={setDepth} accent="hsl(150 60% 40%)" hint="The protected zone is the rear two thirds of the work surface." />
          <Toggle label="Open flame inside the cabinet" on={flame} onChange={setFlame} hint="Thermal turbulence disrupts the filtered air pattern." />
          <Toggle label="Front grille blocked by notes or wrappers" on={grille} onChange={setGrille} />
          <Toggle label="Rapid sweeping arm movements" on={sweeping} onChange={setSweeping} />
          <Toggle label="Room door opening, people walking past the face" on={door} onChange={setDoor} />
          <div className="flex flex-wrap gap-1.5">
            <Button variant="soft" onClick={() => { setSash(20); setDepth(18); setFlame(false); setGrille(false); setSweeping(false); setDoor(false); }}>Correct set-up</Button>
            <Button variant="soft" onClick={() => { setSash(38); setDepth(5); setFlame(true); setGrille(true); setSweeping(true); setDoor(true); }}>Everything wrong</Button>
          </div>
        </div>
        <div className="min-w-0">
          <svg viewBox="0 0 220 180" className="h-auto w-full" role="img" aria-label={`Cabinet cross-section: sash ${sash} centimetres, inflow ${Math.round(inflow)} linear feet per minute, containment ${score} out of 100`}>
            <title>Class II type A cabinet in cross-section</title>
            {/* shell */}
            <g className="text-muted-foreground" stroke="currentColor" strokeOpacity={0.55} fill="none" strokeWidth={1.3}>
              <path d="M20 14 h176 v150 h-176 z" />
              <path d="M24 30 h168" />
              <path d="M24 120 h168" />
            </g>
            <rect x={24} y={18} width={168} height={12} fill="hsl(205 50% 55% / .18)" />
            <text x={28} y={27} fontSize={7} fill="currentColor" className="text-muted-foreground">supply HEPA filter (downflow, ~70% recirculated)</text>
            <rect x={160} y={32} width={32} height={86} fill="hsl(20 60% 55% / .14)" />
            <text x={162} y={44} fontSize={6.5} fill="currentColor" className="text-muted-foreground">exhaust</text>
            <text x={162} y={53} fontSize={6.5} fill="currentColor" className="text-muted-foreground">HEPA</text>
            <text x={162} y={62} fontSize={6.5} fill="currentColor" className="text-muted-foreground">~30%</text>
            {/* work surface and grilles */}
            <rect x={24} y={118} width={136} height={4} fill="currentColor" opacity={0.35} />
            <rect x={24} y={113} width={16} height={5} fill={grille ? 'hsl(355 70% 50% / .7)' : 'hsl(205 60% 50% / .45)'} />
            <text x={26} y={132} fontSize={6.5} fill="currentColor" className="text-muted-foreground">front grille{grille ? ' BLOCKED' : ''}</text>
            {/* sash */}
            <rect x={14} y={30} width={8} height={Math.max(6, 88 - sashPx)} fill="hsl(205 40% 60% / .5)" stroke="currentColor" strokeOpacity={0.4} />
            <text x={4} y={28} fontSize={6.5} fill="currentColor" className="text-muted-foreground">sash</text>
            {/* downflow arrows */}
            {[46, 70, 94, 118, 142].map((x) => (
              <g key={x} stroke="hsl(205 65% 50%)" strokeOpacity={0.6} strokeWidth={1}>
                <line x1={x} y1={32} x2={x} y2={108} />
                <path d={`M${x - 2.5} 104 L${x} 110 L${x + 2.5} 104`} fill="none" />
              </g>
            ))}
            {/* inflow arrows at the face */}
            {[0, 1, 2].map((k) => (
              <g key={k} stroke={score >= 85 ? 'hsl(150 65% 38%)' : score >= 60 ? 'hsl(35 85% 45%)' : 'hsl(355 70% 50%)'} strokeWidth={1.4}>
                <line x1={2} y1={96 + k * 7} x2={30} y2={100 + k * 7} />
                <path d={`M24 ${96 + k * 7} L31 ${100 + k * 7} L24 ${104 + k * 7}`} fill="none" />
              </g>
            ))}
            {/* escaping particles when containment is broken */}
            {score < 60 && [0, 1, 2, 3].map((k) => (
              <circle key={`esc${k}`} cx={10 - k * 2} cy={70 + k * 9} r={1.8} fill="hsl(355 70% 50%)" opacity={0.8} />
            ))}
            {/* the work */}
            <rect x={workX} y={104} width={16} height={14} rx={2} fill="hsl(45 60% 55% / .8)" stroke="hsl(35 50% 35%)" strokeWidth={0.8} />
            <text x={workX - 4} y={100} fontSize={6.5} fill="currentColor" className="text-muted-foreground">work</text>
            {/* flame */}
            {flame && (
              <g>
                <rect x={96} y={108} width={5} height={10} fill="currentColor" opacity={0.5} />
                <path d="M98.5 108 q-5 -8 0 -14 q5 6 0 14" fill="hsl(25 85% 55% / .85)" />
                <path d="M86 94 q12 -10 26 0 M88 86 q10 -8 22 0" stroke="hsl(25 70% 50%)" strokeOpacity={0.6} fill="none" strokeWidth={0.9} strokeDasharray="2 2" />
              </g>
            )}
            {/* arms */}
            {sweeping && (
              <g stroke="hsl(355 65% 50%)" strokeWidth={1.1} fill="none" strokeDasharray="3 2">
                <path d="M30 112 q40 -14 80 2" />
                <path d="M30 118 q40 14 80 -2" />
              </g>
            )}
            <g fontSize={7} fill="currentColor" className="text-muted-foreground">
              <text x={24} y={146}>inflow {Math.round(inflow)} lfpm (design minimum 75)</text>
              <text x={24} y={156}>containment {score}/100 - {verdict.title}</text>
              <text x={24} y={166}>HEPA filters: at least 99.97% efficient for 0.3 µm particles</text>
            </g>
          </svg>
        </div>
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={verdict.tone} title={`${verdict.title}: ${score}/100`}>
          {score >= 85
            ? 'Sash at its marked height, work in the protected rear zone, grille clear, no flame, no sweeping, no room air movement. This is the configuration the cabinet was certified in.'
            : `Inflow is ${Math.round(inflow)} linear feet per minute against a design minimum of 75. ${[grille && 'A blocked front grille cuts the return path.', flame && 'An open flame creates turbulence that disrupts the filtered air pattern.', sweeping && 'Rapid sweeping arm movements break the air curtain at the face.', door && 'Doors opening and people walking past disturb the inflow.', depth < 10 && 'Work sitting within 10 cm of the front grille is outside the protected zone.'].filter(Boolean).join(' ')}`}
        </Verdict>
        <div className="rounded-xl border p-3 text-sm">
          <div className="font-semibold">What belongs inside the cabinet</div>
          <ul className="mt-1 space-y-0.5 text-muted-foreground">
            <li>- Mixing, blending, grinding, shaking, sonicating and vortexing specimens or cultures.</li>
            <li>- Subculturing positive blood culture bottles, and making smears from them.</li>
            <li>- Opening sealed centrifuge rotors and safety cups.</li>
            <li>- Any specimen on which an organism beyond routine bench work is being considered, until it is referred.</li>
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">At biosafety level 2 and above a cabinet or similar containment device is required for procedures with splash or aerosol potential. A cabinet protects the worker and the work from each other by airflow: it sterilises nothing, and it is certified at least annually.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 12. safety-sorter ───────────────────────── */

function SafetySorter() {
  return (
    <Sorter
      id="safety-sorter"
      title="Open bench, cabinet, or refer?"
      sub="Sort each bench step into where it belongs"
      src={['fo-cdc-mmwr-2012', 'fo-cdc-bsc-2000']}
      buckets={[
        { id: 'bench', label: 'Standard practice, open bench', hue: 150, hint: 'Gloves, coat, hand hygiene, no splash or aerosol expected' },
        { id: 'cabinet', label: 'Inside the cabinet', hue: 205, hint: 'Splash or aerosol potential' },
        { id: 'refer', label: 'Stop and refer', hue: 355, hint: 'Beyond routine bench work' },
      ]}
      items={[
        { text: 'Reading an overnight urine plate and counting the colonies', bucket: 'bench', why: 'No aerosol, no splash: gloves, a laboratory coat and hand hygiene are the whole requirement.' },
        { text: 'Tapping a positive blood culture bottle to take broth for a Gram film', bucket: 'cabinet', why: 'Subculturing positive bottles and making smears from them are aerosol-generating. Bottles are tapped behind a splash shield or inside the cabinet.' },
        { text: 'Vortexing a tissue homogenate before plating', bucket: 'cabinet', why: 'Vortexing, mixing, blending, grinding, shaking and sonicating all generate aerosols and belong in a cabinet.' },
        { text: 'An isolate whose identification does not fit the clinical picture, with low confidence from the system', bucket: 'refer', why: 'A laboratory without the ability to rule such an organism out ships the isolate to a reference laboratory rather than trying to isolate and identify it.' },
        { text: 'Setting up a disk diffusion plate from a standardised suspension', bucket: 'bench', why: 'Routine work at the open bench, provided the suspension is made without aerosolising it.' },
        { text: 'Opening a sealed centrifuge rotor after spinning a specimen', bucket: 'cabinet', why: 'Sealed rotors and safety cups are opened inside the cabinet: that is the point of sealing them.' },
        { text: 'Labelling plates and entering results at the bench computer', bucket: 'bench', why: 'Standard practice, with gloves removed and hands washed before touching the keyboard.' },
        { text: 'Pouring off supernatant from a specimen into a discard pot', bucket: 'cabinet', why: 'Pouring splashes. Anything with splash potential needs the cabinet or another containment device at biosafety level 2 and above.' },
        { text: 'A request from a clinician for a workup the laboratory has no validated method for', bucket: 'refer', why: 'Refer rather than improvise: the public health or reference laboratory does the work, and the relationship with it is what makes that call quick.' },
        { text: 'Flaming a loop at the open bench with a microincinerator', bucket: 'bench', why: 'Correct: a microincinerator or disposable loops at the bench, and never an open flame inside the cabinet, where turbulence breaks the air curtain.' },
        { text: 'Preparing a smear from a mycobacterial culture', bucket: 'cabinet', why: 'Smear preparation from any culture is aerosol-generating, and separate tuberculosis work would ideally meet the higher containment level.' },
        { text: 'Discarding a sharp into the container beside the bench, without recapping', bucket: 'bench', why: 'Standard practice: recapping is banned and the sharps container stays within reach of the bench.' },
      ]}
    />
  );
}

/* REGISTRY */
export const TOOLS_FOUND: Record<string, () => ReactElement> = {
  'specimen-picker': () => <SpecimenPicker />,
  'reject-engine': () => <RejectEngine />,
  'blood-volume': () => <BloodVolume />,
  'sputum-quality': () => <SputumQuality />,
  'bench-timeline': () => <BenchTimeline />,
  'streak-lab': () => <StreakLab />,
  'cfu-calc': () => <CfuCalc />,
  'call-list': () => <CallList />,
  'qc-planner': () => <QcPlanner />,
  'qc-chart': () => <QcChart />,
  'cabinet-lab': () => <CabinetLab />,
  'safety-sorter': () => <SafetySorter />,
};
