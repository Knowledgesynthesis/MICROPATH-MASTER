/* eslint-disable react-refresh/only-export-components -- this file is a tool registry: it exports TOOLS_PLATE alongside the tool components. */
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { RotateCcw, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import {
  cfuPerMl, clearingRadiusMm, colonyField, hemolysisOf, maldiLevel, maldiScore, MALDI_LABEL,
  streakPath, timeToVisibleH, tsiPattern, urineVerdict, zoneRatio, type Specimen,
} from '@/lib/clinical/plate';
import { Frame, Stat } from './Frame';

/* ═══════════════════════════ 1. media-matrix ═══════════════════════════ */

type Out = 'none' | 'grow' | 'colour' | 'var';
const OUT_MARK: Record<Out, string> = { none: '\u2013', grow: '+', colour: 'C', var: '~' };
const OUT_NAME: Record<Out, string> = { none: 'No growth', grow: 'Growth', colour: 'Growth with a colour change', var: 'Variable between laboratories' };
const OUT_HUE: Record<Out, number> = { none: 0, grow: 150, colour: 45, var: 265 };

const MEDIA = [
  { id: 'bap', name: 'Blood agar', ing: '5% sheep blood on a tryptic soy or Columbia base. Enriched, not selective; reports hemolysins.' },
  { id: 'choc', name: 'Chocolate', ing: 'Heat-lysed blood releasing hemin (X) and NAD (V). Enriched, not selective; no hemolysis readable.' },
  { id: 'mac', name: 'MacConkey', ing: 'Bile salts 1.5 g/L and crystal violet 0.001 g/L select; lactose 10 g/L with neutral red 0.03 g/L reports acid as pink.' },
  { id: 'cna', name: 'CNA', ing: 'Columbia with colistin and nalidixic acid against Gram-negative rods, on 5% sheep blood so hemolysis still reads.' },
  { id: 'he', name: 'Hektoen', ing: 'Bile salts 9 g/L select; lactose, sucrose and salicin with bromthymol blue and acid fuchsin differentiate; thiosulfate with ferric ammonium citrate shows H2S as black.' },
  { id: 'msa', name: 'Mannitol salt', ing: 'NaCl 75 g/L (7.5%) selects staphylococci; mannitol 10 g/L with phenol red turns yellow on acid.' },
  { id: 'bea', name: 'Bile esculin azide', ing: 'Sodium azide 0.25 g/L and 1% oxgall select; esculin 1.0 g/L with ferric ammonium citrate blackens on hydrolysis.' },
  { id: 'tm', name: 'Thayer-Martin', ing: 'Chocolate base with vancomycin, colistin, nystatin and trimethoprim. Some gonococci are inhibited by it.' },
] as const;

interface OrgRow { id: string; name: string; gram: string; cells: Record<string, [Out, string]> }
const ORGS: OrgRow[] = [
  { id: 'ec', name: 'Escherichia coli', gram: 'Gram-negative rod', cells: {
    bap: ['grow', 'Grey, 2-3 mm, usually no hemolysis.'], choc: ['grow', 'Grows; the plate adds nothing it needs.'],
    mac: ['colour', 'Pink: lactose fermented, neutral red turns below about pH 6.8.'], cna: ['none', 'Colistin and nalidixic acid stop Gram-negative rods.'],
    he: ['colour', 'Yellow to salmon-orange: lactose and sucrose fermented, no H2S.'], msa: ['none', '7.5% salt is far above what it tolerates.'],
    bea: ['none', 'Azide and 10% bile exclude it; the plate is for group D organisms.'], tm: ['none', 'Colistin in the selective supplement holds it back.'] } },
  { id: 'kp', name: 'Klebsiella pneumoniae', gram: 'Gram-negative rod', cells: {
    bap: ['grow', 'Large, dome-shaped, mucoid; strings on a loop if hypermucoviscous.'], choc: ['grow', 'Grows as on blood agar.'],
    mac: ['colour', 'Pink and mucoid: lactose fermented, capsule gives the run.'], cna: ['none', 'Inhibited by colistin and nalidixic acid.'],
    he: ['colour', 'Yellow-orange from lactose and sucrose; no black centre.'], msa: ['none', 'Salt-intolerant at 7.5%.'],
    bea: ['none', 'Azide and bile exclude it.'], tm: ['none', 'Colistin-sensitive.'] } },
  { id: 'st', name: 'Salmonella Typhimurium', gram: 'Gram-negative rod', cells: {
    bap: ['grow', 'Grey, 2-3 mm, non-hemolytic; indistinguishable from E. coli here.'], choc: ['grow', 'Grows, with nothing differential to show.'],
    mac: ['grow', 'Colourless: no lactose fermented, so the colony stays pale.'], cna: ['none', 'Inhibited by colistin and nalidixic acid.'],
    he: ['colour', 'Blue-green with black centres: no sugar fermented, H2S from thiosulfate and the iron salt.'], msa: ['none', 'Salt-intolerant at 7.5%.'],
    bea: ['none', 'Azide and bile exclude it.'], tm: ['none', 'Colistin-sensitive.'] } },
  { id: 'pa', name: 'Pseudomonas aeruginosa', gram: 'Gram-negative rod', cells: {
    bap: ['grow', 'Flat, spreading, metallic sheen, grape-like odour; blue pyocyanin plus green-yellow pyoverdine in most strains.'], choc: ['grow', 'Grows readily.'],
    mac: ['grow', 'Colourless: an oxidiser, not a lactose fermenter.'], cna: ['none', 'Colistin stops it.'],
    he: ['var', 'Not what this plate is designed for; growth is poor and laboratories do not read it here.'], msa: ['none', 'Salt-intolerant at 7.5%.'],
    bea: ['none', 'Azide and bile exclude it.'], tm: ['none', 'Colistin-sensitive.'] } },
  { id: 'sa', name: 'Staphylococcus aureus', gram: 'Gram-positive coccus', cells: {
    bap: ['grow', '1-3 mm, convex, butyrous, usually beta-hemolytic, often but not always golden.'], choc: ['grow', 'Grows, but hemolysis is lost on this plate.'],
    mac: ['none', 'Bile salts and crystal violet are there precisely to stop it.'], cna: ['grow', 'Spared by colistin and nalidixic acid; hemolysis still readable.'],
    he: ['none', '9 g/L bile salts exclude it.'], msa: ['colour', 'Yellow zone: mannitol fermented, phenol red acidified.'],
    bea: ['var', 'May grow; the plate reports group D organisms and is not used to identify a staphylococcus.'], tm: ['none', 'Vancomycin in the supplement stops it.'] } },
  { id: 'sp', name: 'Streptococcus pyogenes', gram: 'Gram-positive coccus', cells: {
    bap: ['grow', 'Pinpoint, under 1 mm, with a beta zone several times the colony width. Stab the agar.'], choc: ['grow', 'Grows; hemolysis cannot be read.'],
    mac: ['none', 'Stopped by bile salts and crystal violet.'], cna: ['grow', 'The plate exists to recover it from mixed wound and throat specimens.'],
    he: ['none', 'Excluded by bile salts.'], msa: ['none', 'Will not tolerate 7.5% salt.'],
    bea: ['none', 'Does not hydrolyse esculin in bile; azide also inhibits.'], tm: ['none', 'Vancomycin stops it.'] } },
  { id: 'ef', name: 'Enterococcus faecalis', gram: 'Gram-positive coccus', cells: {
    bap: ['grow', 'Grey, 1-2 mm, usually non-hemolytic.'], choc: ['grow', 'Grows.'],
    mac: ['var', 'Bile tolerance varies; pinpoint colonies may appear, which is a classic cause of a misread urine plate.'], cna: ['grow', 'Spared by the two antibiotics.'],
    he: ['none', 'Excluded by bile salts.'], msa: ['var', 'Some enterococci tolerate the salt; the mannitol reaction is not used to identify them.'],
    bea: ['colour', 'Black halo: esculin hydrolysed in 10% bile, the group D screen, with growth in 6.5% NaCl alongside.'], tm: ['none', 'Vancomycin stops most strains.'] } },
  { id: 'hi', name: 'Haemophilus influenzae', gram: 'Gram-negative coccobacillus', cells: {
    bap: ['none', 'No usable X or V factor: hemin stays inside intact red cells and sheep NADases destroy free NAD. Satellites only beside a staphylococcal streak.'],
    choc: ['grow', 'Large, colourless to grey, opaque; the lysed blood supplies both factors.'],
    mac: ['none', 'Far too selective and nutritionally bare.'], cna: ['none', 'A blood agar base supplies no X or V factor.'],
    he: ['none', 'Excluded.'], msa: ['none', 'Excluded.'], bea: ['none', 'Excluded.'],
    tm: ['var', 'The base is chocolate, so growth is possible; the plate is set up for Neisseria, not for this.'] } },
  { id: 'ng', name: 'Neisseria gonorrhoeae', gram: 'Gram-negative diplococcus', cells: {
    bap: ['none', 'Too fastidious for a sheep blood plate.'], choc: ['grow', 'The non-selective plate used for sterile-site specimens.'],
    mac: ['none', 'Excluded.'], cna: ['none', 'Excluded and unsupported.'],
    he: ['none', 'Excluded.'], msa: ['none', 'Excluded.'], bea: ['none', 'Excluded.'],
    tm: ['grow', 'The selective plate for non-sterile sites. Beware: some strains are inhibited here, so a chocolate plate runs beside it where the site allows.'] } },
];

const SPECIMENS: { id: string; label: string; media: string[]; note: string }[] = [
  { id: 'all', label: 'All media', media: MEDIA.map((m) => m.id), note: 'Every medium in the grid. Pick a specimen to see the routine set-up.' },
  { id: 'urine', label: 'Urine', media: ['bap', 'mac'], note: 'Blood agar plus MacConkey, each inoculated with a calibrated loop so the plate can be counted.' },
  { id: 'throat', label: 'Throat', media: ['bap', 'cna'], note: 'Blood agar with a streak-stab for the oxygen-labile lysin; CNA where mixed oral flora would swamp it.' },
  { id: 'wound', label: 'Wound or tissue', media: ['bap', 'mac', 'cna'], note: 'Blood agar, MacConkey for the Gram negatives, CNA to hold back a swarm, plus anaerobic plates not shown here.' },
  { id: 'stool', label: 'Stool', media: ['mac', 'he'], note: 'MacConkey with a selective enteric agar, plus sorbitol MacConkey and a Campylobacter plate not shown here.' },
  { id: 'csf', label: 'CSF', media: ['bap', 'choc'], note: 'Blood agar and chocolate agar in 5% carbon dioxide: chocolate is the one that grows Haemophilus.' },
  { id: 'genital', label: 'Genital', media: ['choc', 'tm'], note: 'Selective Thayer-Martin for a non-sterile site, with plain chocolate where the site allows it.' },
  { id: 'screen', label: 'Nasal screen', media: ['msa', 'bap'], note: 'A staphylococcal selective or chromogenic plate; blood agar as the general plate.' },
];

function MediaMatrix() {
  const [spec, setSpec] = useState('all');
  const [cell, setCell] = useState<{ o: string; m: string } | null>(null);
  const sp = SPECIMENS.find((s) => s.id === spec) ?? SPECIMENS[0];
  const shown = new Set(sp.media);
  const org = ORGS.find((o) => o.id === cell?.o);
  const med = MEDIA.find((m) => m.id === cell?.m);
  const res = org && med ? org.cells[med.id] : undefined;
  return (
    <Frame id="media-matrix" title="Organism against medium" sub="Tap any cell: what grows, what the colony looks like, and the ingredient that explains it." src={['pl-bam-mac', 'pl-who-meningitis', 'pl-bam-he']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {SPECIMENS.map((s) => (
          <button key={s.id} type="button" onClick={() => setSpec(s.id)} aria-pressed={spec === s.id}
            className={cn('rounded-lg border px-2 py-1 text-xs font-medium transition', spec === s.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {s.label}
          </button>
        ))}
      </div>
      <p className="mb-2 text-xs text-muted-foreground">{sp.note}</p>
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-0 text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-card p-1 text-left font-semibold">Organism</th>
              {MEDIA.map((m) => (
                <th key={m.id} className={cn('p-1 text-center font-semibold', !shown.has(m.id) && 'opacity-35')}>{m.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ORGS.map((o) => (
              <tr key={o.id}>
                <th className="sticky left-0 z-10 bg-card p-1 text-left font-medium italic">{o.name}</th>
                {MEDIA.map((m) => {
                  const r = o.cells[m.id][0];
                  const on = cell?.o === o.id && cell?.m === m.id;
                  return (
                    <td key={m.id} className={cn('p-0.5', !shown.has(m.id) && 'opacity-35')}>
                      <button type="button" onClick={() => setCell({ o: o.id, m: m.id })}
                        aria-label={`${o.name} on ${m.name}: ${OUT_NAME[r]}`}
                        className={cn('h-7 w-full rounded font-bold tabular-nums transition hover:ring-2 hover:ring-primary', on && 'ring-2 ring-primary')}
                        style={{ background: r === 'none' ? 'hsl(var(--muted))' : `hsl(${OUT_HUE[r]} 70% 50% / .22)`, color: r === 'none' ? 'hsl(var(--muted-foreground))' : `hsl(${OUT_HUE[r]} 70% 35%)` }}>
                        {OUT_MARK[r]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
        {(['none', 'grow', 'colour', 'var'] as Out[]).map((k) => (
          <span key={k}><b className="font-mono">{OUT_MARK[k]}</b> {OUT_NAME[k]}</span>
        ))}
      </div>
      <div className="mt-3" aria-live="polite">
        {org && med && res ? (
          <Verdict tone={res[0] === 'none' ? 'stop' : res[0] === 'var' ? 'warn' : 'ok'} title={`${org.name} on ${med.name}: ${OUT_NAME[res[0]]}`}>
            <p>{res[1]}</p>
            <p className="mt-1 opacity-80"><b>The medium:</b> {med.ing}</p>
            <p className="mt-1 opacity-80"><b>Gram stain:</b> {org.gram}</p>
          </Verdict>
        ) : (
          <p className="rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">Tap a cell to see the result and the ingredient behind it.</p>
        )}
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 2. setup-builder ═══════════════════════════ */

interface PlateSpec { name: string; atmos: string; read: string; catches: string; missing: string }
interface SetupSpec { id: string; label: string; question: string; plates: PlateSpec[]; note: string }

const SETUPS: SetupSpec[] = [
  { id: 'urine', label: 'Urine', question: 'Infection or contamination, and how many organisms?', note: 'Plated with a calibrated 1 or 10 microlitre loop so the plate can be counted. Anaerobes are not sought in routine urine.',
    plates: [
      { name: 'Blood agar, calibrated loop', atmos: '35 degC, air or 5% CO2', read: '18-24 h', catches: 'Everything, and gives the colony count and the hemolysis', missing: 'Gram positives, including Staphylococcus saprophyticus and enterococci' },
      { name: 'MacConkey', atmos: '35 degC, air', read: '18-24 h', catches: 'Gram-negative rods, sorted into lactose fermenters and non-fermenters', missing: 'The lactose reading that separates E. coli from Salmonella and the non-fermenters' },
      { name: 'Chromogenic urine agar (optional)', atmos: '35 degC, air', read: '18-24 h', catches: 'Species-level colour coding of the common uropathogens on one plate', missing: 'Nothing essential; it buys a faster presumptive name on mixed plates' },
    ] },
  { id: 'throat', label: 'Throat swab', question: 'Group A Streptococcus, or another beta-hemolytic streptococcus?', note: 'Streak and stab: the oxygen-labile lysin is only seen below the surface.',
    plates: [
      { name: 'Blood agar with a streak-stab', atmos: '35 degC, 5% CO2 or anaerobic', read: '18-24 h, hold to 48 h', catches: 'Beta-hemolytic streptococci, read by the zone around and under the colony', missing: 'The whole point of the culture' },
      { name: 'CNA or selective blood agar', atmos: '35 degC, 5% CO2', read: '18-24 h', catches: 'Beta-hemolytic streptococci where oral Gram-negative flora would swamp the plate', missing: 'A light growth of group A hidden under mixed flora' },
    ] },
  { id: 'wound', label: 'Deep wound or tissue', question: 'Which organisms, aerobic and anaerobic, and in what proportion?', note: 'Deep tissue in an anaerobic transport tube; a superficial swab answers a weaker question.',
    plates: [
      { name: 'Blood agar', atmos: '35 degC, 5% CO2', read: '24 h and 48 h', catches: 'Staphylococci, streptococci, Gram-negative rods, with hemolysis', missing: 'Most of the aerobic answer' },
      { name: 'MacConkey', atmos: '35 degC, air', read: '24 h', catches: 'Gram-negative rods, and it stops Proteus swarming', missing: 'A second organism buried under a swarm' },
      { name: 'CNA or phenylethyl alcohol', atmos: '35 degC, 5% CO2', read: '24 h and 48 h', catches: 'Gram positives separated from swarming and overgrowing Gram negatives', missing: 'A streptococcus under a swarm' },
      { name: 'Pre-reduced Brucella blood agar', atmos: 'Anaerobic, 35 degC', read: 'First read at 48 h, to 72 h', catches: 'All anaerobes, non-selectively', missing: 'Every anaerobe, in a specimen where they are often the point' },
      { name: 'Laked blood with kanamycin and vancomycin', atmos: 'Anaerobic, 33-37 degC', read: '48-72 h', catches: 'Gram-negative anaerobes (Bacteroides, Prevotella) under facultative overgrowth', missing: 'Bacteroides hidden by a fast facultative organism' },
    ] },
  { id: 'stool', label: 'Stool, bloody', question: 'Salmonella, Shigella, Campylobacter or Shiga toxin-producing E. coli?', note: 'The toxin assay is part of the set-up, not an afterthought: non-O157 strains ferment sorbitol.',
    plates: [
      { name: 'MacConkey', atmos: '35 degC, air', read: '18-24 h', catches: 'The general Gram-negative picture and lactose-negative colonies worth picking', missing: 'A broad view of what grew' },
      { name: 'Hektoen or XLD', atmos: '35 degC, air', read: '18-24 h', catches: 'Salmonella (black centres) and Shigella (no sugar fermented, no H2S)', missing: 'Salmonella and Shigella under faecal flora' },
      { name: 'Sorbitol MacConkey', atmos: '37 degC, air', read: '16-24 h', catches: 'O157, as a colourless sorbitol-negative colony', missing: 'O157, the serogroup most linked with haemolytic uraemic syndrome' },
      { name: 'Campylobacter selective agar', atmos: 'Microaerobic 5% O2, 42 degC', read: '48 h and 72 h', catches: 'Campylobacter jejuni and coli', missing: 'The commonest bacterial cause of this presentation in many settings' },
      { name: 'Shiga toxin or gene assay', atmos: 'On stool or broth growth', read: 'Same day', catches: 'Non-O157 Shiga toxin-producing E. coli, which the plates cannot see', missing: 'Every non-O157 Shiga toxin producer' },
    ] },
  { id: 'csf', label: 'CSF', question: 'Which organism, in a sterile site, as fast as possible?', note: 'Volume is small in infants, so the set-up is chosen before any is used up: smear first, then plates, then broth.',
    plates: [
      { name: 'Blood agar', atmos: '35-37 degC, 5% CO2', read: '24 h and 48 h', catches: 'Streptococci including pneumococcus, with hemolysis; Neisseria meningitidis grows well here too', missing: 'The hemolysis clue and a second look at the streptococci' },
      { name: 'Chocolate agar', atmos: '35-37 degC, 5% CO2', read: '24 h and 48 h', catches: 'Haemophilus influenzae and Neisseria meningitidis, which need X and V or are too fastidious for blood agar', missing: 'Haemophilus entirely, so the culture contradicts the Gram stain' },
      { name: 'Enrichment broth', atmos: '35-37 degC', read: 'Subculture at 24 h and later', catches: 'A very small number of organisms, or one partly treated', missing: 'A light growth after antibiotics were given before the tap' },
    ] },
  { id: 'genital', label: 'Genital, gonorrhoea question', question: 'Neisseria gonorrhoeae from a non-sterile site?', note: 'A nucleic acid test is more sensitive; culture is kept where susceptibility testing or a medicolegal isolate is needed.',
    plates: [
      { name: 'Thayer-Martin or Martin-Lewis', atmos: '35-36.5 degC, 5% CO2', read: '24 h and 48 h', catches: 'Gonococci, with the genital flora held back by vancomycin, colistin and an antifungal', missing: 'The isolate, under overgrowth' },
      { name: 'Plain chocolate agar (sterile sites)', atmos: '35-36.5 degC, 5% CO2', read: '24 h and 48 h', catches: 'Strains inhibited by the selective agents, which is a documented problem', missing: 'A vancomycin-susceptible gonococcal strain' },
    ] },
  { id: 'gbs', label: 'Antenatal GBS screen', question: 'Is this pregnant patient colonised with group B Streptococcus?', note: 'Vaginal-rectal swab at 36 0/7 to 37 6/7 weeks. Direct plating alone misses light colonisation.',
    plates: [
      { name: 'Selective Todd-Hewitt broth', atmos: '35-37 degC, ambient or 5% CO2', read: '18-24 h, then subculture', catches: 'Light colonisation, by letting it multiply before plating', missing: 'A lightly colonised patient, reported as negative' },
      { name: 'Blood agar or CNA subculture', atmos: '35-37 degC, 5% CO2', read: '18-24 h after subculture', catches: 'The organism itself, for identification', missing: 'The isolate the broth grew' },
      { name: 'Pigment-independent chromogenic agar', atmos: '35-37 degC', read: '18-24 h', catches: 'Non-pigmented strains that a pigment-based read would miss', missing: 'Non-haemolytic, non-pigmented strains' },
    ] },
];

function SetupBuilder() {
  const [id, setId] = useState('csf');
  const [off, setOff] = useState<Record<string, boolean>>({});
  const s = SETUPS.find((x) => x.id === id) ?? SETUPS[0];
  const dropped = s.plates.filter((p) => off[`${s.id}|${p.name}`]);
  return (
    <Frame id="setup-builder" title="Build the set-up" sub="Pick the specimen, then switch a plate off to see what it would have cost you." src={['pl-who-meningitis', 'pl-mmwr-stec', 'pl-asm-gbs', 'pl-remel-lkv']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {SETUPS.map((x) => (
          <button key={x.id} type="button" onClick={() => setId(x.id)} aria-pressed={id === x.id}
            className={cn('rounded-lg border px-2 py-1 text-xs font-medium transition', id === x.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-muted/60 p-3 text-sm"><b>Clinical question:</b> {s.question}<div className="mt-1 text-xs text-muted-foreground">{s.note}</div></div>
      <ul className="mt-3 space-y-2">
        {s.plates.map((p) => {
          const key = `${s.id}|${p.name}`;
          const isOff = !!off[key];
          return (
            <li key={key} className={cn('rounded-xl border p-2.5 transition', isOff ? 'border-rose-500/50 bg-rose-500/5' : 'bg-card')}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className={cn('font-semibold', isOff && 'line-through opacity-70')}>{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.atmos} &middot; read {p.read}</div>
                </div>
                <button type="button" onClick={() => setOff({ ...off, [key]: !isOff })}
                  className="shrink-0 rounded-lg border px-2 py-1 text-xs font-medium hover:bg-muted">
                  {isOff ? 'Put it back' : 'Leave it out'}
                </button>
              </div>
              <div className="mt-1 text-sm"><b>There to catch:</b> {p.catches}</div>
              {isOff && <div className="mt-1 text-sm text-rose-700 dark:text-rose-300"><b>Missed without it:</b> {p.missing}</div>}
            </li>
          );
        })}
      </ul>
      <div className="mt-3" aria-live="polite">
        {dropped.length === 0
          ? <Verdict tone="ok" title="Set-up complete">Every plate the clinical question needs is up, with its atmosphere, temperature and read days.</Verdict>
          : <Verdict tone="stop" title={`${dropped.length} plate${dropped.length > 1 ? 's' : ''} missing`}>This set-up can no longer answer the question in full. A missing plate does not produce a wrong answer; it produces a confident negative.</Verdict>}
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 3. plate-chem ═══════════════════════════ */

type Sugar = 'none' | 'lactose' | 'mannitol' | 'sorbitol';
type Indicator = 'none' | 'neutral' | 'phenol';

const CHEM_ORGS = [
  { id: 'sa', name: 'Staphylococcus aureus', gram: 'pos', salt: true, ferments: { lactose: true, mannitol: true, sorbitol: false } },
  { id: 'sp', name: 'Streptococcus pyogenes', gram: 'pos', salt: false, ferments: { lactose: true, mannitol: false, sorbitol: false } },
  { id: 'ec', name: 'Escherichia coli', gram: 'neg', salt: false, ferments: { lactose: true, mannitol: true, sorbitol: true } },
  { id: 'o157', name: 'E. coli O157', gram: 'neg', salt: false, ferments: { lactose: true, mannitol: true, sorbitol: false } },
  { id: 'st', name: 'Salmonella', gram: 'neg', salt: false, ferments: { lactose: false, mannitol: true, sorbitol: true } },
] as const;

function PlateChem() {
  const [bile, setBile] = useState(true);
  const [violet, setViolet] = useState(true);
  const [salt, setSalt] = useState(false);
  const [colistin, setColistin] = useState(false);
  const [sugar, setSugar] = useState<Sugar>('lactose');
  const [ind, setInd] = useState<Indicator>('neutral');

  const rows = CHEM_ORGS.map((o) => {
    const blocked: string[] = [];
    if (o.gram === 'pos' && bile) blocked.push('bile salts 1.5 g/L');
    if (o.gram === 'pos' && violet) blocked.push('crystal violet 0.001 g/L');
    if (o.gram === 'neg' && colistin) blocked.push('colistin and nalidixic acid');
    if (salt && !o.salt) blocked.push('7.5% sodium chloride');
    const grows = blocked.length === 0;
    const acid = sugar !== 'none' && o.ferments[sugar as 'lactose' | 'mannitol' | 'sorbitol'];
    const colour = !grows ? 'none' : ind === 'none' ? 'cream' : acid ? (ind === 'neutral' ? 'pink' : 'yellow') : 'colourless';
    return { ...o, grows, blocked, acid, colour };
  });
  const COLOUR_FILL: Record<string, string> = { none: 'transparent', cream: 'hsl(40 25% 86%)', pink: 'hsl(340 70% 62%)', yellow: 'hsl(50 85% 58%)', colourless: 'hsl(40 15% 92%)' };
  const named = rows.filter((r) => r.grows);
  const indName = ind === 'none' ? 'no indicator' : ind === 'neutral' ? 'neutral red (pink below about pH 6.8)' : 'phenol red (yellow below about pH 6.8)';
  const matches =
    bile && violet && !salt && !colistin && sugar === 'lactose' && ind === 'neutral' ? 'You have just built MacConkey agar.'
    : salt && sugar === 'mannitol' && ind === 'phenol' && !bile && !violet ? 'You have just built mannitol salt agar.'
    : bile && violet && !salt && !colistin && sugar === 'sorbitol' && ind === 'neutral' ? 'You have just built sorbitol MacConkey agar.'
    : colistin && sugar === 'none' ? 'With a blood base, this is CNA: Gram positives only, hemolysis still readable.'
    : '';

  return (
    <Frame id="plate-chem" title="Build a plate, ingredient by ingredient" sub="Add the selective agents, the sugar and the indicator, and watch the drawn colonies answer." src={['pl-bam-mac', 'pl-bam-msa', 'pl-mmwr-stec']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="Bile salts 1.5 g/L" on={bile} onChange={setBile} hint="Inhibits Gram positives" />
        <Toggle label="Crystal violet 0.001 g/L" on={violet} onChange={setViolet} hint="Inhibits Gram positives" />
        <Toggle label="Sodium chloride 7.5%" on={salt} onChange={setSalt} hint="Only staphylococci tolerate it" />
        <Toggle label="Colistin and nalidixic acid" on={colistin} onChange={setColistin} hint="Inhibits Gram-negative rods" />
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Segmented label="Sugar" value={sugar} onChange={setSugar} options={[{ v: 'none', l: 'None' }, { v: 'lactose', l: 'Lactose' }, { v: 'mannitol', l: 'Mannitol' }, { v: 'sorbitol', l: 'Sorbitol' }]} />
        <Segmented label="pH indicator" value={ind} onChange={setInd} options={[{ v: 'none', l: 'None' }, { v: 'neutral', l: 'Neutral red' }, { v: 'phenol', l: 'Phenol red' }]} />
      </div>

      <svg viewBox="0 0 360 170" className="mt-3 h-auto w-full" role="img" aria-label="Cross-section of an agar plate with colonies on the surface">
        <title>Agar plate cross-section with drawn colonies</title>
        <rect x={14} y={92} width={332} height={48} rx={5} fill="hsl(40 22% 80%)" stroke="currentColor" strokeOpacity={0.35} />
        <rect x={14} y={92} width={332} height={6} fill="hsl(40 18% 72%)" />
        <text x={20} y={134} fontSize={9} className="text-muted-foreground" fill="currentColor">agar, {indName}</text>
        {rows.map((r, i) => {
          const x = 44 + i * 66;
          return (
            <g key={r.id}>
              {r.grows ? (
                <>
                  <ellipse cx={x} cy={90} rx={15} ry={8} fill={COLOUR_FILL[r.colour]} stroke="currentColor" strokeOpacity={0.5} />
                  {r.colour === 'pink' && <ellipse cx={x} cy={99} rx={22} ry={5} fill="hsl(340 70% 62% / .3)" />}
                  {r.colour === 'yellow' && <ellipse cx={x} cy={99} rx={22} ry={5} fill="hsl(50 85% 58% / .45)" />}
                  <text x={x} y={76} textAnchor="middle" fontSize={9} fontWeight={700} fill="currentColor">{r.colour === 'pink' ? 'acid' : r.colour === 'yellow' ? 'acid' : r.colour === 'colourless' ? 'no acid' : 'growth'}</text>
                </>
              ) : (
                <>
                  <line x1={x - 10} y1={80} x2={x + 10} y2={100} stroke="hsl(0 70% 55%)" strokeWidth={2} />
                  <line x1={x + 10} y1={80} x2={x - 10} y2={100} stroke="hsl(0 70% 55%)" strokeWidth={2} />
                  <text x={x} y={76} textAnchor="middle" fontSize={9} fontWeight={700} fill="hsl(0 70% 45%)">inhibited</text>
                </>
              )}
              <text x={x} y={154} textAnchor="middle" fontSize={8} className="text-muted-foreground" fill="currentColor">{r.name.split(' ')[0]}</text>
              <text x={x} y={163} textAnchor="middle" fontSize={8} className="text-muted-foreground" fill="currentColor">{r.name.split(' ').slice(1).join(' ')}</text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 space-y-1 text-sm" aria-live="polite">
        {rows.map((r) => (
          <div key={r.id} className="rounded-lg bg-muted/50 px-2 py-1">
            <b className="italic">{r.name}</b>{' - '}
            {r.grows
              ? <>grows; {sugar === 'none' ? 'no sugar to ferment, so no indicator change' : r.acid ? `ferments ${sugar}, acidifying the agar around the colony` : `does not ferment ${sugar}, so it uses peptone and the local pH rises`}{ind !== 'none' && r.acid ? `, and the ${ind === 'neutral' ? 'neutral red turns the colony pink' : 'phenol red turns the agar yellow'}` : ''}.</>
              : <>inhibited by {r.blocked.join(' and ')}.</>}
          </div>
        ))}
      </div>
      <div className="mt-3">
        <Verdict tone={named.length === 0 ? 'stop' : named.length <= 2 ? 'ok' : 'warn'} title={`${named.length} of 5 organisms grow on this plate`}>
          {named.length === 0 ? 'Nothing grows: the selective agents now exclude every organism on the bench, which is a real way to build a useless plate.'
            : named.length === 5 ? 'Nothing is selected out. This is an enriched, possibly differential plate, not a selective one.'
            : 'Selection is working. Remember the cost: every inhibitor that keeps the flora down keeps some target strains down too.'}
          {matches && <p className="mt-1 font-semibold">{matches}</p>}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 4. medium-fail ═══════════════════════════ */

interface FailCase { id: string; story: string; data: [string, string][]; causes: { k: string; label: string; ok?: boolean; why: string }[]; fix: string }
const FAILS: FailCase[] = [
  { id: 'campy', story: 'A 6-year-old has had five days of cramping diarrhoea. The stool culture is reported as no enteric pathogen isolated. The worksheet shows the Campylobacter plate was put in the 35 degC carbon dioxide incubator and read at 24 h.',
    data: [['Plate', 'Campy selective agar'], ['Atmosphere', '5% CO2'], ['Temperature', '35 degC'], ['Read', '24 h only']],
    causes: [
      { k: 'atm', label: 'Atmosphere and temperature', ok: true, why: 'Campylobacter needs a microaerobic 5% oxygen atmosphere at 42 degC, and most laboratories read at 48 h and hold to 72 h. A carbon dioxide incubator at 35 degC does not give a microaerobic oxygen tension.' },
      { k: 'med', label: 'Wrong medium chosen', why: 'The medium was right. A Campy selective agar is exactly what the question needs.' },
      { k: 'trans', label: 'Transport delay', why: 'Delay can reduce yield, but the documented atmosphere and temperature would have grown nothing even from a fresh specimen.' },
      { k: 'abx', label: 'Prior antibiotics', why: 'Possible, but you cannot invoke it while the incubation conditions themselves could not support growth.' },
    ],
    fix: 'Re-incubate or repeat on Campy selective agar microaerobically at 42 degC, reading at 48 h and 72 h.' },
  { id: 'hflu', story: 'CSF from a 7-week-old shows neutrophils and small pleomorphic Gram-negative coccobacilli. At 48 h the culture is reported as no growth. The worksheet shows blood agar and MacConkey were set up.',
    data: [['Direct smear', 'Gram-negative coccobacilli'], ['Plates', 'blood agar, MacConkey'], ['Atmosphere', '5% CO2, 35 degC'], ['Read', '24 h and 48 h']],
    causes: [
      { k: 'med', label: 'A medium was missing from the set-up', ok: true, why: 'No chocolate plate was set up. Haemophilus influenzae cannot grow on a sheep blood plate, which supplies no usable hemin or NAD, and MacConkey is both too selective and too bare for it.' },
      { k: 'atm', label: 'Atmosphere was wrong', why: '35 degC in 5% carbon dioxide is correct for a CSF set-up.' },
      { k: 'read', label: 'Plates were read too early', why: 'A 48 h read is adequate; the organism would simply never appear on these two media.' },
      { k: 'smear', label: 'The Gram stain was over-read', why: 'Never explain away a smear that fits the clinical picture. The set-up is the thing that failed.' },
    ],
    fix: 'Set up chocolate agar in 5% carbon dioxide, and prove the factor requirement with a satellite test or X and V strips.' },
  { id: 'anaer', story: 'Pus from a liver abscess is reported as no growth at 48 h. The worksheet shows blood agar, MacConkey and chocolate, all in the carbon dioxide incubator, with the specimen delivered in a dry swab tube.',
    data: [['Specimen', 'dry swab, 4 h at room air'], ['Plates', 'blood, MacConkey, chocolate'], ['Atmosphere', '5% CO2 only'], ['Anaerobic plates', 'none set up']],
    causes: [
      { k: 'anaer', label: 'No anaerobic transport and no anaerobic plates', ok: true, why: 'An abscess is the classic mixed aerobic and anaerobic specimen. A dry swab in air kills strict anaerobes, and no pre-reduced plate was set up to grow the survivors.' },
      { k: 'mac', label: 'MacConkey was unnecessary here', why: 'MacConkey adds little but costs nothing, and leaving it out would not have changed this result.' },
      { k: 'vol', label: 'Too little specimen was submitted', why: 'A swab is a poor specimen for an abscess, but the decisive failures are the transport in air and the missing anaerobic plates.' },
      { k: 'temp', label: 'Incubated at the wrong temperature', why: '35 degC is correct; the atmosphere, not the temperature, is the problem.' },
    ],
    fix: 'Repeat with aspirated pus in an anaerobic transport tube, onto pre-reduced Brucella blood agar and a laked blood kanamycin-vancomycin plate, held anaerobically to 72 h.' },
  { id: 'gc', story: 'A urethral swab from a symptomatic adult is reported as no Neisseria gonorrhoeae isolated, while the nucleic acid test on the same visit is positive. The selective plate was correctly incubated.',
    data: [['Plate', 'Martin-Lewis only'], ['Atmosphere', '5% CO2, 36 degC'], ['Read', '24 h and 48 h'], ['NAAT', 'positive', ]],
    causes: [
      { k: 'sel', label: 'The selective agents inhibited the strain', ok: true, why: 'CDC states that some strains of N. gonorrhoeae are inhibited on selective media, which is why a plain chocolate plate is set up in parallel where the specimen site allows it.' },
      { k: 'atm', label: 'Carbon dioxide was not supplied', why: 'The worksheet shows 5% carbon dioxide at 36 degC, which is the recommended condition.' },
      { k: 'naat', label: 'The nucleic acid test was a false positive', why: 'Possible in principle, but culture failing where a more sensitive test succeeds is the expected direction, not a paradox.' },
      { k: 'read', label: 'The plate was read too late', why: 'Reads at 24 and 48 h are exactly what is recommended.' },
    ],
    fix: 'Where the site allows, set up a non-selective chocolate plate alongside the selective one; treat on the nucleic acid result and culture again if susceptibility data are needed.' },
];

function MediumFail() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const c = FAILS[i];
  const chosen = c.causes.find((x) => x.k === pick);
  const next = () => { setI((i + 1) % FAILS.length); setPick(null); };
  return (
    <Frame id="medium-fail" title="Nothing grew. Why?" sub="Four cultures that failed. Find the step that lost the organism, then read the corrected set-up." src={['pl-eid-campy', 'pl-who-meningitis', 'pl-remel-lkv', 'pl-cdc-std-lab']}>
      <div className="mb-2 text-xs text-muted-foreground">Case {i + 1} of {FAILS.length}</div>
      <p className="text-sm">{c.story}</p>
      <dl className="mt-2 grid grid-cols-2 gap-1 text-xs sm:grid-cols-4">
        {c.data.map(([k, v]) => (
          <div key={k} className="rounded-lg bg-muted/60 px-2 py-1"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {c.causes.map((x) => (
          <button key={x.k} type="button" disabled={!!pick} onClick={() => setPick(x.k)}
            className={cn('rounded-xl border p-2.5 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5',
              pick && x.ok && 'border-emerald-500 bg-emerald-500/10', pick === x.k && !x.ok && 'border-rose-500 bg-rose-500/10')}>
            {x.label}
          </button>
        ))}
      </div>
      {chosen && (
        <div className="fade-in mt-3" aria-live="polite">
          <Verdict tone={chosen.ok ? 'ok' : 'stop'} title={chosen.ok ? 'That is the step that failed' : 'Not the decisive step'}>
            <p>{chosen.why}</p>
            <p className="mt-1"><b>Corrected set-up:</b> {c.fix}</p>
          </Verdict>
          <div className="mt-2 flex justify-end"><Button onClick={next}><RotateCcw className="h-4 w-4" /> Next case</Button></div>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 5. plate-reader ═══════════════════════════ */

const MM = 2.2; // drawing units per millimetre
const R_PLATE = 44 * MM; // a 90 mm plate, drawn to scale

type Look = 'colonies' | 'swarm' | 'satellite';
interface PlatePreset {
  id: string; label: string; medium: string; look: Look; seed: number;
  n24: number; n48: number; mm24: number; mm48: number;
  fill: string; halo?: 'beta' | 'alpha'; haloMm: number;
  features: [string, string][]; answer: string; options: string[]; next: string;
}

const PLATES: PlatePreset[] = [
  { id: 'sa', label: 'Golden beta on blood agar', medium: 'Blood agar, 5% sheep blood', look: 'colonies', seed: 11,
    n24: 46, n48: 46, mm24: 1.6, mm48: 2.8, fill: 'hsl(45 70% 62%)', halo: 'beta', haloMm: 3.2,
    features: [['Size', '1.6 mm at 24 h, 2.8 mm at 48 h'], ['Elevation and surface', 'convex, smooth, glistening'], ['Consistency', 'butyrous'], ['Pigment', 'golden, from staphyloxanthin; many isolates are white'], ['Hemolysis', 'beta, a narrow clear zone round each colony']],
    answer: 'Staphylococcus aureus or another staphylococcus', options: ['Staphylococcus aureus or another staphylococcus', 'Group A Streptococcus', 'Streptococcus pneumoniae', 'Enterococcus faecalis'],
    next: 'Catalase from a non-blood plate, then slide and tube coagulase or a latex test. Colour alone is not enough: Staphylococcus lugdunensis is beta-hemolytic with a positive slide test.' },
  { id: 'gas', label: 'Pinpoint beta on blood agar', medium: 'Blood agar with a streak-stab', look: 'colonies', seed: 23,
    n24: 58, n48: 58, mm24: 0.6, mm48: 1.0, fill: 'hsl(210 12% 88%)', halo: 'beta', haloMm: 7,
    features: [['Size', '0.6 mm at 24 h: pinpoint'], ['Elevation and surface', 'convex, translucent, glistening'], ['Hemolysis', 'beta, a wide clear zone many times the colony width'], ['Reading', 'zone-to-colony ratio is the striking feature, not the colony'], ['Stab track', 'clear below the surface as well']],
    answer: 'Group A Streptococcus', options: ['Staphylococcus aureus or another staphylococcus', 'Group A Streptococcus', 'Viridans group streptococcus', 'Klebsiella pneumoniae'],
    next: 'Catalase negative, then a latex group A test, or PYR and a bacitracin disk. A latex group result answers a throat swab in minutes and needs nothing further.' },
  { id: 'spn', label: 'Alpha, flattening at 48 h', medium: 'Blood agar, 5% CO2', look: 'colonies', seed: 31,
    n24: 40, n48: 40, mm24: 0.9, mm48: 1.4, fill: 'hsl(150 18% 86%)', halo: 'alpha', haloMm: 2.4,
    features: [['Size', '0.9 mm at 24 h, 1.4 mm at 48 h'], ['Surface', 'moist and glistening at 24 h, flattened with a depressed centre by 48 h'], ['Hemolysis', 'alpha, a green zone under and around the colony'], ['Mechanism', 'autolysin flattens the centre, the draughtsman appearance'], ['Caution', 'the mitis group looks identical']],
    answer: 'Streptococcus pneumoniae', options: ['Streptococcus pneumoniae', 'Group B Streptococcus', 'Staphylococcus epidermidis', 'Enterococcus faecalis'],
    next: 'Optochin 5 microgram disk in 5% carbon dioxide, cut-off 14 mm; a borderline zone goes to bile solubility. MALDI-TOF alone cannot settle pneumococcus against the mitis group.' },
  { id: 'ecmac', label: 'Pink on MacConkey', medium: 'MacConkey agar', look: 'colonies', seed: 43,
    n24: 70, n48: 70, mm24: 2.2, mm48: 3.0, fill: 'hsl(340 70% 58%)', haloMm: 0,
    features: [['Size', '2.2 mm at 24 h'], ['Colour', 'pink, with a pink halo of precipitated bile salts in heavy growth'], ['Reaction', 'lactose fermented, so neutral red turns below about pH 6.8'], ['Consistency', 'butyrous, not mucoid'], ['Margin', 'entire']],
    answer: 'A lactose-fermenting Enterobacterales, such as Escherichia coli', options: ['A lactose-fermenting Enterobacterales, such as Escherichia coli', 'Salmonella or Shigella', 'Pseudomonas aeruginosa', 'Staphylococcus aureus'],
    next: 'Oxidase from a non-selective plate (negative here), spot indole, then MALDI-TOF with the susceptibility panel in parallel. Pink reports a sugar, not a species.' },
  { id: 'kp', label: 'Large mucoid on MacConkey', medium: 'MacConkey agar', look: 'colonies', seed: 57,
    n24: 34, n48: 34, mm24: 3.4, mm48: 4.6, fill: 'hsl(340 60% 66%)', haloMm: 0,
    features: [['Size', '3.4 mm at 24 h, 4.6 mm at 48 h: large'], ['Elevation', 'dome-shaped and raised'], ['Consistency', 'mucoid; runs together and strings on a loop'], ['Colour', 'pink: lactose fermented'], ['Extra test', 'a viscous thread on lifting is a positive string test']],
    answer: 'A mucoid lactose fermenter, such as Klebsiella pneumoniae', options: ['A mucoid lactose fermenter, such as Klebsiella pneumoniae', 'Proteus mirabilis', 'Group B Streptococcus', 'Candida albicans'],
    next: 'Identify the isolate, and do a string test: hypermucoviscous strains may be wild-type susceptible yet behave aggressively. Mucoid Escherichia coli looks the same, so the plate is suggestive only.' },
  { id: 'pa', label: 'Spreading with a metallic sheen', medium: 'Blood agar', look: 'colonies', seed: 67,
    n24: 24, n48: 24, mm24: 3.0, mm48: 4.8, fill: 'hsl(150 45% 55%)', haloMm: 0,
    features: [['Form and elevation', 'flat and spreading, irregular margin'], ['Surface', 'metallic sheen, sometimes ground-glass'], ['Pigment', 'blue pyocyanin plus green-yellow pyoverdine diffusing into the agar'], ['Odour', 'grape-like'], ['Caution', 'pyocyanin is made by 90-95% of strains, so some isolates are colourless']],
    answer: 'Pseudomonas aeruginosa', options: ['Escherichia coli', 'Pseudomonas aeruginosa', 'Proteus mirabilis', 'Streptococcus pneumoniae'],
    next: 'Oxidase positive, colourless on MacConkey, then MALDI-TOF. A non-pigmented isolate is identified the same way: do not require the green.' },
  { id: 'hi', label: 'Satellites round a streak', medium: 'Blood agar cross-streaked with Staphylococcus aureus', look: 'satellite', seed: 79,
    n24: 40, n48: 40, mm24: 0.4, mm48: 0.6, fill: 'hsl(210 10% 90%)', haloMm: 0,
    features: [['Distribution', 'pinpoint colonies only within a few millimetres of the streak'], ['Size', '0.4 mm, largest nearest the streak'], ['Elsewhere on the plate', 'no growth at all'], ['Mechanism', 'the streak organism leaks V factor (NAD) into the agar'], ['On chocolate agar', 'grows across the whole plate']],
    answer: 'Haemophilus influenzae or another V factor-dependent organism', options: ['Haemophilus influenzae or another V factor-dependent organism', 'Streptococcus pneumoniae', 'Neisseria meningitidis', 'Enterococcus faecalis'],
    next: 'X and V factor strips or disks on a factor-free medium, then MALDI-TOF. The nutritionally variant streptococci satellite the same way, so a Gram stain comes first.' },
  { id: 'pm', label: 'Swarming waves on blood agar', medium: 'Blood agar', look: 'swarm', seed: 91,
    n24: 0, n48: 0, mm24: 0, mm48: 0, fill: 'hsl(210 12% 85%)', haloMm: 0,
    features: [['Form', 'concentric waves advancing from the inoculum, no discrete colonies'], ['Reading', 'the plate cannot be read for a second organism'], ['On MacConkey', 'discrete colourless colonies, because bile salts stop the swarm'], ['On phenylethyl alcohol agar', 'also discrete'], ['Odour', 'often distinctive']],
    answer: 'A swarming Proteus species', options: ['Confluent growth from too heavy an inoculum', 'A swarming Proteus species', 'A mould spreading over the agar', 'Contamination of the plate before inoculation'],
    next: 'Read the MacConkey or phenylethyl alcohol plate for everything else, then identify the swarmer from a discrete colony there.' },
];

function PlateReader() {
  const [id, setId] = useState('gas');
  const [hours, setHours] = useState<'24' | '48'>('24');
  const [transmitted, setTransmitted] = useState(true);
  const [ruler, setRuler] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const p = PLATES.find((x) => x.id === id) ?? PLATES[0];
  const n = hours === '24' ? p.n24 : p.n48;
  const mm = hours === '24' ? p.mm24 : p.mm48;
  const colonies = useMemo(() => colonyField(p.seed, n, R_PLATE, Math.max(1.2, (mm * MM) / 2)), [p.seed, n, mm]);
  const halo = p.halo && transmitted ? p.haloMm : 0;
  const haloFill = p.halo === 'alpha' ? 'hsl(110 45% 42% / .35)' : 'hsl(45 30% 96% / .85)';
  const choose = (o: string) => { if (!pick) setPick(o); };
  const reset = (nid: string) => { setId(nid); setPick(null); };

  return (
    <Frame id="plate-reader" title="Read the plate" sub="A plate drawn to scale. Measure with the ruler, switch to transmitted light for hemolysis, then name the group." src={['pl-who-meningitis', 'pl-bam-staph', 'pl-pyocyanin', 'pl-bam-mac']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {PLATES.map((x) => (
          <button key={x.id} type="button" onClick={() => reset(x.id)} aria-pressed={id === x.id}
            className={cn('rounded-lg border px-2 py-1 text-xs font-medium transition', id === x.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Segmented label="Read at" value={hours} onChange={setHours} options={[{ v: '24', l: '24 h' }, { v: '48', l: '48 h' }]} />
        <Toggle label="Transmitted light" on={transmitted} onChange={setTransmitted} hint="Look through the agar, not at it" />
        <Toggle label="Ruler" on={ruler} onChange={setRuler} hint="Millimetre scale across the plate" />
      </div>

      <div className="mt-3 flex justify-center">
        <svg viewBox="0 0 220 230" className="h-auto w-full max-w-sm" role="img" aria-label={`Agar plate: ${p.label}, read at ${hours} hours`}>
          <title>{`${p.label}, ${p.medium}, read at ${hours} h`}</title>
          <circle cx={110} cy={110} r={R_PLATE + 5} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
          <circle cx={110} cy={110} r={R_PLATE} fill={p.medium.startsWith('MacConkey') ? 'hsl(345 30% 82%)' : transmitted ? 'hsl(355 45% 58%)' : 'hsl(355 50% 36%)'} />
          {p.look === 'swarm' && (
            <g>
              {[0.22, 0.38, 0.54, 0.7, 0.86].map((f) => (
                <circle key={f} cx={110} cy={110} r={R_PLATE * f} fill="none" stroke="hsl(210 12% 92% / .8)" strokeWidth={5} />
              ))}
              <circle cx={110} cy={110} r={8} fill="hsl(210 12% 92%)" />
              <text x={110} y={112} textAnchor="middle" fontSize={7} fill="hsl(210 20% 25%)">inoculum</text>
            </g>
          )}
          {p.look === 'satellite' && (
            <g>
              <line x1={110 - R_PLATE * 0.75} y1={110} x2={110 + R_PLATE * 0.75} y2={110} stroke="hsl(45 70% 66%)" strokeWidth={7} strokeLinecap="round" />
              {colonies.slice(0, 26).map((c, k) => {
                const x = 110 + (c.x * 0.8);
                const y = 110 + ((k % 2 ? 1 : -1) * (6 + Math.abs(c.y) * 0.18));
                return <circle key={k} cx={x} cy={y} r={Math.max(1, (mm * MM) / 2)} fill={p.fill} />;
              })}
              <text x={110} y={110 - R_PLATE + 12} textAnchor="middle" fontSize={7} fill="hsl(40 30% 92%)">Staphylococcus aureus streak</text>
            </g>
          )}
          {p.look === 'colonies' && (
            <g>
              {[0, 1, 2, 3].map((q) => (
                <path key={q} d={pathOf(streakPath(R_PLATE * 0.92, q, p.seed).map(([a, b]) => [a + 110, b + 110] as [number, number]), (v) => v, (v) => v)}
                  fill="none" stroke="currentColor" strokeOpacity={0.08} strokeWidth={6} />
              ))}
              {halo > 0 && colonies.map((c, k) => (
                <circle key={`h${k}`} cx={110 + c.x} cy={110 + c.y} r={c.r + (halo * MM) / 2} fill={haloFill} />
              ))}
              {colonies.map((c, k) => (
                <circle key={k} cx={110 + c.x} cy={110 + c.y} r={c.r} fill={p.fill} stroke="hsl(0 0% 20% / .25)" strokeWidth={0.4} />
              ))}
            </g>
          )}
          {ruler && (
            <g>
              <rect x={110 - R_PLATE} y={200} width={R_PLATE * 2} height={14} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} />
              {Array.from({ length: 45 }, (_, k) => k * 2).map((k) => (
                <line key={k} x1={110 - R_PLATE + k * MM} y1={200} x2={110 - R_PLATE + k * MM} y2={k % 10 === 0 ? 211 : 205} stroke="currentColor" strokeOpacity={0.7} />
              ))}
              {[0, 20, 40, 60, 80].map((k) => (
                <text key={k} x={110 - R_PLATE + k * MM} y={225} textAnchor="middle" fontSize={7} className="text-muted-foreground" fill="currentColor">{k}</text>
              ))}
              <text x={110 + R_PLATE} y={225} textAnchor="end" fontSize={7} className="text-muted-foreground" fill="currentColor">mm</text>
            </g>
          )}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Medium" value={<span className="text-sm">{p.medium.split(',')[0]}</span>} />
        <Stat label="Colony size" value={mm > 0 ? `${mm} mm` : 'n/a'} />
        <Stat label="Colonies counted" value={n > 0 ? n : 'confluent'} />
        <Stat label="Hemolysis zone" value={p.halo ? `${p.haloMm} mm` : 'none'} />
      </div>
      {p.halo && mm > 0 && (
        <p className="mt-1 text-xs text-muted-foreground">
          Zone {(p.haloMm + mm).toFixed(1)} mm across a {mm} mm colony: a cleared rim of {clearingRadiusMm(p.haloMm + mm, mm).toFixed(1)} mm, a zone-to-colony ratio of {zoneRatio(p.haloMm + mm, mm)}.
        </p>
      )}

      <div className="mt-3">
        <div className="mb-1 text-sm font-medium">Name the organism group</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {p.options.map((o) => (
            <button key={o} type="button" disabled={!!pick} onClick={() => choose(o)}
              className={cn('rounded-xl border p-2 text-left text-sm transition', !pick && 'hover:border-primary hover:bg-primary/5',
                pick && o === p.answer && 'border-emerald-500 bg-emerald-500/10', pick === o && o !== p.answer && 'border-rose-500 bg-rose-500/10')}>
              {o}
            </button>
          ))}
        </div>
      </div>
      {pick && (
        <div className="fade-in mt-3" aria-live="polite">
          <Verdict tone={pick === p.answer ? 'ok' : 'warn'} title={pick === p.answer ? `Right: ${p.answer}` : `It is ${p.answer}`}>
            <ul className="mt-1 space-y-0.5">
              {p.features.map(([k, v]) => <li key={k}><b>{k}:</b> {v}</li>)}
            </ul>
            <p className="mt-2"><b>Next bench step:</b> {p.next}</p>
          </Verdict>
          <div className="mt-2 flex justify-end"><Button variant="outline" onClick={() => setPick(null)}><RotateCcw className="h-4 w-4" /> Try again</Button></div>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 6. hemolysis-lab ═══════════════════════════ */

const HEM_PRESETS: { id: string; label: string; labile: number; stable: number; oxygen: number; orgs: string }[] = [
  { id: 'gas', label: 'Group A Streptococcus', labile: 0.85, stable: 0.5, oxygen: 1, orgs: 'Streptococcus pyogenes makes both an oxygen-labile and an oxygen-stable lysin, which is why the stab track clears even when a surface colony looks weak.' },
  { id: 'gbs', label: 'Group B Streptococcus', labile: 0.2, stable: 0.45, oxygen: 1, orgs: 'Streptococcus agalactiae gives a narrow beta zone that is easy to miss, and some strains are non-hemolytic altogether.' },
  { id: 'spn', label: 'Pneumococcus or viridans', labile: 0.1, stable: 0.3, oxygen: 1, orgs: 'Partial lysis only: hemoglobin is oxidised to a green-brown product, the alpha pattern of Streptococcus pneumoniae and the mitis group.' },
  { id: 'ef', label: 'Enterococcus faecalis', labile: 0.05, stable: 0.05, oxygen: 1, orgs: 'No change in the agar at all. Gamma on its own is not a species clue.' },
  { id: 'cp', label: 'Clostridium perfringens', labile: 0.6, stable: 0.7, oxygen: 0.9, orgs: 'Two lysins give the double zone: an inner clear ring with a wider hazy outer ring.' },
];

function HemolysisLab() {
  const [labile, setLabile] = useState(0.85);
  const [stable, setStable] = useState(0.5);
  const [oxygen, setOxygen] = useState(1);
  const [stab, setStab] = useState(true);
  const [note, setNote] = useState(HEM_PRESETS[0].orgs);
  const h = hemolysisOf(labile, stable, oxygen);
  const ZONE: Record<string, string> = { beta: 'hsl(45 30% 96% / .9)', alpha: 'hsl(110 45% 40% / .45)', gamma: 'transparent', double: 'hsl(45 30% 96% / .9)' };
  const apply = (p: typeof HEM_PRESETS[number]) => { setLabile(p.labile); setStable(p.stable); setOxygen(p.oxygen); setNote(p.orgs); };
  const label: Record<string, string> = { beta: 'Beta: complete lysis, a clear zone', alpha: 'Alpha: partial lysis, green discoloration', gamma: 'Gamma: no change in the agar', double: 'Double zone: inner clear, outer hazy' };
  return (
    <Frame id="hemolysis-lab" title="Hemolysis bench" sub="Set the two lysins and the oxygen, then compare the surface with the stab track." src={['pl-who-meningitis']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {HEM_PRESETS.map((p) => (
          <button key={p.id} type="button" onClick={() => apply(p)} className="rounded-lg border px-2 py-1 text-xs font-medium hover:bg-muted">{p.label}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Slider label="Oxygen-labile lysin" value={Math.round(labile * 100)} min={0} max={100} unit="%" onChange={(v) => setLabile(v / 100)} hint="Works only where oxygen is low" accent="hsl(145 70% 45%)" />
        <Slider label="Oxygen-stable lysin" value={Math.round(stable * 100)} min={0} max={100} unit="%" onChange={(v) => setStable(v / 100)} hint="Works at the surface too" accent="hsl(145 70% 45%)" />
        <Slider label="Surface oxygen" value={Math.round(oxygen * 100)} min={0} max={100} unit="%" onChange={(v) => setOxygen(v / 100)} hint="100% = air; 0% = anaerobic jar" accent="hsl(200 70% 50%)" />
      </div>
      <Toggle label="Stab the agar" on={stab} onChange={setStab} hint="Carries inoculum below the surface" />

      <svg viewBox="0 0 360 200" className="mt-3 h-auto w-full" role="img" aria-label="Blood agar surface view and cross-section showing hemolysis">
        <title>Blood agar: surface view and cross-section</title>
        <text x={8} y={12} fontSize={9} className="text-muted-foreground" fill="currentColor">Surface, in transmitted light</text>
        <circle cx={86} cy={72} r={56} fill="hsl(355 45% 55%)" stroke="currentColor" strokeOpacity={0.3} />
        {h.surface !== 'gamma' && <circle cx={86} cy={62} r={26} fill={ZONE[h.surface]} />}
        {h.surface === 'double' && <circle cx={86} cy={62} r={14} fill="hsl(45 30% 99% / .95)" />}
        <circle cx={86} cy={62} r={5} fill="hsl(210 12% 90%)" stroke="hsl(0 0% 20% / .3)" strokeWidth={0.5} />
        {stab && (
          <>
            <line x1={86} y1={88} x2={86} y2={120} stroke={h.stab === 'gamma' ? 'hsl(355 35% 40%)' : 'hsl(45 30% 97%)'} strokeWidth={6} strokeLinecap="round" />
            <text x={86} y={134} textAnchor="middle" fontSize={8} fill="hsl(40 30% 95%)">stab</text>
          </>
        )}
        <text x={86} y={146} textAnchor="middle" fontSize={9} fontWeight={700} fill="currentColor">{h.surface}</text>

        <text x={196} y={12} fontSize={9} className="text-muted-foreground" fill="currentColor">Cross-section</text>
        <rect x={196} y={54} width={156} height={62} rx={4} fill="hsl(355 45% 55%)" stroke="currentColor" strokeOpacity={0.3} />
        <rect x={196} y={54} width={156} height={4} fill="hsl(355 40% 46%)" />
        {h.surface !== 'gamma' && <ellipse cx={248} cy={58} rx={24} ry={9} fill={ZONE[h.surface]} />}
        <ellipse cx={248} cy={54} rx={7} ry={3.5} fill="hsl(210 12% 90%)" />
        {stab && (
          <>
            <rect x={306} y={54} width={6} height={52} fill={h.stab === 'gamma' ? 'hsl(355 35% 42%)' : 'hsl(45 30% 97%)'} rx={3} />
            {h.stab !== 'gamma' && <ellipse cx={309} cy={80} rx={16} ry={24} fill={ZONE[h.stab]} opacity={0.75} />}
          </>
        )}
        <text x={248} y={130} textAnchor="middle" fontSize={8} className="text-muted-foreground" fill="currentColor">surface colony</text>
        {stab && <text x={309} y={130} textAnchor="middle" fontSize={8} className="text-muted-foreground" fill="currentColor">stab track</text>}
        <text x={274} y={152} textAnchor="middle" fontSize={9} fontWeight={700} fill="currentColor">surface {h.surface} &middot; stab {h.stab}</text>
        <text x={8} y={176} fontSize={8} className="text-muted-foreground" fill="currentColor">Oxygen {Math.round(oxygen * 100)}% &middot; labile lysin {Math.round(labile * 100)}% &middot; stable lysin {Math.round(stable * 100)}%</text>
      </svg>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <Stat label="Surface read" value={<span className="text-sm">{label[h.surface]}</span>} />
        <Stat label="Stab read" value={<span className="text-sm">{stab ? label[h.stab] : 'not stabbed'}</span>} />
      </div>
      <div className="mt-3">
        <Verdict tone={h.surface === 'gamma' && h.stab !== 'gamma' ? 'warn' : 'info'} title="What the plate is telling you">
          <p>{h.note}</p>
          <p className="mt-1">{note}</p>
          {!stab && h.surface === 'gamma' && <p className="mt-1 font-semibold">With no stab and no carbon dioxide, an oxygen-labile lysin is invisible, and a beta-hemolytic streptococcus is reported as non-hemolytic.</p>}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 7. workup-chooser ═══════════════════════════ */

interface Colonies { id: string; desc: string; amount: string; up: boolean; why: string }
interface WorkupCase { id: string; label: string; story: string; rule: string; colonies: Colonies[]; report: string }
const WORKUPS: WorkupCase[] = [
  { id: 'urine', label: 'Voided urine', story: 'A voided mid-stream urine from a 32-year-old with dysuria, plated with a 1 microlitre loop onto blood agar and MacConkey.',
    rule: 'Urine rule: a predominant organism at 100,000 CFU/mL or more is identified; three or more types with none predominating is mixed bacterial flora and a repeat is suggested.',
    colonies: [
      { id: 'a', desc: 'Pink colonies on MacConkey, 2 mm, 140 counted (140,000 CFU/mL)', amount: 'predominant', up: true, why: 'A single predominant lactose fermenter at 140,000 CFU/mL from a symptomatic patient is identified and reported with susceptibilities.' },
      { id: 'b', desc: 'Grey colonies on blood agar, 1 mm, 4 counted (4,000 CFU/mL)', amount: 'scanty', up: false, why: 'A scanty second organism from a voided specimen, with a clear predominant uropathogen present, is periurethral flora and is not worked up.' },
      { id: 'c', desc: 'Pinpoint colonies on blood agar, 2 counted (2,000 CFU/mL)', amount: 'scanty', up: false, why: 'Two colonies from a voided specimen is contamination at the collection step, not infection.' },
    ],
    report: 'Escherichia coli 140,000 CFU/mL with susceptibilities, plus mixed periurethral flora in small numbers.' },
  { id: 'sputum', label: 'Expectorated sputum', story: 'Sputum from a 70-year-old with pneumonia. The direct smear shows abundant neutrophils, few squamous cells, and Gram-negative rods.',
    rule: 'Respiratory rule: work up the organism that predominates and matches the direct smear. Expected upper airway flora are reported as such and not identified further.',
    colonies: [
      { id: 'a', desc: 'Grey 2 mm colonies on blood agar, colourless on MacConkey, heavy growth', amount: 'predominant', up: true, why: 'This is the organism the direct smear predicted, growing heavily. It is identified and tested, and the smear correlation is the reason to believe it.' },
      { id: 'b', desc: 'Alpha-hemolytic pinpoint colonies, moderate growth', amount: 'moderate', up: false, why: 'Viridans group streptococci are expected upper airway flora in an expectorated specimen and are reported as normal respiratory flora.' },
      { id: 'c', desc: 'Small grey colonies, no hemolysis, light growth', amount: 'light', up: false, why: 'Light growth of flora that the direct smear did not predict adds nothing to the report.' },
    ],
    report: 'A Gram-negative rod in heavy growth, identified with susceptibilities, together with normal respiratory flora.' },
  { id: 'wound', label: 'Deep wound tissue', story: 'Deep tissue from a diabetic foot ulcer, in an anaerobic transport tube. Blood agar swarmed; the MacConkey and the anaerobic plates are readable.',
    rule: 'Deep tissue rule: polymicrobial infection is real here. Work up every organism present in significant amounts and report their relative quantities.',
    colonies: [
      { id: 'a', desc: 'Large pink mucoid colonies on MacConkey, heavy growth, strings on a loop', amount: 'heavy', up: true, why: 'A heavy growth of a mucoid lactose fermenter from deep tissue is a pathogen here, and the string test adds a hypermucoviscosity screen.' },
      { id: 'b', desc: 'Colourless swarming growth on blood agar, discrete colonies on MacConkey', amount: 'heavy', up: true, why: 'The swarmer is worked up from a discrete colony on the plate where bile salts stopped the swarm.' },
      { id: 'c', desc: 'Grey colonies on the anaerobic plate only, moderate growth', amount: 'moderate', up: true, why: 'An obligate anaerobe growing only on the pre-reduced plate is exactly what the anaerobic set-up exists for, and it changes the antibiotic choice.' },
      { id: 'd', desc: 'A single colony of a coagulase-negative staphylococcus', amount: 'one colony', up: false, why: 'One colony of skin flora from a tissue specimen is a contaminant introduced at collection or at the bench.' },
    ],
    report: 'Three organisms named with their relative amounts, with a note that the blood agar plate swarmed and was unreadable.' },
  { id: 'blood', label: 'Blood culture subculture', story: 'One of four blood culture bottles, drawn from a single peripheral site, flags at 38 h with Gram-positive cocci in clusters.',
    rule: 'Sterile-site rule: pure growth from blood is worked up, but a single bottle of skin flora from one site at a late flag time is read as a contaminant and reported as such.',
    colonies: [
      { id: 'a', desc: 'White 1.5 mm colonies, non-hemolytic, catalase positive, one bottle of four', amount: 'pure', up: true, why: 'It is identified, because the laboratory must be able to name what grew, but the report has to say it came from one bottle of four at 38 h, which is a contamination pattern.' },
      { id: 'b', desc: 'No growth in the other three bottles', amount: 'none', up: false, why: 'Nothing to work up, but their sterility is the finding that makes the single positive bottle read as a contaminant.' },
    ],
    report: 'A coagulase-negative staphylococcus from 1 of 4 bottles at 38 h, which is consistent with skin contamination; repeat cultures if the clinical suspicion stays high.' },
];

function WorkupChooser() {
  const [id, setId] = useState('sputum');
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState(false);
  const c = WORKUPS.find((x) => x.id === id) ?? WORKUPS[0];
  const right = c.colonies.filter((x) => !!sel[`${c.id}|${x.id}`] === x.up).length;
  const reset = (nid: string) => { setId(nid); setSel({}); setShown(false); };
  return (
    <Frame id="workup-chooser" title="Which colony do you work up?" sub="Tick the colonies you would identify, then see the rule for that specimen and what the report says." src={['pl-asm-urine', 'pl-nhsn-uti']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {WORKUPS.map((x) => (
          <button key={x.id} type="button" onClick={() => reset(x.id)} aria-pressed={id === x.id}
            className={cn('rounded-lg border px-2 py-1 text-xs font-medium transition', id === x.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="rounded-xl bg-muted/60 p-3 text-sm">{c.story}</p>
      <ul className="mt-2 space-y-2">
        {c.colonies.map((x) => {
          const key = `${c.id}|${x.id}`;
          const on = !!sel[key];
          const correct = shown && on === x.up;
          return (
            <li key={key}>
              <button type="button" onClick={() => setSel({ ...sel, [key]: !on })}
                aria-pressed={on}
                className={cn('w-full rounded-xl border p-2.5 text-left text-sm transition', on ? 'border-primary bg-primary/10' : 'hover:bg-muted',
                  shown && correct && 'border-emerald-500', shown && !correct && 'border-rose-500')}>
                <div className="flex items-start justify-between gap-2">
                  <span>{x.desc}</span>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold">{x.amount}</span>
                </div>
                {shown && <div className="mt-1 text-xs opacity-90"><b>{x.up ? 'Work up: ' : 'Do not work up: '}</b>{x.why}</div>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <Button onClick={() => setShown(true)}>Check my choices</Button>
        {shown && <span className="text-sm font-semibold">{right} of {c.colonies.length} decided correctly</span>}
      </div>
      {shown && (
        <div className="fade-in mt-3 space-y-2" aria-live="polite">
          <Verdict tone="info" title="The rule for this specimen">{c.rule}</Verdict>
          <Verdict tone="ok" title="What the report says">{c.report}</Verdict>
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 8. colony-count ═══════════════════════════ */

const SPEC_OPTS: { v: Specimen; l: string }[] = [
  { v: 'void', l: 'Voided' }, { v: 'cath', l: 'Catheter' }, { v: 'spa', l: 'Suprapubic' }, { v: 'peds', l: 'AAP paeds' }, { v: 'nhsn', l: 'NHSN' },
];

function ColonyCount() {
  const [colonies, setColonies] = useState(54);
  const [loop, setLoop] = useState<'0.001' | '0.01'>('0.001');
  const [spec, setSpec] = useState<Specimen>('cath');
  const [species, setSpecies] = useState(1);
  const [pyuria, setPyuria] = useState(true);
  const loopMl = Number(loop);
  const cfu = cfuPerMl(colonies, loopMl);
  const v = urineVerdict(cfu, spec, species, pyuria);
  const drawn = useMemo(() => colonyField(colonies * 13 + 5, Math.min(colonies, 160), R_PLATE, 2.4), [colonies]);
  return (
    <Frame id="colony-count" title="Count the plate, then read it against a threshold" sub="Calibrated loop, colony count, CFU/mL, and the threshold that belongs to this patient." src={['pl-asm-urine', 'pl-aap-uti', 'pl-nhsn-uti']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Segmented label="Calibrated loop" value={loop} onChange={setLoop} options={[{ v: '0.001', l: '1 microlitre' }, { v: '0.01', l: '10 microlitre' }]} />
        <Segmented label="Read against" value={spec} onChange={(x) => setSpec(x)} options={SPEC_OPTS} />
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Slider label="Colonies counted" value={colonies} min={0} max={300} onChange={setColonies} hint="Over about 200 the plate is reported as greater than the countable range" accent="hsl(145 70% 45%)" />
        <Slider label="Colony types on the plate" value={species} min={1} max={4} onChange={setSpecies} hint="Three or more with none predominating is mixed flora" accent="hsl(265 70% 55%)" />
      </div>
      {spec === 'peds' && <Toggle label="Pyuria on the urinalysis" on={pyuria} onChange={setPyuria} hint="The AAP criterion needs pyuria as well as the count" />}

      <div className="mt-3 flex justify-center">
        <svg viewBox="0 0 200 200" className="h-auto w-full max-w-[260px]" role="img" aria-label={`Urine plate with ${colonies} colonies`}>
          <title>{`Quantitative urine plate, ${colonies} colonies with a ${loop === '0.001' ? '1' : '10'} microlitre loop`}</title>
          <circle cx={100} cy={100} r={R_PLATE + 4} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
          <circle cx={100} cy={100} r={R_PLATE} fill="hsl(40 25% 84%)" />
          {[0, 1, 2, 3].map((q) => (
            <path key={q} d={pathOf(streakPath(R_PLATE * 0.9, q, 5).map(([a, b]) => [a + 100, b + 100] as [number, number]), (x) => x, (y) => y)}
              fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={7} />
          ))}
          {drawn.map((c, k) => (
            <circle key={k} cx={100 + c.x} cy={100 + c.y} r={c.r} fill={c.quadrant % 2 && species > 1 ? 'hsl(265 55% 62%)' : 'hsl(340 65% 58%)'} />
          ))}
          {colonies > 200 && <text x={100} y={104} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(0 0% 20%)">too many to count</text>}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Loop volume" value={`${loopMl} mL`} />
        <Stat label="Multiplier" value={`x${Math.round(1 / loopMl)}`} />
        <Stat label="Colonies" value={colonies} />
        <Stat label="CFU/mL" value={cfu.toLocaleString('en-GB')} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {colonies} colonies / {loopMl} mL = {cfu.toLocaleString('en-GB')} CFU/mL. A 1 microlitre loop multiplies by 1000, a 10 microlitre loop by 100.
      </p>
      <div className="mt-3" aria-live="polite">
        <Verdict tone={v.tone} title={v.label}>
          <p>{v.rule}</p>
          {spec === 'peds' && <p className="mt-1 opacity-85">The AAP criterion applies to a catheter or suprapubic specimen. A bag specimen cannot make the diagnosis whatever the count.</p>}
          {spec === 'nhsn' && <p className="mt-1 opacity-85">Surveillance is not the same question as diagnosis: the NHSN threshold decides whether an event is counted, not whether this patient is infected.</p>}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 9. id-tree ═══════════════════════════ */

type Attr = Record<string, string>;
interface Cand { id: string; name: string; group: string; a: Attr }

const CANDS: Cand[] = [
  { id: 'sa', name: 'Staphylococcus aureus', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'pos', coag: 'pos', hem: 'beta', pyr: 'neg', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na' } },
  { id: 'se', name: 'Staphylococcus epidermidis', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'pos', coag: 'neg', hem: 'gamma', pyr: 'neg', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na' } },
  { id: 'ss', name: 'Staphylococcus saprophyticus', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'pos', coag: 'neg', hem: 'gamma', pyr: 'neg', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'pos', h2s: 'na', gt: 'na' } },
  { id: 'spy', name: 'Streptococcus pyogenes (group A)', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'neg', coag: 'na', hem: 'beta', pyr: 'pos', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na' } },
  { id: 'sag', name: 'Streptococcus agalactiae (group B)', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'neg', coag: 'na', hem: 'beta', pyr: 'neg', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na' } },
  { id: 'spn', name: 'Streptococcus pneumoniae', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'neg', coag: 'na', hem: 'alpha', pyr: 'neg', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na', opt: 'sens' } },
  { id: 'mit', name: 'Streptococcus mitis group (viridans)', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'neg', coag: 'na', hem: 'alpha', pyr: 'neg', be: 'neg', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na', opt: 'res' } },
  { id: 'efa', name: 'Enterococcus faecalis', group: 'Gram-positive cocci', a: { gram: 'gpc', cat: 'neg', coag: 'na', hem: 'gamma', pyr: 'pos', be: 'pos', ox: 'na', lac: 'na', ind: 'na', ure: 'na', h2s: 'na', gt: 'na' } },
  { id: 'ec', name: 'Escherichia coli', group: 'Enterobacterales', a: { gram: 'gnr', cat: 'pos', coag: 'na', hem: 'gamma', pyr: 'na', be: 'na', ox: 'neg', lac: 'pos', ind: 'pos', ure: 'neg', h2s: 'neg', gt: 'na' } },
  { id: 'kp', name: 'Klebsiella pneumoniae', group: 'Enterobacterales', a: { gram: 'gnr', cat: 'pos', coag: 'na', hem: 'gamma', pyr: 'na', be: 'na', ox: 'neg', lac: 'pos', ind: 'neg', ure: 'pos', h2s: 'neg', gt: 'na' } },
  { id: 'sal', name: 'Salmonella species', group: 'Enterobacterales', a: { gram: 'gnr', cat: 'pos', coag: 'na', hem: 'gamma', pyr: 'na', be: 'na', ox: 'neg', lac: 'neg', ind: 'neg', ure: 'neg', h2s: 'pos', gt: 'na' } },
  { id: 'shi', name: 'Shigella species', group: 'Enterobacterales', a: { gram: 'gnr', cat: 'pos', coag: 'na', hem: 'gamma', pyr: 'na', be: 'na', ox: 'neg', lac: 'neg', ind: 'neg', ure: 'neg', h2s: 'neg', gt: 'na' } },
  { id: 'pm', name: 'Proteus mirabilis', group: 'Enterobacterales', a: { gram: 'gnr', cat: 'pos', coag: 'na', hem: 'gamma', pyr: 'na', be: 'na', ox: 'neg', lac: 'neg', ind: 'neg', ure: 'pos', h2s: 'pos', gt: 'na' } },
  { id: 'pa', name: 'Pseudomonas aeruginosa', group: 'Non-fermenter', a: { gram: 'gnr', cat: 'pos', coag: 'na', hem: 'beta', pyr: 'na', be: 'na', ox: 'pos', lac: 'neg', ind: 'neg', ure: 'neg', h2s: 'neg', gt: 'na' } },
  { id: 'ca', name: 'Candida albicans', group: 'Yeast', a: { gram: 'yeast', cat: 'pos', coag: 'na', hem: 'gamma', pyr: 'na', be: 'na', ox: 'na', lac: 'na', ind: 'na', ure: 'neg', h2s: 'na', gt: 'pos' } },
];

interface TestDef { k: string; label: string; usd: number; min: number; why: string; read: Record<string, string> }
const TESTDEFS: TestDef[] = [
  { k: 'gram', label: 'Gram stain of the colony', usd: 1, min: 10, why: 'Cell wall structure: the crystal violet-iodine complex is retained by a thick peptidoglycan wall and washed out of a thin one.', read: { gpc: 'Gram-positive cocci', gnr: 'Gram-negative rods', yeast: 'Budding yeast cells' } },
  { k: 'hem', label: 'Hemolysis on the blood plate', usd: 0, min: 0, why: 'Already on the primary plate: pore-forming and enzymatic lysins acting on the suspended red cells.', read: { beta: 'Beta: complete clear zone', alpha: 'Alpha: green partial lysis', gamma: 'Gamma: no change' } },
  { k: 'cat', label: 'Catalase, 3% hydrogen peroxide', usd: 0.1, min: 1, why: 'Catalase breaks hydrogen peroxide to water and oxygen; the bubbles are the oxygen. Never pick the colony off a blood plate.', read: { pos: 'Immediate bubbling', neg: 'No bubbles' } },
  { k: 'coag', label: 'Coagulase, slide then tube', usd: 1.2, min: 240, why: 'Slide detects bound clumping factor; tube detects free coagulase converting fibrinogen to fibrin, examined over 6 h.', read: { pos: 'Firm complete clot', neg: 'No clot' } },
  { k: 'pyr', label: 'PYR', usd: 1.5, min: 10, why: 'Pyrrolidonyl arylamidase cleaves the substrate; the product gives a colour with the developer.', read: { pos: 'Positive', neg: 'Negative' } },
  { k: 'be', label: 'Bile esculin and 6.5% NaCl', usd: 1, min: 1080, why: 'Esculin is hydrolysed to esculetin in 10% bile, and esculetin with ferric ions blackens the medium; salt tolerance is tested beside it.', read: { pos: 'Black halo and growth in salt', neg: 'No blackening' } },
  { k: 'opt', label: 'Optochin disk, 5 microgram', usd: 0.5, min: 1080, why: 'Optochin disrupts the pneumococcal membrane ATPase. Cut-off is a 14 mm zone, incubated in 5% carbon dioxide.', read: { sens: 'Zone 14 mm or more', res: 'Zone under 14 mm' } },
  { k: 'ox', label: 'Oxidase', usd: 0.2, min: 1, why: 'Cytochrome c oxidase oxidises the reagent to a deep purple product within about 10 s. A late colour is negative.', read: { pos: 'Purple within 10 s', neg: 'No colour' } },
  { k: 'lac', label: 'Lactose on MacConkey', usd: 0, min: 0, why: 'Already on the primary plate: acid from lactose turns neutral red pink below about pH 6.8.', read: { pos: 'Pink colony', neg: 'Colourless colony' } },
  { k: 'ind', label: 'Spot indole', usd: 0.4, min: 1, why: 'Tryptophanase splits tryptophan to indole, which gives a red product with Kovac reagent.', read: { pos: 'Red', neg: 'No red' } },
  { k: 'ure', label: 'Urease', usd: 0.6, min: 1080, why: 'Urease frees ammonia from urea, raising the pH and turning phenol red to pink.', read: { pos: 'Pink', neg: 'No change' } },
  { k: 'h2s', label: 'Hydrogen sulfide on TSI', usd: 0.8, min: 1080, why: 'Thiosulfate is reduced to hydrogen sulfide, which precipitates as black ferrous sulfide with the iron salt.', read: { pos: 'Black butt', neg: 'No blackening' } },
  { k: 'gt', label: 'Germ tube in serum', usd: 0.8, min: 150, why: 'A true germ tube is a hyphal extension with no constriction at its base, formed in serum at 35 degC in 2 to 3 h.', read: { pos: 'Germ tubes seen', neg: 'None' } },
];

const UNKNOWNS = [
  { id: 'u1', label: 'Wound swab, creamy colonies', target: 'sa' },
  { id: 'u2', label: 'Throat swab, pinpoint colonies', target: 'spy' },
  { id: 'u3', label: 'Blood culture, alpha-hemolytic', target: 'mit' },
  { id: 'u4', label: 'Urine, pink on MacConkey', target: 'ec' },
  { id: 'u5', label: 'Stool, colourless on MacConkey', target: 'shi' },
  { id: 'u6', label: 'Sputum, metallic sheen', target: 'pa' },
];

function IdTree() {
  const [uid, setUid] = useState('u3');
  const [done, setDone] = useState<string[]>([]);
  const [gen, setGen] = useState(20);
  const u = UNKNOWNS.find((x) => x.id === uid) ?? UNKNOWNS[0];
  const target = CANDS.find((c) => c.id === u.target)!;
  const left = CANDS.filter((c) => done.every((k) => {
    const tv = target.a[k];
    if (tv === undefined || tv === 'na') return true; // the test does not apply to this isolate, so it prunes nothing
    return c.a[k] === tv;
  }));
  const usd = done.reduce((s, k) => s + (TESTDEFS.find((t) => t.k === k)?.usd ?? 0), 0);
  const mins = done.reduce((s, k) => s + (TESTDEFS.find((t) => t.k === k)?.min ?? 0), 0);
  const colonyH = timeToVisibleH(1, 1e8, gen);
  const reset = (id: string) => { setUid(id); setDone([]); };
  const run = (k: string) => { if (!done.includes(k)) setDone([...done, k]); };
  const solved = left.length === 1;
  return (
    <Frame id="id-tree" title="Walk the identification" sub="Start from the Gram field and the colony. Each test prunes the differential and costs time and money." src={['pl-bam-catalase', 'pl-bam-staph', 'pl-burckhardt', 'pl-bam-tsi']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {UNKNOWNS.map((x) => (
          <button key={x.id} type="button" onClick={() => reset(x.id)} aria-pressed={uid === x.id}
            className={cn('rounded-lg border px-2 py-1 text-xs font-medium transition', uid === x.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Tests run" value={done.length} />
        <Stat label="Reagent cost" value={`${usd.toFixed(2)} USD`} />
        <Stat label="Bench time" value={mins >= 60 ? `${(mins / 60).toFixed(1)} h` : `${mins} min`} />
      </div>

      <div className="mt-3 rounded-xl bg-muted/60 p-3">
        <div className="text-sm font-semibold">Differential: {left.length} organism{left.length === 1 ? '' : 's'} left</div>
        <div className="mt-1 flex flex-wrap gap-1" aria-live="polite">
          {left.map((c) => (
            <span key={c.id} className="rounded-full border bg-card px-2 py-0.5 text-xs italic">{c.name}</span>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {TESTDEFS.filter((t) => !done.includes(t.k)).map((t) => (
          <button key={t.k} type="button" onClick={() => run(t.k)} className="rounded-xl border p-2 text-left text-sm transition hover:border-primary hover:bg-primary/5">
            <div className="font-medium">{t.label}</div>
            <div className="text-xs text-muted-foreground">{t.usd.toFixed(2)} USD &middot; {t.min >= 60 ? `${(t.min / 60).toFixed(0)} h` : `${t.min} min`}</div>
          </button>
        ))}
      </div>

      {done.length > 0 && (
        <ol className="mt-3 space-y-1.5 text-sm">
          {done.map((k) => {
            const t = TESTDEFS.find((x) => x.k === k)!;
            const val = target.a[k];
            const res = val && val !== 'na' ? (t.read[val] ?? val) : 'not applicable to this isolate';
            return (
              <li key={k} className="rounded-xl bg-muted/50 p-2">
                <b>{t.label}:</b> {res}
                <div className="text-xs text-muted-foreground">{t.why}</div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-3" aria-live="polite">
        {solved
          ? <Verdict tone="ok" title={`Identified: ${left[0].name}`}>
              <p>{left[0].group}. Total reagent cost {usd.toFixed(2)} USD over {mins >= 60 ? `${(mins / 60).toFixed(1)} h` : `${mins} min`} of bench time. MALDI-TOF would have named most of these in minutes for a few dollars once the colony existed, which is why it replaced the panels; the spot tests remain where the library cannot separate two taxa.</p>
            </Verdict>
          : <Verdict tone="info" title="Keep pruning">Pick the test that splits the remaining list most, not the one you know best. A test that every candidate shares costs money and tells you nothing.</Verdict>}
      </div>

      <div className="mt-3 rounded-xl border p-3">
        <Slider label="Generation time" value={gen} min={10} max={120} unit=" min" onChange={setGen} hint="Before any test, the colony itself had to grow" accent="hsl(160 70% 42%)" />
        <p className="mt-1 text-sm">One founding cell reaches about 10 to the 8th cells, a colony you can see and pick, after <b>{colonyH.toFixed(1)} h</b> at this generation time. That is the floor under every turnaround time on this page, and the reason a 24 h read exists.</p>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 10. tube-bench ═══════════════════════════ */

interface Reaction { k: string; label: string; pos: string; neg: string; posFill: string; negFill: string; time: string; why: string }
const REACTIONS: Reaction[] = [
  { k: 'cat', label: 'Catalase', pos: 'bubbles', neg: 'no bubbles', posFill: 'hsl(200 60% 70%)', negFill: 'hsl(40 20% 88%)', time: 'immediate', why: 'Catalase splits hydrogen peroxide to water and oxygen.' },
  { k: 'ox', label: 'Oxidase', pos: 'deep purple', neg: 'colourless', posFill: 'hsl(280 60% 45%)', negFill: 'hsl(40 20% 92%)', time: 'within 10 s', why: 'Cytochrome c oxidase oxidises tetramethyl-p-phenylenediamine.' },
  { k: 'ind', label: 'Indole', pos: 'red ring', neg: 'yellow', posFill: 'hsl(350 70% 50%)', negFill: 'hsl(48 80% 70%)', time: 'under 1 min (spot)', why: 'Tryptophanase splits tryptophan; indole reacts with Kovac reagent.' },
  { k: 'ure', label: 'Urease', pos: 'pink', neg: 'amber', posFill: 'hsl(330 65% 62%)', negFill: 'hsl(35 70% 62%)', time: '2-24 h', why: 'Urease frees ammonia from urea, raising the pH.' },
  { k: 'cit', label: 'Citrate', pos: 'blue', neg: 'green', posFill: 'hsl(215 70% 52%)', negFill: 'hsl(130 45% 50%)', time: '24-48 h', why: 'Citrate as sole carbon source alkalinises the medium, turning bromthymol blue.' },
  { k: 'be', label: 'Bile esculin', pos: 'black', neg: 'pale', posFill: 'hsl(0 0% 18%)', negFill: 'hsl(45 35% 80%)', time: '24-48 h', why: 'Esculetin plus ferric ions give a black complex; 10% bile is the selective part.' },
  { k: 'coag', label: 'Tube coagulase', pos: 'firm clot', neg: 'free liquid', posFill: 'hsl(40 35% 75%)', negFill: 'hsl(45 60% 85%)', time: 'over 6 h, 24 h if negative', why: 'Free coagulase converts fibrinogen to fibrin. Only a clot that holds on inversion counts.' },
  { k: 'gt', label: 'Germ tube', pos: 'hyphal tube', neg: 'budding only', posFill: 'hsl(45 25% 85%)', negFill: 'hsl(45 25% 92%)', time: '2-3 h at 35 degC', why: 'A germ tube has no constriction at its base, unlike a pseudohypha.' },
];

const BENCH_ORGS: { id: string; name: string; r: Record<string, boolean>; call: string }[] = [
  { id: 'sa', name: 'Staphylococcus aureus', r: { cat: true, ox: false, ind: false, ure: false, cit: false, be: false, coag: true, gt: false }, call: 'Catalase positive and tube coagulase positive: Staphylococcus aureus.' },
  { id: 'efa', name: 'Enterococcus faecalis', r: { cat: false, ox: false, ind: false, ure: false, cit: false, be: true, coag: false, gt: false }, call: 'Catalase negative with bile esculin hydrolysis and growth in 6.5% NaCl: an Enterococcus.' },
  { id: 'ec', name: 'Escherichia coli', r: { cat: true, ox: false, ind: true, ure: false, cit: false, be: false, coag: false, gt: false }, call: 'Oxidase negative, indole positive, citrate negative: Escherichia coli.' },
  { id: 'kp', name: 'Klebsiella pneumoniae', r: { cat: true, ox: false, ind: false, ure: true, cit: true, be: false, coag: false, gt: false }, call: 'Oxidase negative, indole negative, citrate positive, urease weakly positive: Klebsiella pneumoniae.' },
  { id: 'pm', name: 'Proteus mirabilis', r: { cat: true, ox: false, ind: false, ure: true, cit: true, be: false, coag: false, gt: false }, call: 'Strongly urease positive with swarming on blood agar: Proteus mirabilis. Indole separates it from Proteus vulgaris.' },
  { id: 'pa', name: 'Pseudomonas aeruginosa', r: { cat: true, ox: true, ind: false, ure: false, cit: true, be: false, coag: false, gt: false }, call: 'Oxidase positive and colourless on MacConkey: a non-fermenter, here Pseudomonas aeruginosa.' },
  { id: 'ca', name: 'Candida albicans', r: { cat: true, ox: false, ind: false, ure: false, cit: false, be: false, coag: false, gt: true }, call: 'Budding yeast with true germ tubes in serum at 2 to 3 h: Candida albicans.' },
];

function TubeBench() {
  const [mode, setMode] = useState<'show' | 'name'>('show');
  const [orgId, setOrgId] = useState('ec');
  const [guess, setGuess] = useState<string | null>(null);
  const [quizId, setQuizId] = useState('kp');
  const shownOrg = BENCH_ORGS.find((o) => o.id === (mode === 'show' ? orgId : quizId)) ?? BENCH_ORGS[0];
  const next = () => {
    const i = BENCH_ORGS.findIndex((o) => o.id === quizId);
    setQuizId(BENCH_ORGS[(i + 1) % BENCH_ORGS.length].id);
    setGuess(null);
  };
  return (
    <Frame id="tube-bench" title="Tube and slide reactions" sub="Pick an organism and watch the reactions, or read the reactions and name the organism." src={['pl-bam-catalase', 'pl-bam-staph', 'pl-remel-bea']}>
      <Segmented label="Mode" value={mode} onChange={(m) => { setMode(m); setGuess(null); }} options={[{ v: 'show', l: 'Show me the reactions' }, { v: 'name', l: 'Name the organism' }]} />
      {mode === 'show' && (
        <div className="mt-2 flex flex-wrap gap-1">
          {BENCH_ORGS.map((o) => (
            <button key={o.id} type="button" onClick={() => setOrgId(o.id)} aria-pressed={orgId === o.id}
              className={cn('rounded-lg border px-2 py-1 text-xs font-medium italic transition', orgId === o.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
              {o.name}
            </button>
          ))}
        </div>
      )}

      <svg viewBox="0 0 360 150" className="mt-3 h-auto w-full" role="img" aria-label="Rack of biochemical tubes showing the reactions">
        <title>Biochemical tube rack</title>
        {REACTIONS.map((r, i) => {
          const x = 24 + i * 42;
          const on = shownOrg.r[r.k];
          return (
            <g key={r.k}>
              <rect x={x - 11} y={18} width={22} height={74} rx={11} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} />
              <path d={`M${x - 11} 60 L${x - 11} 81 A11 11 0 0 0 ${x + 11} 81 L${x + 11} 60 Z`} fill={on ? r.posFill : r.negFill} />
              <rect x={x - 11} y={40} width={22} height={21} fill={on ? r.posFill : r.negFill} opacity={r.k === 'be' || r.k === 'cit' || r.k === 'ure' ? 1 : 0.35} />
              {r.k === 'cat' && on && [0, 1, 2, 3].map((b) => <circle key={b} cx={x - 5 + b * 3.4} cy={44 - b * 3} r={2.2} fill="hsl(200 60% 88%)" />)}
              {r.k === 'coag' && on && <rect x={x - 9} y={62} width={18} height={18} rx={3} fill="hsl(40 40% 62%)" />}
              {r.k === 'gt' && on && <line x1={x} y1={70} x2={x + 9} y2={58} stroke="hsl(45 20% 55%)" strokeWidth={2.5} strokeLinecap="round" />}
              <text x={x} y={106} textAnchor="middle" fontSize={7.5} className="text-muted-foreground" fill="currentColor">{r.label}</text>
              <text x={x} y={118} textAnchor="middle" fontSize={8} fontWeight={700} fill={on ? 'hsl(145 60% 38%)' : 'hsl(var(--muted-foreground))'}>{on ? '+' : '\u2013'}</text>
              <text x={x} y={130} textAnchor="middle" fontSize={6.5} className="text-muted-foreground" fill="currentColor">{on ? r.pos : r.neg}</text>
              <text x={x} y={141} textAnchor="middle" fontSize={6.5} className="text-muted-foreground" fill="currentColor">{r.time}</text>
            </g>
          );
        })}
      </svg>

      {mode === 'show' ? (
        <div className="mt-2 space-y-1 text-sm">
          {REACTIONS.map((r) => (
            <div key={r.k} className="rounded-lg bg-muted/50 px-2 py-1">
              <b>{r.label}</b> {shownOrg.r[r.k] ? 'positive' : 'negative'} &middot; read {r.time}. <span className="text-muted-foreground">{r.why}</span>
            </div>
          ))}
          <Verdict tone="ok" title="The call">{shownOrg.call}</Verdict>
        </div>
      ) : (
        <div className="mt-2">
          <div className="mb-1 text-sm font-medium">Which organism gives this pattern?</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {BENCH_ORGS.map((o) => (
              <button key={o.id} type="button" disabled={!!guess} onClick={() => setGuess(o.id)}
                className={cn('rounded-xl border p-2 text-left text-sm italic transition', !guess && 'hover:border-primary hover:bg-primary/5',
                  guess && o.id === quizId && 'border-emerald-500 bg-emerald-500/10', guess === o.id && o.id !== quizId && 'border-rose-500 bg-rose-500/10')}>
                {o.name}
              </button>
            ))}
          </div>
          {guess && (
            <div className="fade-in mt-3" aria-live="polite">
              <Verdict tone={guess === quizId ? 'ok' : 'warn'} title={guess === quizId ? 'Right' : `It is ${shownOrg.name}`}>
                <p>{shownOrg.call}</p>
              </Verdict>
              <div className="mt-2 flex justify-end"><Button onClick={next}><RotateCcw className="h-4 w-4" /> Next pattern</Button></div>
            </div>
          )}
        </div>
      )}
    </Frame>
  );
}

/* ═══════════════════════════ 11. tsi-reader ═══════════════════════════ */

const TSI_PRESETS: { id: string; label: string; glucose: boolean; lactose: boolean; sucrose: boolean; gas: boolean; h2s: boolean; fits: string }[] = [
  { id: 'ec', label: 'Escherichia coli', glucose: true, lactose: true, sucrose: true, gas: true, h2s: false, fits: 'A/A with gas, no H2S: Escherichia coli, Klebsiella, Enterobacter. Klebsiella usually makes more gas.' },
  { id: 'sal', label: 'Salmonella', glucose: true, lactose: false, sucrose: false, gas: true, h2s: true, fits: 'K/A with gas and H2S: the typical Salmonella pattern, matching the blue-green colony with a black centre on Hektoen.' },
  { id: 'shi', label: 'Shigella', glucose: true, lactose: false, sucrose: false, gas: false, h2s: false, fits: 'K/A, no gas, no H2S: Shigella, and the pattern that sends an isolate to agglutination because MALDI cannot separate it from Escherichia coli.' },
  { id: 'pm', label: 'Proteus mirabilis', glucose: true, lactose: false, sucrose: true, gas: true, h2s: true, fits: 'A/A or K/A with gas and heavy H2S plus strong urease: Proteus. The black often fills the butt completely.' },
  { id: 'pa', label: 'Pseudomonas aeruginosa', glucose: false, lactose: false, sucrose: false, gas: false, h2s: false, fits: 'K/K: no sugar fermented at all, which is what a non-fermenter looks like. Confirm with a positive oxidase.' },
];

function TsiReader() {
  const [glucose, setGlucose] = useState(true);
  const [lactose, setLactose] = useState(false);
  const [sucrose, setSucrose] = useState(false);
  const [gas, setGas] = useState(true);
  const [h2s, setH2s] = useState(true);
  const [hours, setHours] = useState(20);
  const [cap, setCap] = useState(false);
  const [fits, setFits] = useState(TSI_PRESETS[1].fits);
  const r = { glucose, lactose, sucrose, gas, h2s };
  const p = tsiPattern(r, hours, cap);
  const ACID = 'hsl(50 90% 58%)';
  const ALK = 'hsl(350 65% 56%)';
  const slantFill = p.slant === 'A' ? ACID : ALK;
  const buttFill = h2s ? 'hsl(0 0% 14%)' : p.butt === 'A' ? ACID : ALK;
  const apply = (q: typeof TSI_PRESETS[number]) => { setGlucose(q.glucose); setLactose(q.lactose); setSucrose(q.sucrose); setGas(q.gas); setH2s(q.h2s); setFits(q.fits); setHours(20); setCap(false); };
  return (
    <Frame id="tsi-reader" title="Triple sugar iron, read as slant over butt" sub="Set the organism reactions, then move the read time and the cap to see how a true result is misread." src={['pl-bam-tsi', 'pl-bam-salm']}>
      <div className="mb-2 flex flex-wrap gap-1">
        {TSI_PRESETS.map((q) => (
          <button key={q.id} type="button" onClick={() => apply(q)} className="rounded-lg border px-2 py-1 text-xs font-medium italic hover:bg-muted">{q.label}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Toggle label="Glucose fermented" on={glucose} onChange={setGlucose} hint="1 g/L only" />
        <Toggle label="Lactose fermented" on={lactose} onChange={setLactose} hint="10 g/L" />
        <Toggle label="Sucrose fermented" on={sucrose} onChange={setSucrose} hint="10 g/L" />
        <Toggle label="Gas produced" on={gas} onChange={setGas} hint="Bubbles or a split agar column" />
        <Toggle label="Hydrogen sulfide" on={h2s} onChange={setH2s} hint="Black ferrous sulfide in the butt" />
        <Toggle label="Cap screwed down tight" on={cap} onChange={setCap} hint="Starves the slant of oxygen" />
      </div>
      <div className="mt-2"><Slider label="Read at" value={hours} min={8} max={48} unit=" h" onChange={setHours} hint="Read at 18-24 h; later, peptone use alkalinises the slant" accent="hsl(160 70% 42%)" /></div>

      <div className="mt-3 flex items-center justify-center gap-6">
        <svg viewBox="0 0 120 210" className="h-56 w-auto" role="img" aria-label={`Triple sugar iron tube reading ${p.notation}`}>
          <title>{`TSI tube: ${p.notation}`}</title>
          <rect x={34} y={6} width={30} height={12} rx={3} fill="hsl(var(--muted-foreground) / .35)" />
          <text x={78} y={16} fontSize={8} className="text-muted-foreground" fill="currentColor">{cap ? 'tight' : 'loose'}</text>
          <path d="M34 18 L34 184 A15 15 0 0 0 64 184 L64 18 Z" fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.35} />
          <path d="M36 90 L62 60 L62 182 A13 13 0 0 1 36 182 Z" fill={buttFill} />
          <path d="M36 90 L62 60 L62 44 L36 74 Z" fill={slantFill} />
          <path d="M36 74 L62 44 L62 60 L36 90 Z" fill={slantFill} opacity={0.85} />
          {gas && [0, 1, 2].map((b) => <circle key={b} cx={44 + b * 7} cy={120 + b * 16} r={3.6} fill="hsl(0 0% 100% / .75)" stroke="hsl(0 0% 30% / .4)" strokeWidth={0.5} />)}
          {gas && <path d="M36 150 L62 150" stroke="hsl(0 0% 100% / .6)" strokeWidth={3} />}
          <text x={82} y={62} fontSize={9} fontWeight={700} fill="currentColor">{p.slant}</text>
          <text x={82} y={74} fontSize={7} className="text-muted-foreground" fill="currentColor">slant</text>
          <text x={82} y={140} fontSize={9} fontWeight={700} fill="currentColor">{p.butt}</text>
          <text x={82} y={152} fontSize={7} className="text-muted-foreground" fill="currentColor">butt</text>
          <text x={49} y={202} textAnchor="middle" fontSize={10} fontWeight={700} fill="currentColor">{p.notation}</text>
        </svg>
        <div className="min-w-0 text-sm">
          <div className="rounded-xl bg-muted/60 p-2">
            <div><b>Slant:</b> {p.slant === 'A' ? 'acid, yellow' : 'alkaline, red'}</div>
            <div><b>Butt:</b> {h2s ? 'blackened; recorded as acid, since H2S needs an acid butt' : p.butt === 'A' ? 'acid, yellow' : 'alkaline, red'}</div>
            <div><b>Gas:</b> {gas ? 'bubbles and a split agar column' : 'none'}</div>
            <div><b>H2S:</b> {h2s ? 'black ferrous sulfide' : 'none'}</div>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={hours > 24 || cap ? 'warn' : 'info'} title={`Reading: ${p.notation}`}>{p.reading}</Verdict>
        <Verdict tone="ok" title="Organisms that fit this pattern">{fits}</Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ 12. maldi-lab ═══════════════════════════ */

const PEAKS: [number, number][] = [
  [3300, 0.32], [4365, 0.55], [4964, 0.74], [5380, 0.42], [6255, 0.61], [6888, 0.88], [7270, 0.46],
  [7871, 0.58], [8369, 0.35], [9060, 0.49], [9516, 0.68], [10300, 0.38], [11560, 0.28], [13130, 0.22],
];

function MaldiLab() {
  const [prep, setPrep] = useState<'direct' | 'formic' | 'full'>('direct');
  const [ageH, setAgeH] = useState(18);
  const [mixed, setMixed] = useState(0);
  const [inLibrary, setInLibrary] = useState(true);
  const [toughWall, setToughWall] = useState(false);
  const reduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const [playing, setPlaying] = useState(!reduced);
  const [shots, setShots] = useState(reduced ? 240 : 0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let live = true;
    const step = () => {
      if (!live) return;
      if (!document.hidden) setShots((s) => (s >= 240 ? 240 : s + 4));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { live = false; if (raf.current !== null) cancelAnimationFrame(raf.current); };
  }, [playing]);

  const score = maldiScore({ prep, ageH, mixed, inLibrary, toughWall });
  const level = maldiLevel(score);
  const quality = Math.min(1, shots / 240);
  const noise = 0.1 + mixed * 0.35 + (inLibrary ? 0 : 0.1);
  const tone = level === 2 ? 'ok' : level === 1 ? 'warn' : 'stop';
  const advice = !inLibrary
    ? 'The organism is not in the library, so no score can reach the species threshold. Sequence the isolate, or send it to a reference laboratory.'
    : level === 2 ? 'Report the species. Remember the two pairs the library cannot separate: Shigella from Escherichia coli, and Streptococcus pneumoniae from the mitis group.'
    : level === 1 ? 'Genus only. Repeat from a fresh young colony with an extraction step before concluding anything about the organism.'
    : 'No identification. Check the smear: too little or too old a colony, mixed growth, or a tough-walled organism smeared directly without extraction.';

  return (
    <Frame id="maldi-lab" title="MALDI-TOF bench" sub="Set the preparation, the colony and the library, and watch the spectrum and the score value." src={['pl-schulthess', 'pl-vandenbeld', 'pl-marin', 'pl-mauri']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <Segmented label="Preparation" value={prep} onChange={setPrep} options={[{ v: 'direct', l: 'Direct smear' }, { v: 'formic', l: 'On-target formic acid' }, { v: 'full', l: 'Full extraction' }]} />
        <div className="grid grid-cols-2 gap-2">
          <Toggle label="In the library" on={inLibrary} onChange={setInLibrary} hint="Absent: no score can reach 2.0" />
          <Toggle label="Tough cell wall" on={toughWall} onChange={setToughWall} hint="Yeast, some Gram positives" />
        </div>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Slider label="Colony age" value={ageH} min={4} max={96} unit=" h" onChange={setAgeH} hint="A young colony gives the cleanest ribosomal protein pattern" accent="hsl(160 70% 42%)" />
        <Slider label="Mixed smear" value={Math.round(mixed * 100)} min={0} max={100} unit="%" onChange={(v) => setMixed(v / 100)} hint="Two organisms on one spot ruin the match" accent="hsl(350 70% 55%)" />
      </div>

      <div className="mt-3">
        <Plot w={360} h={190} x={[2500, 14000]} y={[0, 1]} xLabel="mass to charge (m/z)" yLabel="relative intensity"
          xTicks={[4000, 6000, 8000, 10000, 12000]} yTicks={[0, 0.5, 1]} title="Colony protein spectrum">
          {(sx, sy) => (
            <g>
              <path d={pathOf(Array.from({ length: 60 }, (_, k) => {
                const m = 2500 + (k / 59) * 11500;
                const n = ((Math.sin(k * 2.7) + Math.sin(k * 1.3)) / 2) * noise * 0.12 + noise * 0.06;
                return [m, Math.max(0, n)] as [number, number];
              }), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1} />
              {PEAKS.map(([m, h]) => {
                const shown = h * quality * (inLibrary ? 1 : 0.55) * (1 - mixed * 0.4);
                return <line key={m} x1={sx(m)} x2={sx(m)} y1={sy(0)} y2={sy(Math.min(1, shown))} stroke={`hsl(160 70% 42%)`} strokeWidth={1.8} />;
              })}
              {mixed > 0.15 && [3720, 5120, 7620, 10800].map((m) => (
                <line key={`x${m}`} x1={sx(m)} x2={sx(m)} y1={sy(0)} y2={sy(Math.min(1, mixed * 0.6 * quality))} stroke="hsl(350 70% 55%)" strokeWidth={1.8} strokeDasharray="3 2" />
              ))}
              <text x={sx(9516)} y={sy(0.95)} fontSize={8} textAnchor="middle" fill="currentColor" className="text-muted-foreground">library match</text>
            </g>
          )}
        </Plot>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Laser shots accumulated: {shots} of 240{mixed > 0.15 ? '. Dashed peaks are the second organism.' : ''}</span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause acquisition' : 'Resume acquisition'}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{playing ? 'Pause' : 'Run'}
            </Button>
            <Button variant="outline" onClick={() => { setShots(0); setPlaying(true); }}><RotateCcw className="h-4 w-4" /> Reacquire</Button>
          </div>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        <Stat label="Score value" value={score.toFixed(2)} />
        <Stat label="Call" value={<span className="text-sm">{level === 2 ? 'Species' : level === 1 ? 'Genus' : 'None'}</span>} />
        <Stat label="Thresholds" value={<span className="text-sm">2.0 / 1.7</span>} />
      </div>
      <div className="mt-3" aria-live="polite">
        <Verdict tone={tone} title={`${score.toFixed(2)}: ${MALDI_LABEL[level]}`}>
          <p>Species are assigned at 2.0 or more, genera at 1.7 or more but under 2.0, and nothing under 1.7. {advice}</p>
          <p className="mt-1 opacity-85">From a flagged blood culture bottle the same instrument has given an identification about 3 h after the bottle flags instead of after overnight subculture, correct to genus or species in 98.4% of monomicrobial samples.</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═══════════════════════════ registry ═══════════════════════════ */

export const TOOLS_PLATE: Record<string, () => ReactElement> = {
  'media-matrix': () => <MediaMatrix />,
  'setup-builder': () => <SetupBuilder />,
  'plate-chem': () => <PlateChem />,
  'medium-fail': () => <MediumFail />,
  'plate-reader': () => <PlateReader />,
  'hemolysis-lab': () => <HemolysisLab />,
  'workup-chooser': () => <WorkupChooser />,
  'colony-count': () => <ColonyCount />,
  'id-tree': () => <IdTree />,
  'tube-bench': () => <TubeBench />,
  'tsi-reader': () => <TsiReader />,
  'maldi-lab': () => <MaldiLab />,
};
