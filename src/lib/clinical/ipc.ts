/**
 * Infection prevention and control: precaution resolution, hand and surface agents,
 * outbreak arithmetic, typing distances, surveillance rates and stewardship effects.
 * Pure functions and data only — no React, no randomness that is not seeded.
 */
import type { SelfTest } from './types';

/* ═════════════════════════ 1. precautions ═════════════════════════ */

export type Category = 'standard' | 'contact' | 'droplet' | 'airborne' | 'ebp';
export type Setting = 'acute' | 'ltc' | 'clinic';
export type AgeBand = 'infant' | 'child' | 'adult';

export const CATEGORY_LABEL: Record<Category, string> = {
  standard: 'Standard precautions',
  contact: 'Contact precautions',
  droplet: 'Droplet precautions',
  airborne: 'Airborne precautions',
  ebp: 'Enhanced barrier precautions',
};

export const CATEGORY_HUE: Record<Category, number> = { standard: 210, contact: 30, droplet: 275, airborne: 350, ebp: 160 };

export type Grp = 'viral' | 'bacterial' | 'enteric' | 'mdro' | 'fungal';

export interface PrecautionEntry {
  id: string;
  label: string;
  /** what the ward is told while the laboratory is still working */
  suspicion: string;
  group: Grp;
  base: Category[];
  duration: string;
  /** the result or event that ends the precautions */
  release: string;
  room: string;
  /** who the laboratory telephones, and when */
  labCall: string;
  publicHealth?: string;
  notes?: string[];
  src: string[];
}

/** The catalogue the picker walks. Every duration and release rule is a quoted source row. */
export const PRECAUTIONS: PrecautionEntry[] = [
  {
    id: 'varicella', label: 'Varicella (chickenpox)', suspicion: 'Fever with vesicles in crops', group: 'viral',
    base: ['standard', 'airborne', 'contact'],
    duration: 'Until all lesions are dry and crusted. A vaccinated patient whose lesions do not crust stays infectious until no new lesions appear for 24 h.',
    release: 'Clinical: the lesions, not a laboratory test. Vesicle-fluid PCR confirms the diagnosis but does not end precautions.',
    room: 'Airborne infection isolation room (AIIR): single room, monitored negative pressure, ≥12 air changes per hour for new or renovated rooms (6 for existing), air exhausted outdoors or HEPA filtered.',
    labCall: 'Telephone the ward and infection prevention as soon as VZV PCR is positive: non-immune contacts in the bay need post-exposure management, and the window for varicella-zoster immune globulin is short.',
    notes: ['Infectious from 1 to 2 days before the rash appears, so the bay was exposed before anyone suspected it.', 'Airborne alone is the classic error: vesicle fluid spreads by direct contact as well.'],
    src: ['ip-cdc-varicella', 'ip-cdc-appendixa', 'ip-cdc-air'],
  },
  {
    id: 'zoster-dissem', label: 'Disseminated zoster (or localised zoster in an immunocompromised patient)', suspicion: 'Vesicles beyond the primary dermatome, or any zoster in an immunocompromised patient', group: 'viral',
    base: ['standard', 'airborne', 'contact'],
    duration: 'Duration of illness.',
    release: 'Clinical. For localised zoster in an immunocompromised patient, precautions continue until dissemination is excluded.',
    room: 'AIIR.',
    labCall: 'Positive VZV PCR from a lesion on an immunocompromised patient: telephone, because the room category changes immediately.',
    src: ['ip-cdc-appendixa'],
  },
  {
    id: 'zoster-local', label: 'Localised zoster, immune system intact, lesions coverable', suspicion: 'Single-dermatome vesicles in an otherwise well adult', group: 'viral',
    base: ['standard'],
    duration: 'Until lesions dry and crusted.',
    release: 'Clinical.',
    room: 'No special room. Cover the lesions.',
    labCall: 'Routine report. Susceptible staff should not give direct care while immune staff are available.',
    src: ['ip-cdc-appendixa'],
  },
  {
    id: 'measles', label: 'Measles (rubeola)', suspicion: 'Fever, coryza, conjunctivitis and a spreading maculopapular rash', group: 'viral',
    base: ['standard', 'airborne'],
    duration: '4 days after rash onset; duration of illness in an immunocompromised patient.',
    release: 'Clinical, counted from rash onset.',
    room: 'AIIR, and the room stays empty for 2 h after the patient leaves it, because a shared air space vacated by an infectious measles patient counts as an exposure for up to 2 hours.',
    labCall: 'Immediate: measles is an immediately notifiable, urgent condition — telephone within 24 h, and submit the specimen to the public health laboratory for genotyping.',
    publicHealth: 'Immediate, urgent: telephone within 24 h of the case meeting the criteria, then the electronic notification.',
    notes: ['Exposed staff without presumptive evidence of immunity are excluded from work from the 5th day after the first exposure through the 21st day after the last.'],
    src: ['ip-cdc-appendixa', 'ip-cdc-hcp', 'ip-nndss-timeframe'],
  },
  {
    id: 'tb-pulm', label: 'Pulmonary tuberculosis, suspected or confirmed', suspicion: 'Cough over 2-3 weeks with weight loss, night sweats or a cavitary film', group: 'bacterial',
    base: ['standard', 'airborne'],
    duration: 'Until the release criteria are met. Confirmed disease: until clinically improving on a standard multidrug regimen and judged non-infectious.',
    release: 'Three consecutive negative AFB sputum smears, collected 8-24 h apart with at least one early-morning specimen, plus either another diagnosis that explains the syndrome or a clinical response to a standard multidrug regimen.',
    room: 'AIIR; N95 or better, fit tested, with a user seal check at every donning.',
    labCall: 'Telephone the first positive AFB smear and every positive nucleic acid amplification result at once: the ward cannot start or stop the room on a culture that takes weeks.',
    publicHealth: 'Standard notifiable, with the isolate submitted to the public health laboratory wherever the programme requires it.',
    notes: ['Three specimens collected across one shift do not meet the release rule, whatever the smears show.'],
    src: ['ip-cdc-tb-2005', 'ip-osha-resp', 'ip-nndss-timeframe'],
  },
  {
    id: 'meningococcus', label: 'Neisseria meningitidis meningitis or bacteraemia', suspicion: 'Fever with a petechial or purpuric rash, or meningitis', group: 'bacterial',
    base: ['standard', 'droplet'],
    duration: 'Until 24 hours after the start of effective therapy.',
    release: 'The clock starts with the first effective dose, not with the culture.',
    room: 'Single room preferred; surgical mask donned on room entry.',
    labCall: 'Immediate: a Gram-negative diplococcus in cerebrospinal fluid or blood is a telephone call before the identification is finished, because household contacts and staff with unprotected airway exposure need chemoprophylaxis.',
    publicHealth: 'Standard notifiable; submit the isolate for serogrouping.',
    src: ['ip-cdc-appendixa', 'ip-nndss-timeframe'],
  },
  {
    id: 'pertussis', label: 'Pertussis', suspicion: 'Paroxysmal cough, whoop or post-tussive vomiting; apnoea in an infant', group: 'bacterial',
    base: ['standard', 'droplet'],
    duration: 'Until 5 days after the start of effective antibiotic therapy.',
    release: 'Time on therapy. No repeat PCR: it stays positive for weeks.',
    room: 'Single patient room preferred; cohorting is an option.',
    labCall: 'Telephone a positive PCR the day it is available: infants in the unit need prophylaxis and the family needs it too.',
    publicHealth: 'Standard notifiable.',
    src: ['ip-cdc-appendixa', 'ip-nndss-timeframe'],
  },
  {
    id: 'mumps', label: 'Mumps (infectious parotitis)', suspicion: 'Acute parotid swelling', group: 'viral',
    base: ['standard', 'droplet'],
    duration: 'Until 5 days after the onset of swelling.',
    release: 'Clinical, counted from the swelling.',
    room: 'Single room preferred; surgical mask on entry.',
    labCall: 'Telephone a positive result and tell infection prevention which staff were in the room unmasked.',
    src: ['ip-cdc-appendixa'],
  },
  {
    id: 'diphtheria', label: 'Diphtheria, pharyngeal or cutaneous', suspicion: 'Pharyngeal pseudomembrane, or an indolent ulcer in a traveller', group: 'bacterial',
    base: ['standard', 'droplet'],
    duration: 'Until off antimicrobial treatment and culture negative.',
    release: 'Two cultures taken 24 hours apart, both negative.',
    room: 'Single room; droplet for pharyngeal disease, contact for cutaneous disease.',
    labCall: 'Immediate call, and the isolate goes to the public health laboratory for toxin testing — a toxigenic Corynebacterium diphtheriae is not identified or confirmed on the routine bench.',
    publicHealth: 'Immediate, urgent: telephone within 24 h.',
    src: ['ip-cdc-appendixa', 'ip-nndss-timeframe'],
  },
  {
    id: 'cdiff', label: 'Clostridioides difficile infection', suspicion: '≥3 unformed stools in 24 h, new in onset and unexplained', group: 'enteric',
    base: ['standard', 'contact'],
    duration: 'At least 48 hours after diarrhoea has resolved; continuing to discharge is an additional approach in a hyperendemic setting, not the essential practice.',
    release: 'Resolution of diarrhoea. No test of cure: the assay stays positive in carriers.',
    room: 'Single room preferred, with its own commode and dedicated equipment.',
    labCall: 'Routine report, with a cluster telephoned: two or more cases on one unit within a short interval starts an investigation.',
    notes: ['Soap and water is the hand agent after caring for a patient during an outbreak; a 60-second wash still removes less than 1 log10 of spores, so gloves on room entry are the step that protects hands.', 'The surface agent has to be sporicidal: 1:10 sodium hypochlorite or another EPA List K product. A quaternary ammonium cleaner is not sporicidal.'],
    src: ['ip-shea-cdi-2022', 'ip-cdc-appendixa'],
  },
  {
    id: 'norovirus', label: 'Norovirus gastroenteritis', suspicion: 'Explosive vomiting and diarrhoea sweeping a ward', group: 'enteric',
    base: ['standard', 'contact'],
    duration: 'A minimum of 48 hours after symptoms resolve.',
    release: 'Symptoms, not a test: shedding may continue for at least 2-3 weeks.',
    room: 'Single room; symptomatic patients may be cohorted, and staff cohorted as unexposed, potentially exposed and symptomatic.',
    labCall: 'Telephone infection prevention on the second case: two or more suspected or confirmed cases among staff or patients is the internal outbreak definition.',
    notes: ['Wash with soap and water after contact with a symptomatic patient: alcohol-based sanitizers "appear to be relatively ineffective against norovirus".', 'Ill staff and food handlers are excluded for a minimum of 48 h after their symptoms resolve.'],
    src: ['ip-cdc-norovirus', 'ip-cdc-appendixa'],
  },
  {
    id: 'gastro-unknown', label: 'Gastroenteritis of unknown cause, or an enteric bacterial or protozoal pathogen', suspicion: 'Diarrhoea with no organism yet', group: 'enteric',
    base: ['standard'],
    duration: 'Contact precautions for a diapered or incontinent person for the duration of illness, or to control an institutional outbreak.',
    release: 'Resolution of diarrhoea, or continence.',
    room: 'Single room where contact precautions apply.',
    labCall: 'Routine, unless the organism is notifiable — Shiga toxin-producing Escherichia coli and salmonellosis are, in the standard timeframe, and your state list names the rest — in which case the isolate or broth goes to the public health laboratory.',
    src: ['ip-cdc-appendixa', 'ip-nndss-timeframe'],
  },
  {
    id: 'parainfluenza', label: 'Parainfluenza, respiratory, in infants and young children', suspicion: 'Croup or bronchiolitis in a toddler', group: 'viral',
    base: ['standard', 'contact'],
    duration: 'Duration of illness.',
    release: 'Clinical. Repeat PCR is not used to release a child.',
    room: 'Single room preferred; cohorting by confirmed organism when single rooms run out.',
    labCall: 'Routine report, telephoned when the panel changes the cohort a child is in.',
    notes: ['Cohort by the confirmed organism, never by syndrome: two "bronchiolitis" children with different viruses in one bay infect each other.'],
    src: ['ip-cdc-appendixa'],
  },
  {
    id: 'cauris', label: 'Candidozyma auris (formerly Candida auris)', suspicion: 'Yeast from a sterile site, or a screening swab from a transferred patient', group: 'fungal',
    base: ['standard', 'contact'],
    duration: 'The entire duration of all inpatient healthcare stays, colonisation or infection alike.',
    release: 'There is none to rely on: colonisation often persists "for many months, perhaps indefinitely", with surveillance finding it beyond 4 years. The record flag and the readmission alert replace a clearance culture.',
    room: 'Single room wherever possible in acute and long-term acute care.',
    labCall: 'Immediate call to infection prevention on the first isolate: notify public health promptly (within 24 hours) even where no reporting mandate exists, and send the isolate to the regional laboratory.',
    publicHealth: 'Within 24 h under the containment strategy.',
    notes: ['Cleaning needs an EPA List P product with a C. auris claim: products that depend solely on quaternary ammonium compounds are not effective, and a Candida albicans or general fungicidal claim does not transfer.'],
    src: ['ip-cdc-cauris', 'ip-cdc-mdro'],
  },
  {
    id: 'cpcre', label: 'Carbapenemase-producing Enterobacterales', suspicion: 'A carbapenem-non-susceptible Escherichia coli, Klebsiella or Enterobacter', group: 'mdro',
    base: ['standard', 'contact'],
    duration: 'For the stay. Local policy decides whether the flag is ever lifted.',
    release: 'No release test is established. The flag re-applies precautions at the next admission.',
    room: 'Single room; dedicated equipment.',
    labCall: 'Immediate call: a phenotypic carbapenemase test that is positive makes this a confirmed case even when the gene panel is negative, and the isolate goes to an Antibiotic Resistance Laboratory Network regional laboratory.',
    publicHealth: 'Notify local and state public health promptly (within 24 hours). Novel mechanisms are tier 1; OXA-48, NDM, VIM and IMP producers are tier 2.',
    notes: ['Screen patients who shared a room or bathroom, then run point prevalence surveys every two weeks until two consecutive surveys find no new cases.'],
    src: ['ip-cste-cpcre', 'ip-cdc-mdro'],
  },
  {
    id: 'mdro-endemic', label: 'Endemic MDRO: MRSA or vancomycin-resistant Enterococcus', suspicion: 'A resistant isolate or a positive screening swab', group: 'mdro',
    base: ['standard', 'contact'],
    duration: 'Contact precautions where there is evidence of ongoing transmission, for patients at increased risk of transmission in acute care, or where a wound cannot be contained by a dressing — not automatically everywhere.',
    release: 'Local policy; some programmes use repeat negative screens, which are not a national rule.',
    room: 'Single room preferred; cohorting by organism is accepted.',
    labCall: 'Routine report. The call is for the pattern, not the isolate: an unusual phenotype, or two isolates of the same phenotype in one area.',
    src: ['ip-cdc-appendixa', 'ip-cdc-ebp'],
  },
  {
    id: 'gas-pneumonia', label: 'Group A streptococcal pneumonia, or Haemophilus influenzae type b pneumonia in a child', suspicion: 'Lobar pneumonia with an empyema, or an unimmunised child', group: 'bacterial',
    base: ['standard', 'droplet'],
    duration: 'Until 24 hours after the start of effective therapy.',
    release: 'Time on therapy.',
    room: 'Single room preferred; surgical mask on entry.',
    labCall: 'Telephone the sterile-site isolate. Hib pneumonia in an adult and Staphylococcus aureus pneumonia need standard precautions only — the category follows the organism and the age, not the word "pneumonia".',
    src: ['ip-cdc-appendixa'],
  },
];

export const PRECAUTION_BY_ID: Record<string, PrecautionEntry> = Object.fromEntries(PRECAUTIONS.map((p) => [p.id, p]));

export interface Resolved {
  entry: PrecautionEntry;
  categories: Category[];
  ppe: string[];
  room: string;
  duration: string;
  release: string;
  labCall: string;
  publicHealth?: string;
  modifiers: string[];
  src: string[];
}

/** Personal protective equipment demanded by a set of categories, in donning order. */
export function ppeFor(categories: Category[]): string[] {
  const out: string[] = [];
  if (categories.includes('contact') || categories.includes('ebp')) out.push('Gown', 'Gloves');
  if (categories.includes('airborne')) out.push('N95 or better respirator, fit tested, seal checked');
  else if (categories.includes('droplet')) out.push('Surgical mask on room entry');
  if (!out.length) out.push('Hand hygiene alone; add gloves, gown, mask or eye protection by the exposure expected');
  else out.push('Eye protection when a splash or spray is expected');
  return out;
}

/** The age and setting modifiers that change a category in real wards. */
export function resolvePrecautions(id: string, age: AgeBand, setting: Setting): Resolved {
  const entry = PRECAUTION_BY_ID[id] ?? PRECAUTIONS[0];
  const cats = new Set<Category>(entry.base);
  const mods: string[] = [];
  let room = entry.room;
  let duration = entry.duration;

  if (entry.group === 'enteric' && (age === 'infant' || age === 'child') && !cats.has('contact')) {
    cats.add('contact');
    mods.push('Diapered or incontinent child: contact precautions are added for the duration of illness, where a continent adult beside them would stay on standard precautions.');
  }
  if (entry.group === 'enteric' && age === 'adult' && !entry.base.includes('contact')) {
    mods.push('A continent adult with an enteric pathogen stays on standard precautions unless an outbreak is being controlled.');
  }
  if (setting === 'ltc' && entry.group === 'mdro') {
    cats.delete('contact');
    cats.add('ebp');
    duration = 'For the stay, or until the wound heals and the device is removed. Residents are not confined to their rooms.';
    room = 'No private room needed. Gown and gloves for high-contact care only: dressing, bathing, transfers, hygiene, linen and brief changes, device care and wound care.';
    mods.push('Nursing home with a targeted MDRO: enhanced barrier precautions replace contact precautions. Contact precautions still apply for acute diarrhoea, uncontained drainage, C. difficile, scabies and during an outbreak investigation.');
  }
  if (setting === 'clinic' && cats.has('airborne')) {
    room = 'No AIIR in an outpatient clinic: mask the patient, put them straight into a single room with the door closed, and keep the room out of use afterwards.';
    mods.push('Clinic: source control on the patient and the shortest possible time in a shared waiting area. Measles counts a vacated shared air space as an exposure for up to 2 hours.');
  }
  if (setting === 'clinic' && cats.has('contact')) {
    mods.push('Clinic: gown and gloves still go on before entering the room, and the examination couch and any shared equipment are cleaned with the organism-specific agent afterwards.');
  }
  if (age === 'infant' && (id === 'measles' || id === 'varicella')) {
    mods.push('An infant too young to be vaccinated is a susceptible contact: identify every exposed non-immune patient and member of staff in the bay the same day.');
  }
  const order: Category[] = ['standard', 'contact', 'droplet', 'airborne', 'ebp'];
  return {
    entry,
    categories: order.filter((c) => cats.has(c)),
    ppe: ppeFor(order.filter((c) => cats.has(c))),
    room,
    duration,
    release: entry.release,
    labCall: entry.labCall,
    publicHealth: entry.publicHealth,
    modifiers: mods,
    src: entry.src,
  };
}

/* ═══════════════ 2. hand hygiene and surface agents ═══════════════ */

export type AgentId = 'alcohol' | 'soap' | 'quat' | 'bleach' | 'peroxide' | 'listp';
export type TargetId = 'cdiff' | 'cauris' | 'norovirus' | 'mrsa' | 'cpcre';

export const AGENTS: { id: AgentId; label: string; where: 'hands' | 'surface'; contact: string }[] = [
  { id: 'alcohol', label: 'Alcohol-based hand rub (≥60% alcohol)', where: 'hands', contact: 'Cover all surfaces and rub until dry, around 20 s' },
  { id: 'soap', label: 'Soap and water', where: 'hands', contact: 'Rub vigorously at least 15 s; 20 s is also taught' },
  { id: 'quat', label: 'Quaternary ammonium cleaner', where: 'surface', contact: "The label's wet time" },
  { id: 'bleach', label: 'Sodium hypochlorite 1:10 (EPA List K sporicide)', where: 'surface', contact: "The label's wet time" },
  { id: 'peroxide', label: 'Hydrogen peroxide product, EPA registered', where: 'surface', contact: "The label's wet time" },
  { id: 'listp', label: 'EPA List P product with a C. auris claim', where: 'surface', contact: "The label's wet time" },
];

export const TARGETS: { id: TargetId; label: string; kind: string }[] = [
  { id: 'cdiff', label: 'Clostridioides difficile spores', kind: 'spore' },
  { id: 'cauris', label: 'Candidozyma auris', kind: 'yeast' },
  { id: 'norovirus', label: 'Norovirus', kind: 'non-enveloped virus' },
  { id: 'mrsa', label: 'MRSA', kind: 'vegetative bacterium' },
  { id: 'cpcre', label: 'Carbapenemase-producing Enterobacterales', kind: 'vegetative bacterium' },
];

export interface AgentCall { score: 0 | 1 | 2; label: string; why: string; src: string[] }

const NO = (why: string, src: string[]): AgentCall => ({ score: 0, label: 'Not effective', why, src });
const PART = (why: string, src: string[]): AgentCall => ({ score: 1, label: 'Partial', why, src });
const YES = (why: string, src: string[]): AgentCall => ({ score: 2, label: 'Use this', why, src });

/** What a named agent does to a named organism, with the source for the claim. */
export function agentCall(agent: AgentId, target: TargetId): AgentCall {
  if (agent === 'alcohol') {
    if (target === 'cdiff') return NO('Alcohol does not kill spores. During a C. difficile outbreak the agent after patient care is soap and water, and gloves on room entry are what actually keeps spores off hands.', ['ip-cdc-hands', 'ip-shea-cdi-2022']);
    if (target === 'norovirus') return NO('Alcohol-based sanitizers "appear to be relatively ineffective against norovirus"; wash with soap and water after contact with a symptomatic patient.', ['ip-cdc-norovirus', 'ip-cdc-hands']);
    return YES('Preferred in most clinical situations when hands are not visibly soiled, including for C. auris.', ['ip-cdc-hands', 'ip-cdc-cauris']);
  }
  if (agent === 'soap') {
    if (target === 'cdiff') return PART('Preferred after caring for a patient with CDI, but a 60-second wash "may remove <1-log10 of spores". It is physical removal, not killing.', ['ip-shea-cdi-2022', 'ip-cdc-hands']);
    if (target === 'norovirus') return YES('The recommended method after contact with a symptomatic patient during a norovirus outbreak.', ['ip-cdc-norovirus']);
    return PART('Effective, and required when hands are visibly soiled, before eating and after the restroom; for non-spore formers alcohol rub is the better agent.', ['ip-cdc-hands']);
  }
  if (agent === 'quat') {
    if (target === 'cauris') return NO('"products solely dependent on quaternary ammonia compounds (QACs) are NOT effective" against C. auris — a Candida albicans or general fungicidal claim does not transfer.', ['ip-cdc-cauris']);
    if (target === 'cdiff') return NO('Not sporicidal. The room needs an EPA List K product.', ['ip-shea-cdi-2022']);
    if (target === 'norovirus') return PART('Use an EPA-registered product with a norovirus claim; the guideline names hypochlorite and hydrogen peroxide products.', ['ip-cdc-norovirus']);
    return YES('An EPA-registered hospital disinfectant covers vegetative bacteria at the label contact time.', ['ip-cdc-cauris']);
  }
  if (agent === 'bleach') {
    if (target === 'cdiff') return YES('"Use an EPA-approved sporicidal disinfectant, such as diluted (1:10) sodium hypochlorite" — EPA List K.', ['ip-shea-cdi-2022']);
    if (target === 'norovirus') return YES('Sodium hypochlorite is one of the two product classes the norovirus guideline names. It gives no ppm figure: follow the label dilution and contact time.', ['ip-cdc-norovirus']);
    if (target === 'cauris') return PART('Effective in practice, but the claim that counts is a List P registration, not the chemistry.', ['ip-cdc-cauris']);
    return YES('Effective; usually reserved for spore and outbreak work because of surface damage.', ['ip-shea-cdi-2022']);
  }
  if (agent === 'peroxide') {
    if (target === 'norovirus') return YES('A hydrogen peroxide product is the second class the norovirus guideline names.', ['ip-cdc-norovirus']);
    if (target === 'cauris') return PART('Only if the product carries a C. auris claim on EPA List P.', ['ip-cdc-cauris']);
    if (target === 'cdiff') return PART('Only a product registered as sporicidal on EPA List K counts.', ['ip-shea-cdi-2022']);
    return YES('An EPA-registered product covers vegetative bacteria at the label contact time.', ['ip-cdc-cauris']);
  }
  if (target === 'cauris') return YES('The claim names the organism: EPA List P is the list to check before the room is cleaned.', ['ip-cdc-cauris']);
  return PART('Registered for C. auris. For another organism, check that product\u2019s own claim rather than assuming it transfers.', ['ip-cdc-cauris']);
}

/* ═════════════════════ 3. outbreak arithmetic ═════════════════════ */

const safeDiv = (a: number, b: number) => (b > 0 && Number.isFinite(a) && Number.isFinite(b) ? a / b : 0);
const round = (v: number, dp: number) => Number(v.toFixed(dp));

/** Attack rate as a percentage: new cases over the population at risk for the outbreak period. */
export function attackRatePct(cases: number, population: number): number {
  return round(safeDiv(cases, population) * 100, 4);
}

/** Secondary attack rate: cases among contacts of primary cases over the number of contacts. */
export function secondaryAttackRatePct(casesAmongContacts: number, contacts: number): number {
  return round(safeDiv(casesAmongContacts, contacts) * 100, 4);
}

/** Device-associated rate per 1000 device days (NHSN form). */
export function devicePer1000(events: number, deviceDays: number): number {
  return round(safeDiv(events, deviceDays) * 1000, 4);
}

/** Device utilisation ratio: device days over patient days. */
export function deviceUtilization(deviceDays: number, patientDays: number): number {
  return round(safeDiv(deviceDays, patientDays), 4);
}

/** Days of therapy per 1000 patient days, the stewardship denominator. */
export function dotPer1000(daysOfTherapy: number, patientDays: number): number {
  return round(safeDiv(daysOfTherapy, patientDays) * 1000, 4);
}

/** Percentage change from before to after; negative is a fall. */
export function pctChange(before: number, after: number): number {
  return round(safeDiv(after - before, before) * 100, 4);
}

/** Hours saved across a cohort when a published median falls from before to after. */
export function hoursSaved(before: number, after: number, patients: number): number {
  return round(Math.max(0, before - after) * Math.max(0, patients), 3);
}

/** Pooled mean rate across units: events summed over device days summed, not a mean of rates. */
export function pooledPer1000(units: { events: number; deviceDays: number }[]): number {
  const e = units.reduce((s, u) => s + Math.max(0, u.events), 0);
  const d = units.reduce((s, u) => s + Math.max(0, u.deviceDays), 0);
  return devicePer1000(e, d);
}

export interface IsolateRow { patient: string; organism: string; day: number }

/**
 * Deduplication on the NHSN repeat infection timeframe: within 14 days of a counted
 * event, a further isolate of the same organism from the same patient is added to that
 * event rather than counted again. The antibiogram's own first-isolate rule (CLSI M39)
 * is the `ast` domain's; this is the surveillance rule.
 */
export function dedupe(rows: IsolateRow[], windowDays = 14): IsolateRow[] {
  const kept: IsolateRow[] = [];
  const anchor = new Map<string, number>();
  for (const r of [...rows].sort((a, b) => a.day - b.day)) {
    const key = `${r.patient}|${r.organism}`;
    const a = anchor.get(key);
    if (a === undefined || r.day > a + windowDays - 1) { kept.push(r); anchor.set(key, r.day); }
  }
  return kept;
}

export function dedupeCount(rows: IsolateRow[], windowDays = 14): number {
  return dedupe(rows, windowDays).length;
}

/** The worked fixture the tool and the self-test share. */
export const DEDUPE_DEMO: IsolateRow[] = [
  { patient: 'A', organism: 'Escherichia coli', day: 1 },
  { patient: 'A', organism: 'Escherichia coli', day: 3 },
  { patient: 'A', organism: 'Escherichia coli', day: 5 },
  { patient: 'A', organism: 'Escherichia coli', day: 9 },
  { patient: 'B', organism: 'MRSA', day: 2 },
  { patient: 'B', organism: 'MRSA', day: 4 },
  { patient: 'C', organism: 'Escherichia coli', day: 1 },
];

/** Cases per time bin, in hours from the first case. */
export function binCases(hours: number[], binHours: number): { bin: number; n: number }[] {
  const b = Math.max(1, binHours);
  const out = new Map<number, number>();
  for (const h of hours) {
    if (!Number.isFinite(h)) continue;
    const k = Math.floor(Math.max(0, h) / b) * b;
    out.set(k, (out.get(k) ?? 0) + 1);
  }
  const max = hours.length ? Math.floor(Math.max(...hours) / b) * b : 0;
  const rows: { bin: number; n: number }[] = [];
  for (let k = 0; k <= max; k += b) rows.push({ bin: k, n: out.get(k) ?? 0 });
  return rows;
}

export type CurveShape = 'point' | 'continuous' | 'propagated' | 'sparse';

/**
 * A reading hint, not a diagnosis: a point source fits all cases inside one incubation
 * period, a continuous common source gives a plateau, a propagated outbreak gives
 * successive peaks about one incubation period apart.
 */
export function curveShape(hours: number[], meanIncubationH: number): CurveShape {
  const n = hours.length;
  if (n < 4) return 'sparse';
  const span = Math.max(...hours) - Math.min(...hours);
  const inc = Math.max(1, meanIncubationH);
  if (span <= inc) return 'point';
  if (span >= 1.8 * inc) {
    const bins = binCases(hours.map((h) => h - Math.min(...hours)), inc);
    const peaks = bins.filter((b, i) => b.n > 0 && (i === 0 || bins[i - 1].n <= b.n) && (i === bins.length - 1 || bins[i + 1].n <= b.n)).length;
    return peaks >= 2 ? 'propagated' : 'continuous';
  }
  return 'continuous';
}

export interface ExposureWindow { fromPeak: number; fromFirst: number; agree: boolean; lo: number; hi: number; spanH: number }

/**
 * CDC's two-step estimate of the exposure period for a point source: count back one
 * average incubation period from the peak (or median) case, count back the minimum
 * incubation period from the earliest case, and if the two agree take that as the
 * probable exposure period, widened by 20-50% on either side.
 */
export function exposureWindowHours(peakH: number, firstH: number, meanIncubationH: number, minIncubationH: number, widenPct = 25): ExposureWindow {
  const fromPeak = peakH - meanIncubationH;
  const fromFirst = firstH - minIncubationH;
  const lo0 = Math.min(fromPeak, fromFirst);
  const hi0 = Math.max(fromPeak, fromFirst);
  const base = hi0 - lo0;
  const pad = ((base > 0 ? base : Math.max(1, meanIncubationH)) * Math.min(50, Math.max(0, widenPct))) / 100;
  const agree = base <= Math.max(1, meanIncubationH) / 2;
  return { fromPeak: round(fromPeak, 2), fromFirst: round(fromFirst, 2), agree, lo: round(lo0 - pad, 2), hi: round(hi0 + pad, 2), spanH: round(base, 2) };
}

/* ═══════════════════════ 4. typing distances ══════════════════════ */

export type TypeOrganism = 'tb' | 'cdiff' | 'mrsa';

export interface SnpRule {
  organism: TypeOrganism;
  label: string;
  /** at or below this, linkage is consistent with transmission */
  lower: number;
  /** above this, transmission is not supported */
  upper: number;
  unit: string;
  ratePerYear?: number;
  caveat: string;
  src: string[];
}

export const SNP_RULES: Record<TypeOrganism, SnpRule> = {
  tb: {
    organism: 'tb', label: 'Mycobacterium tuberculosis', lower: 5, upper: 12, unit: 'SNPs', ratePerYear: 0.5,
    caveat: 'Derived in Oxfordshire and Birmingham on a rate of 0.5 SNPs per genome per year (95% CI 0.3-0.7). A 2024 four-cluster study used ≤5 SNPs for definite and ≤15 for probable transmission and proposed a 15-SNP ceiling for MDR-TB, so the threshold does not transfer between settings unchanged.',
    src: ['ip-walker-2013', 'ip-tbsnp-2024'],
  },
  cdiff: {
    organism: 'cdiff', label: 'Clostridioides difficile', lower: 2, upper: 10, unit: 'SNVs', ratePerYear: 0.74,
    caveat: 'From 1223 Oxfordshire cases over 3.6 years; evolutionary rate 0.74 SNVs per genome per year (95% CI 0.22-1.40). In that study 45% of sequenced isolates differed by more than 10 SNVs from every previous case, so most cases were not ward-acquired.',
    src: ['ip-eyre-2013'],
  },
  mrsa: {
    organism: 'mrsa', label: 'Meticillin-resistant Staphylococcus aureus', lower: 15, upper: 25, unit: 'whole-genome SNPs (25) or core-genome SNPs (15)',
    caveat: 'Coll 2020 defines the cut-off above which transmission within the previous 6 months can be ruled out, not a threshold that proves transmission. Twelve months of genomic surveillance in the same cohorts found 173 transmission clusters among 598 people, none of which conventional infection control had detected.',
    src: ['ip-coll-2020'],
  },
};

/** 0 = consistent with transmission, 1 = indeterminate, 2 = transmission not supported. */
export function snpVerdict(organism: TypeOrganism, snps: number): 0 | 1 | 2 {
  const r = SNP_RULES[organism];
  const n = Number.isFinite(snps) ? Math.max(0, snps) : 0;
  if (n <= r.lower) return 0;
  if (n > r.upper) return 2;
  return 1;
}

export const SNP_VERDICT_LABEL: Record<0 | 1 | 2, string> = {
  0: 'Consistent with transmission',
  1: 'Indeterminate: neither supported nor excluded',
  2: 'Transmission not supported',
};

/**
 * Years of divergence implied by a pairwise distance at a published substitution rate.
 * Two genomes accumulate changes along both branches from their common ancestor, so the
 * pairwise count is divided by twice the rate. Arithmetic on the published rate, not a
 * published threshold.
 */
export function yearsFromSnps(snps: number, ratePerYear: number): number {
  return round(safeDiv(Math.max(0, snps), 2 * Math.max(1e-9, ratePerYear)), 3);
}

/** PFGE band differences: only the closely-related threshold is quotable from open text. */
export function pfgeCall(bandDifferences: number): { label: string; why: string } {
  const b = Math.max(0, Math.round(bandDifferences));
  if (b === 0) return { label: 'Indistinguishable pattern', why: 'Same number and apparent size of fragments. A pattern is not a proof of transmission without the epidemiology.' };
  if (b <= 3) return { label: 'Closely related', why: 'Tenover: "classify two isolates with three or fewer band differences as closely related" — one restriction-site change can move up to three bands.' };
  if (b <= 6) return { label: 'Possibly related (not readable in open text)', why: 'The 4-6 band category is quoted widely but could not be read in openly available full text, so treat it as uncertain and sequence instead.' };
  return { label: 'Different (not readable in open text)', why: 'The ≥7 band category could not be read in openly available full text. Tenover also cautioned against using these criteria without epidemiological data or for extensive isolate sets.' };
}

/* ═══════════════════ 5. stewardship interventions ═════════════════ */

export interface Intervention {
  id: string;
  label: string;
  setting: string;
  /** median or mean hours to effective therapy, before and after, where the study reports them */
  effect: string;
  deltaEffectiveH?: number;
  note: string;
  src: string[];
}

export const INTERVENTIONS: Intervention[] = [
  {
    id: 'rapid-panel', label: 'Rapid molecular panel on positive blood cultures, with no stewardship arm',
    setting: '31 studies, 5920 patients (meta-analysis); and a 617-patient single-centre randomised trial',
    effect: 'Mortality odds ratio 0.72 (95% CI 0.46-1.12) without a stewardship programme — not significant. Median time to de-escalation 38 h with the panel and templated comments against 34 h with standard processing.',
    deltaEffectiveH: 0,
    note: 'The panel alone did not beat standard processing for de-escalation. A result that nobody acts on is a faster result, not a better outcome.',
    src: ['ip-timbrook-2017', 'ip-banerjee-2015'],
  },
  {
    id: 'rapid-plus-ast', label: 'Rapid panel plus real-time stewardship review',
    setting: 'Meta-analysis of 31 studies, 5920 patients; randomised trial of 617 patients',
    effect: 'Mortality odds ratio 0.64 (95% CI 0.51-0.79); time to effective therapy -5.03 h (95% CI -8.60 to -1.45); length of stay -2.48 days (-3.90 to -1.06); median time to de-escalation 21 h against 34 h with standard processing (P<0.001).',
    deltaEffectiveH: 5.03,
    note: 'The pairing is the intervention. Treated contaminants fell from 25% to 11% and 8% in the two panel arms.',
    src: ['ip-timbrook-2017', 'ip-banerjee-2015'],
  },
  {
    id: 'maldi-ast', label: 'MALDI-TOF identification with stewardship team notification',
    setting: 'Pre-post quasi-experimental, 501 adults with bacteraemia or candidaemia',
    effect: 'Time to identification 84.0 h to 55.9 h (P<0.001); time to effective therapy 30.1 h to 20.4 h (P=0.021); time to optimal therapy 90.3 h to 47.3 h (P<0.001).',
    deltaEffectiveH: 9.7,
    note: 'Mortality 20.3% against 14.5% on univariate analysis only; accepting a recommendation gave OR 0.55 (P=0.075), not significant. A historic control group makes secular trends hard to exclude.',
    src: ['ip-huang-2013'],
  },
  {
    id: 'selective-report', label: 'Selective (cascade) reporting of susceptibility results',
    setting: 'Case-vignette survey of 116 clinicians at one tertiary teaching hospital, Ganzhou, China',
    effect: 'Fluoroquinolone prescribing in one urinary vignette fell from 44.44% to 0% (P≤0.001) and in another from 18.60% to 0% (P≤0.01); cephalosporins 20.93% to 0.00%.',
    note: 'Vignettes, not patients. Carbapenem use was not significantly changed and rose in one vignette from 0% to 12.5%. Never suppress a resistant or intermediate result for cascade purposes alone.',
    src: ['ip-wang-2023', 'ip-cdc-labsteward'],
  },
  {
    id: 'comment', label: 'An interpretive comment on the report',
    setting: 'CDC key activities for laboratory staff; comment arm of the randomised trial',
    effect: 'Templated comments with the panel gave de-escalation at 38 h, no better than standard processing at 34 h.',
    note: 'A comment steers the reader who reads it. Review the comment library regularly and retire what is out of date.',
    src: ['ip-cdc-labsteward', 'ip-banerjee-2015'],
  },
  {
    id: 'diagnostic', label: 'Diagnostic stewardship: stop the test that should not have been sent',
    setting: 'IDSA/SHEA C. difficile guidance and the 2022 compendium',
    effect: 'No repeat C. difficile testing within 7 days of the same episode; no testing of asymptomatic patients; no testing under 1 year of age; no test of cure. Electronic rules cancel orders for patients on laxatives, and stool culture or gastrointestinal panels after 72 h of admission.',
    note: 'Specificity is bought at the order, not at the bench: testing a formed stool manufactures carriers.',
    src: ['ip-idsa-cdi-2017', 'ip-shea-cdi-2022', 'ip-cdc-labsteward'],
  },
  {
    id: 'asp-cdi', label: 'A stewardship programme, measured on C. difficile incidence',
    setting: 'Two meta-analyses cited by the 2022 acute-care compendium',
    effect: 'Implementation of an antimicrobial stewardship programme "reduces CDI incidence by 30%-50%".',
    note: 'The laboratory supplies the case counts that make this measurable, and the denominators that make it comparable.',
    src: ['ip-shea-cdi-2022'],
  },
  {
    id: 'handshake', label: 'Handshake stewardship in a children\u2019s hospital',
    setting: 'Retrospective, one freestanding children\u2019s hospital, October 2010 to September 2014',
    effect: 'Total antimicrobial use fell 10.9% (942 to 839 days of therapy per 1000 patient days, P<0.01); vancomycin 25.7% (105 to 78); meropenem 22.2% (45 to 35, P=0.04) with no compensatory rise in other antipseudomonal agents.',
    note: 'No preauthorisation and no restriction: every prescription reviewed, with in-person feedback from a pharmacist and physician on rounds.',
    src: ['ip-hurst-2016'],
  },
  {
    id: 'antibiogram', label: 'A cumulative antibiogram, updated and stratified',
    setting: 'CDC key activities for laboratory staff; construction rules follow CLSI M39',
    effect: 'Updated at least annually; only organisms and settings with enough isolates tested; stratified by intensive care against ward, community against hospital onset, and specimen type; repeat isolates from one patient de-duplicated.',
    note: 'The antibiogram guides empirical choice, not the treatment of the patient in front of you. It is built in Reporting rules and the antibiogram; here it is the surveillance product the laboratory owes the committee.',
    src: ['ip-cdc-labsteward', 'ip-acsqhc-abg'],
  },
];

/* ═════════════════════════ self-tests ═════════════════════════ */

const win = exposureWindowHours(60, 36, 30, 12, 25);

export const TESTS: SelfTest[] = [
  ['ipc attack rate: 18 cases in 1000 at risk', attackRatePct(18, 1000), 1.8, 0.001],
  ['ipc secondary attack rate: 3 of 12 contacts', secondaryAttackRatePct(3, 12), 25, 0.001],
  ['ipc CLABSI rate: 5 events / 1240 central-line days', devicePer1000(5, 1240), 4.0323, 0.001],
  ['ipc device utilisation: 1240 line days / 2480 patient days', deviceUtilization(1240, 2480), 0.5, 0.001],
  ['ipc pooled rate: (3+5) events / (900+1100) device days', pooledPer1000([{ events: 3, deviceDays: 900 }, { events: 5, deviceDays: 1100 }]), 4, 0.001],
  ['ipc deduplicated isolates, 14-day window', dedupeCount(DEDUPE_DEMO, 14), 3, 0],
  ['ipc TB 4 SNPs: consistent with transmission', snpVerdict('tb', 4), 0, 0],
  ['ipc TB 14 SNPs: transmission not supported', snpVerdict('tb', 14), 2, 0],
  ['ipc C. difficile 6 SNVs: indeterminate', snpVerdict('cdiff', 6), 1, 0],
  ['ipc divergence: 5 SNPs at 0.5 SNPs/genome/year', yearsFromSnps(5, 0.5), 5, 0.001],
  ['ipc exposure window lower bound (peak 60 h, mean incubation 30 h)', win.lo, 22.5, 0.001],
  ['ipc exposure window upper bound (first case 36 h, minimum incubation 12 h)', win.hi, 31.5, 0.001],
  ['ipc days of therapy fall 942 to 839 per 1000 patient days', pctChange(942, 839), -10.93, 0.01],
  ['ipc hours of ineffective therapy avoided, 100 patients at 30.1 to 20.4 h', hoursSaved(30.1, 20.4, 100), 970, 0.5],
];
