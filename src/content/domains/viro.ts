import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* ─────────────────────────────────────────────────────────────
   Domain: viro — choosing a viral test, bloodborne virus
   algorithms, herpesviruses and congenital infection.
   Every value checked against primary text; see
   /mnt/project-files/micropath-work/verified-viro.md
   ───────────────────────────────────────────────────────────── */

const SOURCES: Source[] = [
  { id: 'vi-cdc-flu-rapidclin', label: 'CDC: Information for Clinicians on Rapid Diagnostic Testing for Influenza', year: 2024, url: 'https://www.cdc.gov/flu/hcp/testing-methods/rapidclin.html' },
  { id: 'vi-cdc-flu-methods', label: 'CDC: Influenza Virus Testing Methods (method, specimen and test time table)', year: 2024, url: 'https://www.cdc.gov/flu/php/laboratories/table-testing-methods.html' },
  { id: 'vi-cdc-flu-molecular', label: 'CDC: Information on Rapid Molecular Assays, RT-PCR and other Molecular Assays for Diagnosis of Influenza Virus Infection', year: 2024, url: 'https://www.cdc.gov/flu/hcp/testing-methods/molecular-assays.html' },
  { id: 'vi-cdc-flu-specimen', label: 'CDC: Influenza Specimen Collection (swab type, technique, timing and storage)', year: 2024, url: 'https://www.cdc.gov/flu-resources/media/pdfs/2024/08/flu-specimen-collection-guide.pdf' },
  { id: 'vi-cdc-han520', label: 'CDC Health Advisory 520: Accelerated Subtyping of Influenza A in Hospitalized Patients', year: 2025, url: 'https://www.cdc.gov/han/php/notices/han00520.html' },
  { id: 'vi-cdc-rsv-dx', label: 'CDC: Diagnostic Testing for RSV', year: 2024, url: 'https://www.cdc.gov/rsv/hcp/clinical-overview/diagnostic-testing.html' },
  { id: 'vi-cdc-rsv-spread', label: 'CDC: How RSV Spreads (contagious period and prolonged shedding)', year: 2024, url: 'https://www.cdc.gov/rsv/causes/index.html' },
  { id: 'vi-fda-athome', label: 'FDA: At-Home COVID-19 Diagnostic Tests, Frequently Asked Questions (repeat-testing rule)', year: 2025, url: 'https://www.fda.gov/medical-devices/coronavirus-covid-19-and-medical-devices/home-covid-19-diagnostic-tests-frequently-asked-questions' },
  { id: 'vi-cdc-covid-spec', label: 'CDC: Interim Guidelines for Collecting and Handling of Clinical Specimens for COVID-19 Testing', year: 2024, url: 'https://www.cdc.gov/covid/hcp/clinical-care/clinical-specimen-guidelines.html' },
  { id: 'vi-amp-ct', label: 'Association for Molecular Pathology: Important Issues to Consider Before Interpreting and Applying Ct Values in Clinical Practice', year: 2021, url: 'https://www.amp.org/about/news-room/amp-blog-content/important-issues-to-consider-before-interpreting-and-applying-ct-values-in-clinical-practice' },
  { id: 'vi-cdc-noro', label: 'CDC: Guideline for the Prevention and Control of Norovirus Gastroenteritis Outbreaks in Healthcare Settings', year: 2011, url: 'https://www.cdc.gov/infection-control/media/pdfs/Guidelines-Norovirus-Gen-508.pdf' },
  { id: 'vi-cdc-hiv-window', label: 'CDC: Getting Tested for HIV (window period by test type)', year: 2024, url: 'https://www.cdc.gov/hiv/testing/index.html' },
  { id: 'vi-cdc-hiv-algo', label: 'CDC and APHL: Laboratory Testing for the Diagnosis of HIV Infection, Updated Recommendations', year: 2014, url: 'https://stacks.cdc.gov/view/cdc/23447/cdc_23447_DS1.pdf' },
  { id: 'vi-cdc-hiv-nat', label: 'CDC: Technical Update for HIV Nucleic Acid Tests Approved for Diagnostic Purposes', year: 2023, url: 'https://www.cdc.gov/hiv/guidelines/recommendations/technical-update-for-hiv.html' },
  { id: 'vi-hhs-peds-hiv', label: 'Panel on Antiretroviral Therapy and Medical Management of Children With HIV: Diagnosis of HIV Infection in Infants and Children', year: 2024, url: 'https://clinicalinfo.hiv.gov/sites/g/files/mnhszr391/files/guidelines/documents/pediatric-arv/diagnosis-infection-infants-children-pediatric-arv.pdf' },
  { id: 'vi-hhs-adult-arv', label: 'Panel on Antiretroviral Guidelines for Adults and Adolescents: Guidelines for the Use of Antiretroviral Agents in Adults and Adolescents With HIV', year: 2024, url: 'https://clinicalinfo.hiv.gov/sites/g/files/mnhszr391/files/guidelines/documents/adult-adolescent-arv/guidelines-adult-adolescent-arv.pdf' },
  { id: 'vi-cdc-hbv-dx', label: 'CDC: Clinical Testing and Diagnosis for Hepatitis B (serologic interpretation table and triple panel)', year: 2024, url: 'https://www.cdc.gov/hepatitis-b/hcp/diagnosis-testing/index.html' },
  { id: 'vi-cdc-hbv-pvst', label: 'CDC: Guidelines for Perinatal Post-Vaccination Serologic Testing', year: 2024, url: 'https://www.cdc.gov/hepatitis-b/hcp/perinatal-provider-overview/guidelines-for-post-vaccination-serologic-testing.html' },
  { id: 'vi-cdc-hcv-peds', label: 'Panagiotakopoulos L and others. CDC Recommendations for Hepatitis C Testing Among Perinatally Exposed Infants and Children, United States, 2023. MMWR Recomm Rep 2023;72(4)', year: 2023, url: 'https://www.cdc.gov/mmwr/volumes/72/rr/rr7204a1.htm' },
  { id: 'vi-cdc-hcv-dx', label: 'CDC: Clinical Screening and Diagnosis for Hepatitis C', year: 2024, url: 'https://www.cdc.gov/hepatitis-c/hcp/diagnosis-testing/index.html' },
  { id: 'vi-cdc-hcv-care', label: 'CDC: Clinical Care of Hepatitis C (cure and sustained virologic response)', year: 2024, url: 'https://www.cdc.gov/hepatitis-c/hcp/clinical-care/index.html' },
  { id: 'vi-cdc-hav-dx', label: 'CDC: Clinical Screening and Diagnosis for Hepatitis A', year: 2024, url: 'https://www.cdc.gov/hepatitis-a/hcp/diagnosis-testing/index.html' },
  { id: 'vi-cdc-sti-2021', label: 'Workowski KA and others. Sexually Transmitted Infections Treatment Guidelines, 2021. MMWR Recomm Rep 2021;70(4)', year: 2021, url: 'https://www.cdc.gov/mmwr/volumes/70/rr/rr7004a1.htm' },
  { id: 'vi-cdc-sti-herpes', label: 'CDC STI Treatment Guidelines: Genital Herpes (diagnostic considerations)', year: 2021, url: 'https://www.cdc.gov/std/treatment-guidelines/herpes.htm' },
  { id: 'vi-cdc-sti-cs', label: 'CDC STI Treatment Guidelines: Congenital Syphilis', year: 2021, url: 'https://www.cdc.gov/std/treatment-guidelines/congenital-syphilis.htm' },
  { id: 'vi-cdc-cmv-lab', label: 'CDC: Laboratory Testing for CMV and Congenital CMV', year: 2024, url: 'https://www.cdc.gov/cytomegalovirus/php/laboratories/index.html' },
  { id: 'vi-boppana-2011', label: 'Boppana SB and others. Saliva polymerase-chain-reaction assay for cytomegalovirus screening in newborns. N Engl J Med 2011;364:2111-8', year: 2011, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3153859' },
  { id: 'vi-boppana-2010', label: 'Boppana SB and others. Dried blood spot real-time polymerase chain reaction assays to screen newborns for congenital cytomegalovirus infection. JAMA 2010;303:1375-82', year: 2010, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2997517' },
  { id: 'vi-cdc-ebv-lab', label: 'CDC: Laboratory Testing for Epstein-Barr Virus', year: 2024, url: 'https://www.cdc.gov/epstein-barr/php/laboratories/index.html' },
  { id: 'vi-tunkel-2008', label: 'Tunkel AR and others. The management of encephalitis: clinical practice guidelines by the Infectious Diseases Society of America. Clin Infect Dis 2008;47:303-27', year: 2008, url: 'https://academic.oup.com/cid/article/47/3/303/344079' },
  { id: 'vi-dominguez-2018', label: 'Dominguez SR and others. Comparison of herpes simplex virus PCR with culture for virus detection in multisource surface swab specimens from neonates. J Clin Microbiol 2018;56:e00632-18', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6156304' },
  { id: 'vi-hirsch-2013', label: 'Hirsch HH and others. An international multicenter performance analysis of cytomegalovirus load tests. Clin Infect Dis 2013;56:367-73', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3540041' },
  { id: 'vi-pellett-2011', label: 'Pellett PE and others. Chromosomally integrated human herpesvirus 6: questions and answers. Rev Med Virol 2011;22:144-55', year: 2011, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3498727' },
  { id: 'vi-yamada-2024', label: 'Yamada M and others. A focused review of Epstein-Barr virus infections and PTLD in pediatric transplant recipients: guidance from the IPTA and ECIL guidelines. J Pediatric Infect Dis Soc 2024;13(Suppl 1):S31-8', year: 2024, url: 'https://academic.oup.com/jpids/article/13/Supplement_1/S31/7615747' },
  { id: 'vi-cdc-vzv-lab', label: 'CDC: Laboratory Testing for Varicella and Herpes Zoster', year: 2024, url: 'https://www.cdc.gov/chickenpox/php/laboratories/index.html' },
  { id: 'vi-cdc-rubella-lab', label: 'CDC: Laboratory Testing for Rubella and Congenital Rubella Syndrome', year: 2024, url: 'https://www.cdc.gov/rubella/php/laboratories/index.html' },
  { id: 'vi-hse-torch', label: 'Health Service Executive: TORCH testing in obstetrics and neonatology, evidence review', year: 2021, url: 'https://www.hse.ie/eng/about/who/cspd/lsr/resources/torch-testing-in-obstetrics-and-neonatology1.pdf', note: 'national evidence review; used for the targeted-testing principle and maternal-to-fetal transmission rates' },
];

const NOT_CONFIRMED: string[] = [
  'AAP Red Book is behind a subscription. The rule that neonatal surface swabs are taken after about 24 hours of age, so that a positive reflects replication rather than intrapartum contamination, is standard teaching and is taught here, but it was not read in Red Book text. The surface-swab panel itself (conjunctivae, mouth, nasopharynx, rectum) comes from a peer-reviewed study that cites the AAP recommendation.',
  'Viral culture is still needed to grow an isolate for phenotypic antiviral susceptibility testing of herpes simplex virus. No primary CDC or ASM page stating this was read in full text.',
  'CDC words the hepatitis C cure check as "no detectable HCV RNA after 12 weeks of treatment". The standard definition, taught here, measures sustained virological response 12 weeks after treatment ends.',
  'No CDC page read gives a sensitivity figure for RSV antigen tests in children against RT-PCR, or an RSV incubation period. Only CDC wording (antigen tests less sensitive than NAAT) and the 3 to 8 day contagious period are used.',
  'Hepatitis D (anti-HDV with reflex HDV RNA) and hepatitis E (IgM anti-HEV with HEV RNA) are named as the tests that diagnose each infection. No CDC recommendation page for either was readable.',
  'Quantitative HBsAg is named as a marker used in specialist hepatitis B management. No primary source read gives a decision threshold for it.',
  'Pre-emptive treatment thresholds for cytomegalovirus viral load are set locally. No universal IU/mL threshold appears in the primary sources read, consistent with the published position for Epstein-Barr virus.',
  'The sensitivity of saliva PCR for congenital CMV comes from a screening study whose comparator was saliva rapid culture, not urine culture; performance against a urine reference standard may differ.',
];

/* ══════════════════ TOPIC 1: choosing a viral test ══════════════════ */

const T_DX: Topic = {
  id: 'virus-dx',
  name: 'Choosing a viral test',
  short: 'Viral tests',
  pillar: 'virus',
  hue: 190,
  icon: 'ScanSearch',
  oneLiner: 'The specimen and the day of illness set the ceiling; nucleic acid detection is detection, not proof of cause.',
  bigIdeas: [
    'Specimen and timing decide sensitivity before the assay does. No test recovers a virus that has stopped shedding, and no assay rescues a swab that never reached the nasopharynx.',
    'Nucleic acid amplification beats antigen detection by 20 to 40 percentage points of sensitivity and loses on cost, turnaround and point-of-care availability.',
    'A positive nucleic acid result means viral genome was present. It does not mean viable virus, and it does not mean this virus caused today\u2019s illness.',
    'Cycle threshold is a property of one assay run on one specimen. It is semiquantitative, not commutable between platforms, and not a clinical number.',
    'Culture survives for three jobs: a viable isolate for antiviral susceptibility work, strain characterisation, and the virus nobody put on the panel.',
    'Some results are public health events. An influenza A that cannot be subtyped goes to the public health laboratory the same day.',
  ],
  tools: ['virus-test-picker', 'shedding-curve', 'ct-lab', 'antigen-vs-naat'],
  facts: [
    {
      title: 'Definitions: the four ways to look for a virus',
      body: '- Nucleic acid amplification test (NAAT): amplifies a target sequence of viral DNA or RNA (RT-PCR for RNA viruses) until it crosses a detection threshold. Most sensitive method; detects genome whether or not the virus is viable.\n- Antigen test: captures a viral protein (influenza nucleoprotein, SARS-CoV-2 nucleocapsid, RSV fusion protein) on an immunochromatographic strip. Needs far more virus per millilitre than a NAAT.\n- Serology: measures the host antibody response. IgM rises first, IgG later and lasts; a single IgG says exposure, not timing.\n- Culture: grows virus in cell monolayers, read as cytopathic effect (conventional, 3 to 10 days) or by staining an infected shell vial early (rapid culture, 1 to 3 days). Only culture yields a live isolate.',
      src: ['vi-cdc-flu-methods', 'vi-cdc-flu-molecular'],
    },
    {
      title: 'Definitions: window period, shedding, cycle threshold',
      body: '- Window period: the interval between infection and the first detectable result for a given marker. It is marker-specific, so a NAAT, an antigen and an antibody have three different windows for the same virus.\n- Shedding: release of virus from an infected site. Detectable shedding routinely outlasts symptoms.\n- Analytical sensitivity: the smallest amount of target the assay detects (copies/mL, the limit of detection). Clinical sensitivity: the proportion of truly infected patients the test calls positive in a defined population, always the lower of the two.\n- Cycle threshold (Ct): the amplification cycle at which fluorescence crosses the threshold line. A lower Ct means more target in that tube; it is not a viral load.',
      src: ['vi-amp-ct', 'vi-cdc-hiv-window'],
    },
    {
      title: 'Influenza: antigen against molecular, with the numbers',
      body: 'Rapid antigen tests have sensitivity of approximately 50 to 70% and specificity of approximately 95 to 99% against RT-PCR or culture, so a positive is usually true and a negative means little. CDC: "false negative results are common (particularly during periods of high influenza activity in the community)". Rapid molecular assays report sensitivity of 66 to 100%, slightly below laboratory RT-PCR and well above antigen tests.',
      src: ['vi-cdc-flu-rapidclin', 'vi-cdc-flu-molecular'],
    },
    {
      title: 'Turnaround, by method',
      body: '- Antigen rapid test: under 15 min, often CLIA-waived.\n- Rapid molecular assay: 15 to 30 min; some cleared molecular assays 60 to 80 min.\n- Direct or indirect fluorescent antibody: 1 to 4 h.\n- RT-PCR and other molecular assays: 1 to 8 h, assay dependent.\n- Rapid (shell vial) culture: 1 to 3 days. Conventional culture: 3 to 10 days.\nA test that reports after the patient has gone home changes nothing: match turnaround to the decision.',
      src: ['vi-cdc-flu-methods'],
    },
    {
      title: 'Specimen: the swab decides more than the assay',
      body: 'A nasopharyngeal swab is the optimal upper respiratory specimen for influenza testing. Insert to a depth equal to the distance from the nostril to the outer opening of the ear, leave in place several seconds, withdraw while rotating. A deep nasal (mid-turbinate) swab goes less than one inch, until resistance at the turbinates. Collect within 4 days of illness onset for the highest yield. Hold at 2 to 8 degrees C; if testing is delayed beyond 3 to 4 days, freeze at -70 degrees C.',
      src: ['vi-cdc-flu-specimen'],
    },
    {
      title: 'Swab material: what must not touch the specimen',
      body: 'Use synthetic fibre swabs with thin plastic or wire shafts (Dacron, nylon or polyester; aluminium shafts are acceptable for deep nasal swabs). CDC: "Do not use calcium alginate swabs or swabs with wooden shafts, as they may contain substances that inactivate some viruses" — the same substances inhibit amplification. Specimens for culture go into viral transport medium. Nasopharyngeal and oropharyngeal swabs are not appropriate for self-collection.',
      src: ['vi-cdc-covid-spec', 'vi-cdc-flu-specimen'],
    },
    {
      title: 'Which specimen for which question',
      body: '- Upper respiratory: nasopharyngeal swab, oropharyngeal swab, nasal mid-turbinate, anterior nares, nasopharyngeal or nasal wash/aspirate. Where a single specimen is taken, CDC recommends collecting the nasopharyngeal one.\n- Lower respiratory: sputum, endotracheal aspirate, bronchoalveolar lavage fluid — the specimen that answers a pneumonia question when the nose has cleared.\n- Vesicle: unroof the vesicle and swab the base of the lesion; scabs and vesicle fluid also work.\n- Stool for enteric viruses, cerebrospinal fluid for meningoencephalitis, plasma for viraemia.',
      src: ['vi-cdc-covid-spec', 'vi-cdc-vzv-lab', 'vi-cdc-flu-methods'],
    },
    {
      title: 'Infants: the collection problem is the sensitivity problem',
      body: 'Nasopharyngeal aspirates and washes are acceptable specimens for influenza and are often easier than a swab in a small infant, and they sample a larger surface. Antigen tests are generally less sensitive than NAATs at any age. Infants also shed RSV far longer than adults: usually contagious 3 to 8 days, but "some infants and people with weakened immune systems can continue to spread the virus for 4 weeks or longer", after symptoms have stopped. A positive in a recovering infant may be residual shedding.',
      src: ['vi-cdc-flu-specimen', 'vi-cdc-rsv-dx', 'vi-cdc-rsv-spread'],
    },
    {
      title: 'Repeat testing: the antigen rule',
      body: 'A negative antigen test does not rule out infection. For at-home SARS-CoV-2 antigen tests FDA advises: with symptoms, "test again 48 hours after the first negative test, for a total of at least two tests"; without symptoms, a third test 48 h after the second negative, "for a total of at least three tests". Serial testing turns a moderately sensitive test into an acceptable one; a single negative strip does not.',
      src: ['vi-fda-athome'],
      updated: 'Updated 2025',
    },
    {
      title: 'Detection is not causation',
      body: 'Norovirus RNA is "frequently detected in stools of both infected individuals (cases) and healthy asymptomatic individuals (controls)", and shedding "may occur for at least 2-3 weeks", continuing after symptoms resolve. Rhinovirus, adenovirus and enterovirus behave the same way in the nose of a well child. Report what was detected, in which specimen, by which method; whether it explains the illness is a clinical judgement made with that information.',
      src: ['vi-cdc-noro'],
    },
    {
      title: 'Cycle threshold: why the laboratory resists reporting it',
      body: 'The Association for Molecular Pathology position: "routine use of Ct values to inform clinical decisions is not advised". Different collection devices, specimen types and extraction methods shift the value, and there is a "lack of Ct value commutability between test platforms" with no universally applicable threshold. If a Ct is released, attach an interpretive comment naming the assay and stating that it is not verified for individual patient care.',
      src: ['vi-amp-ct'],
    },
    {
      title: 'Where culture survives',
      body: 'Culture is slow and insensitive next to a NAAT, so it has three remaining jobs: a viable isolate for phenotypic antiviral susceptibility testing, strain characterisation (wild-type against vaccine strain, done by PCR genotyping on a lesion or isolate), and recovery of an agent no panel targets. CDC lists both rapid shell-vial and conventional culture as methods that yield live virus.',
      src: ['vi-cdc-flu-methods', 'vi-cdc-vzv-lab'],
    },
    {
      title: 'Influenza subtyping and the same-day referral',
      body: 'Some molecular assays distinguish influenza A from B only; others also identify seasonal A(H1N1)pdm09 and A(H3N2). An influenza A positive that is negative for both seasonal subtypes is "unsubtypeable": CDC says laboratorians "should contact their state or local public health laboratory immediately". For hospitalised patients CDC advises subtyping as soon as possible after admission, ideally within 24 h, and shipping an unsubtypeable specimen to a public health laboratory within 24 h of that result. Characterisation of any such virus belongs to a reference laboratory, not the clinical bench.',
      src: ['vi-cdc-flu-molecular', 'vi-cdc-han520'],
      updated: 'Updated 2025',
    },
    {
      title: 'Reporting a viral result',
      body: '- Name the target and the method: "Influenza A RNA detected by RT-PCR", not "flu positive".\n- Name the specimen, because sensitivity is specimen-specific.\n- State what a negative does not exclude when the specimen was late, shallow or from the wrong compartment.\n- Flag reportable results and any subtyping referral.\n- For quantitative assays give the units and the lower limit of quantification, and distinguish "not detected" from "detected below the limit of quantification".',
      src: ['vi-cdc-flu-molecular', 'vi-cdc-han520', 'vi-cdc-hiv-nat'],
      varies: true,
    },
  ],
  traps: [
    'Reading a negative rapid antigen test as "not influenza" during a busy season. At 50 to 70% sensitivity roughly a third of true cases are missed; send a molecular assay when the answer changes management.',
    'Swabbing the anterior nares and calling it a nasopharyngeal swab. The NP swab goes to the depth of the ear canal opening; a shallow swab lowers sensitivity for every downstream assay.',
    'Using a calcium alginate swab or a wooden-shafted swab for a molecular test. Both can inactivate virus and inhibit amplification.',
    'Treating a low Ct as a high viral load and a high Ct as "almost negative". Ct is not commutable between assays and no clinical threshold is validated.',
    'Repeating a NAAT to prove clearance after respiratory or enteric infection. Genome persists for weeks; the repeat answers nothing.',
    'Ordering serology for an acute respiratory illness. By the time IgG turns the illness is over, and a single titre cannot date an infection.',
    'Leaving an unsubtypeable influenza A in the stack overnight instead of calling the public health laboratory.',
  ],
};

const Q_DX: Question[] = [
  {
    id: 'virus-dx-1', topic: 'virus-dx',
    stem: 'A 4-year-old presents on day 2 of fever and cough during a week when the county reports high influenza activity. A CLIA-waived rapid antigen test on a nasal swab is negative. Antiviral treatment would be started if influenza were confirmed. What is the best next step?',
    choices: [
      'Report the result as negative for influenza and stop testing',
      'Send a nasopharyngeal specimen for RT-PCR or a rapid molecular assay',
      'Send acute and convalescent influenza serology',
      'Repeat the same antigen test on a throat swab',
      'Order viral culture on the original nasal swab',
    ],
    answer: 1,
    why: 'Rapid antigen tests have sensitivity of only about 50 to 70%, and CDC states that false negatives are common during periods of high community activity, so a negative does not exclude influenza when the result changes management. A molecular assay is the right confirmation, with rapid molecular sensitivity of 66 to 100%. Serology is useless acutely because antibody rises after the illness has resolved. Repeating the same insensitive chemistry on a throat swab does not raise sensitivity, and culture takes 3 to 10 days, long after the antiviral decision.',
    src: ['vi-cdc-flu-rapidclin', 'vi-cdc-flu-molecular'],
  },
  {
    id: 'virus-dx-2', topic: 'virus-dx',
    stem: 'A clinic sends respiratory specimens for molecular influenza testing. Which swab should the laboratory reject for a nucleic acid amplification test?',
    choices: [
      'Nylon flocked swab with a plastic shaft',
      'Dacron swab with a thin wire shaft',
      'Calcium alginate swab with a wooden shaft',
      'Polyester swab with an aluminium shaft',
      'Nasopharyngeal aspirate in viral transport medium',
    ],
    answer: 2,
    why: 'CDC instructs laboratories not to use calcium alginate swabs or swabs with wooden shafts because they may contain substances that inactivate some viruses, and those same substances inhibit amplification. Nylon, Dacron and polyester swabs on plastic, wire or aluminium shafts are all acceptable synthetic-fibre options, and a nasopharyngeal aspirate in viral transport medium is an acceptable influenza specimen that is often easier to obtain in a small child.',
    src: ['vi-cdc-covid-spec', 'vi-cdc-flu-specimen'],
  },
  {
    id: 'virus-dx-3', topic: 'virus-dx',
    stem: 'A hospitalised adult has a respiratory specimen positive for influenza A, but the assay reports negative for both seasonal A(H1N1)pdm09 and A(H3N2). What should the laboratory do?',
    choices: [
      'Report "influenza A, subtype not determined" and take no further action',
      'Repeat the assay on the same extract and report the second result',
      'Contact the state or local public health laboratory immediately and ship the specimen',
      'Culture the specimen in-house to characterise the virus',
      'Report the result as a probable false positive',
    ],
    answer: 2,
    why: 'An unsubtypeable influenza A may be a novel virus, so CDC directs laboratorians to contact their state or local public health laboratory immediately, and the 2025 health advisory asks that such specimens be shipped within 24 hours of the subtyping result. Reporting it and stopping, or dismissing it as a false positive, loses the earliest chance to detect a novel virus. Repeating the assay cannot subtype a virus the assay has no target for, and characterising a possible novel influenza virus is reference-laboratory work.',
    src: ['vi-cdc-flu-molecular', 'vi-cdc-han520'],
  },
  {
    id: 'virus-dx-4', topic: 'virus-dx',
    stem: 'An adult with new cough and sore throat has a negative at-home SARS-CoV-2 antigen test. According to FDA, what should they be told?',
    choices: [
      'Test again 48 hours later, for at least two tests in total',
      'Test again in 24 hours, for at least four tests in total',
      'One negative test excludes infection if symptoms are mild',
      'Only a molecular test may be used once symptoms have begun',
      'Test again after 7 days if symptoms persist',
    ],
    answer: 0,
    why: 'FDA advises that a symptomatic person with a negative at-home antigen test should test again 48 hours after the first negative, for a total of at least two tests; an asymptomatic person needs a third test 48 hours after the second negative. The interval is 48 hours, not 24, and there is no four-test or 7-day rule. A single negative antigen result does not rule out infection, and antigen tests remain usable in symptomatic people, which is where they perform best.',
    src: ['vi-fda-athome'],
  },
  {
    id: 'virus-dx-5', topic: 'virus-dx',
    stem: 'A clinician asks the laboratory to release the cycle threshold from a SARS-CoV-2 RT-PCR so it can be compared with a value from another hospital. What is the correct response?',
    choices: [
      'Release it; a Ct below 25 confirms high infectivity',
      'Release it and convert it to copies/mL using a published formula',
      'Ct values are not comparable between platforms and routine use for clinical decisions is not advised',
      'Release it only for immunocompromised patients',
      'Refuse all quantitative reporting of viral nucleic acid',
    ],
    answer: 2,
    why: 'The Association for Molecular Pathology states that routine use of Ct values to inform clinical decisions is not advised, and documents a lack of commutability between test platforms with no universally applicable threshold, so a Ct from one hospital cannot be set beside another. Conversion to copies/mL needs a standard curve run with calibrators on that assay, not a published formula, and no validated Ct cut-off for infectivity exists. Immunocompromised status does not change the measurement. Properly calibrated quantitative assays, such as viral loads in IU/mL, are a different matter and are reported routinely.',
    src: ['vi-amp-ct'],
  },
  {
    id: 'virus-dx-6', topic: 'virus-dx',
    stem: 'A 3-month-old treated for RSV bronchiolitis three weeks ago is readmitted with fever. A respiratory panel again detects RSV. How should this be interpreted?',
    choices: [
      'A second, reinfecting strain of RSV must be present',
      'The panel is falsely positive because the antigen cross-reacts',
      'Prolonged shedding is common in infants and the result may not explain the fever',
      'RSV detection after 14 days proves treatment failure',
      'The specimen was almost certainly contaminated in the laboratory',
    ],
    answer: 2,
    why: 'CDC states that some infants and immunocompromised people continue to shed RSV for four weeks or longer, after symptoms have stopped, so a positive NAAT three weeks later is most likely residual shedding and the fever still needs its own explanation. A reinfecting strain cannot be inferred from a detection result. The panel is a nucleic acid test, not an antigen test, so antigen cross-reactivity is not the mechanism, and laboratory contamination is a diagnosis of exclusion that controls would usually expose.',
    src: ['vi-cdc-rsv-spread', 'vi-cdc-rsv-dx'],
  },
  {
    id: 'virus-dx-7', topic: 'virus-dx',
    stem: 'Which laboratory task still requires viral culture rather than a nucleic acid amplification test?',
    choices: [
      'Diagnosing influenza within 4 h of specimen receipt',
      'Obtaining a viable isolate for phenotypic antiviral susceptibility testing',
      'Detecting virus in a specimen collected late in illness',
      'Quantifying viral load in plasma',
      'Screening a multiplex respiratory panel',
    ],
    answer: 1,
    why: 'Culture is the only method that yields live virus, which is what phenotypic antiviral susceptibility testing needs; CDC lists both rapid shell-vial and conventional culture as methods that yield live virus. For speed, detection late in illness and quantification, culture is worse on every axis: conventional culture takes 3 to 10 days, it is less sensitive than a NAAT, and it is not quantitative. Multiplex panels are molecular by design.',
    src: ['vi-cdc-flu-methods', 'vi-cdc-vzv-lab'],
  },
  {
    id: 'virus-dx-8', topic: 'virus-dx',
    stem: 'A collector obtains a nasopharyngeal swab for influenza RT-PCR. Which technique is correct?',
    choices: [
      'Insert about one inch until resistance is felt at the turbinates',
      'Swab the posterior pharynx behind the tonsillar pillars',
      'Insert to the depth of the nostril-to-outer-ear distance, hold several seconds, withdraw while rotating',
      'Swab both anterior nares for 5 seconds each',
      'Collect only after the fifth day of illness for the highest yield',
    ],
    answer: 2,
    why: 'CDC describes the nasopharyngeal technique as inserting the swab to a depth equal to the distance from the nostrils to the outer opening of the ear, leaving it in place several seconds to absorb secretions, then withdrawing while rotating. Insertion of less than one inch to the turbinates describes a deep nasal or mid-turbinate swab, a different specimen, and anterior nares swabbing is shallower still. The posterior pharynx is an oropharyngeal swab. Yield is highest within four days of onset, not after the fifth day.',
    src: ['vi-cdc-flu-specimen', 'vi-cdc-covid-spec'],
  },
  {
    id: 'virus-dx-9', topic: 'virus-dx',
    stem: 'A stool from a child with 2 days of vomiting is positive for norovirus RNA by RT-PCR. The ward asks whether a negative repeat test can clear the child from contact precautions. What should the laboratory advise?',
    choices: [
      'Repeat testing is a reliable clearance test once vomiting stops',
      'Shedding can last at least 2 to 3 weeks after symptoms resolve, so a repeat does not establish clearance',
      'An antigen enzyme immunoassay should be used for clearance instead',
      'Electron microscopy should confirm that virions are no longer intact',
      'Clearance requires two negative RT-PCR results 24 hours apart',
    ],
    answer: 1,
    why: 'CDC states that norovirus shedding may occur for at least 2 to 3 weeks and may continue after symptoms resolve, so a repeat RT-PCR tests shedding rather than infectivity and cannot serve as a clearance test; precautions are lifted on clinical grounds. Substituting a less sensitive antigen immunoassay would only produce an earlier negative without meaning, and electron microscopy is not a routine method and says nothing about infectivity. A two-negative rule has no basis for this virus.',
    src: ['vi-cdc-noro'],
  },
];

const F_DX: Flashcard[] = [
  { id: 'fc-virus-dx-1', topic: 'virus-dx', front: 'Sensitivity and specificity of rapid influenza antigen tests', back: 'Sensitivity approximately 50 to 70%; specificity approximately 95 to 99% against RT-PCR or culture. A positive is usually true; a negative is weak.' },
  { id: 'fc-virus-dx-2', topic: 'virus-dx', front: 'Reported sensitivity range of rapid molecular influenza assays', back: '66 to 100%, slightly below laboratory RT-PCR and well above antigen tests. Results in 15 to 30 min.' },
  { id: 'fc-virus-dx-3', topic: 'virus-dx', front: 'Define window period', back: 'The interval between infection and the first detectable result for one marker. Each marker (NAAT, antigen, antibody) has its own window for the same virus.' },
  { id: 'fc-virus-dx-4', topic: 'virus-dx', front: 'Analytical versus clinical sensitivity', back: 'Analytical = the smallest amount of target detected (limit of detection, copies/mL). Clinical = the proportion of truly infected patients called positive in a defined population. Clinical is always lower.' },
  { id: 'fc-virus-dx-5', topic: 'virus-dx', front: 'Which swabs must never be used for a molecular viral test', back: 'Calcium alginate swabs and swabs with wooden shafts: they may contain substances that inactivate viruses and inhibit amplification. Use synthetic fibre on a thin plastic or wire shaft.' },
  { id: 'fc-virus-dx-6', topic: 'virus-dx', front: 'Nasopharyngeal swab depth', back: 'Equal to the distance from the nostril to the outer opening of the ear. Hold several seconds, withdraw while rotating. A deep nasal (mid-turbinate) swab goes less than one inch.' },
  { id: 'fc-virus-dx-7', topic: 'virus-dx', front: 'Best window for collecting a respiratory specimen for influenza', back: 'Within 4 days of illness onset. Store at 2 to 8 degrees C; freeze at -70 degrees C if testing is delayed beyond 3 to 4 days.' },
  { id: 'fc-virus-dx-8', topic: 'virus-dx', front: 'Turnaround: antigen, rapid molecular, RT-PCR, shell vial, conventional culture', back: 'Under 15 min; 15 to 30 min; 1 to 8 h; 1 to 3 days; 3 to 10 days.' },
  { id: 'fc-virus-dx-9', topic: 'virus-dx', front: 'FDA repeat-testing rule for at-home SARS-CoV-2 antigen tests', back: 'Symptomatic: retest 48 h after a negative, at least 2 tests. Asymptomatic: a third test 48 h after the second negative, at least 3 tests.' },
  { id: 'fc-virus-dx-10', topic: 'virus-dx', front: 'Why is a cycle threshold not a viral load', back: 'It is the cycle at which fluorescence crosses the threshold on one assay and one specimen. Not commutable between platforms, no validated clinical cut-off; routine use for clinical decisions is not advised.' },
  { id: 'fc-virus-dx-11', topic: 'virus-dx', front: 'Three remaining jobs for viral culture', back: 'A viable isolate for phenotypic antiviral susceptibility testing, strain characterisation, and recovery of an agent no molecular panel targets.' },
  { id: 'fc-virus-dx-12', topic: 'virus-dx', front: 'How long do infants shed RSV', back: 'Usually contagious 3 to 8 days, but some infants and immunocompromised people shed for 4 weeks or longer, after symptoms stop.' },
];

const C_DX: CaseFile[] = [
  {
    id: 'case-virus-dx-1', topic: 'virus-dx',
    title: 'Day 5 of fever in a 2-year-old',
    setting: 'A 2-year-old attends the emergency department on day 5 of fever, cough and coryza. An older sibling had influenza last week. Community influenza activity is high. The family asks whether antivirals are indicated.',
    steps: [
      {
        prompt: 'Triage has already sent an anterior nares swab for a CLIA-waived antigen test, which is negative. What do you do first?',
        data: [
          { label: 'Day of illness', value: '5' },
          { label: 'Temperature', value: '39.1 degrees C', flag: 'high' },
          { label: 'Antigen test (anterior nares)', value: 'Negative' },
          { label: 'Community influenza activity', value: 'High' },
        ],
        choices: [
          { text: 'Collect a nasopharyngeal swab in viral transport medium for a molecular assay', correct: true, feedback: 'Right. The antigen test is 50 to 70% sensitive and the specimen was shallow; a nasopharyngeal swab for a molecular assay is the specimen and method that can still answer the question.' },
          { text: 'Accept the negative result and look for another cause', feedback: 'Premature. CDC warns that false negatives are common during high community activity, and this specimen was anterior nares, not nasopharyngeal.' },
          { text: 'Send acute influenza serology', feedback: 'No. Antibody rises after the illness; serology cannot guide treatment today.' },
          { text: 'Repeat the antigen test on a throat swab', feedback: 'Repeating the same insensitive chemistry on a less suitable specimen does not raise sensitivity.' },
        ],
      },
      {
        prompt: 'The collector asks which swab to use.',
        choices: [
          { text: 'A calcium alginate swab, because it absorbs more secretion', feedback: 'No. Calcium alginate may inactivate virus and inhibit amplification; CDC forbids it for these tests.' },
          { text: 'A cotton-tipped swab with a wooden shaft from the suture trolley', feedback: 'No. Wooden shafts may release substances that inactivate virus and inhibit amplification.' },
          { text: 'A nylon flocked swab with a thin plastic shaft, into viral transport medium', correct: true, feedback: 'Correct. Synthetic fibre on a thin plastic or wire shaft is the specified material.' },
          { text: 'Any swab, since extraction removes inhibitors', feedback: 'Extraction does not reliably remove inhibitors, and virus inactivated on the swab is never recovered.' },
        ],
      },
      {
        prompt: 'The rapid molecular assay reports influenza A detected but negative for A(H1N1)pdm09 and A(H3N2). The assay includes both seasonal subtypes.',
        data: [
          { label: 'Influenza A', value: 'Detected' },
          { label: 'A(H1N1)pdm09', value: 'Not detected' },
          { label: 'A(H3N2)', value: 'Not detected' },
        ],
        choices: [
          { text: 'Report "influenza A detected, subtype not determined" and close the case', feedback: 'This loses the alert. An influenza A negative for both seasonal subtypes may be a novel virus.' },
          { text: 'Contact the state or local public health laboratory immediately and arrange shipment', correct: true, feedback: 'Correct. CDC directs immediate contact with the public health laboratory, and the 2025 advisory asks for shipment within 24 hours of the subtyping result.' },
          { text: 'Set up in-house culture to characterise the isolate', feedback: 'No. Characterisation of a possible novel influenza virus belongs to a reference laboratory.' },
          { text: 'Call the result a false positive and repeat the extraction', feedback: 'A false-positive call needs evidence, and repeating extraction cannot subtype a virus the assay has no target for.' },
        ],
      },
      {
        prompt: 'The public health laboratory confirms seasonal influenza A(H3N2). The ward now asks for a repeat swab in 5 days to confirm clearance before nursery.',
        choices: [
          { text: 'Send the repeat swab; a negative result documents clearance', feedback: 'No. Genome persists after symptoms; a repeat NAAT tests shedding, not infectivity.' },
          { text: 'Decline the repeat and explain that detection outlasts illness, so a repeat answers nothing', correct: true, feedback: 'Correct. Return-to-care decisions are clinical; repeat molecular testing has no clearance role here.' },
          { text: 'Send an antigen test instead, because it turns negative sooner', feedback: 'Using a less sensitive test to manufacture an earlier negative is not a clearance strategy.' },
          { text: 'Send both an antigen test and a NAAT and act on the antigen result', feedback: 'Choosing which result to believe in advance is not testing; it is pre-selecting an answer.' },
        ],
      },
      {
        prompt: 'What should the final report say?',
        choices: [
          { text: '"Flu positive"', feedback: 'Too thin. The report must name the target, the method and the specimen.' },
          { text: '"Influenza A RNA detected by rapid molecular assay, nasopharyngeal swab; subtyping referred to the public health laboratory; anterior nares antigen test negative the same day"', correct: true, feedback: 'Correct. Target, method, specimen, referral and the discrepant earlier result are all on the record.' },
          { text: '"Influenza A detected, cycle threshold 24, consistent with high infectivity"', feedback: 'No validated Ct threshold for infectivity exists, and Ct is not comparable between assays.' },
          { text: '"Influenza A detected; patient non-infectious after 5 days"', feedback: 'The laboratory cannot certify infectivity from a detection result.' },
        ],
      },
    ],
    takeaway: 'A negative antigen test on a shallow specimen during a busy season is close to uninformative. Fix the specimen, change the method, and treat an unsubtypeable influenza A as a same-day call to the public health laboratory.',
    src: ['vi-cdc-flu-rapidclin', 'vi-cdc-flu-specimen', 'vi-cdc-flu-molecular', 'vi-cdc-han520', 'vi-cdc-covid-spec'],
  },
  {
    id: 'case-virus-dx-2', topic: 'virus-dx',
    title: 'A detected virus that is not the answer',
    setting: 'A 7-month-old is admitted with fever to 39.4 degrees C and poor feeding, 18 days after discharge for RSV bronchiolitis. A nasopharyngeal multiplex panel is sent from the emergency department before any other work-up.',
    steps: [
      {
        prompt: 'The panel reports RSV detected and rhinovirus/enterovirus detected. The team wants to stop the sepsis work-up.',
        data: [
          { label: 'Age', value: '7 months' },
          { label: 'Temperature', value: '39.4 degrees C', flag: 'high' },
          { label: 'Days since RSV admission', value: '18' },
          { label: 'RSV (NAAT)', value: 'Detected' },
          { label: 'Rhinovirus/enterovirus (NAAT)', value: 'Detected' },
        ],
        choices: [
          { text: 'Agree: two viruses explain the fever', feedback: 'No. Infants shed RSV for 4 weeks or longer after symptoms stop, and rhinovirus is often detected in well children.' },
          { text: 'Say that both results may be shedding or incidental and do not close the febrile work-up', correct: true, feedback: 'Correct. Detection is detection; whether either virus explains today\u2019s illness is a separate question.' },
          { text: 'Ask for cycle threshold values to decide which virus is active', feedback: 'Ct is not commutable between targets or platforms and has no validated clinical cut-off.' },
          { text: 'Repeat the panel on a fresh swab to confirm', feedback: 'A confirmed detection does not become more explanatory on repetition.' },
        ],
      },
      {
        prompt: 'Which statement about this RSV result is defensible?',
        choices: [
          { text: 'It proves reinfection with a second RSV strain', feedback: 'Strain cannot be inferred from a detection result.' },
          { text: 'It proves the first infection was never treated adequately', feedback: 'RSV bronchiolitis has no antiviral cure to fail; prolonged shedding is expected.' },
          { text: 'It fits shedding that continues 4 weeks or longer in some infants', correct: true, feedback: 'Correct, and that is CDC\u2019s own wording for infants and immunocompromised people.' },
          { text: 'It is almost certainly laboratory contamination', feedback: 'Contamination is a diagnosis of exclusion and the controls do not suggest it.' },
        ],
      },
      {
        prompt: 'Blood and urine cultures are sent. The resident asks whether urine should also go for "viral culture, all viruses".',
        choices: [
          { text: 'Yes, culture is the broadest method available', feedback: 'Culture is slower and less sensitive than molecular methods and will not answer this question.' },
          { text: 'No; culture is reserved for a viable isolate, strain characterisation or an agent no panel targets', correct: true, feedback: 'Correct. Those are its three remaining jobs, and conventional culture takes 3 to 10 days.' },
          { text: 'Yes, as a cheap screen before molecular testing', feedback: 'It is neither cheap in labour nor sensitive, and the turnaround is days.' },
          { text: 'Only if the panel is negative', feedback: 'A negative panel is a reason to reconsider the specimen and the differential, not to default to culture.' },
        ],
      },
      {
        prompt: 'Blood culture grows a Gram-negative rod at 14 h and urine grows more than 100,000 CFU/mL of the same organism. How should the viral result now be reported?',
        data: [
          { label: 'Blood culture', value: 'Gram-negative rod at 14 h', flag: 'high' },
          { label: 'Urine culture', value: 'More than 100,000 CFU/mL', flag: 'high' },
        ],
        choices: [
          { text: 'Retract the viral panel result as a false positive', feedback: 'The detections were real. They were simply not the cause.' },
          { text: 'Report both, stating that viral detection does not exclude a concurrent bacterial infection', correct: true, feedback: 'Correct. Both results stand; the interpretive comment stops the panel being read as an exclusion.' },
          { text: 'Report only the bacterial result to avoid confusion', feedback: 'Suppressing a true result removes information the next clinician needs.' },
          { text: 'Report the viral result with a cycle threshold to show it was weak', feedback: 'Ct cannot be used that way, and the bacterial result already settles the question.' },
        ],
      },
    ],
    takeaway: 'A respiratory panel answers "what nucleic acid is present", never "what is making this infant ill". Weeks past bronchiolitis a positive RSV is usually shedding, and it never rules out bacteraemia.',
    src: ['vi-cdc-rsv-spread', 'vi-cdc-rsv-dx', 'vi-amp-ct', 'vi-cdc-noro', 'vi-cdc-flu-methods'],
  },
];

/* ══════════════════ assembled ══════════════════ */

export const DOMAIN: Domain = {
  sources: SOURCES,
  topics: [T_DX],
  questions: [...Q_DX],
  flashcards: [...F_DX],
  cases: [...C_DX],
  notConfirmed: NOT_CONFIRMED,
};
