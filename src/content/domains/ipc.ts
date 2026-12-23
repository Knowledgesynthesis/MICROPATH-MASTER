import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* ═════════════════════════════ sources ═════════════════════════════ */

const SOURCES: Source[] = [
  { id: 'ip-cdc-precautions', label: 'Centers for Disease Control and Prevention. Guideline for isolation precautions, part III: precautions to prevent transmission of infectious agents', year: 2024, url: 'https://www.cdc.gov/infection-control/hcp/isolation-precautions/precautions.html' },
  { id: 'ip-cdc-appendixa', label: 'Centers for Disease Control and Prevention. Appendix A: type and duration of precautions recommended for selected infections and conditions', year: 2024, url: 'https://www.cdc.gov/infection-control/hcp/isolation-precautions/appendix-a-type-duration.html' },
  { id: 'ip-cdc-air', label: 'Centers for Disease Control and Prevention. Guidelines for environmental infection control in health-care facilities: C. air', year: 2024, url: 'https://www.cdc.gov/infection-control/hcp/environmental-control/air.html' },
  { id: 'ip-cdc-tb-2005', label: 'Jensen PA and others. Guidelines for preventing the transmission of Mycobacterium tuberculosis in health-care settings, 2005. MMWR Recomm Rep 2005;54(RR-17)', year: 2005, url: 'https://www.cdc.gov/mmwr/preview/mmwrhtml/rr5417a1.htm' },
  { id: 'ip-cdc-hands', label: 'Centers for Disease Control and Prevention. Clinical safety: hand hygiene for healthcare workers', year: 2025, url: 'https://www.cdc.gov/clean-hands/hcp/clinical-safety/index.html' },
  { id: 'ip-cdc-cauris', label: 'Centers for Disease Control and Prevention. Infection control guidance: Candida auris', year: 2025, url: 'https://www.cdc.gov/candida-auris/hcp/infection-control/index.html' },
  { id: 'ip-cdc-varicella', label: 'Centers for Disease Control and Prevention. Clinical overview of chickenpox (varicella)', year: 2025, url: 'https://www.cdc.gov/chickenpox/hcp/clinical-overview/index.html' },
  { id: 'ip-cdc-hcp', label: 'Centers for Disease Control and Prevention. Infection control in healthcare personnel: epidemiology and control of selected infections transmitted among healthcare personnel and patients', year: 2024, url: 'https://www.cdc.gov/infection-control/media/pdfs/HCP-GL-Update-Selected-Infections-H.pdf' },
  { id: 'ip-cdc-ebp', label: 'Centers for Disease Control and Prevention. Frequently asked questions about enhanced barrier precautions in nursing homes', year: 2024, url: 'https://www.cdc.gov/long-term-care-facilities/hcp/prevent-mdro/faqs.html' },
  { id: 'ip-cdc-ppe101', label: 'Centers for Disease Control and Prevention STRIVE. Personal protective equipment (PPE) 101', year: 2022, url: 'https://www.cdc.gov/infection-control/media/pdfs/Strive-PPE101-508.pdf' },
  { id: 'ip-osha-resp', label: 'Occupational Safety and Health Administration. 29 CFR 1910.134 respiratory protection', year: 2024, url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.134' },
  { id: 'ip-shea-cdi-2022', label: 'Society for Healthcare Epidemiology of America, IDSA and APIC. Strategies to prevent Clostridioides difficile infections in acute-care hospitals: 2022 update', year: 2023, url: 'https://stacks.cdc.gov/view/cdc/151602/cdc_151602_DS1.pdf' },
  { id: 'ip-idsa-cdi-2017', label: 'McDonald LC and others. Clinical practice guidelines for Clostridium difficile infection in adults and children: 2017 update by the IDSA and SHEA', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/6018983' },
  { id: 'ip-cdc-mdro', label: 'Centers for Disease Control and Prevention. MDRO containment strategy', year: 2025, url: 'https://www.cdc.gov/healthcare-associated-infections/php/preventing-mdros/mdro-containment-strategy.html' },
  { id: 'ip-cste-cpcre', label: 'Council of State and Territorial Epidemiologists and CDC. Carbapenemase-producing carbapenem-resistant Enterobacteriaceae (CP-CRE) 2018 case definition (position statement 17-ID-04)', year: 2018, url: 'https://ndc.services.cdc.gov/case-definitions/carbapenemase-producing-carbapenem-resistant-enterobacteriaceae-2018/' },
  { id: 'ip-nhsn-clabsi', label: 'Centers for Disease Control and Prevention. NHSN bloodstream infection event (central line-associated bloodstream infection) protocol', year: 2026, url: 'https://www.cdc.gov/nhsn/pdfs/pscmanual/4psc_clabscurrent.pdf' },
  { id: 'ip-nhsn-cauti', label: 'Centers for Disease Control and Prevention. NHSN urinary tract infection (catheter-associated urinary tract infection) protocol', year: 2026, url: 'https://www.cdc.gov/nhsn/pdfs/pscmanual/7psccauticurrent.pdf' },
  { id: 'ip-nhsn-psc', label: 'Centers for Disease Control and Prevention. NHSN patient safety component manual', year: 2026, url: 'https://www.cdc.gov/nhsn/pdfs/pscmanual/pscmanual_current.pdf' },
  { id: 'ip-cdc-epi6', label: 'Centers for Disease Control and Prevention. Principles of epidemiology in public health practice, 3rd edition, lesson 6: investigating an outbreak', year: 2012, url: 'https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson6/section2.html' },
  { id: 'ip-cdc-epi3', label: 'Centers for Disease Control and Prevention. Principles of epidemiology in public health practice, 3rd edition, lesson 3: measures of risk', year: 2012, url: 'https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson3/section2.html' },
  { id: 'ip-cdc-field', label: 'Centers for Disease Control and Prevention. Field epidemiology manual: describing epidemiologic data', year: 2024, url: 'https://www.cdc.gov/field-epi-manual/php/chapters/describing-epi-data.html' },
  { id: 'ip-walker-2013', label: 'Walker TM and others. Whole-genome sequencing to delineate Mycobacterium tuberculosis outbreaks: a retrospective observational study. Lancet Infect Dis 2013;13:137-46', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3556524' },
  { id: 'ip-tbsnp-2024', label: 'Define SNP thresholds for delineation of tuberculosis transmissions using whole-genome sequencing. Microbiol Spectr 2024;12:e00418-24', year: 2024, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11302064/' },
  { id: 'ip-eyre-2013', label: 'Eyre DW and others. Diverse sources of C. difficile infection identified on whole-genome sequencing. N Engl J Med 2013;369:1195-205', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3868928' },
  { id: 'ip-coll-2020', label: 'Coll F and others. Definition of a genetic relatedness cutoff to exclude recent transmission of meticillin-resistant Staphylococcus aureus: a genomic epidemiology analysis. Lancet Microbe 2020;1:e328-35', year: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7721685' },
  { id: 'ip-tenover-1995', label: 'Tenover FC and others. Interpreting chromosomal DNA restriction patterns produced by pulsed-field gel electrophoresis: criteria for bacterial strain typing. J Clin Microbiol 1995;33:2233-9', year: 1995, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC228385', note: 'full text is PDF-only behind the article page and PubMed serves a browser check; the closely-related threshold and the authors cautions were read in Davis 2003' },
  { id: 'ip-davis-2003', label: 'Davis MA and others. Evaluation of pulsed-field gel electrophoresis as a tool for determining the degree of genetic relatedness between strains of Escherichia coli O157:H7. J Clin Microbiol 2003;41:1843-9', year: 2003, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC154664/' },
  { id: 'ip-maiden-1998', label: 'Maiden MCJ and others. Multilocus sequence typing: a portable approach to the identification of clones within populations of pathogenic microorganisms. Proc Natl Acad Sci USA 1998;95:3140-5', year: 1998, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC19708' },
  { id: 'ip-timbrook-2017', label: 'Timbrook TT and others. The effect of molecular rapid diagnostic testing on clinical outcomes in bloodstream infections: a systematic review and meta-analysis. Clin Infect Dis 2017;64:15-23', year: 2017, url: 'https://pubmed.ncbi.nlm.nih.gov/27678085/', note: 'read as the PubMed record with the structured abstract; full text not opened' },
  { id: 'ip-banerjee-2015', label: 'Banerjee R and others. Randomized trial of rapid multiplex polymerase chain reaction-based blood culture identification and susceptibility testing. Clin Infect Dis 2015;61:1071-80', year: 2015, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4560903' },
  { id: 'ip-kakoullis-2024', label: 'Kakoullis L and others. Bronchoscopy-related outbreaks and pseudo-outbreaks: a systematic review. Infect Control Hosp Epidemiol 2024;45:509-19', year: 2024, url: 'https://cambridge.org/core/services/aop-cambridge-core/content/view/57EDBE96037BEC84C820411CF8773DA2/S0899823X23002507a.pdf/bronchoscopy-related-outbreaks-and-pseudo-outbreaks-a-systematic-review.pdf', note: 'abstract and visible text only; full text paywalled' },
  { id: 'ip-wang-2023', label: 'Wang Y and others. Impact of selective reporting of antimicrobial susceptibility testing report on clinicians prescribing behavior of antibiotics. Front Pharmacol 2023;14:1225531', year: 2023, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10571699/' },
  { id: 'ip-acsqhc-abg', label: 'Australian Commission on Safety and Quality in Health Care. Specification for a hospital cumulative antibiogram', year: 2026, url: 'https://www.safetyandquality.gov.au/sites/default/files/2026-08/Specification-for-a-Hospital-Cumulative-Antibiogram.pdf', note: 'openly readable specification aligned with CLSI M39, which is licensed and is not reproduced here' },
];

/* ═══════════════════ 1. isolation precautions ═══════════════════ */

const T_PREC: Topic = {
  id: 'precautions',
  name: 'Isolation precautions and the laboratory alert',
  short: 'Precautions',
  pillar: 'clinical',
  hue: 110,
  icon: 'Shield',
  oneLiner: 'The organism decides the category, the laboratory result decides when it ends, and the telephone call decides whether any of it happens in time.',
  bigIdeas: [
    'Standard precautions are the floor for every patient, assumed infectious or not. Transmission-based precautions are added on top of them, never instead of them.',
    'A category is chosen for a route, not for a disease name. Several organisms need two categories at once, and the examination questions live exactly there: varicella, disseminated zoster.',
    'The famous "droplets travel six feet" rule is not in the CDC guideline. What is there is an association with proximity under 3 feet, and an operational instruction to put the mask on before entering the room.',
    'Precautions are started on a clinical suspicion and stopped on a laboratory result. Three negative acid-fast smears, a crusted lesion, 48 hours without diarrhoea: the bench supplies the release criterion.',
    'A positive result is only half a report. The other half is who gets telephoned, how fast, and whether the record is flagged so the next admission starts in a single room.',
    'Children change the arithmetic: a diapered or incontinent child with an enteric organism goes into contact precautions even where the adult beside them does not.',
  ],
  tools: ['precaution-picker', 'ppe-order', 'spore-clean', 'alert-triage'],
  facts: [
    {
      title: 'Definitions you need before anything else',
      body: '- Standard precautions: the practices used with every patient regardless of diagnosis, on the assumption that blood, body fluids, secretions, non-intact skin and mucous membranes may be infectious.\n- Transmission-based precautions: contact, droplet or airborne measures added for a known or suspected organism.\n- Source control: covering the infectious person, with a mask on the patient, rather than only protecting the worker.\n- Personal protective equipment (PPE): gown, gloves, mask or respirator, eye protection.\n- Cohorting: placing patients with the same confirmed organism in the same room or unit when single rooms run out.\n- Airborne infection isolation room (AIIR): a single room with monitored negative pressure and controlled air exchange.\n- Duration of precautions: the defined point, usually a time interval or a test result, at which they stop.\n- Colonization alert: a flag on the record that re-applies precautions at the next admission even with no symptoms.',
      src: ['ip-cdc-precautions', 'ip-cdc-appendixa'],
    },
    {
      title: 'What standard precautions actually contain',
      body: 'Hand hygiene; gloves, gown, mask, eye protection or face shield chosen by "the anticipated exposure"; respiratory hygiene and cough etiquette; safe injection practice; and handling of equipment and surfaces likely to be contaminated so that they do not become the next vehicle. The specimen you receive is covered by the same rule: a leaking container is handled, decontaminated and reported, not opened at the bench.',
      src: ['ip-cdc-precautions'],
    },
    {
      title: 'The distance question, settled',
      body: 'CDC gives no six-foot rule for droplets. What the guideline states is that "physical proximity of <3 feet has been associated with an increased risk for transmission of infections via the droplet route", and it recommends spatial separation of ideally more than 3 feet in waiting areas and at least 3 feet with the curtain drawn between beds. Because droplet pathogens "do not remain infectious over long distances in a healthcare facility", no special air handling is required. The working instruction is therefore a mask donned on room entry, not a measured distance.',
      src: ['ip-cdc-precautions'],
      updated: 'Updated 2026',
    },
    {
      title: 'Contact precautions',
      body: 'Gown and gloves for all interactions that may involve contact with the patient or the surfaces and equipment near them, donned on room entry and discarded before leaving: "donning PPE upon room entry and discarding before exiting the patient room is done to contain pathogens". Single-patient room preferred; where beds are shared, at least 3 feet of separation. Equipment is dedicated to the patient or disinfected between patients. Organisms: multidrug-resistant organisms where there is ongoing transmission or an uncontained wound, Clostridioides difficile, norovirus and rotavirus, respiratory syncytial virus, scabies, draining lesions.',
      src: ['ip-cdc-precautions', 'ip-cdc-appendixa'],
    },
    {
      title: 'Droplet precautions',
      body: 'A surgical mask, not a respirator: healthcare personnel "wear a mask (a respirator is not necessary) for close contact with infectious patient", generally donned on room entry. Single room preferred; the patient wears a mask when transported. Organisms: Neisseria meningitidis, Haemophilus influenzae type b invasive disease, Bordetella pertussis, mumps, rubella, group A streptococcal pneumonia and pharyngitis in the first 24 h of therapy, influenza and other respiratory viruses per current seasonal guidance.',
      src: ['ip-cdc-precautions', 'ip-cdc-appendixa'],
      varies: true,
    },
    {
      title: 'Airborne precautions and the room that makes them work',
      body: 'A respirator donned before room entry, and an airborne infection isolation room. The engineering specification is measurable: at least 12 air changes per hour for renovation or new construction and 6 for existing facilities, a pressure differential more than 2.5 Pa (0.01 inch water gauge) negative to the corridor, air exhausted directly outdoors or passed through HEPA filtration before return, and return-air filtration of 99.97% at 0.3 µm. Organisms: Mycobacterium tuberculosis, measles, varicella and disseminated zoster.',
      src: ['ip-cdc-precautions', 'ip-cdc-air'],
    },
    {
      title: 'The respirator is a fitted device, not a mask',
      body: 'Under 29 CFR 1910.134 a tight-fitting facepiece is fit tested "prior to initial use of the respirator, whenever a different respirator facepiece (size, style, model or make) is used, and at least annually thereafter", and the wearer performs "a user seal check each time they put on the respirator". A quantitative fit factor of at least 100 passes a tight-fitting half facepiece. A respirator worn by an untested, unchecked wearer is a surgical mask with a harder shell.',
      src: ['ip-osha-resp'],
    },
    {
      title: 'The organisms that need two categories at once',
      body: '- Varicella (chickenpox): standard + airborne + contact, "until lesions are dry and crusted". It spreads both by inhaled aerosols from vesicle fluid and by direct contact with that fluid, which is why one category is never enough.\n- Disseminated zoster in any patient, and localized zoster in an immunocompromised patient until dissemination is excluded: airborne + contact + standard for the duration of illness.\n- Localized zoster in an immunocompetent patient with lesions that can be covered: standard precautions, "until lesions dry and crusted".\n- In each case susceptible staff should not enter or give direct care while immune colleagues are available.',
      src: ['ip-cdc-varicella', 'ip-cdc-appendixa'],
    },
    {
      title: 'Duration: the intervals worth memorising',
      body: '- Measles: airborne, 4 days after rash onset; duration of illness if immunocompromised. A shared air space counts as exposure "for up to 2 hours" after the patient has left it.\n- Mumps: droplet, until 5 days after the onset of swelling.\n- Pertussis: droplet, until 5 days after effective antibiotic therapy begins.\n- Neisseria meningitidis meningitis, group A streptococcal and Hib pneumonia: droplet, until 24 h after effective therapy begins.\n- Diphtheria: until off treatment with two cultures 24 h apart negative.\n- Clostridioides difficile: contact for at least 48 h after diarrhoea resolves; some units extend to discharge.\n- Norovirus: contact for a minimum of 48 h after symptoms resolve. Rotavirus: duration of illness.\n- Candida auris: contact precautions "for the entire duration of all inpatient healthcare stays".',
      src: ['ip-cdc-appendixa', 'ip-cdc-hcp', 'ip-shea-cdi-2022', 'ip-cdc-cauris'],
      varies: true,
    },
    {
      title: 'The laboratory result that ends airborne isolation for tuberculosis',
      body: 'Precautions may stop when infectious tuberculosis is considered unlikely and either another diagnosis explains the syndrome or "the patient has three consecutive, negative AFB sputum smear results". The collection rule is part of the criterion: "each of the three sputum specimens should be collected in 8-24-hour intervals" and at least one must be an early-morning specimen because secretions pool overnight. A patient with confirmed disease stays in the AIIR until judged non-infectious and showing a clinical response to a standard multidrug regimen. Three smears collected in one afternoon do not count, whatever the ward asks for.',
      src: ['ip-cdc-tb-2005'],
    },
    {
      title: 'Children: the rule that catches people out',
      body: 'For gastroenteritis and the enteric bacterial and protozoal pathogens the table says standard precautions, with a footnote that does the real work: "use Contact Precautions for diapered or incontinent persons for the duration of illness or to control institutional outbreaks". On a paediatric ward that footnote covers most of the patients. Respiratory syncytial virus and the other paediatric respiratory viruses are managed with contact precautions and cohorting by confirmed organism, and shedding in children and the immunocompromised is prolonged, so time-based release rules are unreliable in them. Visitors are included in precautions, and a sibling incubating varicella is a hazard to the ward.',
      src: ['ip-cdc-appendixa'],
      varies: true,
    },
    {
      title: 'Hand hygiene: agent, moment, time',
      body: 'Alcohol-based hand sanitizer is preferred in most clinical situations and must contain at least 60% alcohol; cover all surfaces and rub until dry, which "should take around 20 seconds". Soap and water is used when hands are visibly soiled, before eating, after the restroom, and "during the care of patients with suspected or confirmed infection during outbreaks of C. difficile and norovirus"; rub vigorously "for at least 15 seconds", with 20 s also acceptable. The moments: immediately before touching a patient, before an aseptic task, before moving from a soiled to a clean site on the same patient, after touching the patient or their surroundings, after contact with blood or body fluids, and immediately after glove removal.',
      src: ['ip-cdc-hands'],
    },
    {
      title: 'Spores and the limits of hand hygiene',
      body: 'Hand washing "may remove <1-log10 of spores, even with a 60-second hand wash", while alcohol-based hand rub "is superior to hand washing for non-spore-forming organisms (eg, MRSA)". No clinical study has shown an increase in C. difficile infection from alcohol rub use, and reductions in CDI have not been seen from hand washing alone. The step that genuinely stops spores reaching hands is gloves, worn on room entry, with hand hygiene after removal. Against C. auris, alcohol sanitizer is preferred when hands are not visibly soiled.',
      src: ['ip-shea-cdi-2022', 'ip-cdc-cauris'],
    },
    {
      title: 'Environmental agents: the claim has to name the organism',
      body: 'A disinfectant claim does not transfer between organisms. For C. difficile the recommendation is "an EPA-approved sporicidal disinfectant, such as diluted (1:10) sodium hypochlorite", with sporicidal products listed on EPA List K; the evidence is low quality and the benefit has been seen mainly in outbreak or hyperendemic settings. For C. auris the product must carry a C. auris claim (EPA List P), and products "solely dependent on quaternary ammonia compounds (QACs) are NOT effective"; a Candida albicans or general fungicidal claim is not good enough. Whatever the agent, the label contact time is the wet time the surface must stay visibly wet.',
      src: ['ip-shea-cdi-2022', 'ip-cdc-cauris'],
    },
    {
      title: 'Enhanced barrier precautions',
      body: 'In nursing homes, gown and gloves worn for high-contact resident care activities only: dressing, bathing and showering, transfers, hygiene, changing linens, changing a brief or toileting assistance, device care or use, and wound care. They apply to residents with a targeted MDRO and to residents with a wound or an indwelling device whatever their MDRO status. Unlike contact precautions, "residents are not restricted to their rooms and do not require placement in a private room", and they last for the stay or until the wound heals or the device is removed. Contact precautions still take over for acute diarrhoea, uncontained drainage, C. difficile, scabies and outbreak investigations.',
      src: ['ip-cdc-ebp'],
      updated: 'Updated 2025',
    },
    {
      title: 'The laboratory alert: what gets a telephone call',
      body: '- Immediate call to the clinician: a positive blood culture Gram stain, a positive cerebrospinal fluid Gram stain or culture, a positive acid-fast smear, a positive sterile-site result on a patient not yet treated.\n- Immediate call to infection prevention: a novel or targeted resistance mechanism, an organism that should be rare in your unit, or two or more isolates of the same unusual phenotype in one area.\n- Public health: notify "promptly (within 24 hours)" for a novel or targeted MDRO even where no reporting mandate exists, and submit the isolate to the regional laboratory.\n- At the same time the record is flagged so the next admission begins with precautions, since colonization with C. auris often persists "for many months, perhaps indefinitely".',
      src: ['ip-cdc-mdro', 'ip-cdc-cauris', 'ip-cste-cpcre'],
    },
  ],
  traps: [
    'Quoting "droplets travel less than six feet": the number is not in the guideline, and the instruction is to mask before entering the room.',
    'Putting varicella or disseminated zoster in airborne precautions alone. Both need contact precautions as well.',
    'Accepting three sputum smears collected over one shift to release a patient from airborne isolation: they must be 8-24 h apart with one early morning specimen.',
    'Using alcohol gel after caring for a patient with C. difficile during an outbreak, or assuming soap and water removes spores: a 60-second wash removes less than 1 log10.',
    'Cleaning a C. auris room with a quaternary ammonium product because the label says fungicidal.',
    'Treating standard precautions as what you do when there is no isolation order, rather than the base layer under every order.',
    'Releasing a child from enteric contact precautions on a time rule while they are still in nappies and shedding.',
  ],
};

const Q_PREC: Question[] = [
  {
    id: 'precautions-1',
    topic: 'precautions',
    stem: 'A 4-year-old is admitted with fever and a vesicular rash in several crops. The ward asks which precautions to use.',
    choices: [
      'Droplet precautions until 24 h of therapy',
      'Contact precautions until the rash fades',
      'Airborne and contact precautions until lesions are dry and crusted',
      'Airborne precautions until 4 days after rash onset',
      'Standard precautions with the lesions covered',
    ],
    answer: 2,
    why: 'Varicella spreads both by inhaled aerosols from vesicle fluid and by direct contact with that fluid, so CDC pairs airborne with contact precautions and ends them when lesions are dry and crusted. Airborne alone is the classic error and leaves contact spread unmanaged; the 4-day rule belongs to measles, not varicella. Covering lesions under standard precautions applies only to localized zoster in a patient with an intact immune system.',
    src: ['ip-cdc-varicella', 'ip-cdc-appendixa'],
  },
  {
    id: 'precautions-2',
    topic: 'precautions',
    stem: 'A resident states that droplet precautions are needed because droplets travel less than six feet. What does the current CDC guideline actually say?',
    choices: [
      'Proximity under 3 feet is associated with increased risk, and the mask goes on at room entry',
      'Droplets travel exactly 6 feet and a mask is needed within that radius',
      'Droplets travel 3 feet, beyond which no mask is needed',
      'Droplet pathogens need an airborne infection isolation room',
      'A respirator is required for all droplet pathogens',
    ],
    answer: 0,
    why: 'The guideline records an association with physical proximity under 3 feet and recommends spatial separation of ideally more than 3 feet, but it sets no safe distance; the operational rule is a mask donned on room entry. The 6-foot figure does not appear. Droplet pathogens do not remain infectious over long distances, so no special air handling or respirator is specified for them.',
    src: ['ip-cdc-precautions'],
  },
  {
    id: 'precautions-3',
    topic: 'precautions',
    stem: 'Three sputum specimens from a patient in airborne isolation for suspected tuberculosis are all smear negative. They were collected at 08:00, 12:00 and 16:00 on the same day. Can isolation be discontinued on this basis?',
    choices: [
      'Yes, three consecutive negative smears is the criterion',
      'Yes, provided a nucleic acid test is also negative',
      'Only if the patient is afebrile',
      'No, the specimens must be 8-24 h apart with at least one early morning specimen',
      'No, five negative smears are required',
    ],
    answer: 3,
    why: 'The criterion has a collection rule inside it: each of the three specimens should be collected at 8-24 h intervals and at least one should be an early-morning specimen because respiratory secretions pool overnight. Three samples in one working day do not satisfy it. There is no five-smear rule, and fever alone neither qualifies nor disqualifies a patient.',
    src: ['ip-cdc-tb-2005'],
  },
  {
    id: 'precautions-4',
    topic: 'precautions',
    stem: 'An environmental services team cleans the room of a patient with Candida auris using a quaternary ammonium product labelled as fungicidal against Candida albicans.',
    choices: [
      'Acceptable, since the product has a fungicidal claim',
      'Not acceptable: a product with a C. auris claim is needed, from EPA List P',
      'Acceptable if the contact time is doubled',
      'Not acceptable: only sporicidal products on EPA List K will work',
      'Acceptable if ultraviolet light is used afterwards',
    ],
    answer: 1,
    why: 'CDC states that products solely dependent on quaternary ammonium compounds are not effective against C. auris and that a C. albicans or general fungicidal claim does not transfer; the product must carry a C. auris claim, which is what EPA List P collects. Doubling a contact time does not create efficacy that the product lacks, and List K is the sporicidal list used for C. difficile, a different problem.',
    src: ['ip-cdc-cauris', 'ip-shea-cdi-2022'],
  },
  {
    id: 'precautions-5',
    topic: 'precautions',
    stem: 'A 10-month-old with rotavirus gastroenteritis shares a four-bed bay. The nurse asks whether standard precautions are enough because the published table lists gastroenteritis under standard precautions.',
    choices: [
      'Standard precautions are enough once the nappy is changed with gloves',
      'Droplet precautions should be added because rotavirus is a respiratory pathogen',
      'Contact precautions for the duration of illness, as for any diapered or incontinent patient',
      'Airborne precautions until stools are formed',
      'No precautions beyond hand hygiene after 48 h',
    ],
    answer: 2,
    why: 'The rotavirus row itself specifies contact plus standard precautions for the duration of illness, and the general gastroenteritis footnote directs contact precautions for diapered or incontinent persons for the duration of illness. Shedding is prolonged in young children, so a 48-hour rule is unsafe here. Rotavirus is enteric, not a droplet or airborne pathogen.',
    src: ['ip-cdc-appendixa'],
  },
  {
    id: 'precautions-6',
    topic: 'precautions',
    stem: 'A nursing home resident has a chronic sacral wound and a urinary catheter, with no known multidrug-resistant organism. Which approach does current CDC guidance support?',
    choices: [
      'Enhanced barrier precautions: gown and gloves for high-contact care activities',
      'Contact precautions with the resident kept in the room',
      'Standard precautions only, since no MDRO is known',
      'Droplet precautions during wound care',
      'Contact precautions until the wound is swabbed and negative',
    ],
    answer: 0,
    why: 'Enhanced barrier precautions apply to residents with a wound or an indwelling device whatever their MDRO status, and require gown and gloves for high-contact activities such as wound care, device care, bathing and transfers. Unlike contact precautions they do not confine the resident to the room or need a private room. Standard precautions alone would miss the intervention, and a negative wound swab does not establish absence of colonization.',
    src: ['ip-cdc-ebp'],
  },
  {
    id: 'precautions-7',
    topic: 'precautions',
    stem: 'The laboratory identifies an Enterobacter cloacae complex isolate that is phenotypically carbapenemase positive by modified carbapenem inactivation method but negative on PCR for KPC, NDM, OXA-48, VIM and IMP. What should happen next?',
    choices: [
      'Report as carbapenem resistant without further action',
      'Treat as a confirmed carbapenemase producer, notify public health within 24 h and submit the isolate',
      'Repeat the PCR and report only if a gene is found',
      'Report as a likely laboratory error and request a new specimen',
      'Place the patient in droplet precautions pending confirmation',
    ],
    answer: 1,
    why: 'Under the 2018 case definition a phenotypically positive, PCR-negative isolate still counts as confirmed CP-CRE, and CDC asks for prompt notification within 24 h and submission to a regional Antimicrobial Resistance Laboratory Network laboratory, since a novel mechanism is the likeliest explanation. Repeating a gene panel that does not contain the mechanism will not find it, and carbapenemase producers need contact, not droplet, precautions.',
    src: ['ip-cste-cpcre', 'ip-cdc-mdro'],
  },
  {
    id: 'precautions-8',
    topic: 'precautions',
    stem: 'Which statement about an airborne infection isolation room is correct?',
    choices: [
      'Positive pressure of 2.5 Pa relative to the corridor',
      'Six air changes per hour is the standard for new construction',
      'Exhaust must always pass through a HEPA filter before leaving the building',
      'At least 12 air changes per hour for new construction, negative by more than 2.5 Pa',
      'A closed door is sufficient without pressure monitoring',
    ],
    answer: 3,
    why: 'The specification is at least 12 air changes per hour for renovation or new construction, 6 for existing facilities, with the room negative to the surrounding area by more than 2.5 Pa, which is 0.01 inch water gauge. Positive pressure is used for protective environments, the opposite problem. HEPA filtration of AIIR exhaust is not required where the exhaust cannot re-enter the building, and the negative pressure must be monitored, not assumed.',
    src: ['ip-cdc-air', 'ip-cdc-precautions'],
  },
  {
    id: 'precautions-9',
    topic: 'precautions',
    stem: 'A worker removes personal protective equipment after caring for a patient on contact precautions. Which removal sequence limits self-contamination?',
    choices: [
      'Mask, gown, gloves, eye protection',
      'Gown, gloves, mask, eye protection',
      'Gloves, eye protection, gown, mask',
      'Eye protection, mask, gloves, gown',
      'Gloves, gown, mask, eye protection',
    ],
    answer: 2,
    why: 'Gloves come off first because the hands carry the heaviest contamination, then eye protection, then the gown, with the mask last and removed after leaving the patient area; hand hygiene follows removal. The outside front of each item is the most contaminated surface, so any order that keeps contaminated gloves on while touching the face is wrong. Donning runs the other way, with gloves last.',
    src: ['ip-cdc-ppe101'],
  },
];

const F_PREC: Flashcard[] = [
  { id: 'fc-precautions-1', topic: 'precautions', front: 'Standard precautions: definition', back: 'The practices used with every patient regardless of diagnosis, assuming blood, body fluids, secretions, non-intact skin and mucous membranes may be infectious. Hand hygiene, PPE by anticipated exposure, respiratory hygiene, safe injection practice, safe handling of contaminated equipment.' },
  { id: 'fc-precautions-2', topic: 'precautions', front: 'What does CDC say about the distance for droplet transmission?', back: 'No 6-foot rule. Proximity under 3 feet is associated with increased risk; separation of ideally more than 3 feet is advised; the operational instruction is a mask donned on room entry.' },
  { id: 'fc-precautions-3', topic: 'precautions', front: 'Varicella: which precautions and for how long?', back: 'Standard + airborne + contact, until lesions are dry and crusted. Infectious from 1 to 2 days before rash onset.' },
  { id: 'fc-precautions-4', topic: 'precautions', front: 'Disseminated zoster versus localized zoster in an immunocompetent patient', back: 'Disseminated (or localized in an immunocompromised patient until dissemination is excluded): airborne + contact + standard for the duration of illness. Localized with coverable lesions and intact immunity: standard precautions until lesions dry and crusted.' },
  { id: 'fc-precautions-5', topic: 'precautions', front: 'AIIR engineering specification', back: 'At least 12 air changes per hour for new construction or renovation (6 for existing), negative by more than 2.5 Pa (0.01 inch water gauge), exhausted outdoors or HEPA filtered before return.' },
  { id: 'fc-precautions-6', topic: 'precautions', front: 'Criteria to stop airborne isolation for suspected tuberculosis', border: '', back: 'Tuberculosis considered unlikely plus either another explanatory diagnosis or three consecutive negative AFB sputum smears, specimens collected 8-24 h apart with at least one early morning. Confirmed disease: stay until non-infectious with clinical response to a standard multidrug regimen.' },
  { id: 'fc-precautions-7', topic: 'precautions', front: 'Measles: precautions, duration, and the empty room', back: 'Airborne for 4 days after rash onset (duration of illness if immunocompromised). A shared air space counts as exposure for up to 2 hours after the patient leaves it.' },
  { id: 'fc-precautions-8', topic: 'precautions', front: 'When is soap and water required instead of alcohol rub?', back: 'Visibly soiled hands, before eating, after the restroom, and during care of patients with suspected or confirmed infection during C. difficile and norovirus outbreaks. Rub 20 s; wash at least 15 s (20 s also acceptable); sanitizer at least 60% alcohol.' },
  { id: 'fc-precautions-9', topic: 'precautions', front: 'How much spore removal does hand washing achieve?', back: 'Less than 1 log10, even with a 60-second wash. Gloves, worn on room entry, are the step that keeps spores off hands.' },
  { id: 'fc-precautions-10', topic: 'precautions', front: 'EPA List K versus EPA List P', back: 'List K: sporicidal products for C. difficile, such as 1:10 sodium hypochlorite. List P: products with a Candida auris claim. A quaternary ammonium or C. albicans claim does not cover C. auris.' },
  { id: 'fc-precautions-11', topic: 'precautions', front: 'Enhanced barrier precautions: who and what', back: 'Nursing home residents with a targeted MDRO, or with a wound or indwelling device whatever their MDRO status. Gown and gloves for high-contact care only; no room restriction; lasts for the stay or until the wound heals or device is removed.' },
  { id: 'fc-precautions-12', topic: 'precautions', front: 'Which laboratory findings trigger a call to infection prevention rather than a routine report?', back: 'A novel or targeted resistance mechanism, an organism that should be rare in that unit, or two or more isolates of the same unusual phenotype in one area. Novel or targeted MDROs also go to public health within 24 h with isolate submission.' },
  { id: 'fc-precautions-13', topic: 'precautions', front: 'PPE donning and doffing order', back: 'On: gown, mask or respirator, eye protection, gloves last. Off: gloves first, then eye protection, then gown, then mask, with hand hygiene after removal. The outside front of each item is the contaminated surface.' },
];

const C_PREC: CaseFile[] = [
  {
    id: 'case-precautions-1',
    topic: 'precautions',
    title: 'A crop of vesicles in bay 3',
    setting: 'A 3-year-old on chemotherapy maintenance is admitted overnight to a four-bed bay with fever and 20 vesicles on the trunk and scalp. A vesicle swab reaches the laboratory at 07:10 for varicella zoster virus PCR. Two other children in the bay are post-transplant.',
    steps: [
      {
        prompt: 'The ward telephones before the result. What do you tell them to do now?',
        data: [
          { label: 'Age', value: '3 years' },
          { label: 'Lesions', value: 'Vesicles in crops, none crusted', flag: 'high' },
          { label: 'Bay', value: '4 beds, 2 immunocompromised children', flag: 'high' },
          { label: 'VZV PCR', value: 'In progress' },
        ],
        choices: [
          { text: 'Move to a single negative-pressure room now and apply airborne plus contact precautions', correct: true, feedback: 'Right. Precautions start on suspicion, not on the result, and varicella needs both categories: aerosols from vesicle fluid and direct contact with it.' },
          { text: 'Wait for the PCR before moving the child', feedback: 'A bay with two immunocompromised children cannot absorb a several-hour wait. Varicella is infectious from 1 to 2 days before rash onset.' },
          { text: 'Keep the child in the bay with the curtain drawn and a surgical mask on staff', feedback: 'A curtain is a droplet measure. Varicella needs a respirator and an airborne infection isolation room, plus gown and gloves.' },
          { text: 'Apply contact precautions only and cover the lesions', feedback: 'That is the localized zoster rule for a patient with intact immunity, not varicella.' },
        ],
      },
      {
        prompt: 'No negative-pressure room is free for 90 minutes. What is the interim measure?',
        choices: [
          { text: 'A single room with the door closed, with only staff who have evidence of immunity entering, respirators worn', correct: true, feedback: 'Correct. Where negative-airflow rooms are unavailable the patient is isolated in a closed room and care is given by staff with evidence of immunity.' },
          { text: 'Leave the child in the bay until the room is ready', feedback: 'That keeps the exposure running for 90 more minutes in the highest-risk bay in the hospital.' },
          { text: 'Transfer to the emergency department corridor', feedback: 'A corridor has no containment at all and adds new contacts.' },
          { text: 'Fit the child with a respirator', feedback: 'A fitted respirator is worker protection and is not used as source control on a 3-year-old.' },
        ],
      },
      {
        prompt: 'The PCR is positive. Which call does the laboratory make, and to whom?',
        data: [
          { label: 'VZV PCR, vesicle swab', value: 'Detected', flag: 'high' },
          { label: 'Bay contacts', value: '3 children, 1 parent' },
        ],
        choices: [
          { text: 'Telephone the clinical team and infection prevention together, then report', correct: true, feedback: 'Yes. The result changes both management and the exposure list, so both calls go out before the report is filed.' },
          { text: 'Add the result to the electronic record; the team will see it', feedback: 'An exposure list that includes immunocompromised children does not wait for someone to open a chart.' },
          { text: 'Call infection prevention only', feedback: 'The treating team needs the result as well, and is the one who stops or starts antiviral therapy.' },
          { text: 'Call the public health department first', feedback: 'Varicella reporting requirements vary by jurisdiction, but the in-hospital exposure is the urgent matter and goes to infection prevention.' },
        ],
      },
      {
        prompt: 'Infection prevention asks the laboratory what it can offer for the three exposed children.',
        choices: [
          { text: 'Varicella IgG on each exposed child, to identify who lacks evidence of immunity', correct: true, feedback: 'Correct. Serology sorts the contact list so that prophylaxis and work or visitor restrictions are targeted rather than blanket.' },
          { text: 'Repeat vesicle PCR on each contact', feedback: 'Contacts have no lesions to swab, and PCR on unaffected skin answers nothing.' },
          { text: 'Blood cultures on each contact', feedback: 'Bacterial cultures do not address varicella exposure.' },
          { text: 'Nothing: wait for symptoms', feedback: 'With post-transplant contacts, waiting for a rash wastes the prophylaxis window.' },
        ],
      },
      {
        prompt: 'On day 6 the ward asks to lift precautions because the child has been afebrile for 48 hours.',
        data: [
          { label: 'Temperature', value: '36.8 °C for 48 h' },
          { label: 'Lesions', value: 'Several still moist', flag: 'high' },
        ],
        choices: [
          { text: 'Continue airborne and contact precautions until all lesions are dry and crusted', correct: true, feedback: 'Right. The release criterion is the lesions, not the temperature chart.' },
          { text: 'Lift precautions: 48 h afebrile is the rule', feedback: 'No duration rule in the table uses afebrile time for varicella.' },
          { text: 'Step down to contact precautions only', feedback: 'Airborne spread continues while vesicle fluid is present.' },
          { text: 'Lift precautions after 4 days from rash onset', feedback: 'The 4-day rule belongs to measles.' },
        ],
      },
    ],
    takeaway: 'Varicella needs two categories at once, starts on suspicion and ends on crusted lesions. The laboratory result both closes the diagnosis and opens the exposure investigation, so it is telephoned twice: to the team and to infection prevention.',
    src: ['ip-cdc-varicella', 'ip-cdc-appendixa', 'ip-cdc-precautions'],
  },
  {
    id: 'case-precautions-2',
    topic: 'precautions',
    title: 'The isolate nobody has seen in this hospital',
    setting: 'A 68-year-old is admitted from a long-term acute care hospital with a chronic wound and a urinary catheter. Urine culture grows Klebsiella pneumoniae; the carbapenem result is resistant, and the modified carbapenem inactivation method is positive. The molecular panel reports no KPC, NDM, OXA-48, VIM or IMP.',
    steps: [
      {
        prompt: 'The bench supervisor asks what this result means before anything is reported.',
        data: [
          { label: 'Meropenem', value: 'Resistant', flag: 'high' },
          { label: 'mCIM', value: 'Positive', flag: 'high' },
          { label: 'Carbapenemase gene panel', value: 'Not detected' },
        ],
        choices: [
          { text: 'A confirmed carbapenemase producer by phenotype, with a mechanism the panel does not contain', correct: true, feedback: 'Correct. The national case definition counts a phenotypically positive, PCR-negative isolate as confirmed, and that combination is how novel mechanisms are first seen.' },
          { text: 'A false positive mCIM, since the genes are negative', feedback: 'The panel covers five mechanisms, not all of them. A negative panel does not overturn a positive phenotype.' },
          { text: 'Carbapenem resistance from porin loss with an AmpC enzyme', feedback: 'That mechanism does not inactivate meropenem in the mCIM broth, which is what the positive test demonstrates.' },
          { text: 'Contamination of the mCIM reaction', feedback: 'Possible in principle, but the action is to treat it as confirmed and escalate, not to assume error.' },
        ],
      },
      {
        prompt: 'Which calls are made, and in what order?',
        choices: [
          { text: 'Clinical team and infection prevention immediately; public health within 24 h with isolate submission', correct: true, feedback: 'Yes. CDC asks for prompt notification within 24 hours for a novel or targeted MDRO even where no reporting mandate exists, and the isolate goes to a regional Antimicrobial Resistance Laboratory Network laboratory.' },
          { text: 'Report routinely; the result will be reviewed at the monthly meeting', feedback: 'A monthly review is how a single case becomes a unit outbreak.' },
          { text: 'Public health only, since they will inform the hospital', feedback: 'The patient is on a ward now; infection prevention cannot wait for a public health relay.' },
          { text: 'Infection prevention only, and hold the report pending confirmation', feedback: 'Holding the report leaves the treating team without a result they need for therapy.' },
        ],
      },
      {
        prompt: 'Infection prevention asks what precautions and what room.',
        choices: [
          { text: 'Contact precautions in a single room, with dedicated equipment', correct: true, feedback: 'Correct. Contact precautions with a single-patient room are the standing recommendation for a targeted MDRO, and the index patient is the priority for a rapid infection control assessment.' },
          { text: 'Enhanced barrier precautions, as used in nursing homes', feedback: 'Enhanced barrier precautions belong to the nursing home setting, and contact precautions take over during an outbreak investigation in any case.' },
          { text: 'Droplet precautions, since Klebsiella can cause pneumonia', feedback: 'Transmission here is by contact with the patient and their environment.' },
          { text: 'Standard precautions with attention to hand hygiene', feedback: 'That is the floor for every patient and does not contain a targeted MDRO.' },
        ],
      },
      {
        prompt: 'Two weeks later a second patient on the same unit grows an isolate with the identical phenotype. What does the laboratory do next?',
        data: [
          { label: 'Patient 2 isolate', value: 'K. pneumoniae, mCIM positive, panel negative', flag: 'high' },
          { label: 'Shared exposures', value: 'Same unit, adjacent rooms' },
        ],
        choices: [
          { text: 'Save both isolates, tell infection prevention that this is now a cluster, and ask the public health laboratory for typing', correct: true, feedback: 'Right. Two isolates of the same unusual phenotype in one area is a cluster until typing says otherwise, and the isolates must be kept or sequencing cannot happen.' },
          { text: 'Discard the isolate after reporting, as per routine', feedback: 'Discarding the isolate destroys the only material that can confirm or exclude transmission.' },
          { text: 'Wait for a third case before calling it a cluster', feedback: 'For a targeted mechanism in a unit where it should be absent, two is already the signal.' },
          { text: 'Screen the whole hospital immediately', feedback: 'Screening starts with the unit and the index patient contacts, with point prevalence surveys roughly every two weeks until two consecutive surveys find nothing new.' },
        ],
      },
      {
        prompt: 'The first patient is discharged and readmitted three months later with no symptoms. What should happen at admission?',
        choices: [
          { text: 'The record flag re-applies contact precautions and a single room from the moment of arrival', correct: true, feedback: 'Correct. Colonization is the reason the flag exists; it outlasts the admission that found it, so the next admission starts with precautions rather than a culture.' },
          { text: 'Standard precautions until a screening culture returns', feedback: 'That leaves two or three days of unprotected care while the specimen incubates.' },
          { text: 'No precautions: the previous infection was treated', feedback: 'Treatment of an infection does not clear colonization.' },
          { text: 'Contact precautions only if the wound is still open', feedback: 'The flag is organism based, not wound based.' },
        ],
      },
    ],
    takeaway: 'A positive phenotype with a negative gene panel is a confirmed carbapenemase producer and a reason to telephone, save the isolate and flag the record. The laboratory sees the second case first, and the flag is what protects the readmission.',
    src: ['ip-cste-cpcre', 'ip-cdc-mdro', 'ip-cdc-appendixa'],
  },
];

/* ═════════════════════════════ export ═════════════════════════════ */

export const DOMAIN: Domain = {
  sources: SOURCES,
  topics: [T_PREC],
  questions: [...Q_PREC],
  flashcards: [...F_PREC],
  cases: [...C_PREC],
  notConfirmed: [],
};
