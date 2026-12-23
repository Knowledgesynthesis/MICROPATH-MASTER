import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* ═════════════════════════════ sources ═════════════════════════════ */

const SOURCES: Source[] = [
  { id: 'cl-cdc-bc-collect', label: 'Centers for Disease Control and Prevention. Preventing adult blood culture contamination: collect the specimen', year: 2025, url: 'https://www.cdc.gov/lab-quality/php/preventing-adult-blood-culture-contamination/collect.html' },
  { id: 'cl-cdc-bcc-fact', label: 'Centers for Disease Control and Prevention. Blood culture contamination: an overview for infection control and antibiotic stewardship programs working with the clinical laboratory', year: 2024, url: 'https://www.cdc.gov/lab-quality/media/pdfs/2024/08/fs-bloodculture-508.pdf' },
  { id: 'cl-cdc-bc-measure', label: 'Centers for Disease Control and Prevention. Primary measure: blood culture contamination rate', year: 2025, url: 'https://www.cdc.gov/lab-quality/php/prevent-adult-blood-culture-contamination/primary-measure.html' },
  { id: 'cl-psnet-bcc', label: 'Agency for Healthcare Research and Quality PSNet WebM&M. Contaminated or not? Guidelines for interpretation of positive blood cultures', year: 2011, url: 'https://psnet.ahrq.gov/web-mm/contaminated-or-not-guidelines-interpretation-positive-blood-cultures', note: 'organism table reproduced from Weinstein 1997; primary paper not opened' },
  { id: 'cl-weinstein-1997', label: 'Weinstein MP and others. The clinical significance of positive blood cultures in the 1990s. Clin Infect Dis 1997;24:584-602', year: 1997, url: 'https://pubmed.ncbi.nlm.nih.gov/9145732/', note: 'read through the AHRQ PSNet commentary, not in full text' },
  { id: 'cl-bourbeau-2005', label: 'Bourbeau PP, Foltzer M. Routine incubation of BacT/ALERT FA and FN blood culture bottles for more than 3 days may not be necessary. J Clin Microbiol 2005;43:2506-9', year: 2005, url: 'https://doi.org/10.1128/JCM.43.5.2506-2509.2005' },
  { id: 'cl-lefebvre-2015', label: 'Lefebvre C, Renaud C, Chartrand C. Time to positivity of blood cultures in infants 0 to 90 days old: is 36 hours enough? Paediatr Child Health 2015;20:e36', year: 2015, url: 'https://doi.org/10.1093/pch/20.5.e36', note: 'abstract only' },
  { id: 'cl-raad-2004', label: 'Raad I and others. Differential time to positivity: a useful method for diagnosis of catheter-related bloodstream infections. Ann Intern Med 2004;140:18-25', year: 2004, url: 'https://doi.org/10.7326/0003-4819-140-1-200401060-00007' },
  { id: 'cl-dtp-2025', label: 'Differential time to positivity against catheter-tip culture in a tertiary centre: retrospective cohort', year: 2025, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12131746/' },
  { id: 'cl-peri-2022', label: 'Peri AM and others. Performance of the BioFire blood culture identification 2 panel: systematic review and meta-analysis. BMC Infect Dis 2022;22:794', year: 2022, url: 'https://doi.org/10.1186/s12879-022-07772-x' },
  { id: 'cl-kellogg-2000', label: 'Kellogg JA and others. Frequency of low-level bacteremia in children from birth to fifteen years of age. J Clin Microbiol 2000;38:2181-5', year: 2000, url: 'https://journals.asm.org/doi/10.1128/jcm.38.6.2181-2185.2000' },
  { id: 'cl-jhcc-bcvol', label: 'Johns Hopkins Children Center. Blood culture collection recommendations by weight', year: 2023, url: 'https://hopkinsmedicine.org/-/media/johns-hopkins-childrens-center/documents/_documents/jhcc-blood-culture-recommendations.pdf', note: 'institutional protocol' },
  { id: 'cl-vumc-bcvol', label: 'Vanderbilt Children Hospital. Weight-based blood culture volumes', year: 2023, url: 'https://pediatrics.vumc.org/sites/default/files/weight%20based%20blood%20culture%20flyer.pdf', note: 'institutional teaching material' },
  { id: 'cl-aap-eos-2018', label: 'Puopolo KM and others. Management of neonates born at 35 0/7 weeks gestation or more with suspected or proven early-onset bacterial sepsis. Pediatrics 2018;142:e20182894', year: 2018, url: 'https://doi.org/10.1542/peds.2018-2894' },
  { id: 'cl-nhsn-clabsi', label: 'Centers for Disease Control and Prevention. NHSN bloodstream infection event (central line-associated bloodstream infection) surveillance definition', year: 2026, url: 'https://www.cdc.gov/nhsn/pdfs/pscmanual/4psc_clabscurrent.pdf' },
  { id: 'cl-nhsn-cauti', label: 'Centers for Disease Control and Prevention. NHSN urinary tract infection (catheter-associated urinary tract infection) surveillance definition', year: 2026, url: 'https://www.cdc.gov/nhsn/pdfs/pscmanual/7psccauticurrent.pdf' },
  { id: 'cl-mermel-2009', label: 'Mermel LA and others. Clinical practice guidelines for the diagnosis and management of intravascular catheter-related infection: 2009 update by the Infectious Diseases Society of America. Clin Infect Dis 2009;49:1-45', year: 2009, url: 'https://doi.org/10.1086/599376' },
  { id: 'cl-tbv-2026', label: 'Jazbec J and others. Blood sampling for research purposes in children: a practical guide to volume limits and minimisation strategies', year: 2026, url: 'https://doi.org/10.1007/s00431-026-07583-1' },
  { id: 'cl-idsa-asb-2019', label: 'Nicolle LE and others. Clinical practice guideline for the management of asymptomatic bacteriuria: 2019 update by the Infectious Diseases Society of America', year: 2019, url: 'https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/' },
  { id: 'cl-aap-uti-2026', label: 'American Academy of Pediatrics. Clinical practice guideline for the diagnosis and treatment of urinary tract infection in children from eight days to five years of age. Pediatrics 2026;158:e2026078565', year: 2026, url: 'https://www.aap.org/en/patient-care/urinary-tract-infection-clinical-practice-guideline/', note: 'full guideline text behind subscription; landing page and news release read' },
  { id: 'cl-aap-uti-news', label: 'American Academy of Pediatrics HealthyChildren. AAP updates guidance on urinary tract infections in young children', year: 2026, url: 'https://www.healthychildren.org/English/news/Pages/aap-updates-guidance-on-urinary-tract-infections-(utis)-in-young-children.aspx', note: 'AAP news summary of the 2026 guideline' },
  { id: 'cl-cps-uti-2026', label: 'Canadian Paediatric Society. Management of urinary tract infections in children 1 month to 5 years old: position statement', year: 2026, url: 'https://cps.ca/en/documents/position/management-urinary-tract-infections' },
  { id: 'cl-vumc-uti-2026', label: 'Vanderbilt Children Hospital. Urinary tract infection practice guideline', year: 2026, url: 'https://www.vumc.org/childrens-quality-safety/sites/default/files/public_files/Urinary-Tract-Infection-Practice-Guideline_06.2026.pdf', note: 'institutional pathway' },
  { id: 'cl-smi-b41', label: 'UK Standards for Microbiology Investigations B 41 issue 8.8: investigation of urine', year: 2025, url: 'https://www.rcpath.org/resourceLibrary/uk-smi-b-41i88-investigation-of-urine-december-2025pdf.html' },
  { id: 'cl-smi-b57', label: 'UK Standards for Microbiology Investigations B 57 issue 3.5: investigation of bronchoalveolar lavage, sputum and associated specimens', year: 2019, url: 'https://www.rcpath.org/resourceLibrary/uk-smi-b-57i3-5-investigation-of-bronchoalveolar-lavage-sputum-and-associated-specimens-may-2019pdf.html' },
  { id: 'cl-ats-vap-2016', label: 'Kalil AC and others. Management of adults with hospital-acquired and ventilator-associated pneumonia: 2016 clinical practice guidelines by the IDSA and ATS', year: 2016, url: 'https://www.idsociety.org/practice-guideline/hap_vap/' },
  { id: 'cl-idsa-candida-2016', label: 'Pappas PG and others. Clinical practice guideline for the management of candidiasis: 2016 update by the Infectious Diseases Society of America. Clin Infect Dis 2016;62:e1-50', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/4725385' },
  { id: 'cl-cdc-cauti-bg', label: 'Centers for Disease Control and Prevention. Guideline for prevention of catheter-associated urinary tract infections: background', year: 2009, url: 'https://www.cdc.gov/infection-control/hcp/cauti/background.html' },
  { id: 'cl-smi-b27', label: 'UK Standards for Microbiology Investigations B 27 issue 6.2: investigation of cerebrospinal fluid', year: 2025, url: 'https://www.rcpath.org/resourceLibrary/uk-smi-b-27i6-2-investigation-of-cerebrospinal-fluid---october-2025-pdf.html' },
  { id: 'cl-smi-b26', label: 'UK Standards for Microbiology Investigations B 26 issue 6.3: investigation of fluids from normally sterile sites', year: 2025, url: 'https://www.rcpath.org/resourceLibrary/uk-smi-b-26i6-3-investigation-of-fluids-from-normally-sterile-sites---october-2025-pdf.html' },
  { id: 'cl-smi-b44', label: 'UK Standards for Microbiology Investigations B 44 issue 2.2: investigation of orthopaedic implant associated infections', year: 2025, url: 'https://www.rcpath.org/resourceLibrary/uk-smi-b-44i2-2-investigation-of-orthopaedic-implant-associated-infections---december-2025-pdf.html' },
  { id: 'cl-trampuz-2007', label: 'Trampuz A and others. Sonication of removed hip and knee prostheses for diagnosis of infection. N Engl J Med 2007;357:654-63', year: 2007, url: 'https://doi.org/10.1056/NEJMoa061588' },
  { id: 'cl-leber-2016', label: 'Leber AL and others. Multicenter evaluation of BioFire FilmArray meningitis/encephalitis panel for detection of bacteria, viruses, and yeast in cerebrospinal fluid specimens. J Clin Microbiol 2016;54:2251-61', year: 2016, url: 'https://doi.org/10.1128/JCM.00730-16' },
  { id: 'cl-huang-2016', label: 'Huang Y and others. A comparison of tissue versus swab culturing of infected diabetic foot wounds. Int J Endocrinol 2016;2016:8198714', year: 2016, url: 'https://doi.org/10.1155/2016/8198714' },
  { id: 'cl-idsa-diarrhea-2017', label: 'Shane AL and others. 2017 Infectious Diseases Society of America clinical practice guidelines for the diagnosis and management of infectious diarrhea', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5850553' },
  { id: 'cl-idsa-cdi-2017', label: 'McDonald LC and others. Clinical practice guidelines for Clostridium difficile infection in adults and children: 2017 update by the IDSA and SHEA', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/6018983' },
  { id: 'cl-cdc-stec-2009', label: 'Centers for Disease Control and Prevention. Recommendations for diagnosis of Shiga toxin-producing Escherichia coli infections by clinical laboratories. MMWR 2009;58(RR-12)', year: 2009, url: 'https://www.cdc.gov/mmWR/preview/mmwrhtml/rr5812a1.htm' },
  { id: 'cl-asm-gbs', label: 'American Society for Microbiology. Guidelines for the detection and identification of group B Streptococcus', year: 2020, url: 'https://asm.org/asm/media/protocol-images/asm-gbs-guideline.pdf', note: 'no publication date printed on the document; cites ACOG Committee Opinion 797 (2020)' },
];

/* ═════════════════════════ 1. blood cultures ═════════════════════════ */

const T_BLOOD: Topic = {
  id: 'blood-cx',
  name: 'Blood cultures',
  short: 'Blood cx',
  pillar: 'clinical',
  hue: 120,
  icon: 'Droplets',
  oneLiner: 'Volume drawn decides what grows; the number of positive sets decides what it means.',
  bigIdeas: [
    'Yield is set at the bedside, not at the bench: the millilitres in the bottle, not the hour on the clock, decide whether a low-level bacteraemia is found.',
    'A single set can never separate a contaminant from a pathogen. Two sets from two venipunctures can.',
    'Interpretation is a tally of five things: the organism, how many sets grew it, how fast it grew, what foreign material is in the patient, and how ill they are.',
    'Children are bacteraemic at one to ten organisms per millilitre, so a 0.5 mL bottle is a near-guarantee of a false negative.',
    'A contamination rate is a laboratory quality measure with a number attached: not more than 3%, and 1% is reachable.',
  ],
  tools: ['bottle-lab', 'peds-volume', 'contam-call', 'dtp-lab'],
  facts: [
    {
      title: 'The words, exactly',
      body: '- Bottle: one container of broth, aerobic or anaerobic.\n- Set: the bottles filled from one venipuncture at one time. An adult set is one aerobic plus one anaerobic bottle, 20 mL in total.\n- Time to positivity (TTP): hours from loading the bottle until the instrument flags growth.\n- Differential time to positivity (DTP): TTP of the peripheral bottle minus TTP of the catheter bottle.\n- Commensal: an organism of the skin or mucosa that reaches the bottle during collection. NHSN calls these common commensals.\n- Transient bacteraemia: minutes, after chewing or instrumentation. Intermittent: with abscess drainage. Persistent: continuous, as in endocarditis or an infected line.',
      src: ['cl-cdc-bc-collect', 'cl-nhsn-clabsi', 'cl-raad-2004'],
    },
    {
      title: 'Two sets, two venipunctures, before antibiotics',
      body: 'Collect at least two sets within 24 h for each septic episode, two to four in all, each from its own venipuncture, before antimicrobials start. The second site is the point: a commensal picked up at one site is unlikely to be picked up at a second.',
      src: ['cl-cdc-bc-collect'],
    },
    {
      title: 'Volume is the variable',
      body: '10 mL into each bottle, 20 mL per set, 20 to 30 mL per set overall in an adult. CDC states plainly that "the volume of blood collected, not timing, is most critical". Spacing sets an hour apart buys nothing that a second venipuncture does not already buy.',
      src: ['cl-cdc-bc-collect'],
      updated: 'Corrects the old app',
    },
    {
      title: 'Why volume works: the Poisson argument',
      body: 'At a load of 1 CFU/mL, 1 mL of blood has a 63% chance of carrying at least one organism and 4 mL has a 98% chance. Nothing the instrument does later can recover an organism that never entered the bottle.',
      src: ['cl-kellogg-2000'],
    },
    {
      title: 'Antisepsis and the bottle top',
      body: '- Disinfect the venipuncture site with an alcohol-containing skin disinfectant and let it dry before puncture.\n- Disinfect the rubber septum of each bottle with 70% isopropyl alcohol: the septum is not sterile out of the box.\n- Do not palpate the cleaned site again with an ungloved finger.',
      src: ['cl-cdc-bc-collect'],
    },
    {
      title: 'The contamination rate, as a measure',
      body: 'Numerator: sets growing a skin commensal with no matching organism in other sets collected within 24 h. Denominator: all eligible sets (adult patients with at least two sets in 24 h). ASM and CLSI say the rate should not exceed 3%, and CDC states a 1% target is achievable. A contaminated set in the cited study added about 2 days of stay and $4,538 in cost against a negative culture.',
      src: ['cl-cdc-bc-measure', 'cl-cdc-bcc-fact'],
    },
    {
      title: 'Organisms that are almost always real',
      body: 'Share of isolates that were true pathogens in a large series: Streptococcus pneumoniae 100%, Escherichia coli 99.3%, Pseudomonas aeruginosa 96.4%, other enteric Gram-negatives 96.3%, Candida 93.3%, Staphylococcus aureus 87.2%. One set growing any of these is treated as real until shown otherwise, and Staphylococcus aureus or Candida triggers repeat sets and a source hunt.',
      src: ['cl-psnet-bcc', 'cl-weinstein-1997'],
    },
    {
      title: 'Organisms that usually are not',
      body: 'Corynebacterium 1.9% true pathogen, Bacillus (not anthracis) 8.3%, coagulase-negative staphylococci 12.4%, viridans streptococci 38%, Enterococcus 69.9%. About half of all positive blood cultures in many hospitals are contaminants. The detailed significance criteria for coagulase-negative staphylococci are in the Gram-positive cocci topic.',
      src: ['cl-psnet-bcc', 'cl-weinstein-1997'],
    },
    {
      title: 'What the instrument actually detects',
      body: 'Continuous-monitoring systems read a colorimetric or fluorescent CO2 sensor in the base of the bottle every 10 to 15 min and flag an exponential rise. They detect metabolism, not the organism, so a heavy non-growing inoculum and a dead organism both read negative.',
      src: ['cl-bourbeau-2005'],
    },
    {
      title: 'Five days, and what the days buy',
      body: 'Regulators generally require a 5-day minimum and continuous-monitoring systems need no more than that. In 2609 clinically significant isolates 97.5% were detected in the first 3 days and no species routinely needed longer; counting the published table gives roughly 74% by 24 h and 94% by 48 h. Terminal blind subculture of a negative bottle adds nothing. A few fastidious organisms need extended incubation or special media, and any culture from a patient with a suspected high-consequence pathogen goes to a reference laboratory.',
      src: ['cl-bourbeau-2005'],
      varies: true,
    },
    {
      title: 'Time to positivity as evidence',
      body: 'In infants 0 to 90 days the mean TTP was 14.40 h for pathogens and 23.18 h for contaminants; 96.1% of pathogen-positive cultures flagged by 24 h and 100% by 36 h. A bottle that flags at 60 h with a skin commensal is a contaminant until something else says otherwise.',
      src: ['cl-lefebvre-2015'],
    },
    {
      title: 'Differential time to positivity and the catheter',
      body: 'Draw paired bottles, one through the catheter hub and one percutaneously, with equal volumes and each labelled by source. Growth from the hub 120 min or more before the peripheral bottle supports a catheter-related bloodstream infection: sensitivity 81% and specificity 92% for short-term catheters, 93% and 75% for long-term catheters. A hub colony count at least 3-fold the peripheral count does the same job.',
      src: ['cl-raad-2004', 'cl-mermel-2009'],
    },
    {
      title: 'Where the 2-hour rule fails',
      body: 'In a 2025 series of 37 episodes, mostly long-term catheters, DTP against tip culture gave sensitivity 50.0%, specificity 71.8%, positive predictive value 54.2% and negative predictive value 68.3%; 3 of 8 yeast episodes were missed and every DTP-positive, tip-negative case had at least 48 h of antibiotics before removal. Unequal volumes, antibiotics already running and yeast all break it, and it must not be used to rule a line out.',
      src: ['cl-dtp-2025'],
      varies: true,
    },
    {
      title: 'From flagged bottle to first report',
      body: '- Gram stain of the broth, read and telephoned as a critical result: morphology and arrangement alone change empirical therapy.\n- A multiplex panel on the broth returns an identification in about 1 h: pooled sensitivity 98.2% for Enterobacterales, 96.0% for Staphylococcus aureus, 92.0% for Candida, with resistance markers mecA/C 93.9%, vanA/B 90.9% and carbapenemases 94.9%, specificity 98.8% or better throughout.\n- Panels agreed fully with culture in only 75 of 90 polymicrobial bottles (83%), and nucleic acid from non-viable organisms can read positive, so subculture and susceptibility testing still follow.',
      src: ['cl-peri-2022'],
      updated: 'Updated 2025',
    },
    {
      title: 'Bottles beyond the standard pair',
      body: '- Anaerobic bottle: recovers obligate anaerobes and adds yield for facultative organisms. One paediatric programme reports about 30% more Streptococcus pneumoniae when an anaerobic bottle is added.\n- Fungal and mycobacterial bottles: separate media and longer incubation, requested, not routine.\n- Bottle labels do not set the volume. Use the weight table, not the printed capacity.',
      src: ['cl-vumc-bcvol'],
    },
  ],
  traps: [
    'Calling a single set positive for Staphylococcus aureus a contaminant. It is 87.2% likely to be real and demands repeat sets.',
    'Spacing two sets an hour apart and drawing 3 mL into each. Volume, not interval, is what was lost.',
    'Reading a differential time to positivity on bottles filled with unequal volumes: the comparison is meaningless.',
    'Using a negative differential time to positivity to rule a long-term line out. Sensitivity was 50% in the 2025 series.',
    'Treating a panel result as the final identification. Polymicrobial bottles and non-viable DNA both mislead, and susceptibility still comes from the isolate.',
    'Filling a paediatric bottle to the label rather than to the weight-based volume, then calling the culture negative.',
  ],
};

const Q_BLOOD: Question[] = [
  {
    id: 'blood-cx-1', topic: 'blood-cx',
    stem: 'A 68-year-old with fever has two blood culture sets drawn from the same antecubital vein 60 min apart, 4 mL into each of four bottles. Both aerobic bottles grow coagulase-negative staphylococci at 58 h. Which collection fault most reduced the value of these cultures?',
    choices: ['The sets were drawn 60 min apart rather than simultaneously', 'Both sets came from one venipuncture site and the volume per bottle was low', 'The anaerobic bottles were inoculated second', 'The bottles were held at room temperature before loading', 'Chlorhexidine was used instead of povidone-iodine'],
    answer: 1,
    why: 'Two sets from one site cannot discriminate a skin commensal from a pathogen, because a single contaminated puncture seeds both, and 4 mL per bottle is well under the 10 mL that drives yield. The 60 min interval is irrelevant: CDC states the volume collected, not the timing, is most critical. Bottle order and brief room-temperature holding do not explain a late-flagging commensal, and chlorhexidine-alcohol is an accepted antiseptic.',
    src: ['cl-cdc-bc-collect'],
  },
  {
    id: 'blood-cx-2', topic: 'blood-cx',
    stem: 'A laboratory collected 1840 eligible adult blood culture sets last month and 61 grew a skin commensal with no matching organism in any other set within 24 h. What is the contamination rate, and how does it compare with the recommended ceiling?',
    choices: ['3.3%, at the recommended 5% ceiling', '1.0%, at the achievable target', '0.3%, below the ceiling', '3.3%, above the recommended 3% ceiling', '6.1%, above the ceiling'],
    answer: 3,
    why: '61/1840 x 100 = 3.3%, just above the 3% that ASM and CLSI recommend as the maximum, which is the trigger for a collection audit. The achievable target CDC quotes is 1%, not 5%, so the 5% option misstates the benchmark. 0.3% and 6.1% are arithmetic errors of a factor of ten and two.',
    src: ['cl-cdc-bc-measure', 'cl-cdc-bcc-fact'],
  },
  {
    id: 'blood-cx-3', topic: 'blood-cx',
    stem: 'A 4 kg infant with fever has 1 mL of blood put into a single paediatric bottle. The culture is negative at 5 days. Assuming an organism load of 1 CFU/mL, what is the chance that at least one organism entered that bottle?',
    choices: ['About 10%', 'About 37%', 'About 63%', 'About 86%', 'About 98%'],
    answer: 2,
    why: 'With a Poisson model, P = 1 - e^(-load x volume) = 1 - e^(-1) = 0.63. The complementary 37% is the chance that nothing entered, so a negative result at this volume carries little information. 86% and 98% correspond to 2 mL and 4 mL, which is why the weight table asks for 6 mL in a child of this size.',
    src: ['cl-kellogg-2000'],
  },
  {
    id: 'blood-cx-4', topic: 'blood-cx',
    stem: 'A tunnelled line bottle flags at 9.4 h and the simultaneous peripheral bottle at 11.2 h, both growing Staphylococcus epidermidis. The patient had vancomycin for 3 days before the draw. How should the differential time to positivity be read?',
    choices: ['Differential of 108 min: below 120 min, and antibiotics make it unreliable either way', 'Differential of 180 min: diagnostic of catheter-related infection', 'Differential of 1.8 h: rules the line out', 'Differential of 108 min: diagnostic because the line bottle flagged first', 'The test cannot be calculated without the catheter tip culture'],
    answer: 0,
    why: '(11.2 - 9.4) x 60 = 108 min, short of the 120 min threshold, and prior antibiotics were present in every discordant case in the 2025 series, so a result either side of the line should not be used to rule the catheter in or out. The line bottle flagging first by any margin is not the criterion; the margin is. A tip culture is useful but not needed to compute the differential.',
    src: ['cl-raad-2004', 'cl-dtp-2025'],
  },
  {
    id: 'blood-cx-5', topic: 'blood-cx',
    stem: 'Four of four bottles from two sets grow Gram-positive cocci in clusters at 11 h in a haemodialysis patient with fever and a tunnelled catheter. The multiplex panel reports Staphylococcus aureus with mecA detected. What does the laboratory do next?',
    choices: ['Hold the report until the catheter tip is cultured', 'Report as probable contaminant pending a third set', 'Repeat the panel on the anaerobic bottle to confirm', 'Report the panel result and cancel the culture work-up', 'Telephone the result, subculture and set up susceptibility testing, and recommend repeat sets'],
    answer: 4,
    why: 'A panel identification is a provisional result with about 1 h turnaround and 93.9% sensitivity for mecA/C; it guides therapy but does not replace the isolate, which is needed for confirmed susceptibilities, and Staphylococcus aureus bacteraemia requires repeat sets to document clearance. Cancelling culture loses the susceptibility result; four of four positive bottles makes contamination untenable; and the tip is not needed before reporting.',
    src: ['cl-peri-2022', 'cl-psnet-bcc'],
  },
  {
    id: 'blood-cx-6', topic: 'blood-cx',
    stem: 'An aerobic bottle from one of three sets grows Corynebacterium species at 71 h in an afebrile outpatient with no line and no prosthesis. Which single feature most argues for contamination?',
    choices: ['The organism and the single positive set out of three', 'The 71 h time to positivity alone', 'The absence of a prosthesis', 'The outpatient setting', 'The growth in the aerobic bottle only'],
    answer: 0,
    why: 'Only 1.9% of Corynebacterium isolates in the reference series were true pathogens, and contamination characteristically shows one positive set out of several, so organism plus set count together carry the argument. Late positivity, no prosthesis and aerobic-only growth all point the same way but are weaker on their own, and an outpatient setting is not itself evidence.',
    src: ['cl-psnet-bcc', 'cl-lefebvre-2015'],
  },
  {
    id: 'blood-cx-7', topic: 'blood-cx',
    stem: 'How long must a modern continuous-monitoring blood culture be incubated, and is terminal subculture of a negative bottle useful?',
    choices: ['7 days, with terminal subculture of all negatives', '5 days, with no terminal subculture needed', '3 days, with terminal subculture of all negatives', '14 days for all bottles, no subculture', '48 h, with subculture only of bottles from febrile patients'],
    answer: 1,
    why: 'Regulators generally require a 5-day minimum and no more is needed on continuous-monitoring instruments; 97.5% of significant isolates flagged within 3 days and no species routinely needed longer, and blind terminal subculture of negatives adds nothing. 14 days is reserved for requested fungal or mycobacterial bottles, not routine sets, and 48 h would miss the remaining few per cent.',
    src: ['cl-bourbeau-2005'],
  },
  {
    id: 'blood-cx-8', topic: 'blood-cx',
    stem: 'Which set of findings would move a single bottle growing coagulase-negative staphylococci from probable contaminant towards true bacteraemia?',
    choices: ['Afebrile, prosthetic knee, grew at 70 h, one of two sets', 'Afebrile, no device, grew at 62 h, one of three sets positive', 'Neutropenic with a tunnelled line, grew at 12 h, both sets positive', 'Afebrile with a peripheral cannula, grew at 40 h, one of two sets', 'Febrile, no device, grew at 55 h, one of four sets'],
    answer: 2,
    why: 'Every criterion lines up here: an impaired host, indwelling foreign material, a short time to positivity and concordant growth in both sets drawn from separate sites. In the other options at most one criterion is met, and the combination of late positivity with a single positive set is the classic signature of contamination even when the patient has fever or a prosthesis.',
    src: ['cl-psnet-bcc', 'cl-nhsn-clabsi', 'cl-lefebvre-2015'],
  },
  {
    id: 'blood-cx-9', topic: 'blood-cx',
    stem: 'A term newborn aged 18 h is evaluated for suspected early-onset sepsis. Which specimen plan matches current guidance?',
    choices: ['Blood culture 1 mL only, no lumbar puncture under any circumstance', 'Blood culture 0.5 mL, urine culture, lumbar puncture at presentation', 'Blood culture at least 1 mL, urine culture, no lumbar puncture', 'Blood culture at least 1 mL, lumbar puncture if the blood culture is positive or the course demands it, no urine culture', 'Two blood cultures of 0.5 mL each and a urine culture'],
    answer: 3,
    why: 'Paediatric bottles need a minimum inoculum of 1 mL to be interpretable, urine culture is not indicated in sepsis evaluations performed before 72 h of age, and lumbar puncture is performed when the blood culture confirms bacteraemia or the clinical course requires it. Options with urine culture contradict the guidance, 0.5 mL bottles fall below the usable inoculum, and a blanket refusal of lumbar puncture is equally wrong.',
    src: ['cl-aap-eos-2018'],
  },
];

const F_BLOOD: Flashcard[] = [
  { id: 'fc-blood-cx-1', topic: 'blood-cx', front: 'Blood culture set', back: 'The bottles filled from one venipuncture at one time; an adult set is one aerobic plus one anaerobic bottle, 20 mL in total.' },
  { id: 'fc-blood-cx-2', topic: 'blood-cx', front: 'Adult volume per bottle and per set', back: '10 mL per bottle, 20 mL per set, 20 to 30 mL per set overall; two to four sets per septic episode from separate venipunctures.' },
  { id: 'fc-blood-cx-3', topic: 'blood-cx', front: 'Volume or timing: which drives yield?', back: 'Volume. CDC: "the volume of blood collected, not timing, is most critical."' },
  { id: 'fc-blood-cx-4', topic: 'blood-cx', front: 'Chance of catching an organism at 1 CFU/mL in 1 mL versus 4 mL', back: '63% versus 98% (Poisson, P = 1 - e^-load x volume).' },
  { id: 'fc-blood-cx-5', topic: 'blood-cx', front: 'Contamination rate ceiling and target', back: 'Should not exceed 3% (ASM, CLSI); a 1% target is achievable.' },
  { id: 'fc-blood-cx-6', topic: 'blood-cx', front: 'Differential time to positivity threshold', back: 'Catheter bottle flags 120 min or more before the peripheral bottle: sensitivity 81%, specificity 92% for short-term catheters.' },
  { id: 'fc-blood-cx-7', topic: 'blood-cx', front: 'Paired quantitative blood culture criterion', back: 'Catheter-hub colony count at least 3-fold the peripheral count defines a catheter-related bloodstream infection.' },
  { id: 'fc-blood-cx-8', topic: 'blood-cx', front: 'Routine incubation period', back: '5 days on a continuous-monitoring system; 97.5% of significant isolates flag within 3 days; no terminal subculture of negatives.' },
  { id: 'fc-blood-cx-9', topic: 'blood-cx', front: 'Mean time to positivity, pathogens versus contaminants (infants 0 to 90 days)', back: '14.40 h against 23.18 h; 100% of pathogens flagged by 36 h.' },
  { id: 'fc-blood-cx-10', topic: 'blood-cx', front: 'Three organisms that are nearly always real in blood', back: 'Streptococcus pneumoniae 100%, Escherichia coli 99.3%, Pseudomonas aeruginosa 96.4% true pathogens; Staphylococcus aureus 87.2%.' },
  { id: 'fc-blood-cx-11', topic: 'blood-cx', front: 'Three organisms that are usually contaminants', back: 'Corynebacterium 1.9% true pathogen, Bacillus (not anthracis) 8.3%, coagulase-negative staphylococci 12.4%.' },
  { id: 'fc-blood-cx-12', topic: 'blood-cx', front: 'Paediatric bacteraemia load', back: '60.3% of septic episodes in children carried 10 CFU/mL or fewer and 23.1% carried 1.0 CFU/mL or fewer; reliable detection needs up to 4 to 4.5% of total blood volume.' },
  { id: 'fc-blood-cx-13', topic: 'blood-cx', front: 'Minimum inoculum for a paediatric bottle in a newborn work-up', back: '1 mL; urine culture is not part of a sepsis evaluation before 72 h of age.' },
];

const C_BLOOD: CaseFile[] = [
  {
    id: 'case-blood-cx-1', topic: 'blood-cx',
    title: 'One bottle, one organism, one decision',
    setting: 'A 71-year-old on haemodialysis through a tunnelled right internal jugular catheter has a temperature of 38.4 C and rigors during dialysis. Two sets are drawn, one through the catheter hub and one from a peripheral vein, 10 mL per bottle, before vancomycin.',
    steps: [
      {
        prompt: 'The nurse asks whether one set through the line would do, since peripheral access is poor. What do you advise?',
        data: [
          { label: 'Temperature', value: '38.4 C', flag: 'high' },
          { label: 'Access', value: 'Tunnelled catheter, 14 months' },
          { label: 'Antibiotics', value: 'None yet' },
        ],
        choices: [
          { text: 'One hub set is enough if 20 mL is drawn', feedback: 'Volume is right but discrimination is lost. A single set cannot separate a commensal from a pathogen, and a hub-only set cannot show a differential.' },
          { text: 'Draw paired sets, hub and peripheral, equal volumes, labelled by source', correct: true, feedback: 'Correct. Paired labelled bottles of equal volume are what make a differential time to positivity or a 3-fold colony count comparison possible.' },
          { text: 'Draw from two different lumens of the same catheter and label both as line samples', feedback: 'This is the fallback when no peripheral sample can be obtained, not the first choice, and it weakens the comparison.' },
          { text: 'Give vancomycin first, then draw', feedback: 'Antibiotics before the draw lower yield and were present in every discordant differential case in the 2025 series.' },
        ],
      },
      {
        prompt: 'At 9 h the hub aerobic bottle flags. Gram stain of the broth shows Gram-positive cocci in clusters. What is the immediate action?',
        data: [
          { label: 'Hub bottle TTP', value: '9.0 h' },
          { label: 'Peripheral bottle', value: 'Still negative' },
        ],
        choices: [
          { text: 'Telephone the Gram stain as a critical result and set up a panel and subculture', correct: true, feedback: 'Correct. Morphology alone changes empirical cover, and the panel on broth returns an identification in about 1 h.' },
          { text: 'Wait until the peripheral bottle flags before reporting', feedback: 'Delays therapy for no gain. The Gram stain is reportable the moment it is read.' },
          { text: 'Report as a probable contaminant, since Gram-positive cocci in clusters mean skin flora', feedback: 'Clusters could be Staphylococcus aureus or a coagulase-negative species. Morphology does not settle significance.' },
          { text: 'Request a catheter tip culture before any report', feedback: 'Tips are not cultured routinely and the catheter is still in place.' },
        ],
      },
      {
        prompt: 'The panel reports Staphylococcus epidermidis, mecA detected. The peripheral bottle flags at 12.5 h with the same organism. What is the differential, and does it support a catheter-related bloodstream infection?',
        data: [
          { label: 'Hub TTP', value: '9.0 h' },
          { label: 'Peripheral TTP', value: '12.5 h' },
          { label: 'Sets positive', value: '2 of 2' },
        ],
        choices: [
          { text: '210 min: meets the 120 min threshold and supports a catheter source', correct: true, feedback: 'Correct. (12.5 - 9.0) x 60 = 210 min, comfortably past the threshold, with both sets concordant and equal volumes drawn before antibiotics.' },
          { text: '3.5 min: below threshold', feedback: 'Unit error. The difference is 3.5 h, which is 210 min.' },
          { text: '210 min, but the organism makes it contamination', feedback: 'Coagulase-negative staphylococci are usually contaminants, but two of two sets, a 9 h time to positivity and a tunnelled catheter together point the other way.' },
          { text: 'Cannot be read at all, because the organism is a skin commensal rather than a pathogen', feedback: 'The differential is calculated from times, and here it is the evidence that lifts a commensal to pathogen.' },
        ],
      },
      {
        prompt: 'What should the final report say, and whom do you call?',
        choices: [
          { text: 'Staphylococcus epidermidis in 2 of 2 sets with a comment on the 210 min differential and mecA, susceptibilities to follow, telephoned to the renal team', correct: true, feedback: 'Correct. The comment carries the criterion that decided it, and the telephone call reaches the team who will decide about the line.' },
          { text: 'Skin commensal, no action required', feedback: 'That comment would be wrong here and would be acted on.' },
          { text: 'Report the panel result only, no susceptibilities', feedback: 'The isolate is still needed: panels agreed fully in only 83% of polymicrobial bottles and detect nucleic acid, not viability.' },
          { text: 'Hold the report until the line is removed and the tip is cultured', feedback: 'Reporting is not conditional on line removal.' },
        ],
      },
    ],
    takeaway: 'A coagulase-negative staphylococcus is a contaminant until the collection itself proves otherwise: two concordant sets of equal volume drawn before antibiotics, a short time to positivity and a 120 min differential turn the same organism into the pathogen.',
    src: ['cl-raad-2004', 'cl-mermel-2009', 'cl-peri-2022', 'cl-psnet-bcc'],
  },
  {
    id: 'case-blood-cx-2', topic: 'blood-cx',
    title: 'Six millilitres from a 9 kg toddler',
    setting: 'A 9 kg, 14-month-old attends with a temperature of 39.1 C, irritability and no focus. The resident asks the laboratory how much blood to send and in which bottles.',
    steps: [
      {
        prompt: 'The nurse has a 23 G butterfly and expects a difficult draw. What volume do you ask for?',
        data: [
          { label: 'Weight', value: '9 kg' },
          { label: 'Estimated total blood volume', value: '720 mL (80 mL/kg)' },
          { label: 'Temperature', value: '39.1 C', flag: 'high' },
        ],
        choices: [
          { text: '0.5 mL, which is the minimum volume the paediatric bottle will accept', feedback: 'At 1 CFU/mL this gives about a 39% chance of catching an organism. The negative result would mean almost nothing.' },
          { text: '6 mL in total, split between two bottles', correct: true, feedback: 'Correct. The derivation table asks for 6 mL in the 2.1 to 12.7 kg band, which is about 0.8% of this child\u2019s blood volume, well inside the 4 to 4.5% that is safe.' },
          { text: '20 mL, as for an adult set', feedback: 'That is 2.8% of total blood volume at this weight in one draw and more than the table asks for.' },
          { text: 'Fill to the line printed on the bottle', feedback: 'Bottle labels do not set the volume in children. Use the weight table.' },
        ],
      },
      {
        prompt: 'Why does volume matter so much more in a child than in an adult?',
        choices: [
          { text: 'Children clear bacteria faster, so the window is shorter', feedback: 'Not the mechanism tested here.' },
          { text: 'Paediatric bacteraemia is low level: 60.3% of episodes carried 10 CFU/mL or fewer and 23.1% carried 1.0 CFU/mL or fewer', correct: true, feedback: 'Correct. At those loads the millilitres in the bottle are the whole experiment: 85 of 144 episodes in that series had at least one falsely negative culture device.' },
          { text: 'Paediatric bottles contain less broth, so the dilution is worse', feedback: 'Paediatric bottles are formulated for small volumes; the problem is the organism count, not the broth.' },
          { text: 'Children are usually given antibiotics before the draw', feedback: 'Sometimes true, but it is not why volume dominates.' },
        ],
      },
      {
        prompt: 'At 13 h one bottle flags: Gram-positive diplococci in pairs, lancet-shaped. What happens next?',
        data: [
          { label: 'Time to positivity', value: '13 h' },
          { label: 'Bottles positive', value: '1 of 2, same draw' },
        ],
        choices: [
          { text: 'Telephone the Gram stain and treat as a true pathogen', correct: true, feedback: 'Correct. Streptococcus pneumoniae was a true pathogen in 100% of isolates in the reference series; one bottle is enough to act on.' },
          { text: 'Call it a contaminant: only one of two bottles grew', feedback: 'The one-set rule applies to skin commensals. This organism is essentially never a contaminant.' },
          { text: 'Wait for identification before any call', feedback: 'The morphology is already actionable and the delay costs hours of appropriate therapy.' },
          { text: 'Add an anaerobic bottle to the same draw retrospectively', feedback: 'Cannot be done after the fact, though an anaerobic bottle in the original draw adds about 30% yield for this organism.' },
        ],
      },
      {
        prompt: 'The parents ask whether the second bottle being negative means the first was a mistake. What does the report say?',
        choices: [
          { text: 'Streptococcus pneumoniae isolated; a single positive bottle is significant for this organism; susceptibilities to follow', correct: true, feedback: 'Correct. The comment names the organism and states why one bottle suffices, which is what stops a true result being discarded.' },
          { text: 'Probable contaminant, repeat if clinically indicated', feedback: 'This comment would be read as permission to stop antibiotics.' },
          { text: 'Mixed flora, recollect', feedback: 'Not a mixed culture and not a reason to recollect.' },
          { text: 'Indeterminate: one of two bottles positive', feedback: 'Indeterminate is for skin commensals, not for an organism that is a pathogen in 100% of isolates.' },
        ],
      },
    ],
    takeaway: 'In children the whole result is decided by millilitres: use the weight band, not the bottle label, and remember that a single bottle growing Streptococcus pneumoniae, Escherichia coli, Pseudomonas aeruginosa, Staphylococcus aureus or Candida is a result, not a contaminant.',
    src: ['cl-kellogg-2000', 'cl-jhcc-bcvol', 'cl-vumc-bcvol', 'cl-psnet-bcc'],
  },
];

const NOT_CONFIRMED: string[] = [
  'The 2026 AAP urinary tract infection guideline could not be read in full text (subscription). Its existence, scope (8 days to 5 years), the 72 h evaluation window, the preference for courses of 7 days or less and the removal of race as a risk factor were taken from the AAP guideline landing page and the AAP news release. The colony-count thresholds and pyuria criterion printed inside its algorithm figures were not readable, so the paediatric thresholds taught here come from the Canadian Paediatric Society 2026 position statement and an institutional pathway dated June 2026.',
  'The European Bone and Joint Infection Society 2021 definition bands (infection confirmed, likely, unlikely) could not be read: the open-access text came back scrambled, so which band each number belongs to is unverified. The two-concordant-sample rule taught here is the UK Standards for Microbiology Investigations number instead.',
  'The cumulative blood culture detection percentages at 24 h and 48 h quoted in the incubation fact are calculated from the published day-by-day table, not stated by the authors; only the 97.5%-by-3-days figure is the paper\u2019s own.',
  'Weight-banded paediatric blood culture volumes above the derivation table are institutional protocols (Johns Hopkins Children Center, Vanderbilt), not national guidance, and differ between hospitals. The 600% yield increase for 2 to 6 mL over under 2 mL and the 30% gain from an anaerobic bottle come from institutional teaching material citing primary work that was not opened.',
  'Time to positivity in infants 0 to 90 days was read in a conference abstract only; the full paper was not available.',
  'The three-day rule for hospital-onset diarrhoea is given as common laboratory practice, not as a guideline recommendation: it was not found in the 2017 IDSA diarrhoea guideline text that was read, where the only day-3 threshold is the surveillance cut-off for healthcare-onset Clostridioides difficile (collected after day 3, that is on or after day 4).',
  'The Poisson detection-probability curve and the bottle growth curve in the tools are teaching models built from the stated load, volume, broth volume, lag and generation time. They reproduce the direction and rough magnitude of published yield data, not a measured calibration of any instrument.',
  'The contaminant-versus-bacteraemia tally is a transparent sum of the published criteria it displays. It is not a validated score and no cut-off in it has been derived or tested in a cohort.',
  'Total blood volume of about 100 mL/kg in neonates and 80 mL/kg thereafter is taken from a 2026 paediatric blood-sampling review; the share-of-volume figures in the tools follow from it.',
];


/* ═══════════════ 2. urine and respiratory cultures ═══════════════ */

const T_URINE: Topic = {
  id: 'urine-resp',
  name: 'Urine and respiratory cultures',
  short: 'Urine + resp',
  pillar: 'clinical',
  hue: 115,
  icon: 'FlaskConical',
  oneLiner: 'Both specimens pass through a colonised passage, so the number and the collection method carry the meaning.',
  bigIdeas: [
    'There is no single urine threshold. The number that applies depends on how the urine was collected, whether the patient has symptoms, and how old they are.',
    'A bag urine can exclude infection and can never establish it; a suprapubic aspirate makes any growth significant.',
    'The respiratory tract above the larynx is colonised, so the laboratory screens the specimen before it screens the patient: too few leucocytes per squamous cell and the culture answers a question about saliva.',
    'Quantitation is how a lower respiratory specimen is rescued from its passage through the mouth: 10^4 CFU/mL for lavage, 10^3 for a protected brush.',
    'The report comment is a clinical intervention. "Mixed growth, probable contamination, recollect" and "Candida in respiratory secretions usually indicates colonisation" prevent more antibiotics than any algorithm.',
  ],
  tools: ['urine-plate', 'urine-call', 'resp-quality', 'colonize-vs-infect'],
  facts: [
    {
      title: 'The words, exactly',
      body: '- Significant bacteriuria: a colony count above the threshold for that collection method, in a patient whose clinical state fits.\n- Asymptomatic bacteriuria: the same count with no attributable symptoms.\n- Pyuria: 10 or more white cells per mm3 of uncentrifuged urine, or 3 or more per high-power field of a spun deposit.\n- Mixed flora: three or more isolates with no predominant organism.\n- Colonisation of the airway: an organism growing in sputum or tracheal aspirate without tissue invasion.\n- Quantitative culture: colony count per mL. Semiquantitative: scanty, light, moderate, heavy from a streaked plate.',
      src: ['cl-smi-b41', 'cl-ats-vap-2016'],
    },
    {
      title: 'Collection decides contamination',
      body: '- Clean catch or midstream: highest contamination risk, usable in a continent child or adult.\n- In-out catheter: lower risk, the usual method in a non-toilet-trained child.\n- Suprapubic aspirate: the reference standard, any growth potentially significant.\n- Bag urine in infants: a negative culture is useful, significant growth must be confirmed by a catheter or suprapubic specimen. The Canadian Paediatric Society states bag samples are inappropriate for culture and should be avoided in systemically ill children.',
      src: ['cl-smi-b41', 'cl-cps-uti-2026'],
    },
    {
      title: 'The calibrated loop and the arithmetic',
      body: 'A calibrated loop delivers a fixed volume, usually 1 µL (0.001 mL), 2 µL or 10 µL. CFU/mL = colonies counted / loop volume in mL. With a 1 µL loop one colony equals 1000 CFU/mL, so 55 colonies read 5.5 x 10^4 CFU/mL and 120 colonies read 1.2 x 10^5 CFU/mL. With a 10 µL loop each colony is worth only 100 CFU/mL.',
      src: ['cl-smi-b41'],
    },
    {
      title: 'Adult thresholds, and why there is no single one',
      body: '- 10^5 CFU/mL: the classical criterion, and the count used for asymptomatic bacteriuria and for surveillance.\n- Symptomatic woman, voided urine: a single isolate as low as 10^2 CFU/mL may mean urinary tract infection.\n- Symptomatic man: 10^3 CFU/mL of a pure or predominant organism.\n- The old teaching that any count under 10^5 with symptoms is contamination is wrong and leads to untreated cystitis.',
      src: ['cl-smi-b41'],
      varies: true,
      updated: 'Corrects the old app',
    },
    {
      title: 'Paediatric thresholds by collection method',
      body: 'Canadian Paediatric Society 2026, children 1 month to 5 years:\n- Suprapubic aspirate: any colony count.\n- Catheter specimen: 5 x 10^7 CFU/L, which is 5 x 10^4 CFU/mL.\n- Clean catch or midstream: 10^8 CFU/L, which is 10^5 CFU/mL.\n- Bag: inappropriate for culture.\nAn institutional pathway dated June 2026 keeps the same catheter number, calling 50 000 CFU/mL definite and 10 000 CFU/mL possible, with 100 000 CFU/mL definite for a clean catch. In voided urine from a child, 10^3 CFU/mL of a single species may still be diagnostic.',
      src: ['cl-cps-uti-2026', 'cl-vumc-uti-2026', 'cl-smi-b41'],
      varies: true,
    },
    {
      title: 'What the 2026 AAP guideline changed',
      body: 'The guideline in force covers children 8 days to 5 years, published 28 September 2026, and replaces the 2011 guideline for 2 to 24 months, which was retired in 2021 for using race in risk calculation. Children aged 2 months to 5 years with unexplained fever or urinary symptoms are evaluated within 72 h, courses of 7 days or less are preferred for most children, and race is not a risk factor.',
      src: ['cl-aap-uti-2026', 'cl-aap-uti-news'],
      updated: 'Updated 2026',
    },
    {
      title: 'Whom to screen for asymptomatic bacteriuria, and whom not to',
      body: 'IDSA 2019 screens and treats only in pregnancy and before endoscopic urologic procedures with expected mucosal trauma. It recommends against screening infants and children, healthy women, people with diabetes, long-term care residents, spinal cord injury, short- or long-term catheters, and elective non-urologic surgery. The criterion is 10^5 CFU/mL in two consecutive voided specimens in women, a single voided specimen in men, and a single catheter specimen.',
      src: ['cl-idsa-asb-2019'],
    },
    {
      title: 'Pyuria supports, it does not decide',
      body: 'Pyuria is 10 or more white cells per mm3 of uncentrifuged urine or 3 or more per high-power field; the Canadian paediatric statement uses more than 5 per high-power field and pairs leukocyte esterase at trace or above with nitrite. Pyuria without significant growth happens in urethritis, interstitial disease, calculi and treated infection; significant growth without pyuria in a well patient is usually bacteriuria, not infection.',
      src: ['cl-smi-b41', 'cl-cps-uti-2026'],
      varies: true,
    },
    {
      title: 'Mixed growth and the comment that stops treatment',
      body: 'Three or more isolates with no predominant organism is heavy mixed growth, reported as probable contamination with a request for a carefully collected repeat. Squamous epithelial cells in the deposit point to perineal contamination. Polymicrobial growth, even of recognised uropathogens, usually reflects contamination in children.',
      src: ['cl-smi-b41', 'cl-cps-uti-2026'],
    },
    {
      title: 'The catheterised bladder: bacteriuria is the baseline',
      body: 'The daily risk of bacteriuria with an indwelling catheter is 3% to 10%, approaching 100% by 30 days, and biofilm forms universally with prolonged catheterisation. The NHSN symptomatic urinary tract infection definition needs a catheter in place more than 2 consecutive days on the date of event, no more than two species, and at least one of them a bacterium at 10^5 CFU/mL or more. The clinical significance of asymptomatic bacteriuria in catheterised patients is not defined, so the count alone never justifies treatment.',
      src: ['cl-cdc-cauti-bg', 'cl-nhsn-cauti'],
    },
    {
      title: 'Screening the respiratory specimen before culturing it',
      body: 'A Gram stain read at x100 that shows fewer than 2 leucocytes per squamous epithelial cell marks a salivary specimen, which the laboratory may reject, telling the requester at once so a better specimen can be taken. The screen protects the patient from a culture of their own mouth being reported as a chest result.',
      src: ['cl-smi-b57'],
    },
    {
      title: 'Quantitative thresholds for lower respiratory specimens',
      body: '- Bronchoalveolar lavage: 10^4 CFU/mL.\n- Protected specimen brush: 10^3 CFU/mL.\n- Bronchoscopic or endotracheal aspirate: 10^5 to 10^6 CFU/mL.\nATS and IDSA give the same cut-offs but suggest non-invasive sampling with semiquantitative cultures rather than invasive quantitative sampling (weak recommendation, low-quality evidence), because the quantitative route did not improve outcomes and led to more antibiotic changes.',
      src: ['cl-smi-b57', 'cl-ats-vap-2016'],
      varies: true,
    },
    {
      title: 'Media and incubation for a routine sputum',
      body: 'Chocolate agar, with bacitracin as a disk or incorporated, 35 to 37 C in 5 to 10% CO2 for 40 to 48 h read daily, targeting Haemophilus influenzae, Moraxella catarrhalis, Staphylococcus aureus and Streptococcus pneumoniae; if bacitracin chocolate is used a blood agar in CO2 must be included. Supplementary plates on request: CLED or MacConkey in air, mannitol salt or chromogenic agar for Staphylococcus aureus, Sabouraud for fungi, and Legionella selective agar at 35 to 37 C in a moist atmosphere for up to 10 days read at 3, 7 and 10 days. Specimens not processed the same day are held at 4 C and the delay is noted on the report.',
      src: ['cl-smi-b57'],
    },
    {
      title: 'Cystic fibrosis specimens are a different protocol',
      body: 'Burkholderia cepacia selective agar at 35 to 37 C in air for 5 days, read daily; 100 µL of liquefied sputum is inoculated for a patient not previously colonised. Longer incubation and selective media exist because a single new Burkholderia cepacia complex isolate changes segregation and transplant candidacy.',
      src: ['cl-smi-b57'],
    },
    {
      title: 'What a respiratory culture cannot answer',
      body: 'It cannot tell colonisation from infection on its own, and it does not grade severity. Candida grown from respiratory secretions "usually indicates colonisation and rarely requires treatment with antifungal therapy" (strong recommendation, moderate-quality evidence), so it is reported as such and not as a pathogen. Legionella, Mycobacterium tuberculosis, Bordetella pertussis and respiratory viruses need their own request and their own method, and are reported whatever the bacterial culture shows.',
      src: ['cl-idsa-candida-2016', 'cl-smi-b57'],
    },
  ],
  traps: [
    'Applying 10^5 CFU/mL to a symptomatic woman with 10^3 CFU/mL of Escherichia coli in voided urine and reporting contamination.',
    'Treating a positive bag urine culture in a febrile infant instead of confirming it by catheter or suprapubic aspirate.',
    'Reading a 10 µL loop plate as though each colony were 1000 CFU/mL: the count is ten times too high.',
    'Treating catheter bacteriuria because the count crossed 10^5, in a patient with no attributable symptoms.',
    'Culturing a salivary sputum and reporting the mouth flora as a chest pathogen.',
    'Starting an antifungal for Candida in a tracheal aspirate.',
    'Forgetting that Legionella, Mycobacterium tuberculosis and Bordetella pertussis are not in a routine sputum culture and must be requested.',
  ],
};

const Q_URINE: Question[] = [
  {
    id: 'urine-resp-1', topic: 'urine-resp',
    stem: 'A 26-year-old woman has 3 days of dysuria and frequency. A midstream urine grows a pure culture of Escherichia coli at 3 x 10^3 CFU/mL with pyuria. How should this be reported?',
    choices: ['Asymptomatic bacteriuria: no treatment needed', 'Mixed growth: recollect', 'Insignificant unless repeated on a second consecutive specimen', 'Below 10^5 CFU/mL: report as contamination', 'Consistent with urinary tract infection: a single isolate as low as 10^2 CFU/mL in voided urine can mean infection in a symptomatic woman'],
    answer: 4,
    why: 'In a symptomatic woman a pure low count in voided urine is the recognised picture of acute cystitis, and the laboratory report should say so rather than hide behind 10^5. Asymptomatic bacteriuria requires the absence of symptoms, two consecutive specimens apply only to that definition, and a pure single isolate is not mixed growth.',
    src: ['cl-smi-b41', 'cl-idsa-asb-2019'],
  },
  {
    id: 'urine-resp-2', topic: 'urine-resp',
    stem: 'A urine plate inoculated with a 1 µL calibrated loop shows 78 colonies of a single organism. The specimen was an in-out catheter sample from a 14-month-old with fever. What is the count and does it reach the paediatric threshold?',
    choices: ['7.8 x 10^3 CFU/mL: below the catheter threshold', '7.8 x 10^4 CFU/mL: above the 5 x 10^4 CFU/mL catheter threshold', '7.8 x 10^5 CFU/mL: above the threshold', '78 CFU/mL: below the threshold', '7.8 x 10^4 CFU/mL: below the 10^5 CFU/mL threshold that applies to all methods'],
    answer: 1,
    why: '78 colonies / 0.001 mL = 7.8 x 10^4 CFU/mL, which exceeds the 5 x 10^4 CFU/mL catheter threshold used in paediatric guidance. The 10^3 and 10^5 answers are loop-volume errors of a factor of ten either way, and the last option applies the clean-catch number to a catheter specimen, which is the commonest reporting mistake in this age group.',
    src: ['cl-smi-b41', 'cl-cps-uti-2026'],
  },
  {
    id: 'urine-resp-3', topic: 'urine-resp',
    stem: 'A febrile 7-month-old has a bag urine that grows 10^5 CFU/mL of Klebsiella pneumoniae. What is the correct next step?',
    choices: ['Obtain a catheter or suprapubic specimen to confirm before the result is acted on', 'Repeat the bag specimen after cleaning the perineum', 'Report as contamination and take no further action', 'Send the same specimen for molecular testing', 'Report as urinary tract infection and start antibiotics'],
    answer: 0,
    why: 'A bag specimen can exclude infection when negative but cannot establish it, so significant growth must be confirmed by catheter or suprapubic aspirate; the Canadian paediatric statement calls bag samples inappropriate for culture. Treating on a bag result overtreats, repeating the same method repeats the problem, and dismissing it as contamination in a febrile infant risks missing pyelonephritis.',
    src: ['cl-cps-uti-2026', 'cl-smi-b41'],
  },
  {
    id: 'urine-resp-4', topic: 'urine-resp',
    stem: 'A nursing-home resident with a long-term catheter and no fever has a urine culture with 10^6 CFU/mL of Proteus mirabilis and pyuria. Which action matches IDSA guidance?',
    choices: ['Treat with a 7-day course of an oral agent chosen on the susceptibilities, because the count exceeds 10^5 CFU/mL and pyuria is present', 'Treat because pyuria is present', 'Do not screen or treat: catheter bacteriuria without attributable symptoms is asymptomatic bacteriuria', 'Change the catheter and repeat the culture to confirm the count', 'Treat only if a second specimen gives the same count'],
    answer: 2,
    why: 'IDSA 2019 recommends against screening or treating asymptomatic bacteriuria in residents of long-term care and in patients with short- or long-term catheters, and pyuria does not convert bacteriuria into infection. The daily acquisition rate of 3% to 10% makes bacteriuria the expected state in a catheterised bladder, so neither a high count nor a confirmatory second specimen changes the advice.',
    src: ['cl-idsa-asb-2019', 'cl-cdc-cauti-bg'],
  },
  {
    id: 'urine-resp-5', topic: 'urine-resp',
    stem: 'An expectorated sputum Gram stain read at x100 shows 8 leucocytes and 20 squamous epithelial cells per field. What should the laboratory do?',
    choices: ['Perform a quantitative culture with a 10^5 CFU/mL cut-off', 'Hold it at 4 C, note the delay on the report, and culture it only if the patient deteriorates over the next 48 h', 'Culture it and report any growth', 'Report the specimen as salivary and tell the requester at once so a better specimen can be taken', 'Culture it but report only Gram-negative organisms'],
    answer: 3,
    why: 'The ratio is 0.4 leucocytes per squamous cell, under the 2:1 screen, which marks saliva; the specimen is rejected and the requester told immediately, since a repeat specimen is more useful than a culture of mouth flora. Culturing anyway, filtering by Gram reaction, or applying an aspirate threshold to an expectorated specimen all report the mouth as the chest.',
    src: ['cl-smi-b57'],
  },
  {
    id: 'urine-resp-6', topic: 'urine-resp',
    stem: 'A bronchoalveolar lavage from a ventilated patient grows Pseudomonas aeruginosa at 2 x 10^3 CFU/mL. What does this count mean against the usual threshold?',
    choices: ['Above the 10^3 CFU/mL lavage threshold: diagnostic', 'Below the 10^4 CFU/mL lavage threshold: against pneumonia, read with the clinical and radiographic picture', 'Above the 10^5 CFU/mL threshold for aspirates: diagnostic', 'Diagnostic whatever the count, because Pseudomonas aeruginosa is never a coloniser of the ventilated airway and always means invasive disease', 'Uninterpretable: lavage cannot be quantified'],
    answer: 1,
    why: 'The lavage threshold is 10^4 CFU/mL and 10^3 CFU/mL belongs to a protected specimen brush, so 2 x 10^3 falls short and is read with the clinical picture rather than alone. Pseudomonas aeruginosa colonises ventilated and bronchiectatic airways readily, and lavage is the specimen quantitation was designed for.',
    src: ['cl-smi-b57', 'cl-ats-vap-2016'],
  },
  {
    id: 'urine-resp-7', topic: 'urine-resp',
    stem: 'A tracheal aspirate from a ventilated patient with no new infiltrate, no fever and stable gas exchange grows heavy Candida albicans. What should the report say?',
    choices: ['Candida albicans, send serum beta-D-glucan to confirm pneumonia', 'Candida albicans, treat with fluconazole', 'Candida albicans; growth from respiratory secretions usually indicates colonisation and rarely requires antifungal therapy', 'Candida albicans, probable ventilator-associated pneumonia on the strength of heavy growth; start an echinocandin and repeat the aspirate in 48 h', 'Contaminant, recollect the specimen'],
    answer: 2,
    why: 'The guideline wording is exactly this: growth from respiratory secretions usually indicates colonisation and rarely requires treatment, a strong recommendation on moderate-quality evidence, and putting it in the report is what prevents an unnecessary antifungal. Candida pneumonia is vanishingly rare, the growth is not a collection artefact, and beta-D-glucan does not diagnose pneumonia.',
    src: ['cl-idsa-candida-2016'],
  },
  {
    id: 'urine-resp-8', topic: 'urine-resp',
    stem: 'A 9-year-old with cystic fibrosis has a sputum sent after 2 weeks of increased cough. Which handling difference matters most?',
    choices: ['It is cultured on Burkholderia cepacia selective agar at 35 to 37 C in air for 5 days, read daily', 'It is rejected if squamous cells are seen', 'It is held for 10 days on Legionella selective agar in a moist atmosphere, as a routine part of every cystic fibrosis sputum protocol', 'It is processed only if the patient is febrile', 'It is incubated anaerobically for 48 h'],
    answer: 0,
    why: 'Cystic fibrosis specimens get selective Burkholderia cepacia medium and 5 days of incubation read daily, because a first isolate changes segregation and transplant candidacy and would be missed on a 48 h routine set. Anaerobic incubation is not the point, the squamous cell screen is applied with care in this group, and Legionella medium is used on request rather than routinely.',
    src: ['cl-smi-b57'],
  },
  {
    id: 'urine-resp-9', topic: 'urine-resp',
    stem: 'A urine culture from a 70-year-old with vague confusion grows three organisms, none predominant, at 10^4 to 10^5 CFU/mL each, with squamous epithelial cells in the deposit. What is the correct report?',
    choices: ['Significant bacteriuria, because one of the three organisms exceeded 10^5 CFU/mL and should be identified and reported with susceptibilities', 'Asymptomatic bacteriuria; no action', 'Three organisms with susceptibilities for each', 'Heavy mixed growth, probable contamination; recollect a carefully taken specimen', 'Polymicrobial urinary tract infection; treat broadly'],
    answer: 3,
    why: 'Three or more isolates with no predominant organism is heavy mixed growth and the squamous cells point to perineal contamination, so the useful output is a recollection request, not a susceptibility panel. Issuing susceptibilities or calling it polymicrobial infection invites treatment of a contaminated specimen, and labelling it asymptomatic bacteriuria accepts a count that was never valid.',
    src: ['cl-smi-b41'],
  },
];

const F_URINE: Flashcard[] = [
  { id: 'fc-urine-resp-1', topic: 'urine-resp', front: 'CFU/mL from a 1 µL loop', back: 'Colonies x 1000. One colony = 1000 CFU/mL; 55 colonies = 5.5 x 10^4 CFU/mL.' },
  { id: 'fc-urine-resp-2', topic: 'urine-resp', front: 'Paediatric urine thresholds by method (CPS 2026)', back: 'Suprapubic aspirate any count; catheter 5 x 10^4 CFU/mL; clean catch or midstream 10^5 CFU/mL; bag inappropriate for culture.' },
  { id: 'fc-urine-resp-3', topic: 'urine-resp', front: 'Lowest count that can mean cystitis in a symptomatic woman', back: '10^2 CFU/mL of a single isolate in voided urine; 10^3 CFU/mL of a pure or predominant organism in a symptomatic man.' },
  { id: 'fc-urine-resp-4', topic: 'urine-resp', front: 'Pyuria, defined', back: '10 or more white cells per mm3 of uncentrifuged urine, or 3 or more per high-power field; the CPS statement uses more than 5 per high-power field.' },
  { id: 'fc-urine-resp-5', topic: 'urine-resp', front: 'Heavy mixed growth', back: 'Three or more isolates with no predominant organism: report probable contamination and ask for a carefully collected repeat.' },
  { id: 'fc-urine-resp-6', topic: 'urine-resp', front: 'Who is screened for asymptomatic bacteriuria', back: 'Pregnancy and before endoscopic urologic procedures with expected mucosal trauma. Not infants and children, healthy women, diabetes, long-term care, spinal cord injury, catheters or elective non-urologic surgery.' },
  { id: 'fc-urine-resp-7', topic: 'urine-resp', front: 'Daily risk of bacteriuria with an indwelling catheter', back: '3% to 10% per day, approaching 100% by 30 days.' },
  { id: 'fc-urine-resp-8', topic: 'urine-resp', front: 'NHSN symptomatic urinary tract infection count criterion', back: 'No more than two species, at least one a bacterium at 10^5 CFU/mL or more, with a catheter in place more than 2 consecutive days on the date of event.' },
  { id: 'fc-urine-resp-9', topic: 'urine-resp', front: 'Sputum quality screen', back: 'Fewer than 2 leucocytes per squamous epithelial cell at x100 marks a salivary specimen, which may be rejected; tell the requester at once.' },
  { id: 'fc-urine-resp-10', topic: 'urine-resp', front: 'Quantitative respiratory thresholds', back: 'Bronchoalveolar lavage 10^4 CFU/mL; protected specimen brush 10^3 CFU/mL; bronchoscopic or endotracheal aspirate 10^5 to 10^6 CFU/mL.' },
  { id: 'fc-urine-resp-11', topic: 'urine-resp', front: 'ATS/IDSA 2016 on sampling for ventilator-associated pneumonia', back: 'Non-invasive sampling with semiquantitative culture is suggested over invasive quantitative sampling (weak recommendation, low-quality evidence).' },
  { id: 'fc-urine-resp-12', topic: 'urine-resp', front: 'Candida in respiratory secretions', back: 'Usually indicates colonisation and rarely requires antifungal therapy (strong recommendation, moderate-quality evidence).' },
  { id: 'fc-urine-resp-13', topic: 'urine-resp', front: 'Cystic fibrosis sputum protocol', back: 'Burkholderia cepacia selective agar, 35 to 37 C in air, 5 days, read daily; 100 µL of liquefied sputum for a patient not previously colonised.' },
];

const C_URINE: CaseFile[] = [
  {
    id: 'case-urine-resp-1', topic: 'urine-resp',
    title: 'A febrile 10-month-old and three urine specimens',
    setting: 'A 10-month-old girl, 8.5 kg, has had a temperature of 39.0 C for 2 days with no focus on examination. She is not toilet trained. The family doctor has already sent a bag urine.',
    steps: [
      {
        prompt: 'The bag urine grows 10^5 CFU/mL of Escherichia coli. The team asks whether to treat. What do you say?',
        data: [
          { label: 'Temperature', value: '39.0 C', flag: 'high' },
          { label: 'Specimen', value: 'Bag urine' },
          { label: 'Count', value: '1 x 10^5 CFU/mL' },
          { label: 'Leukocyte esterase', value: 'Positive' },
        ],
        choices: [
          { text: 'Treat straight away: the count is above 10^5 CFU/mL and the child has a fever', feedback: 'The threshold belongs to a clean catch. A bag specimen passes over perineal skin and cannot establish infection at any count.' },
          { text: 'Confirm with a catheter specimen before the result is acted on', correct: true, feedback: 'Correct. A negative bag urine is useful; significant growth must be confirmed by catheter or suprapubic aspirate.' },
          { text: 'Repeat the bag urine after cleaning', feedback: 'The same method reproduces the same uncertainty.' },
          { text: 'Report as contamination and stop', feedback: 'Too far the other way: a febrile infant with no focus needs a proper specimen, not dismissal.' },
        ],
      },
      {
        prompt: 'An in-out catheter specimen is taken. The laboratory plates 1 µL with a calibrated loop and counts 62 colonies of a single Gram-negative organism. What is the count, and does it cross the threshold?',
        data: [
          { label: 'Loop volume', value: '1 µL (0.001 mL)' },
          { label: 'Colonies counted', value: '62' },
          { label: 'Isolates', value: '1' },
        ],
        choices: [
          { text: '6.2 x 10^4 CFU/mL: above the 5 x 10^4 CFU/mL catheter threshold', correct: true, feedback: 'Correct. 62 / 0.001 = 6.2 x 10^4 CFU/mL, past the catheter threshold with a single species.' },
          { text: '6.2 x 10^3 CFU/mL: below threshold', feedback: 'Loop error by a factor of ten: a 1 µL loop makes each colony worth 1000 CFU/mL.' },
          { text: '6.2 x 10^4 CFU/mL, which is below the 10^5 CFU/mL threshold for urine', feedback: 'That applies the clean-catch number to a catheter specimen.' },
          { text: '62 CFU/mL: insignificant', feedback: 'The loop volume has not been applied at all.' },
        ],
      },
      {
        prompt: 'The urinalysis shows 40 white cells per high-power field and no squamous cells. What does the pyuria add?',
        data: [
          { label: 'White cells', value: '40 per high-power field', flag: 'high' },
          { label: 'Squamous cells', value: 'None seen' },
          { label: 'Nitrite', value: 'Positive' },
        ],
        choices: [
          { text: 'It supports infection rather than bacteriuria, and the absent squamous cells argue against perineal contamination', correct: true, feedback: 'Correct. Pyuria is supporting evidence; its value here is that it fits the count and the fever, and the clean deposit argues the specimen is what it claims to be.' },
          { text: 'It proves infection independently of the count', feedback: 'Pyuria occurs in urethritis, calculi, interstitial disease and treated infection.' },
          { text: 'It is irrelevant once the colony count is above the threshold for the collection method, which has already been crossed here', feedback: 'It is what separates significant bacteriuria from asymptomatic bacteriuria in a child who cannot report symptoms.' },
          { text: 'It means the catheter traumatised the urethra', feedback: 'Catheter trauma gives red cells, not 40 white cells per field with nitrite.' },
        ],
      },
      {
        prompt: 'The organism is Escherichia coli. What does the report say and what does current paediatric guidance add about duration?',
        choices: [
          { text: 'Escherichia coli 6.2 x 10^4 CFU/mL from a catheter specimen, significant, with susceptibilities; guidance prefers courses of 7 days or less for most children', correct: true, feedback: 'Correct. The report names the method with the count, because the method is what makes the count mean something, and the 2026 AAP guideline prefers short courses.' },
          { text: 'Escherichia coli, significant, 14 days of antibiotics advised', feedback: 'Longer than the current preference for most children.' },
          { text: 'Escherichia coli, count below threshold, no action', feedback: 'The catheter threshold was crossed.' },
          { text: 'Escherichia coli, significance uncertain, repeat in 48 h', feedback: 'There is nothing uncertain here, and a repeat delays treatment of a febrile infant.' },
        ],
      },
      {
        prompt: 'A week later the family doctor asks whether the baby should be screened for bacteriuria after treatment. What is the answer?',
        choices: [
          { text: 'Yes, a test of cure at 1 week', feedback: 'IDSA recommends against screening infants and children for asymptomatic bacteriuria.' },
          { text: 'No: infants and children are explicitly among the groups not to screen for asymptomatic bacteriuria', correct: true, feedback: 'Correct. Screening finds bacteriuria that does not need treatment and generates antibiotic courses that do harm.' },
          { text: 'Yes, monthly until the first birthday', feedback: 'No guidance supports this.' },
          { text: 'Only if the renal ultrasound shows an abnormality such as hydronephrosis or vesicoureteral reflux grade III', feedback: 'Imaging findings do not create an indication to screen for asymptomatic bacteriuria.' },
        ],
      },
    ],
    takeaway: 'In a child the collection method is part of the result: a bag urine can only exclude, a catheter specimen is read against 5 x 10^4 CFU/mL, and after treatment the same child should never be screened for asymptomatic bacteriuria.',
    src: ['cl-cps-uti-2026', 'cl-smi-b41', 'cl-aap-uti-news', 'cl-idsa-asb-2019'],
  },
  {
    id: 'case-urine-resp-2', topic: 'urine-resp',
    title: 'Day 6 on the ventilator: colonisation or pneumonia',
    setting: 'A 58-year-old has been ventilated for 6 days after a subarachnoid haemorrhage. Secretions have increased. The chest film is unchanged, temperature 37.4 C, white cell count 8.9 x 10^9/L, oxygenation stable. A tracheal aspirate is sent.',
    steps: [
      {
        prompt: 'The Gram stain of the aspirate shows 30 leucocytes and 3 squamous epithelial cells per low-power field with mixed Gram-negative rods. Is the specimen adequate?',
        data: [
          { label: 'Leucocytes', value: '30 per low-power field' },
          { label: 'Squamous cells', value: '3 per low-power field' },
          { label: 'Ratio', value: '10 leucocytes per squamous cell' },
        ],
        choices: [
          { text: 'Adequate: the ratio is well above 2 leucocytes per squamous cell', correct: true, feedback: 'Correct. The screen is passed, so the culture is reporting the lower airway rather than the mouth. Adequacy says nothing yet about infection.' },
          { text: 'Inadequate, because the presence of any squamous epithelial cells rejects the specimen', feedback: 'The screen is a ratio, not an absolute count of squamous cells.' },
          { text: 'Adequate, and the leucocytes prove pneumonia', feedback: 'Leucocytes show inflammation of the airway, which tracheobronchitis and colonisation also produce.' },
          { text: 'Cannot be judged without a quantitative count', feedback: 'The quality screen is read on the stain before any count.' },
        ],
      },
      {
        prompt: 'Semiquantitative culture grows heavy Klebsiella pneumoniae and moderate Candida albicans. The team wants to treat both. What do you advise?',
        data: [
          { label: 'Klebsiella pneumoniae', value: 'Heavy growth' },
          { label: 'Candida albicans', value: 'Moderate growth' },
          { label: 'New infiltrate', value: 'None' },
          { label: 'Temperature', value: '37.4 C' },
        ],
        choices: [
          { text: 'Treat both: heavy growth of each', feedback: 'Neither organism has been shown to be causing disease, and the antifungal in particular has no justification.' },
          { text: 'Report the Candida as colonisation and hold antibacterial therapy pending the clinical and radiographic picture', correct: true, feedback: 'Correct. Candida from respiratory secretions usually indicates colonisation and rarely needs antifungal therapy, and with no new infiltrate, no fever and stable gas exchange the Klebsiella has not been shown to be a pathogen.' },
          { text: 'Treat the Candida only, since the bacteria may be flora', feedback: 'The wrong way round on both counts.' },
          { text: 'Repeat the aspirate daily until the counts fall', feedback: 'Serial surveillance aspirates generate antibiotic courses, not information.' },
        ],
      },
      {
        prompt: 'Two days later there is a new left lower lobe infiltrate, a temperature of 38.9 C and a rising oxygen requirement. A bronchoalveolar lavage grows Klebsiella pneumoniae at 6 x 10^4 CFU/mL. How does the count read now?',
        data: [
          { label: 'Lavage count', value: '6 x 10^4 CFU/mL', flag: 'high' },
          { label: 'Lavage threshold', value: '10^4 CFU/mL' },
          { label: 'Temperature', value: '38.9 C', flag: 'high' },
          { label: 'New infiltrate', value: 'Left lower lobe' },
        ],
        choices: [
          { text: 'Above the 10^4 CFU/mL lavage threshold, and now with clinical and radiographic support: report as significant', correct: true, feedback: 'Correct. The count crosses the lavage threshold and the clinical picture has changed; quantitation and clinical evidence have to agree for the call to be made.' },
          { text: 'Below threshold: the brush cut-off of 10^3 CFU/mL applies', feedback: 'The 10^3 CFU/mL cut-off belongs to a protected specimen brush.' },
          { text: 'Uninterpretable because the patient is on antibiotics', feedback: 'Antibiotics lower counts, which argues the other way: a count this high despite therapy is more striking, not less.' },
          { text: 'Significant only if a simultaneous endotracheal aspirate count also exceeds 10^6 CFU/mL, which confirms the lavage', feedback: 'The lavage has its own threshold and does not need confirmation by aspirate.' },
        ],
      },
      {
        prompt: 'What comment does the laboratory add, and what does ATS and IDSA guidance say about how this specimen should have been obtained?',
        choices: [
          { text: 'Report the count with the lavage threshold named; note that non-invasive sampling with semiquantitative culture is suggested over invasive quantitative sampling', correct: true, feedback: 'Correct. Naming the threshold lets the clinician see the reasoning, and the 2016 guideline suggests the non-invasive route (weak recommendation, low-quality evidence) because quantitative sampling did not improve outcomes.' },
          { text: 'Report the count only, with no threshold named', feedback: 'A bare count invites misreading against the wrong cut-off.' },
          { text: 'Report that invasive quantitative sampling is now the recommended standard', feedback: 'The opposite of the recommendation.' },
          { text: 'Report Candida as a co-pathogen', feedback: 'Already answered: it is colonisation.' },
        ],
      },
    ],
    takeaway: 'A respiratory culture answers the question only when the specimen passes the quality screen, the count is read against the threshold for that specimen type, and the clinical and radiographic picture moves at the same time; Candida in the airway is a report comment, not a prescription.',
    src: ['cl-smi-b57', 'cl-ats-vap-2016', 'cl-idsa-candida-2016'],
  },
];


/* ═══════════ 3. sterile sites, wounds and stool ═══════════ */

const T_STERILE: Topic = {
  id: 'sterile-stool',
  name: 'Sterile sites, wounds and stool',
  short: 'Sterile+GI',
  pillar: 'clinical',
  hue: 130,
  icon: 'Scissors',
  oneLiner: 'From a sterile site one organism is an answer; from a colonised one it takes tissue, counts or concordant specimens.',
  bigIdeas: [
    'Fluid beats a swab of the fluid and tissue beats a swab of the wound, because a swab samples the surface that was always colonised.',
    'A single isolate from cerebrospinal fluid, joint fluid or bone is interpretable; the same organism from a superficial swab is not.',
    'Prosthetic joint infection is proved by agreement between specimens: 3 to 5 samples, separate instruments, 2 or more growing an indistinguishable organism.',
    'A molecular panel on a sterile fluid is fast and narrow. It answers for its targets, misses everything else, and still needs a culture for susceptibility and for public health.',
    'A screening swab reports colonisation. It is an infection control result and never a diagnosis.',
  ],
  tools: ['sterile-site', 'swab-vs-tissue', 'pji-criteria', 'stool-request'],
  facts: [
    {
      title: 'The words, exactly',
      body: '- Sterile site: a compartment with no resident flora, so any isolate needs an explanation.\n- Tissue versus swab: tissue or aspirate samples the infected compartment; a swab samples its surface.\n- Polymicrobial infection: more than one organism genuinely contributing, as in an intra-abdominal or deep diabetic foot infection.\n- Toxin-mediated disease: illness caused by a toxin, so the test target is the toxin or its gene, not the isolate.\n- Surveillance culture: a specimen taken to detect carriage, not disease.',
      src: ['cl-smi-b26', 'cl-smi-b44', 'cl-idsa-cdi-2017'],
    },
    {
      title: 'Cerebrospinal fluid: tubes, volumes and order',
      body: 'Minimum 1 mL for each of tubes 1 and 3 in an adult, and at least 10 mL where possible if mycobacterial culture is wanted. Send the first and last tubes to microbiology and test the last, keeping the first as backup, so a traumatic tap is not mistaken for the result. Never send the fluoride glucose tube for culture. Count cells on uncentrifuged fluid; cytocentrifugation gives the most accurate differential.',
      src: ['cl-smi-b27'],
    },
    {
      title: 'Reading cerebrospinal fluid with the Gram stain',
      body: 'Bacterial meningitis shows a cerebrospinal fluid to serum glucose ratio below 0.6 with raised protein and polymorphs. The Gram stain is read against the cell count: polymorphs with no organisms seen does not exclude bacterial meningitis, and organisms seen are a critical result telephoned at once, because the morphology changes empirical therapy within the hour.',
      src: ['cl-smi-b27'],
    },
    {
      title: 'Cerebrospinal fluid culture conditions',
      body: 'Blood and chocolate agar at 35 to 37 C in 5 to 10% CO2 for 40 to 48 h. For brain abscess, ventriculitis and post-neurosurgical specimens add fastidious anaerobe agar incubated anaerobically for 10 days, because Cutibacterium acnes and other slow anaerobes cause shunt and drain infections. Enrichment broth adds value for shunt specimens.',
      src: ['cl-smi-b27'],
    },
    {
      title: 'The meningitis panel and its limits',
      body: 'A 14-target panel uses about 200 µL of cerebrospinal fluid and runs in about 1 h: overall agreement with comparator testing 99.8% (21 791/21 840) and sensitivity 100% for 9 of 14 analytes. Its weak points are published: of five Cryptococcus detections 4 of 5 were judged false positives, human herpesvirus 6 agreement was 85.7% (18/21), enterovirus 95.7% (44/46), and Listeria monocytogenes and Neisseria meningitidis never appeared, so no sensitivity could be calculated for them. The panel does not replace culture, cryptococcal antigen or susceptibility testing.',
      src: ['cl-leber-2016'],
      varies: true,
    },
    {
      title: 'Other normally sterile fluids',
      body: 'Minimum 1 mL, and fluid rather than a swab of the fluid. Inoculate bottles with uncentrifuged fluid, ideally at the bedside; supplemented blood culture bottles may replace standard plates on local risk assessment. Hold plates 5 to 7 days if Nocardia or Actinomyces is suspected and Sabouraud for 21 days for fungi. Large-volume peritoneal and ascitic fluids carry very few organisms per millilitre and need concentration.',
      src: ['cl-smi-b26'],
      varies: true,
    },
    {
      title: 'Tissue beats a swab, with numbers',
      body: 'In 56 infected diabetic foot wounds a swab recovered every tissue organism in 9 of 10 grade 2 wounds (90.0%) but only 12 of 29 grade 3 (41.4%) and 7 of 17 grade 4 wounds (41.2%). Swabs missed tissue organisms in 58.6% of grade 3 and 58.8% of grade 4 wounds, mostly Gram-negatives. The authors advise deep tissue culture for grade 3 or worse.',
      src: ['cl-huang-2016'],
      updated: 'Corrects the old app',
    },
    {
      title: 'How a deep specimen is taken and divided',
      body: 'Debride and clean the surface first, then take tissue or aspirate from the base or the deep margin. Divide the specimen so that microbiology and histology each get material, and send it in a sterile container without transport medium or saline for small pieces. Pus in a syringe or a universal container beats pus on a swab: volume carries organisms and allows anaerobic culture.',
      src: ['cl-smi-b26', 'cl-huang-2016'],
    },
    {
      title: 'Prosthetic joint specimens: agreement is the criterion',
      body: 'Take 3 to 5 periprosthetic samples, each with a fresh set of instruments to stop carry-over. Two or more samples growing an indistinguishable organism indicate infection. A single positive sample of a low-virulence organism is probable contamination. Swabs are to be discouraged. Culture up to 5 days, extended to 14 days for low-virulence organisms such as Cutibacterium acnes. Stop antibiotics 2 weeks before sampling where possible.',
      src: ['cl-smi-b44'],
    },
    {
      title: 'Sonication of the explanted implant',
      body: 'In 331 revisions, sonicate-fluid culture was 78.5% sensitive against 60.8% for periprosthetic tissue culture (p<0.001), with specificity 98.8% and 99.2%; after antimicrobials in the 14 days before surgery the gap widened to 75.0% against 45.0%. Sonication adds to multiple tissue samples, it does not replace them.',
      src: ['cl-trampuz-2007', 'cl-smi-b44'],
    },
    {
      title: 'Stool: what is actually looked for',
      body: 'Test stool for Salmonella, Shigella, Campylobacter, Yersinia, Clostridioides difficile and Shiga toxin-producing Escherichia coli when diarrhoea comes with fever, bloody or mucoid stool, severe cramping or sepsis. Blood cultures are obtained from infants under 3 months with diarrhoea. Travellers with diarrhoea lasting 14 days or more are evaluated for intestinal parasites; ova and parasite examination is a separate request, not part of a stool culture. Many laboratories also decline stool culture for diarrhoea that begins more than 3 days after admission, the so-called three-day rule, on the grounds that the yield is near zero; the 2017 guideline text read here does not state that threshold, and surveillance counts healthcare-onset Clostridioides difficile from day 4.',
      varies: true,
      src: ['cl-idsa-diarrhea-2017'],
    },
    {
      title: 'Shiga toxin: the toxin and the isolate, both',
      body: 'Every stool from acute community-acquired diarrhoea is cultured for Escherichia coli O157 on sorbitol-MacConkey, cefixime-tellurite sorbitol-MacConkey or a chromogenic O157 medium and simultaneously assayed for Shiga toxin, because non-O157 serotypes are missed by culture alone. O157 does not ferment sorbitol within 24 h, so its colonies are colourless where other Escherichia coli are pink. All O157 isolates and all toxin-positive broths without an isolate go to the public health laboratory.',
      src: ['cl-cdc-stec-2009'],
    },
    {
      title: 'Panels are fast, isolates are still needed',
      body: 'A positive culture-independent result should be cultured in the clinical or the public health laboratory wherever isolate submission is requested or required, because serotyping, susceptibility testing and outbreak linkage all need the organism. Some organisms need a specific request or specialised medium: Vibrio (tested for with large-volume rice-water stool or the matching exposure), Yersinia, Aeromonas, Plesiomonas and Edwardsiella.',
      src: ['cl-idsa-diarrhea-2017'],
      updated: 'Updated 2025',
    },
    {
      title: 'Clostridioides difficile in the youngest patients',
      body: 'Testing is never routinely recommended for neonates or infants 12 months old or younger with diarrhoea, because asymptomatic colonisation exceeds 40% in that age group, so a positive result usually reflects carriage. Formerly Clostridium difficile. The testing algorithm itself, including glutamate dehydrogenase, toxin immunoassay and nucleic acid amplification, is covered in the anaerobe topic of the Gram-negative domain.',
      src: ['cl-idsa-cdi-2017'],
    },
    {
      title: 'Screening swabs report carriage, not disease',
      body: 'Antenatal group B Streptococcus screening is a vaginal-rectal swab at 36 0/7 to 37 6/7 weeks: one flocked swab, vagina near the introitus about 2 cm then the same swab 1 cm through the anal sphincter, no speculum, into selective enrichment broth (Trans-Vag with gentamicin 8 µg/mL and nalidixic acid 15 µg/mL, or Lim with colistin 10 µg/mL and nalidixic acid 15 µg/mL) for 18 to 24 h at 35 to 37 C before subculture. Nucleic acid testing direct from the swab is not recommended (false-negative rates 6.3 to 22%) but is acceptable on enrichment broth. The result predicts colonisation at birth. The same logic covers methicillin-resistant Staphylococcus aureus, vancomycin-resistant enterococci and carbapenem-resistant organism screens: a positive screen drives precautions, never therapy.',
      src: ['cl-asm-gbs'],
    },
  ],
  traps: [
    'Swabbing a diabetic foot ulcer and reporting its surface flora as the pathogen: a swab missed tissue organisms in about 59% of grade 3 and grade 4 wounds.',
    'Sending one periprosthetic sample, or a swab, and then arguing about whether the single isolate is real.',
    'Using the same forceps for all five periprosthetic samples, which manufactures concordance.',
    'Culturing a prosthetic joint specimen for 48 h and calling it negative, when Cutibacterium acnes needs up to 14 days.',
    'Taking a negative meningitis panel as exclusion of meningitis, or its Cryptococcus channel as a substitute for cryptococcal antigen.',
    'Sending the fluoride glucose tube for cerebrospinal fluid culture.',
    'Testing an 8-month-old with diarrhoea for Clostridioides difficile and treating the positive result.',
    'Reporting a positive screening swab as an infection and starting antibiotics.',
  ],
};

const Q_STERILE: Question[] = [
  {
    id: 'sterile-stool-1', topic: 'sterile-stool',
    stem: 'A 68-year-old has a loosening total knee revised. Five periprosthetic tissue samples are taken, each with a fresh set of instruments. One grows Cutibacterium acnes at day 9; the other four are sterile. The synovial leucocyte count was 900/µL. How is this reported?',
    choices: ['Indeterminate: repeat the operation for more samples', 'Contamination, because Cutibacterium acnes is a skin anaerobe that never causes prosthetic joint infection and is recovered only from the operating field', 'Infection: Cutibacterium acnes is a recognised prosthetic joint pathogen', 'Probable contamination: a single positive sample of a low-virulence organism with a normal cell count', 'Infection, because the culture needed 9 days'],
    answer: 3,
    why: 'Two or more samples growing an indistinguishable organism indicate infection; one positive of five, a low-virulence organism and a synovial count under 3000/µL together read as contamination. Cutibacterium acnes genuinely does cause prosthetic joint infection, which is why cultures are held to 14 days, but one sample out of five is not the evidence for it, and a second operation is not the answer.',
    src: ['cl-smi-b44'],
  },
  {
    id: 'sterile-stool-2', topic: 'sterile-stool',
    stem: 'In the sonication study of 331 explanted hip and knee prostheses, how did sonicate-fluid culture compare with periprosthetic tissue culture?',
    choices: ['Sensitivity 60.8% against 78.5%, favouring tissue', 'Sensitivity 78.5% against 60.8%, favouring sonicate fluid, with specificity 98.8% and 99.2%', 'Equal sensitivity, with sonication more specific', 'Sensitivity 78.5% against 60.8%, favouring sonicate fluid, but with specificity below 90% for sonicate fluid, which limits how far a positive can be trusted', 'Sonication replaced the need for tissue samples entirely'],
    answer: 1,
    why: 'Sonicate-fluid culture was 78.5% sensitive against 60.8% for tissue (p<0.001) with specificity of 98.8% and 99.2% respectively, and the advantage widened after recent antimicrobials, 75.0% against 45.0%. Specificity stayed high for both, and UK guidance states that sonication adds to multiple tissue samples rather than replacing them.',
    src: ['cl-trampuz-2007', 'cl-smi-b44'],
  },
  {
    id: 'sterile-stool-3', topic: 'sterile-stool',
    stem: 'A 3-week-old with fever has a lumbar puncture. Which specimen handling step is wrong?',
    choices: ['Count cells on uncentrifuged fluid', 'Send the first and the last tubes to microbiology and perform the culture on the last, keeping the first as a backup specimen', 'Send the fluoride glucose tube for culture as well, to maximise volume', 'Use cytocentrifugation for the cell differential', 'Add fastidious anaerobe agar if there is a ventricular shunt'],
    answer: 2,
    why: 'The fluoride glucose tube contains a preservative that inhibits organisms and is never sent for culture. The other four steps are correct: cells are counted on uncentrifuged fluid, the last tube is tested with the first held as backup so a traumatic tap can be recognised, cytocentrifugation gives the best differential, and anaerobic medium held for 10 days is added for shunt and post-neurosurgical specimens.',
    src: ['cl-smi-b27'],
  },
  {
    id: 'sterile-stool-4', topic: 'sterile-stool',
    stem: 'A cerebrospinal fluid meningitis/encephalitis panel is negative in a patient with 400 lymphocytes/µL and a cerebrospinal fluid to serum glucose ratio of 0.3. Which conclusion is supported?',
    choices: ['Meningitis is excluded', 'Bacterial meningitis is excluded by the negative panel, although a viral or tuberculous cause remains possible and should be pursued with further testing', 'The panel answers only for its 14 targets; culture, cryptococcal antigen and mycobacterial testing are still needed', 'The panel should be repeated on a larger volume', 'A negative panel means the specimen was inadequate'],
    answer: 2,
    why: 'The panel covers 14 analytes and nothing else, so tuberculous and cryptococcal meningitis, off-panel bacteria and off-panel viruses all remain open, and its Cryptococcus channel performed poorly with 4 of 5 detections judged false positives. It uses only about 200 µL, so volume is not the issue, and a negative result on an adequate specimen says nothing about specimen quality.',
    src: ['cl-leber-2016', 'cl-smi-b27'],
  },
  {
    id: 'sterile-stool-5', topic: 'sterile-stool',
    stem: 'A grade 3 infected diabetic foot ulcer is sampled with a superficial swab. What is the chance the swab identifies every organism found in deep tissue, and what should be done instead?',
    choices: ['About 41%; culture deep tissue for grade 3 or worse', 'About 60%; add a second swab from a different area', 'About 85%; add anaerobic transport medium', 'Swab and tissue agree completely once the wound is debrided', 'About 90%; a swab is adequate at any grade'],
    answer: 0,
    why: 'Swabs recovered all tissue organisms in only 12 of 29 grade 3 wounds (41.4%) and 7 of 17 grade 4 wounds (41.2%), against 90.0% in grade 2, which is why the authors advise deep tissue culture from grade 3 upwards. Extra swabs or different transport media do not reach the compartment that matters, and debridement improves the specimen but does not make a surface swab equivalent to tissue.',
    src: ['cl-huang-2016'],
  },
  {
    id: 'sterile-stool-6', topic: 'sterile-stool',
    stem: 'A 9-month-old with 4 days of non-bloody diarrhoea has a multiplex gastrointestinal panel positive for Clostridioides difficile toxin genes. What is the correct interpretation?',
    choices: ['Repeat the panel to confirm before treating', 'Treat only if the toxin immunoassay is also positive', 'Report as a healthcare-associated Clostridioides difficile infection, place the infant in contact precautions and notify the infection prevention team', 'Clostridioides difficile infection: treat with oral vancomycin', 'Testing is never routinely recommended at this age because colonisation exceeds 40%; look for another cause'],
    answer: 4,
    why: 'IDSA and SHEA make a strong recommendation against routine testing for Clostridioides difficile in neonates and infants 12 months old or younger, because asymptomatic carriage can exceed 40%, so a positive result in this child most likely reflects colonisation and the diarrhoea needs another explanation. Repeating, reflexing to toxin immunoassay or treating all act on a test that should not have been sent.',
    src: ['cl-idsa-cdi-2017'],
  },
  {
    id: 'sterile-stool-7', topic: 'sterile-stool',
    stem: 'A 6-year-old has bloody diarrhoea with no fever after a farm visit. Which laboratory approach matches CDC guidance?',
    choices: ['Shiga toxin assay alone, since culture adds nothing once the toxin has been detected and the public health laboratory can work from the stool specimen rather than from an isolate forwarded by the clinical laboratory', 'Culture for O157 on a sorbitol-containing selective medium and simultaneously assay for Shiga toxin, forwarding isolates and toxin-positive broths to the public health laboratory', 'Nucleic acid panel only, with no culture or isolate submission', 'Stool culture for Salmonella, Shigella and Campylobacter only', 'Culture for Escherichia coli O157 alone on sorbitol-MacConkey'],
    answer: 1,
    why: 'Culture finds the O157 isolate the public health laboratory needs for serotyping and outbreak linkage, while the toxin assay catches non-O157 serotypes that sorbitol-MacConkey misses, so both are done at once and positives are forwarded. Culture alone misses non-O157, toxin alone yields no isolate, a panel without reflex culture leaves public health without the organism, and a routine three-pathogen culture omits the organism most feared here.',
    src: ['cl-cdc-stec-2009', 'cl-idsa-diarrhea-2017'],
  },
  {
    id: 'sterile-stool-8', topic: 'sterile-stool',
    stem: 'A pregnant patient has a vaginal-rectal group B Streptococcus screen at 36 weeks. The laboratory runs a nucleic acid test directly on the swab without enrichment and reports it negative. What is the problem?',
    choices: ['Direct testing without enrichment is not recommended, with reported false-negative rates of 6.3 to 22%', 'The swab should have been taken with a speculum', 'The screen should have been done at 32 weeks', 'A negative result on an unenriched swab means the patient is not colonised at birth, so intrapartum prophylaxis can safely be withheld', 'Nothing: direct testing is the recommended method'],
    answer: 0,
    why: 'Selective enrichment broth for 18 to 24 h is obligatory before either subculture or nucleic acid testing, because direct testing has reported false-negative rates of 6.3 to 22%. A speculum is specifically not used, the window is 36 0/7 to 37 6/7 weeks, and an unenriched negative cannot support any statement about colonisation at birth.',
    src: ['cl-asm-gbs'],
  },
  {
    id: 'sterile-stool-9', topic: 'sterile-stool',
    stem: 'A 3 mL knee aspirate arrives on a swab in charcoal transport medium, with the fluid discarded. What is the consequence, and what should have happened?',
    choices: ['Only the Gram stain is affected', 'The specimen is adequate provided at least two swabs were sent from the same aspirate, since the laboratory can express the charcoal medium into broth and recover both the organisms and enough cells for a differential count', 'No consequence: a swab of joint fluid is equivalent', 'Organisms are lost and the cell count cannot be done; fluid rather than a swab of the fluid is the specimen, minimum 1 mL, with bottles inoculated with uncentrifuged fluid', 'Only anaerobic culture is affected'],
    answer: 3,
    why: 'Fluid rather than a swab of the fluid is the preferred specimen, a minimum of 1 mL is needed, and the cell count and differential cannot be performed on a swab at all, so both the culture yield and the interpretation are lost. Every culture suffers, not only the anaerobic one or the stain, and extra swabs do not restore the fluid.',
    src: ['cl-smi-b26'],
  },
];

const F_STERILE: Flashcard[] = [
  { id: 'fc-sterile-stool-1', topic: 'sterile-stool', front: 'Cerebrospinal fluid: which tube is tested and which is kept', back: 'Test the last tube, keep the first as backup so a traumatic tap is not mistaken for the result; minimum 1 mL per tube, 10 mL or more for mycobacteria. Never send the fluoride glucose tube.' },
  { id: 'fc-sterile-stool-2', topic: 'sterile-stool', front: 'Cerebrospinal fluid culture conditions', back: 'Blood and chocolate agar, 35 to 37 C in 5 to 10% CO2 for 40 to 48 h; add fastidious anaerobe agar anaerobically for 10 days for shunts, ventriculitis and brain abscess.' },
  { id: 'fc-sterile-stool-3', topic: 'sterile-stool', front: 'Meningitis panel: volume, run time, overall agreement', back: 'About 200 µL of cerebrospinal fluid, about 1 h, overall agreement 99.8% (21 791/21 840), sensitivity 100% for 9 of 14 analytes.' },
  { id: 'fc-sterile-stool-4', topic: 'sterile-stool', front: 'Meningitis panel: the weak channels', back: 'Cryptococcus 4 of 5 detections judged false positives; human herpesvirus 6 agreement 85.7%; enterovirus 95.7%; Listeria and Neisseria meningitidis never detected, so no sensitivity could be calculated.' },
  { id: 'fc-sterile-stool-5', topic: 'sterile-stool', front: 'Specimen rule for normally sterile fluids', back: 'Fluid rather than a swab of the fluid, minimum 1 mL, bottles inoculated with uncentrifuged fluid ideally at the bedside.' },
  { id: 'fc-sterile-stool-6', topic: 'sterile-stool', front: 'Hold times for sterile fluid plates', back: '5 to 7 days if Nocardia or Actinomyces is suspected; Sabouraud 21 days for fungi.' },
  { id: 'fc-sterile-stool-7', topic: 'sterile-stool', front: 'Swab against tissue in diabetic foot wounds', back: 'Swab found all tissue organisms in 90.0% of grade 2 wounds but 41.4% of grade 3 and 41.2% of grade 4; culture deep tissue from grade 3 upwards.' },
  { id: 'fc-sterile-stool-8', topic: 'sterile-stool', front: 'Prosthetic joint sampling rule', back: '3 to 5 samples, a fresh set of instruments for each, 2 or more growing an indistinguishable organism indicate infection; swabs discouraged; culture 5 days, extended to 14 for low-virulence organisms.' },
  { id: 'fc-sterile-stool-9', topic: 'sterile-stool', front: 'Sonication of an explanted prosthesis', back: 'Sensitivity 78.5% against 60.8% for tissue culture (p<0.001), specificity 98.8% and 99.2%; 75.0% against 45.0% after recent antimicrobials.' },
  { id: 'fc-sterile-stool-10', topic: 'sterile-stool', front: 'Routine stool pathogens when diarrhoea comes with fever', back: 'Salmonella, Shigella, Campylobacter, Yersinia, Clostridioides difficile and Shiga toxin-producing Escherichia coli; blood cultures as well in infants under 3 months.' },
  { id: 'fc-sterile-stool-11', topic: 'sterile-stool', front: 'Why O157 colonies are colourless on sorbitol-MacConkey', back: 'Escherichia coli O157 does not ferment sorbitol within 24 h, so its colonies stay colourless where other Escherichia coli are pink; a Shiga toxin assay runs alongside to catch non-O157.' },
  { id: 'fc-sterile-stool-12', topic: 'sterile-stool', front: 'Clostridioides difficile testing in infants', back: 'Never routinely test neonates or infants 12 months old or younger: asymptomatic colonisation exceeds 40%.' },
  { id: 'fc-sterile-stool-13', topic: 'sterile-stool', front: 'Group B Streptococcus screen: window and broths', back: '36 0/7 to 37 6/7 weeks, vaginal-rectal swab, no speculum; Trans-Vag or Lim selective broth 18 to 24 h at 35 to 37 C before subculture or nucleic acid testing.' },
];

const C_STERILE: CaseFile[] = [
  {
    id: 'case-sterile-stool-1', topic: 'sterile-stool',
    title: 'A shunted 14-month-old with fever and vomiting',
    setting: 'A 14-month-old with a ventriculoperitoneal shunt placed 5 weeks ago has 2 days of fever, vomiting and irritability. Neurosurgery taps the shunt reservoir and sends 2 mL of cerebrospinal fluid.',
    steps: [
      {
        prompt: 'The registrar asks what to send and in what order. What do you advise?',
        data: [
          { label: 'Volume available', value: '2 mL' },
          { label: 'Shunt age', value: '5 weeks' },
          { label: 'Temperature', value: '38.7 C', flag: 'high' },
        ],
        choices: [
          { text: 'All 2 mL into a blood culture bottle', feedback: 'Then no cell count, no protein and glucose, and no Gram stain. Bottles supplement plates, they do not replace the full work-up.' },
          { text: 'Split the fluid: cell count and chemistry on uncentrifuged fluid, Gram stain and culture, and tell the laboratory it is a shunt specimen', correct: true, feedback: 'Correct. Flagging the specimen as a shunt tap is what triggers fastidious anaerobe agar incubated anaerobically for 10 days and enrichment broth.' },
          { text: 'Send it on a swab, since the volume is small', feedback: 'Fluid rather than a swab of the fluid, always.' },
          { text: 'Add the fluoride glucose tube to increase the volume for culture', feedback: 'That tube contains a preservative and is never cultured.' },
        ],
      },
      {
        prompt: 'The results come back as shown. How do you read them with the Gram stain?',
        data: [
          { label: 'White cells', value: '220/µL, 70% polymorphs', flag: 'high' },
          { label: 'Protein', value: '1.4 g/L', flag: 'high' },
          { label: 'CSF:serum glucose ratio', value: '0.35', flag: 'low' },
          { label: 'Gram stain', value: 'No organisms seen' },
        ],
        choices: [
          { text: 'No organisms seen excludes bacterial meningitis', feedback: 'A negative Gram stain never excludes it; organisms are often below the limit of detection, especially after antibiotics.' },
          { text: 'The profile fits bacterial ventriculitis despite the negative stain: low glucose ratio, raised protein, polymorph pleocytosis', correct: true, feedback: 'Correct. A ratio below 0.6 with raised protein and polymorphs is the bacterial pattern, and the negative stain only means the organism load is low.' },
          { text: 'The low glucose ratio points to a viral cause', feedback: 'Viral meningitis typically spares the glucose.' },
          { text: 'The specimen is uninterpretable because the count was done on uncentrifuged fluid', feedback: 'Uncentrifuged fluid is exactly what the count should be done on.' },
        ],
      },
      {
        prompt: 'The meningitis panel is negative. The team wants to stop antibiotics. What do you say?',
        data: [
          { label: 'Panel', value: 'Negative, 14 targets' },
          { label: 'Culture', value: 'Pending, day 1' },
        ],
        choices: [
          { text: 'Stop the antibiotics, because a negative meningitis panel excludes bacterial infection of the shunt and of the cerebrospinal fluid', feedback: 'The panel answers for 14 targets only, and shunt organisms such as Cutibacterium acnes and coagulase-negative staphylococci are not among them.' },
          { text: 'Continue: the panel does not cover the organisms that infect shunts, and the anaerobic plate is held for 10 days', correct: true, feedback: 'Correct. The panel is fast and narrow; this clinical picture plus a shunt keeps the question open until the prolonged anaerobic culture reports.' },
          { text: 'Stop antibiotics and repeat the panel in 48 h', feedback: 'Repeating a panel that does not include the likely organisms adds nothing.' },
          { text: 'Continue only if cryptococcal antigen is positive', feedback: 'Not the relevant organism in a shunted toddler, and the panel Cryptococcus channel is itself unreliable.' },
        ],
      },
      {
        prompt: 'On day 6 the fastidious anaerobe plate grows Cutibacterium acnes, and the enrichment broth grows the same organism. What does the report say and whom do you call?',
        data: [
          { label: 'Anaerobic plate', value: 'Cutibacterium acnes, day 6' },
          { label: 'Enrichment broth', value: 'Cutibacterium acnes' },
        ],
        choices: [
          { text: 'Cutibacterium acnes (formerly Propionibacterium acnes) from shunt fluid and enrichment broth, consistent with shunt infection; telephone neurosurgery', correct: true, feedback: 'Correct. From a shunt tap with this cerebrospinal fluid profile, two concordant preparations make the organism the answer, and the surgical team decides about externalisation.' },
          { text: 'Skin contaminant, no action', feedback: 'That would be the default from a single blood bottle, not from shunt fluid with a polymorph pleocytosis and a low glucose ratio.' },
          { text: 'Report only the plate result, since broth growth may be contamination', feedback: 'The concordance between plate and broth is part of the evidence, not a reason to discard half of it.' },
          { text: 'Hold the report until a second shunt tap is done', feedback: 'The team needs this result now; a second tap can follow if they want it.' },
        ],
      },
    ],
    takeaway: 'A shunt specimen is read as a sterile-site specimen with a longer clock: flag it so the anaerobic plate is held for 10 days, read the chemistry and cell count alongside a negative Gram stain, and never let a narrow molecular panel close the question.',
    src: ['cl-smi-b27', 'cl-leber-2016', 'cl-smi-b26'],
  },
  {
    id: 'case-sterile-stool-2', topic: 'sterile-stool',
    title: 'Five samples from a painful hip',
    setting: 'A 72-year-old has had groin pain 14 months after a total hip replacement. C-reactive protein is 38 mg/L. The surgeon plans a single-stage revision and asks how to sample.',
    steps: [
      {
        prompt: 'What do you ask the theatre team to send?',
        data: [
          { label: 'C-reactive protein', value: '38 mg/L', flag: 'high' },
          { label: 'Antibiotics', value: 'Co-amoxiclav started 3 days ago by the general practitioner' },
        ],
        choices: [
          { text: 'A wound swab and the joint fluid', feedback: 'Swabs are to be discouraged for implant infection, and one fluid cannot show concordance.' },
          { text: '3 to 5 periprosthetic tissue samples, a fresh set of instruments for each, and stop the antibiotics first where possible', correct: true, feedback: 'Correct. Separate instruments prevent carry-over that would manufacture concordance, and antibiotics are stopped 2 weeks before sampling where the clinical state allows.' },
          { text: 'One large tissue block divided in the laboratory into five pots', feedback: 'Dividing one block gives one sample, not five independent ones.' },
          { text: 'Send only the explanted prosthesis for sonication', feedback: 'Sonication adds to multiple tissue samples; it does not replace them.' },
        ],
      },
      {
        prompt: 'Five samples are taken. The laboratory asks how long to incubate. What do you specify?',
        choices: [
          { text: '48 h, the same incubation as a routine wound swab from any other site', feedback: 'Would miss Cutibacterium acnes and other slow, low-virulence organisms.' },
          { text: 'Up to 5 days, extended to 14 days for low-virulence organisms', correct: true, feedback: 'Correct. The extension is the reason an apparently sterile revision later turns out to have been infected.' },
          { text: '21 days for all samples', feedback: 'That is the Sabouraud fungal hold time, not the routine bacterial one.' },
          { text: 'Until the surgeon asks for a result', feedback: 'Incubation length is a protocol decision, not an ad hoc one.' },
        ],
      },
      {
        prompt: 'Three of the five samples grow an indistinguishable Staphylococcus epidermidis at day 4. The synovial leucocyte count was 4200/µL. What is the verdict?',
        data: [
          { label: 'Concordant samples', value: '3 of 5' },
          { label: 'Synovial leucocytes', value: '4200/µL', flag: 'high' },
          { label: 'Organism', value: 'Staphylococcus epidermidis' },
        ],
        choices: [
          { text: 'Contamination, because a coagulase-negative staphylococcus is a skin organism that reaches the specimen from the operating field', feedback: 'True of a single blood bottle. Here three independent samples agree.' },
          { text: 'Infection: 2 or more samples with an indistinguishable organism, supported by the raised synovial count', correct: true, feedback: 'Correct. Agreement between independently taken samples is the criterion, and the cell count points the same way.' },
          { text: 'Indeterminate until sonication is done', feedback: 'Sonication would add sensitivity but the criterion is already met.' },
          { text: 'Infection only if all five samples grew the organism', feedback: 'The rule is 2 or more, not all.' },
        ],
      },
      {
        prompt: 'The prosthesis was also sent for sonication and the sonicate fluid is sterile. Does that change the verdict?',
        data: [
          { label: 'Sonicate fluid', value: 'No growth' },
          { label: 'Tissue samples', value: '3 of 5 concordant' },
        ],
        choices: [
          { text: 'Yes: a sterile sonicate overturns the tissue result', feedback: 'Sonication is more sensitive than tissue culture on average, not a reference standard that can overturn concordant tissue growth.' },
          { text: 'No: sonication adds sensitivity but does not replace concordant tissue samples, and the patient had antibiotics before surgery', correct: true, feedback: 'Correct. Recent antimicrobials lower both yields, and the published advantage of sonication is about sensitivity, so a negative sonicate cannot undo three concordant cultures.' },
          { text: 'Yes, because sonication is 98.8% specific', feedback: 'High specificity makes a positive sonicate convincing; it says nothing about a negative one.' },
          { text: 'Only if the tissue cultures were held beyond 14 days', feedback: 'Hold time is not the issue: the organism grew at day 4.' },
        ],
      },
      {
        prompt: 'What does the final report say?',
        choices: [
          { text: 'Staphylococcus epidermidis from 3 of 5 periprosthetic samples, indistinguishable isolates, with susceptibilities; the criterion of 2 or more concordant samples is met', correct: true, feedback: 'Correct. Stating the criterion with the count is what lets the surgical team and the microbiologist agree on the same evidence.' },
          { text: 'Mixed skin flora, clinical correlation advised', feedback: 'Neither mixed nor uninterpretable.' },
          { text: 'Staphylococcus epidermidis isolated, significance uncertain', feedback: 'Uncertainty is the default for one positive sample, not three.' },
          { text: 'Negative, given the sterile sonicate fluid', feedback: 'Reverses the hierarchy of evidence.' },
        ],
      },
    ],
    takeaway: 'Prosthetic joint infection is diagnosed by agreement, not by organism: 3 to 5 independently taken samples, fresh instruments each time, cultures held to 14 days, and 2 or more growing an indistinguishable organism. Sonication adds sensitivity, and a sterile sonicate never cancels concordant tissue cultures.',
    src: ['cl-smi-b44', 'cl-trampuz-2007'],
  },
];

export const DOMAIN: Domain = {
  sources: SOURCES,
  topics: [T_BLOOD, T_URINE, T_STERILE],
  questions: [...Q_BLOOD, ...Q_URINE, ...Q_STERILE],
  flashcards: [...F_BLOOD, ...F_URINE, ...F_STERILE],
  cases: [...C_BLOOD, ...C_URINE, ...C_STERILE],
  notConfirmed: NOT_CONFIRMED,
};
