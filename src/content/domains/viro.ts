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
  { id: 'vi-cdc-pinkbook-hbv', label: 'CDC Epidemiology and Prevention of Vaccine-Preventable Diseases (Pink Book), Chapter 10: Hepatitis B', year: 2025, url: 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-10-hepatitis-b.html' },
  { id: 'vi-cdc-pinkbook-flu', label: 'CDC Epidemiology and Prevention of Vaccine-Preventable Diseases (Pink Book), Chapter 12: Influenza', year: 2025, url: 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-12-influenza.html' },
  { id: 'vi-svec-2015', label: 'Svec D and others. How good is a PCR efficiency estimate: recommendations for precise and robust qPCR efficiency assessments. Biomol Detect Quantif 2015;3:9-16', year: 2015, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4822216' },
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
  'CDC hepatitis B pages read give no HBsAg-negative with IgM anti-HBc-positive row and never use the phrase "window period", and the Pink Book chapter does not describe the interval between HBsAg clearing and anti-HBs appearing. The app reads that state from the markers themselves and labels it as not a CDC-named category.',
  'The hepatitis B panel tool treats an HBV DNA above 200,000 IU/mL as a marker of high replication. That figure is widely used for perinatal transmission risk but was not confirmed in primary text for this build, so the tool gives it as a direction of travel and never as a guideline threshold.',
  'Heparin inhibition of nucleic acid amplification is standard laboratory practice and is taught here as a reason to use EDTA plasma, but no primary source read states it for the HIV, HBV or CMV viral load assays named in this domain.',
  'The detection floors drawn on the shedding curves (nucleic acid, antigen and culture) and the load axis of those curves are illustrative. The peak days and the duration of detectable shedding come from CDC text; no primary source read gives a copies/mL curve against day of illness.',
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
      body: 'Norovirus RNA is "frequently detected in stools of both infected individuals (cases) and healthy asymptomatic individuals (controls)", and shedding "may occur for at least 2-3 weeks", continuing after symptoms resolve. Rhinovirus, adenovirus and enterovirus behave the same way in the nose of a well child. Influenza gives the same trap from the other end: the incubation period is usually 2 days (range 1 to 4), virus is shed for 5 to 10 days with a peak 1 to 3 days after onset, adults transmit from the day before onset to about 5 to 7 days after, and children transmit for 10 or more days, so a positive on day 12 in a child says shedding, not necessarily the fever of today. Report what was detected, in which specimen, by which method; whether it explains the illness is a clinical judgement made with that information.',
      src: ['vi-cdc-noro', 'vi-cdc-pinkbook-flu'],
    },
    {
      title: 'Cycle threshold: why the laboratory resists reporting it',
      body: 'The Association for Molecular Pathology position: "routine use of Ct values to inform clinical decisions is not advised". Different collection devices, specimen types and extraction methods shift the value, and there is a "lack of Ct value commutability between test platforms" with no universally applicable threshold. The arithmetic behind it is simple and is exactly why the number travels badly: on a 10-fold dilution series the slope is -3.33 when efficiency is 100%, so one log10 of template costs about 3.3 cycles, and efficiency is recovered as E = 10^(-1/slope) - 1. An assay should amplify with at least 90% efficiency; an estimate above 100% usually means inhibition or a baseline-subtraction error, and two assays with different efficiencies give different Ct values for the same specimen. If a Ct is released, attach an interpretive comment naming the assay and stating that it is not verified for individual patient care.',
      src: ['vi-amp-ct', 'vi-svec-2015'],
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
      'Report the result as negative for influenza and stop testing for respiratory viruses',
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
      'Polyester swab with an aluminium shaft',
      'Nasopharyngeal aspirate in viral transport medium',
      'Nylon flocked swab with a plastic shaft',
      'Dacron swab with a thin wire shaft',
      'Calcium alginate swab with a wooden shaft',
    ],
    answer: 4,
    why: 'CDC instructs laboratories not to use calcium alginate swabs or swabs with wooden shafts because they may contain substances that inactivate some viruses, and those same substances inhibit amplification. Nylon, Dacron and polyester swabs on plastic, wire or aluminium shafts are all acceptable synthetic-fibre options, and a nasopharyngeal aspirate in viral transport medium is an acceptable influenza specimen that is often easier to obtain in a small child.',
    src: ['vi-cdc-covid-spec', 'vi-cdc-flu-specimen'],
  },
  {
    id: 'virus-dx-3', topic: 'virus-dx',
    stem: 'A hospitalised adult has a respiratory specimen positive for influenza A, but the assay reports negative for both seasonal A(H1N1)pdm09 and A(H3N2). What should the laboratory do?',
    choices: [
      'Report "influenza A, subtype not determined" and take no further action beyond the routine seasonal report',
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
      'Only a laboratory molecular test may be used once symptoms have begun, so stop home testing',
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
      'Refuse all quantitative reporting of viral nucleic acid',
      'Release it; a Ct below 25 confirms high infectivity',
      'Release it and convert it to copies/mL using a published formula',
      'Ct values are not comparable between platforms and routine use for clinical decisions is not advised',
      'Release it only for immunocompromised patients',
    ],
    answer: 3,
    why: 'The Association for Molecular Pathology states that routine use of Ct values to inform clinical decisions is not advised, and documents a lack of commutability between test platforms with no universally applicable threshold, so a Ct from one hospital cannot be set beside another. Conversion to copies/mL needs a standard curve run with calibrators on that assay, not a published formula, and no validated Ct cut-off for infectivity exists. Immunocompromised status does not change the measurement. Properly calibrated quantitative assays, such as viral loads in IU/mL, are a different matter and are reported routinely.',
    src: ['vi-amp-ct'],
  },
  {
    id: 'virus-dx-6', topic: 'virus-dx',
    stem: 'A 3-month-old treated for RSV bronchiolitis three weeks ago is readmitted with fever. A respiratory panel again detects RSV. How should this be interpreted?',
    choices: [
      'A second, reinfecting strain of RSV must be present',
      'The multiplex panel is falsely positive because the RSV target cross-reacts with another virus',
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
      'Detecting virus in a specimen collected late in illness, once amplification has turned negative',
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
      'Swab both anterior nares for 5 seconds each',
      'Collect only after the fifth day of illness for the highest yield',
      'Insert about one inch until resistance is felt at the turbinates',
      'Swab the posterior pharynx behind the tonsillar pillars',
      'Insert to the depth of the nostril-to-outer-ear distance, hold several seconds, withdraw while rotating',
    ],
    answer: 4,
    why: 'CDC describes the nasopharyngeal technique as inserting the swab to a depth equal to the distance from the nostrils to the outer opening of the ear, leaving it in place several seconds to absorb secretions, then withdrawing while rotating. Insertion of less than one inch to the turbinates describes a deep nasal or mid-turbinate swab, a different specimen, and anterior nares swabbing is shallower still. The posterior pharynx is an oropharyngeal swab. Yield is highest within four days of onset, not after the fifth day.',
    src: ['vi-cdc-flu-specimen', 'vi-cdc-covid-spec'],
  },
  {
    id: 'virus-dx-9', topic: 'virus-dx',
    stem: 'A stool from a child with 2 days of vomiting is positive for norovirus RNA by RT-PCR. The ward asks whether a negative repeat test can clear the child from contact precautions. What should the laboratory advise?',
    choices: [
      'Electron microscopy should confirm that virions are no longer intact',
      'Clearance requires two negative RT-PCR results 24 hours apart',
      'Repeat testing is a reliable clearance test once vomiting stops',
      'Shedding can last at least 2 to 3 weeks after symptoms resolve, so a repeat does not establish clearance',
      'An antigen enzyme immunoassay should be used for clearance instead',
    ],
    answer: 3,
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

const T_BB: Topic = {
  id: 'bloodborne',
  name: 'HIV and hepatitis testing',
  short: 'HIV/hep',
  pillar: 'virus',
  hue: 185,
  icon: 'Dna',
  oneLiner: 'Each bloodborne virus has an algorithm, not a test: a screen, a supplemental step that names the virus, and a nucleic acid test that settles the early cases.',
  bigIdeas: [
    'A reactive screen is never a diagnosis. The HIV algorithm has three steps and each one answers a different question: is there a marker, which virus is it, and is this early infection or a false positive.',
    'Serology dates an infection; nucleic acid testing finds it. In the first weeks only the nucleic acid test is positive, and in an infant under 18 months serology is positive for the wrong reason.',
    'Hepatitis B is read as a pattern across six markers, not marker by marker. The same anti-HBc means five different things depending on what sits beside it.',
    'A hepatitis C antibody is a lifetime scar. Only RNA says whether the virus is there today, which is why the laboratory reflexes automatically.',
    'Quantitative loads are reported in international units against a WHO standard because copies/mL from two assays are not the same number.',
    'Perinatal testing has fixed ages. Test too early and maternal antibody or maternal virus answers for the infant; test too late and treatment is delayed.',
  ],
  tools: ['hiv-algorithm', 'hbv-panel', 'hcv-reflex', 'load-plot'],
  facts: [
    {
      title: 'Definitions: the vocabulary of a bloodborne virus panel',
      body: '- Antigen/antibody combination immunoassay: one assay that detects HIV-1 and HIV-2 antibody plus HIV-1 p24 antigen, so it turns positive before antibody alone.\n- Supplemental differentiation assay: the second step, which separates HIV-1 antibody from HIV-2 antibody rather than simply confirming the screen.\n- Window period: the interval between infection and the first detectable result for that marker.\n- Viral load: a quantitative nucleic acid result in copies/mL or international units per millilitre, with a stated lower limit of quantification (LLOQ).\n- Sustained virological response: no detectable hepatitis C RNA 12 weeks after treatment ends, which is cure.\n- Occult hepatitis B: detectable HBV DNA with a negative HBsAg.\n- Seroreversion: loss of a previously positive antibody, which in an exposed infant means maternal antibody has cleared.',
      src: ['vi-cdc-hiv-algo', 'vi-cdc-hiv-window', 'vi-cdc-hbv-dx', 'vi-cdc-hcv-care'],
    },
    {
      title: 'The HIV laboratory algorithm, step by step',
      body: '1. Initial test: an FDA-approved antigen/antibody combination immunoassay for HIV-1 and HIV-2 antibody and HIV-1 p24 antigen. Nonreactive ends the testing unless an exposure falls inside the window period.\n2. Reactive: an HIV-1/HIV-2 antibody differentiation immunoassay, read as HIV-1 antibody, HIV-2 antibody, both ("undifferentiated") or negative.\n3. Differentiation negative or indeterminate: an HIV-1 nucleic acid test. Positive means acute HIV-1 infection. Negative means the initial immunoassay was a false positive.\nThe differentiation step is not a confirmation of the screen; it names which virus the antibody is against, which matters because HIV-2 does not respond to all antiretroviral classes.\nThe HIV-1 Western blot and indirect immunofluorescence assay "are no longer part of the recommended algorithm": they are negative or indeterminate during early infection, when the antigen/antibody screen is already reactive, and HIV-2 infections are "misclassified as HIV-1 by the HIV-1 Western blot". An indeterminate Western blot generated months of repeat serology that a nucleic acid test answers in a day.',
      src: ['vi-cdc-hiv-algo'],
    },
    {
      title: 'Window periods by test type',
      body: '- Nucleic acid test: detects HIV 10 to 33 days after exposure.\n- Laboratory antigen/antibody test on venous blood: 18 to 45 days.\n- Rapid antigen/antibody test on a finger-stick: 18 to 90 days.\n- Antibody-only tests, including most self-tests: 23 to 90 days.\nA finger-stick carries less plasma antigen than a venous draw, which is why the same chemistry has a longer window. After a recent high-risk exposure a negative rapid test is repeated at the far edge of its window.',
      src: ['vi-cdc-hiv-window'],
    },
    {
      title: 'Which nucleic acid test may be used for diagnosis',
      body: 'The third step may be any FDA-approved nucleic acid test carrying a diagnostic claim. Quantitative viral load assays "are not approved by the FDA for diagnosis unless the test has a dual claim". A diagnostic result is reported as reactive or not detected, not as a number, and a result below the limit of quantification is still reported as reactive. Quantitative values are valid on plasma only.',
      src: ['vi-cdc-hiv-nat'],
      updated: 'Updated 2023',
    },
    {
      title: 'Infants under 18 months: nucleic acid testing, never serology',
      body: 'Maternal IgG crosses the placenta, so "antibody tests should not be used for HIV diagnosis in infants and children aged <18 months": a positive antibody in an exposed infant may be the parent\u2019s. Plasma HIV RNA and HIV DNA nucleic acid tests are generally equally recommended; DNA may be more sensitive while the infant is taking antiretroviral drugs, which suppress plasma RNA.',
      src: ['vi-hhs-peds-hiv'],
    },
    {
      title: 'The infant HIV testing schedule',
      body: '- Low risk (sustained maternal viral suppression below 50 copies/mL from 20 weeks of gestation through delivery): nucleic acid test at 14 to 21 days, at 1 to 2 months, and at 4 to 6 months.\n- High risk: add a test at birth, and an extra test 2 to 6 weeks after infant antiretroviral drugs are stopped.\n- Definitive exclusion in a non-breastfed infant: two or more negative nucleic acid tests, one at age 1 month or older and one at age 4 months or older.\nA cord-blood specimen is not used: it can be contaminated with maternal blood.',
      src: ['vi-hhs-peds-hiv'],
    },
    {
      title: 'Monitoring and resistance testing in HIV',
      body: 'Viral load on treatment is "typically measured every 3-6 months" and may extend to 6-month intervals after more than a year of suppression with stable immunology; CD4 monitoring becomes optional once CD4 is at or above 300 cells/mm3. Virologic failure is "the inability to achieve or maintain viral suppression at an HIV RNA level <200 copies/mL". Commercial assays quantify to as low as 20 copies/mL. Baseline genotypic resistance testing covers the reverse transcriptase and protease genes; the integrase gene is added when transmitted integrase-inhibitor resistance is suspected. Between 201 and 500 copies/mL a genotype "may not be successful but should still be considered".',
      src: ['vi-hhs-adult-arv'],
      varies: true,
    },
    {
      title: 'Hepatitis B: the panel read as a pattern',
      body: '- HBsAg+, total anti-HBc+, IgM anti-HBc+, anti-HBs-: acute infection.\n- HBsAg+, total anti-HBc+, IgM anti-HBc-, anti-HBs-: chronic infection.\n- HBsAg-, total anti-HBc+, anti-HBs+: resolved infection.\n- Anti-HBs+ alone, no anti-HBc: immune from vaccination, if the series is documented.\n- All three negative: susceptible.\nIgM anti-HBc "indicates recent infection with HBV (within less than 6 months)", but it "also might be positive in persons with chronic infection during severe HBV infection flares or reactivation", so IgM alone does not prove an acute infection.',
      src: ['vi-cdc-hbv-dx'],
    },
    {
      title: 'Isolated total anti-HBc: five readings',
      body: 'HBsAg negative, total anti-HBc positive, anti-HBs negative has five interpretations and each has a different action:\n- resolved infection whose anti-HBs has waned (counsel about reactivation risk);\n- occult infection (link to care; HBV DNA is detectable);\n- passive transfer of anti-HBc to an infant born to an HBsAg-positive gestational parent (no action);\n- a false positive, so the person is susceptible (offer vaccine);\n- "a mutant HBsAg strain that is not detectable by laboratory assay" (link to care).\nHBV DNA, not more serology, separates them.',
      src: ['vi-cdc-hbv-dx'],
    },
    {
      title: 'HBeAg, anti-HBe and HBV DNA: the infectivity markers',
      body: '"The presence of HBeAg correlates with viral replication, high viral levels of HBV DNA, and high infectivity", and anti-HBe "correlates with a reduction of replicating virus and lower infectivity", although reversion to HBeAg positivity can occur. HBV DNA assays monitor treatment response, assess the likelihood of perinatal transmission, and detect occult infection in HBsAg-negative people. Quantitative HBsAg is used in specialist practice to characterise the phase of chronic infection; no decision threshold for it was found in primary text.',
      src: ['vi-cdc-pinkbook-hbv', 'vi-cdc-hbv-dx'],
    },
    {
      title: 'Hepatitis B screening and perinatal testing',
      body: 'Screen every adult aged 18 years or older at least once with a triple panel: HBsAg, anti-HBs and total anti-HBc. Test for HBsAg at the first prenatal visit in every pregnancy. An infant born to an HBsAg-positive parent is tested for HBsAg and anti-HBs at 9 to 12 months of age, or 1 to 2 months after the vaccine series if it was delayed. Anti-HBc is not part of that infant test, because passively transferred maternal anti-HBc persists and would be read as infection.\nAge at infection decides the outcome, which is why a parental HBsAg result is a delivery-room number: up to 90% of infections acquired at birth or in infancy become chronic, 30 to 50% of those acquired between ages 1 and 5 years, and about 5% of adult infections. Before prophylaxis about 85% of infants born to HBeAg-positive parents acquired HBV against about 30% of those born to HBeAg-negative parents; with hepatitis B vaccine and immune globulin at birth, 0.7 to 1.1% of exposed infants became infected.',
      src: ['vi-cdc-hbv-dx', 'vi-cdc-hbv-pvst', 'vi-cdc-sti-2021', 'vi-cdc-pinkbook-hbv'],
      updated: 'Updated 2023',
    },
    {
      title: 'Hepatitis C: antibody with reflex RNA',
      body: 'Testing starts with anti-HCV and the laboratory reflexes automatically to a nucleic acid test for HCV RNA on the same specimen. A reactive antibody alone cannot separate current infection, resolved past infection and biological false positivity. HCV RNA appears about 1 to 2 weeks after exposure; antibody takes about 8 to 11 weeks, so in very early infection RNA is positive while antibody is still negative. Cure is a sustained virological response: no detectable HCV RNA 12 weeks after treatment ends. Genotype still matters where a genotype-specific regimen or a resistance question arises; pangenotypic treatment has made it optional in most cases.',
      src: ['vi-cdc-hcv-dx', 'vi-cdc-hcv-care'],
      varies: true,
    },
    {
      title: 'Hepatitis C in a perinatally exposed child',
      body: '- Age 2 to 6 months: a nucleic acid test for HCV RNA. This replaced waiting for antibody at 18 months.\n- Age 7 to 17 months, never tested: a nucleic acid test for HCV RNA.\n- Age 18 months or older: anti-HCV with reflex to a nucleic acid test, because maternal antibody has cleared.\nA positive child is retested with a nucleic acid test before treatment, which can begin as early as age 3 years. Perinatal exposure is itself found by screening in every pregnancy, except where prevalence is below 0.1%.',
      src: ['vi-cdc-hcv-peds', 'vi-cdc-sti-2021'],
      updated: 'Updated 2023',
    },
    {
      title: 'Hepatitis A, D and E in one line each',
      body: '- Hepatitis A: IgM anti-HAV diagnoses acute infection; total or IgG anti-HAV means past infection or vaccination. A positive IgM in a person without symptoms may be a false positive or a cross-reaction, so it is not a screening test.\n- Hepatitis D: anti-HDV with reflex HDV RNA, and only in a person who is HBsAg positive, because hepatitis D needs the hepatitis B surface antigen to assemble.\n- Hepatitis E: IgM anti-HEV with HEV RNA; consider it in acute hepatitis after travel or in an immunocompromised person with unexplained chronic hepatitis.',
      src: ['vi-cdc-hav-dx'],
    },
    {
      title: 'Pre-analytic traps for a viral load',
      body: '- Specimen type: quantitative HIV RNA is valid on plasma. Serum and whole blood give different numbers and are not interchangeable with the reported reference interval.\n- Time to separation: cell-associated virus and nuclease activity change the result if plasma is not separated within the window the insert gives.\n- Anticoagulant: EDTA plasma is the usual requirement; heparin inhibits polymerase and is widely treated as unacceptable for amplification, though no primary source read states this for these assays.\n- Units: give the units and the lower limit of quantification on every report, and keep "not detected" separate from "detected, below the limit of quantification".',
      src: ['vi-cdc-hiv-nat'],
      varies: true,
    },
  ],
  traps: [
    'Calling a reactive antigen/antibody screen "HIV positive". Until the differentiation assay has run, the result is a reactive screen; up to a third of reactive screens in low-prevalence settings are false positives.',
    'Stopping after a negative differentiation assay. That pattern is exactly where acute HIV-1 hides: the nucleic acid test is the step that separates acute infection from a false positive.',
    'Ordering HIV serology on a 6-week-old infant of a parent with HIV. Maternal antibody will be there whatever the infant\u2019s status; the test is a nucleic acid test.',
    'Reading IgM anti-HBc as proof of acute hepatitis B. It is also positive in a severe flare or reactivation of chronic infection.',
    'Testing an infant of an HBsAg-positive parent for anti-HBc. Passive maternal anti-HBc persists and will be misread; test HBsAg and anti-HBs at 9 to 12 months.',
    'Reporting a hepatitis C antibody as "hepatitis C" without the RNA. Antibody persists after cure and after spontaneous clearance.',
    'Comparing two viral loads run on different platforms. Use international units from one laboratory, and take at least 0.5 log10 before calling a change real.',
    'Sending a heparin tube or an unseparated specimen for a viral load and then interpreting the number.',
  ],
};

const Q_BB: Question[] = [
  {
    id: 'bloodborne-1', topic: 'bloodborne',
    stem: 'A 24-year-old has a reactive HIV antigen/antibody immunoassay. The HIV-1/HIV-2 antibody differentiation assay is negative. What does the laboratory do next, and why?',
    choices: [
      'Report a false-positive screen and stop',
      'Repeat the antigen/antibody immunoassay on a new specimen',
      'Perform an HIV-1 nucleic acid test',
      'Perform an HIV-1 Western blot',
      'Report HIV-2 infection',
    ],
    answer: 2,
    why: 'A reactive screen with a negative differentiation assay is the acute-infection pattern: p24 antigen is present before antibody, so the nucleic acid test decides between acute HIV-1 infection (NAT positive) and a false-positive screen (NAT negative). Stopping there would miss the most transmissible phase of infection. Western blot was removed from the algorithm because it is negative or indeterminate in early infection and misclassifies HIV-2. HIV-2 cannot be reported when the differentiation assay showed no HIV-2 antibody.',
    src: ['vi-cdc-hiv-algo'],
  },
  {
    id: 'bloodborne-2', topic: 'bloodborne',
    stem: 'A clinician asks the laboratory to use the quantitative HIV-1 RNA viral load assay as the third step of the diagnostic algorithm. What is the correct response?',
    choices: [
      'Use a nucleic acid test with an FDA diagnostic claim; a quantitative assay qualifies only with a dual claim',
      'Use the viral load but report it only if above 1000 copies/mL',
      'Repeat the differentiation assay instead',
      'Send the specimen for proviral DNA testing',
      'Any quantitative viral load assay is acceptable as the third step of the diagnostic algorithm, whatever claim it carries',
    ],
    answer: 0,
    why: 'CDC states that quantitative viral load assays are not FDA-approved for diagnosis unless the assay carries a dual claim; a diagnostic result is reported as reactive or not detected, and a value below the limit of quantification is still reported as reactive rather than as a number. Setting an arbitrary reporting floor would discard true early infections with low-level viraemia. Repeating the differentiation assay answers nothing new, and proviral DNA testing is not the recommended step in an adult.',
    src: ['vi-cdc-hiv-nat'],
  },
  {
    id: 'bloodborne-3', topic: 'bloodborne',
    stem: 'An infant is born to a parent with HIV whose viral load was below 50 copies/mL from 20 weeks of gestation through delivery. The infant is not breastfed. Which testing plan is correct?',
    choices: [
      'HIV antigen/antibody immunoassay at 1 month and 6 months',
      'Nucleic acid testing only if the infant becomes symptomatic',
      'HIV antibody at 6, 12 and 18 months',
      'Nucleic acid testing at 14 to 21 days, 1 to 2 months and 4 to 6 months',
      'A single nucleic acid test on cord blood at birth',
    ],
    answer: 3,
    why: 'This is a low-risk perinatal exposure, so the schedule is a nucleic acid test at 14 to 21 days, 1 to 2 months and 4 to 6 months; definitive exclusion needs two or more negative tests, one at 1 month or older and one at 4 months or older. Antibody tests must not be used under 18 months because transplacental maternal antibody is detected regardless of the infant status. Cord blood can be contaminated with maternal blood, and waiting for symptoms forfeits the point of early diagnosis.',
    src: ['vi-hhs-peds-hiv'],
  },
  {
    id: 'bloodborne-4', topic: 'bloodborne',
    stem: 'A hepatitis B panel reads: HBsAg negative, total anti-HBc positive, anti-HBs negative. HBV DNA is detectable at 140 IU/mL. Which interpretation fits?',
    choices: [
      'Acute hepatitis B in the early phase',
      'Resolved infection with protective immunity',
      'Immune from vaccination',
      'Susceptible, never infected',
      'Occult hepatitis B infection',
    ],
    answer: 4,
    why: 'Isolated total anti-HBc with detectable HBV DNA and a negative HBsAg is occult infection, one of five readings of that serological pattern, and it links the patient to hepatitis B care. Vaccination produces anti-HBs with no anti-HBc at all. Susceptibility requires all three markers negative. Acute infection is HBsAg positive with IgM anti-HBc. Resolved infection requires anti-HBs to be positive, which here it is not.',
    src: ['vi-cdc-hbv-dx'],
  },
  {
    id: 'bloodborne-5', topic: 'bloodborne',
    stem: 'An infant was born to an HBsAg-positive parent and received hepatitis B vaccine and immune globulin at birth and a complete series on schedule. At what age and with which tests should the infant be checked?',
    choices: [
      'HBsAg and total anti-HBc at 6 months of age',
      'HBsAg and anti-HBs at 9 to 12 months',
      'Anti-HBc alone at 12 to 15 months of age',
      'HBV DNA at 1 month',
      'Anti-HBs alone at 4 months',
    ],
    answer: 1,
    why: 'CDC advises testing for HBsAg and anti-HBs at 9 to 12 months of age, or 1 to 2 months after the series if it was delayed; the pair separates infection (HBsAg positive) from successful vaccination (anti-HBs positive alone). Anti-HBc is deliberately excluded because passively transferred maternal anti-HBc persists in the infant and would be misread as infection. Testing at 1 to 6 months is too early to judge the response to the completed series.',
    src: ['vi-cdc-hbv-pvst'],
  },
  {
    id: 'bloodborne-6', topic: 'bloodborne',
    stem: 'A 45-year-old has a reactive anti-HCV with an undetectable HCV RNA on the reflex nucleic acid test. How should the laboratory report it?',
    choices: [
      'Indeterminate result; repeat the hepatitis C antibody in 3 months and take no further action now',
      'Current hepatitis C infection',
      'No current HCV infection; past infection, cleared infection or a false-positive antibody',
      'Early acute hepatitis C infection',
      'Chronic hepatitis C with a low viral load',
    ],
    answer: 2,
    why: 'A reactive antibody with undetectable RNA means there is no current infection: the antibody reflects past infection that resolved, treated and cured infection, or biological false positivity, and antibody persists for life after any of them. Current infection and chronic infection both require detectable RNA. Early acute infection shows the opposite pattern, RNA positive with antibody still negative, because RNA appears at 1 to 2 weeks and antibody at 8 to 11 weeks.',
    src: ['vi-cdc-hcv-dx'],
  },
  {
    id: 'bloodborne-7', topic: 'bloodborne',
    stem: 'A 4-month-old was born to a parent with hepatitis C. Which test should be sent now?',
    choices: [
      'A nucleic acid test for HCV RNA',
      'HCV genotype',
      'Liver biopsy',
      'Nothing until 18 months of age',
      'Anti-HCV with reflex to a nucleic acid test',
    ],
    answer: 0,
    why: 'Since the 2023 CDC recommendations a perinatally exposed infant receives a nucleic acid test for HCV RNA at age 2 to 6 months, so a 4-month-old is tested now. Anti-HCV is useless before 18 months because maternal antibody is still present. Genotype is a treatment question, not a diagnostic one, and biopsy has no role in diagnosis. Waiting until 18 months was the former practice and delays diagnosis by more than a year.',
    src: ['vi-cdc-hcv-peds'],
  },
  {
    id: 'bloodborne-8', topic: 'bloodborne',
    stem: 'A transplant patient has a hepatitis B viral load of 5,000 IU/mL in March and 9,500 IU/mL in April, both run in the same laboratory on the same assay. How should this be read?',
    choices: [
      'A 10-fold rise',
      'Uninterpretable because units differ',
      'A clear virological rebound requiring urgent action',
      'A change of about 0.28 log10, within assay variation',
      'A fall of about half a log10',
    ],
    answer: 3,
    why: 'log10(9500) minus log10(5000) is about 0.28, below the roughly 0.5 log10 (3-fold) change that guidance for herpesvirus loads treats as real within one laboratory and one assay, so this is most likely assay variation rather than rebound. It is a rise, not a fall, and well short of a 10-fold change, which would be a full 1.0 log10. Both results are in international units from the same assay, so they are comparable.',
    src: ['vi-yamada-2024', 'vi-hirsch-2013'],
  },
  {
    id: 'bloodborne-9', topic: 'bloodborne',
    stem: 'A person reports a high-risk exposure 12 days ago and wants testing today. Which statement about the result is correct?',
    choices: [
      'A negative antibody self-test today excludes infection',
      'A nucleic acid test can detect HIV from 10 to 33 days after exposure, so a negative today needs repeating',
      'A finger-stick antigen/antibody test is the most sensitive option at day 12',
      'A CD4 count will show whether infection has occurred',
      'Serology and nucleic acid testing should both be deferred for 6 months before any testing is done, because earlier results cannot be interpreted',
    ],
    answer: 1,
    why: 'The nucleic acid test has the shortest window, 10 to 33 days after exposure, so it can be positive at day 12 but a negative does not exclude infection and must be repeated within the window. Antibody-only tests take 23 to 90 days and a finger-stick antigen/antibody test 18 to 90 days, both longer than a venous laboratory test at 18 to 45 days. CD4 counts do not diagnose infection. Deferring all testing for 6 months abandons the chance to find acute infection when transmissibility is highest.',
    src: ['vi-cdc-hiv-window'],
  },
];

const F_BB: Flashcard[] = [
  { id: 'fc-bloodborne-1', topic: 'bloodborne', front: 'The three steps of the HIV laboratory algorithm', back: '1. Antigen/antibody combination immunoassay. 2. HIV-1/HIV-2 antibody differentiation immunoassay. 3. HIV-1 nucleic acid test when step 2 is negative or indeterminate.' },
  { id: 'fc-bloodborne-2', topic: 'bloodborne', front: 'Reactive screen + negative differentiation + positive HIV-1 NAT', back: 'Laboratory evidence of acute HIV-1 infection. With a negative NAT the same pattern means a false-positive screen.' },
  { id: 'fc-bloodborne-3', topic: 'bloodborne', front: 'HIV window periods by test type', back: 'NAT 10 to 33 days; laboratory antigen/antibody on venous blood 18 to 45 days; rapid finger-stick antigen/antibody 18 to 90 days; antibody only 23 to 90 days.' },
  { id: 'fc-bloodborne-4', topic: 'bloodborne', front: 'Why antibody tests are not used under 18 months of age', back: 'Transplacental maternal IgG is detected whatever the infant status. Diagnosis uses HIV RNA or DNA nucleic acid testing.' },
  { id: 'fc-bloodborne-5', topic: 'bloodborne', front: 'Infant HIV NAT schedule, low risk and high risk', back: 'Low risk: 14 to 21 days, 1 to 2 months, 4 to 6 months. High risk adds birth and a test 2 to 6 weeks after infant antiretrovirals stop.' },
  { id: 'fc-bloodborne-6', topic: 'bloodborne', front: 'Definitive exclusion of HIV in a non-breastfed infant', back: 'Two or more negative nucleic acid tests, one at age 1 month or older and one at age 4 months or older.' },
  { id: 'fc-bloodborne-7', topic: 'bloodborne', front: 'Acute versus chronic hepatitis B on serology', back: 'Both are HBsAg+ with total anti-HBc+. IgM anti-HBc+ suggests infection within 6 months, but it is also positive in a severe chronic flare or reactivation.' },
  { id: 'fc-bloodborne-8', topic: 'bloodborne', front: 'Five readings of isolated total anti-HBc', back: 'Waned resolved infection, occult infection, passive maternal transfer in an infant, false positive, or an HBsAg mutant the assay misses. HBV DNA separates them.' },
  { id: 'fc-bloodborne-9', topic: 'bloodborne', front: 'What HBeAg means', back: 'Viral replication, high HBV DNA and high infectivity. Anti-HBe means falling replication and lower infectivity, though reversion can occur.' },
  { id: 'fc-bloodborne-10', topic: 'bloodborne', front: 'Hepatitis B triple panel and who gets it', back: 'HBsAg, anti-HBs and total anti-HBc, at least once for every adult aged 18 years or older. HBsAg at the first prenatal visit in every pregnancy.' },
  { id: 'fc-bloodborne-11', topic: 'bloodborne', front: 'Testing an infant born to an HBsAg-positive parent', back: 'HBsAg and anti-HBs at 9 to 12 months, or 1 to 2 months after a delayed series. Never anti-HBc: passive maternal anti-HBc persists.' },
  { id: 'fc-bloodborne-12', topic: 'bloodborne', front: 'Hepatitis C testing in perinatally exposed children', back: 'NAT for HCV RNA at 2 to 6 months; NAT at 7 to 17 months if untested; anti-HCV with reflex NAT from 18 months. Retest a positive before treatment, which can start at age 3 years.' },
  { id: 'fc-bloodborne-13', topic: 'bloodborne', front: 'Kinetics of hepatitis C markers', back: 'HCV RNA detectable 1 to 2 weeks after exposure; anti-HCV 8 to 11 weeks. Antibody alone cannot separate current from past infection.' },
  { id: 'fc-bloodborne-14', topic: 'bloodborne', front: 'Definition of cure in hepatitis C', back: 'Sustained virological response: no detectable HCV RNA 12 weeks after treatment ends.' },
  { id: 'fc-bloodborne-15', topic: 'bloodborne', front: 'HIV virologic failure threshold and assay floor', back: 'Failure is the inability to achieve or maintain HIV RNA below 200 copies/mL. Commercial assays quantify as low as 20 copies/mL.' },
];

const C_BB: CaseFile[] = [
  {
    id: 'case-bloodborne-1', topic: 'bloodborne',
    title: 'A reactive screen in a febrile 24-year-old',
    setting: 'A 24-year-old attends with 5 days of fever, sore throat, myalgia and a truncal rash, 3 weeks after a condomless sexual exposure. The clinic sends an HIV antigen/antibody immunoassay, which is reactive. Nobody has told the patient a result yet.',
    steps: [
      {
        prompt: 'What does this reactive screen allow you to say today?',
        data: [
          { label: 'Days since exposure', value: '21' },
          { label: 'Antigen/antibody immunoassay', value: 'Reactive', flag: 'high' },
          { label: 'Temperature', value: '38.6 degrees C', flag: 'high' },
        ],
        choices: [
          { text: 'The patient has HIV; begin counselling on that basis', feedback: 'Too early. A reactive screen is a reactive screen. In a low-prevalence setting a sizeable minority are false positives, and the virus has not been named yet.' },
          { text: 'Run the differentiation assay before naming a virus', correct: true, feedback: 'Right. Step 2 is the HIV-1/HIV-2 antibody differentiation immunoassay, which names the virus rather than merely confirming the screen.' },
          { text: 'Nothing: repeat the immunoassay on a fresh tube first', feedback: 'The algorithm does not repeat step 1. The same specimen goes forward to the differentiation assay.' },
          { text: 'Send a Western blot to confirm', feedback: 'Western blot left the algorithm: it is negative or indeterminate in early infection and misclassifies HIV-2 as HIV-1.' },
        ],
      },
      {
        prompt: 'The HIV-1/HIV-2 antibody differentiation immunoassay is negative for both. What now?',
        data: [
          { label: 'Differentiation assay, HIV-1', value: 'Negative' },
          { label: 'Differentiation assay, HIV-2', value: 'Negative' },
        ],
        choices: [
          { text: 'Report the screen as a false positive', feedback: 'Not yet. This exact pattern is where acute HIV-1 hides, because p24 antigen turns the screen reactive weeks before antibody appears.' },
          { text: 'Send an HIV-1 nucleic acid test', correct: true, feedback: 'Correct. Step 3 separates acute HIV-1 infection from a false-positive screen, and nothing else does.' },
          { text: 'Repeat the differentiation assay in 2 weeks', feedback: 'That delays the answer by 2 weeks in the most transmissible phase of infection.' },
          { text: 'Send an HIV-2 nucleic acid test', feedback: 'HIV-2 RNA testing is a specialist assay for the undifferentiated or HIV-2-reactive pattern, not for a doubly negative differentiation result.' },
        ],
      },
      {
        prompt: 'The HIV-1 nucleic acid test is reactive. The clinician asks for a number to quote the patient. What does the report say?',
        data: [
          { label: 'HIV-1 NAT (diagnostic claim)', value: 'Reactive', flag: 'high' },
        ],
        choices: [
          { text: 'Report it as copies/mL from the diagnostic assay', feedback: 'A diagnostic nucleic acid test reports reactive or not detected. Quantitative assays are not approved for diagnosis unless they carry a dual claim.' },
          { text: 'Report acute HIV-1 infection; send plasma for a viral load', correct: true, feedback: 'Right. The diagnostic result stands as reactive; the baseline viral load is a separate quantitative test on plasma, with a genotype at baseline.' },
          { text: 'Report "HIV-1 RNA detected, below the limit of quantification"', feedback: 'That phrasing belongs to a quantitative assay. A diagnostic result below the quantification limit is still reported simply as reactive.' },
          { text: 'Hold the result until antibody seroconverts', feedback: 'Holding a confirmed acute infection delays both care and transmission prevention.' },
        ],
      },
      {
        prompt: 'What baseline laboratory work goes with the diagnosis?',
        choices: [
          { text: 'Quantitative HIV RNA, CD4 count and a genotype', correct: true, feedback: 'Yes. The standard baseline genotype covers reverse transcriptase and protease, with integrase added when transmitted integrase-inhibitor resistance is suspected.' },
          { text: 'Viral load only; genotype after the first failure', feedback: 'Baseline genotyping is standard, and transmitted resistance is the point of doing it before any failure.' },
          { text: 'Western blot to document the antibody profile', feedback: 'Western blot is not part of the algorithm or of baseline care.' },
          { text: 'CD4 count alone, repeated monthly', feedback: 'CD4 does not measure the response to treatment the way viral load does; monitoring on treatment is typically every 3 to 6 months.' },
        ],
      },
      {
        prompt: 'Six months later the viral load is 150 copies/mL on treatment. How is that read?',
        data: [
          { label: 'HIV RNA', value: '150 copies/mL', flag: 'high' },
          { label: 'Assay lower limit of quantification', value: '20 copies/mL' },
        ],
        choices: [
          { text: 'Virologic failure; a resistance test will certainly succeed', feedback: 'Failure is defined as the inability to achieve or maintain HIV RNA below 200 copies/mL, and below 200 copies/mL genotyping often fails.' },
          { text: 'Measurable viraemia below the failure threshold', correct: true, feedback: 'Correct. This is measurable viraemia under the failure threshold. Confirm on a repeat and look at adherence before changing anything.' },
          { text: 'Report as not detected, since it is near the floor', feedback: '"Not detected" and "detected, below the limit of quantification" are different results, and 150 copies/mL is above this assay floor anyway.' },
          { text: 'Switch to an HIV-2 assay', feedback: 'Nothing here suggests HIV-2; the differentiation assay was negative and HIV-1 RNA was detected.' },
        ],
      },
    ],
    takeaway: 'A reactive HIV screen with a negative differentiation assay is the acute-infection pattern. The nucleic acid test, not a repeat serology, decides, and a diagnostic nucleic acid result is reported as reactive rather than as a number.',
    src: ['vi-cdc-hiv-algo', 'vi-cdc-hiv-nat', 'vi-hhs-adult-arv'],
  },
  {
    id: 'case-bloodborne-2', topic: 'bloodborne',
    title: 'Two exposed newborns on the postnatal ward',
    setting: 'You cover the newborn service. Two babies need a testing plan: one born to a parent with chronic hepatitis B who is HBeAg positive, and one born to a parent with hepatitis C diagnosed in pregnancy. Both received routine newborn care and the hepatitis B baby received vaccine and immune globulin within 12 hours of birth.',
    steps: [
      {
        prompt: 'The hepatitis B exposed infant is now 36 hours old. The resident asks for an HBsAg and anti-HBc now, to see whether the baby is infected. What do you advise?',
        data: [
          { label: 'Parental HBsAg', value: 'Positive', flag: 'high' },
          { label: 'Parental HBeAg', value: 'Positive', flag: 'high' },
          { label: 'Infant age', value: '36 h' },
          { label: 'Vaccine and immune globulin', value: 'Given at 6 h of life' },
        ],
        choices: [
          { text: 'Send HBsAg and anti-HBc now', feedback: 'Both would mislead: anti-HBc crosses the placenta passively, and HBsAg this early can reflect the vaccine or maternal antigen rather than infection.' },
          { text: 'Plan HBsAg and anti-HBs at 9 to 12 months', correct: true, feedback: 'Right. Post-vaccination serologic testing is done at 9 to 12 months, or 1 to 2 months after a delayed series, and anti-HBc is deliberately left out.' },
          { text: 'Send HBV DNA now to catch any infection early', feedback: 'A newborn DNA level does not change the prophylaxis already given, and the outcome question is answered at 9 to 12 months.' },
          { text: 'Test at 4 months with anti-HBs alone', feedback: 'Anti-HBs alone cannot detect breakthrough infection, and 4 months is before the series is complete.' },
        ],
      },
      {
        prompt: 'The family asks how likely infection is, given the prophylaxis.',
        choices: [
          { text: 'About 85%, the figure for an HBeAg-positive parent', feedback: 'That is the pre-prophylaxis figure. Vaccine plus immune globulin at birth changes it by about two orders of magnitude.' },
          { text: 'Under about 1% with prophylaxis', correct: true, feedback: 'Correct, and infants of parents with high viral loads remain the highest-risk group within that small residual.' },
          { text: 'Zero: prophylaxis is fully protective', feedback: 'A small residual risk remains, which is exactly why serologic testing at 9 to 12 months is recommended.' },
          { text: 'About 30%, the HBeAg-negative figure', feedback: 'Also a pre-prophylaxis figure, and for the other HBeAg status.' },
        ],
      },
      {
        prompt: 'Turning to the hepatitis C exposed infant: the family wants to know when the baby will be tested.',
        data: [
          { label: 'Parental anti-HCV', value: 'Reactive', flag: 'high' },
          { label: 'Parental HCV RNA in pregnancy', value: '1.2 x 10^6 IU/mL', flag: 'high' },
        ],
        choices: [
          { text: 'Anti-HCV at 18 months, as was formerly advised', feedback: 'Superseded in 2023. Waiting for antibody delays diagnosis by more than a year.' },
          { text: 'HCV RNA at age 2 to 6 months', correct: true, feedback: 'Correct: that is the current first test for a perinatally exposed infant.' },
          { text: 'Cord blood HCV RNA at delivery', feedback: 'Cord blood can be contaminated with parental blood and is not the recommended specimen.' },
          { text: 'HCV genotype at 2 months', feedback: 'Genotype is a treatment question and answers nothing about whether the infant is infected.' },
        ],
      },
      {
        prompt: 'That infant has a positive HCV RNA at 4 months of age. What follows?',
        data: [
          { label: 'Infant HCV RNA at 4 months', value: '85,000 IU/mL', flag: 'high' },
        ],
        choices: [
          { text: 'Repeat the nucleic acid test before treatment', correct: true, feedback: 'Right. A positive child is retested with a nucleic acid test before treatment starts, and treatment is licensed from age 3 years.' },
          { text: 'Start treatment immediately on this single result', feedback: 'A single positive is confirmed first; spontaneous clearance also occurs in infancy.' },
          { text: 'Send anti-HCV to confirm', feedback: 'Antibody at 4 months is still largely maternal and confirms nothing about the infant.' },
          { text: 'Repeat the RNA at 18 months only', feedback: 'That leaves a known positive unconfirmed for over a year.' },
        ],
      },
      {
        prompt: 'What goes in the discharge summary for the two babies?',
        choices: [
          { text: 'Exposure, prophylaxis, the named test and the age it is due', correct: true, feedback: 'Yes. Perinatal testing fails most often because nobody owns the appointment, not because the test is wrong.' },
          { text: '"Hepatitis exposure, follow up with primary care"', feedback: 'Too vague to survive a handover; the age window is the whole point.' },
          { text: 'A standing order for serology every 3 months until negative', feedback: 'Serology repeated in infancy tracks maternal antibody, not infection.' },
          { text: 'Nothing: the obstetric notes already hold the parental results', feedback: 'The parental result is not an infant plan, and the infant plan is what the next clinician needs.' },
        ],
      },
    ],
    takeaway: 'Perinatal testing is a calendar, not a panel: hepatitis B exposed infants get HBsAg and anti-HBs at 9 to 12 months with anti-HBc deliberately omitted, and hepatitis C exposed infants get HCV RNA at 2 to 6 months.',
    src: ['vi-cdc-hbv-pvst', 'vi-cdc-pinkbook-hbv', 'vi-cdc-hcv-peds'],
  },
];

const T_HC: Topic = {
  id: 'herpes-congenital',
  name: 'Herpesviruses and congenital infection',
  short: 'Herpes/cong',
  pillar: 'virus',
  hue: 200,
  icon: 'Baby',
  oneLiner: 'Herpesviruses never leave, so the question is never exposure but activity: which specimen, on which day of life, answers it.',
  bigIdeas: [
    'A herpesvirus antibody says the person met the virus once, which almost everyone has. Only a specimen from the affected site, or a quantitative load over time, says the virus is doing something now.',
    'Congenital infection is proved by a clock. A cytomegalovirus nucleic acid test inside 21 days of birth proves congenital infection; the same test on day 30 proves nothing about when it was acquired.',
    'The neonatal herpes simplex work-up is a set, not a test: surface swabs, cerebrospinal fluid and whole blood together, because each site answers a different question.',
    'A negative cerebrospinal fluid nucleic acid test early in encephalitis does not exclude herpes simplex. A second specimen 3 to 7 days later does more than any serology.',
    'Quantitative loads are comparable only in international units, from one assay, in one laboratory, and then only when the change clears about 0.5 log10.',
    'A congenital work-up is assembled from the clinical findings, organism by organism, with the right specimen for each. A block "TORCH titre" answers few of the questions it is ordered for.',
  ],
  tools: ['hsv-vzv-picker', 'cmv-congenital', 'ebv-pattern', 'vl-standard'],
  facts: [
    {
      title: 'Definitions: latency, reactivation, congenital, perinatal',
      body: '- Latency: the herpesvirus genome persists in host cells (sensory ganglia for herpes simplex and varicella-zoster, lymphocytes and myeloid cells for cytomegalovirus and Epstein-Barr virus) with little or no infectious virus made.\n- Reactivation: renewed replication from that reservoir, with or without lesions or symptoms.\n- Primary infection: the first encounter, when antibody is absent or still only IgM.\n- Congenital infection: acquired before birth, proved by detecting the virus inside a defined early window.\n- Perinatal infection: acquired at or after delivery, including through breast milk or secretions.\n- International unit (IU): a quantity calibrated against a WHO international standard, so that loads from different assays can be compared.',
      src: ['vi-cdc-cmv-lab', 'vi-hirsch-2013', 'vi-pellett-2011'],
    },
    {
      title: 'Herpes simplex: the lesion swab decides',
      body: 'Nucleic acid amplification on a swab of a genital ulcer or other mucocutaneous lesion is "the most sensitive test". Unroof a vesicle and swab the base, where infected cells sit; dry crusted lesions yield least. Culture sensitivity "is low, especially for recurrent lesions, and decreases rapidly as lesions begin to heal", so a negative culture from a healing lesion means nothing. Culture is still the way to grow an isolate when phenotypic antiviral susceptibility work is wanted.',
      src: ['vi-cdc-sti-herpes'],
    },
    {
      title: 'Herpes simplex serology: a narrow job',
      body: 'Type-specific HSV-2 IgG implies anogenital infection; HSV-1 IgG does not separate oral from genital infection, which is most of why it is unhelpful in a patient with genital symptoms. The widely used HSV-2 enzyme immunoassay "often is falsely positive at low index values (1.1-3.0)" and needs a confirmatory assay before anyone is told they carry HSV-2. "Immunoglobulin M (IgM) testing for HSV-1 or HSV-2 is not useful": it is not type-specific and can be positive in a recurrence. Serology never diagnoses the lesion in front of you.',
      src: ['vi-cdc-sti-herpes'],
    },
    {
      title: 'Herpes simplex encephalitis: the cerebrospinal fluid test and its repeat',
      body: 'Cerebrospinal fluid nucleic acid testing has reported sensitivity 96 to 98% and specificity 95 to 99% in adults, and sensitivity 75 to 100% in neonates and infants. When the first test is negative and the syndrome still fits, "consideration should be given to repeating the PCR for herpes simplex virus 3-7 days later on a second CSF specimen". False negatives cluster where the fluid was taken very early, where there are fewer than 10 white cells/mm3, and where inhibitors such as haemoglobin are present. For varicella-zoster encephalitis a negative cerebrospinal fluid result "does not exclude the diagnosis".',
      src: ['vi-tunkel-2008'],
    },
    {
      title: 'Neonatal herpes simplex: collect the set',
      body: '- Surface swabs from the conjunctivae, mouth, nasopharynx and rectum (one swab may be used across the sites per local protocol).\n- Cerebrospinal fluid for nucleic acid testing.\n- Whole blood for nucleic acid testing.\n- Swab of any vesicle, and consider alanine aminotransferase for disseminated disease.\nNucleic acid testing "is now the standard method to detect HSV in spinal fluid and blood". Turnaround separates them: a median of 7.6 days for culture against 0.8 days for amplification. Surface swabs are conventionally taken after about 24 hours of age so that a positive reflects viral replication rather than contamination acquired during delivery; that timing is standard teaching and was not confirmed in primary text for this build.',
      src: ['vi-dominguez-2018'],
    },
    {
      title: 'Varicella-zoster: lesion nucleic acid testing, not serology',
      body: 'Nucleic acid amplification on a skin lesion is "the most helpful laboratory test for confirming cases of varicella and herpes zoster", using "scabs, vesicular fluid, or cells from the base of a lesion". Nasopharyngeal, saliva, urine and cerebrospinal fluid specimens often give false negatives and are not the first choice in a rash illness. Genotyping separates wild-type virus from the Oka vaccine strain, which matters when a rash follows vaccination. Serology is "considerably less sensitive" than lesion testing and is for assessing immunity; varicella IgM cannot separate primary infection from reinfection or reactivation and has poor specificity. A Tzanck smear shows multinucleated giant cells but cannot tell herpes simplex from varicella-zoster and has been displaced by amplification.',
      src: ['vi-cdc-vzv-lab'],
    },
    {
      title: 'Congenital cytomegalovirus: the test and the window',
      body: '"Polymerase chain reaction (PCR) on saliva is the standard laboratory test for diagnosing congenital CMV infection", collected "more than 1 hour after breastfeeding and within 3 weeks of birth". A positive saliva result is confirmed on urine, because cytomegalovirus in breast milk can contaminate the mouth and give a false positive. "Congenital CMV infection cannot be diagnosed with antibody testing (IgG and IgM)": maternal IgG crosses the placenta and infant IgM is neither sensitive nor specific.',
      src: ['vi-cdc-cmv-lab'],
    },
    {
      title: 'After 21 days, the question changes',
      body: '"Detection of CMV after 3 weeks could be the result of post-partum infection." A positive nucleic acid test on day 30 of life is a true positive for cytomegalovirus and says nothing about whether the infection was congenital, which is the result that carries the hearing and developmental follow-up. Where the window has closed, a dried blood spot from newborn screening can be tested retrospectively: a positive is informative, but a negative is not, because the sensitivity is too low to exclude.',
      src: ['vi-cdc-cmv-lab', 'vi-boppana-2010'],
    },
    {
      title: 'What the screening studies showed',
      body: '- Newborn saliva real-time amplification against saliva rapid culture in 34,989 newborns: liquid saliva sensitivity 100% (95% CI 95.8 to 100), specificity 99.9%; dried saliva sensitivity 97.4% (95% CI 90.8 to 99.7), specificity 99.9%.\n- Dried blood spot real-time amplification: sensitivity 28.3% with a single primer set (11,422 newborns) and 34.4% with two primer sets (9,026 newborns), specificity 99.9%. The authors concluded dried blood spot assays "are not suitable for screening newborns for congenital CMV infection".\nThat sensitivity gap is why saliva, not the newborn screening card, is the screening specimen where universal or targeted screening is in place.',
      src: ['vi-boppana-2011', 'vi-boppana-2010'],
    },
    {
      title: 'Cytomegalovirus after transplant: the quantitative load',
      body: 'Monitoring uses quantitative nucleic acid testing on plasma or whole blood, reported in IU/mL against the WHO First International Standard for CMV nucleic acid amplification (NIBSC 09/162). Before standardisation, 95% confidence intervals between assays spanned about 0.52 to 1.5 log10 copies/mL across panel levels, against 0.14 to 0.21 log10 for a standardised assay. Different assays also target different genes (one cleared assay targets UL54, the viral DNA polymerase; others target UL111a or the pp65 gene), which is part of why copies/mL were never comparable. Pre-emptive thresholds are local: the literature notes "the lack of generally established quantitative cutoffs that are predictive of CMV disease" and that "the burden of defining these cutoffs is placed on individual laboratories". Genotypic antiviral resistance testing goes to a reference laboratory when the load fails to fall on treatment.\nThe pp65 antigenaemia assay it replaced counted antigen-positive neutrophils on a stained slide: it is "less sensitive than QNAT and often difficult to perform on severely neutropenic patients", exactly the patients being monitored, and it demanded same-day processing of fresh blood. Quantitative nucleic acid testing "has largely replaced conventional methods owing to better overall performance", so a report or a textbook still offering pp65 as a current option is out of date.',
      src: ['vi-hirsch-2013'],
      varies: true,
      updated: 'Updated: quantitative NAAT replaces pp65',
    },
    {
      title: 'Epstein-Barr virus: reading the serology',
      body: '- No VCA antibody: susceptible.\n- VCA IgM positive without EBNA IgG: primary infection. VCA IgM clears in 4 to 6 weeks.\n- VCA IgG with EBNA IgG and no IgM: past infection. EBNA IgG "slowly appears 2 to 4 months after onset of symptoms and persists for the rest of a person\u2019s life", so its absence in a person with VCA IgG dates the infection to the last few months.\n- Anti-early-antigen IgG rises in acute illness and falls away after 3 to 6 months; it is not needed for a routine diagnosis.\nVCA IgG peaks 2 to 4 weeks after onset, so a single VCA IgG says exposure and nothing about timing.',
      src: ['vi-cdc-ebv-lab'],
    },
    {
      title: 'The heterophile problem in young children',
      body: 'Heterophile antibody tests "produce both false positive and false negative results", and heterophile antibodies "are often not present in children with infectious mononucleosis", so a negative in a young child does not exclude the diagnosis. In that setting the specific panel (VCA IgM, VCA IgG, EBNA IgG) is the test that answers the question. Quantitative Epstein-Barr virus DNA is a transplant monitoring tool, not a diagnostic test for mononucleosis.',
      src: ['vi-cdc-ebv-lab'],
    },
    {
      title: 'Epstein-Barr virus load after transplant',
      body: 'Surveillance uses peripheral blood viral load in log10 IU/mL against the WHO standard. Whole blood is more sensitive, plasma more specific. Neither international guideline "provides specific thresholds or rates of rise of VL where intervention is indicated", and "results obtained using different assays are still not reliably comparable", so a change of at least 0.5 log10 IU/mL (about 3-fold) within one laboratory is the practical definition of a real rise. Post-transplant lymphoproliferative disease cannot be diagnosed from the load: "A histological diagnosis is required to confirm PTLD."',
      src: ['vi-yamada-2024'],
      varies: true,
    },
    {
      title: 'Human herpesvirus 6 and the impossibly high load',
      body: 'Chromosomally integrated human herpesvirus 6 is carried in "less than 1% of controls in the USA and UK" and puts "one or more HHV-6 genomic copies per white blood cell" into every nucleated cell, so whole-blood loads sit persistently above about 5.5 log10 copies/mL and do not move with treatment. Confirm it by a viral-to-cellular genome ratio near 1 to 1, or by testing hair follicles or nails, before anyone is treated for an infection they do not have. Human herpesvirus 8 is the agent of Kaposi sarcoma and is diagnosed on tissue rather than by serology; no primary source for its laboratory diagnosis was read for this build.',
      src: ['vi-pellett-2011'],
    },
    {
      title: 'The congenital work-up, assembled by finding',
      body: 'Order organism by organism with the right specimen and timing, not a block panel:\n- Cytomegalovirus: saliva nucleic acid test within 21 days, urine to confirm.\n- Herpes simplex: surface swabs, cerebrospinal fluid and blood nucleic acid testing when the presentation fits.\n- Syphilis: a quantitative nontreponemal test (RPR or VDRL) on the neonate\u2019s serum, not cord blood, which can be contaminated with maternal blood; an infant titre fourfold or more above the parental titre at delivery is proven or highly probable congenital syphilis. Treponemal tests on infant serum are not used: passive maternal antibody "can persist for >15 months". Darkfield or treponemal amplification on lesions, placenta or cord supports the diagnosis.\n- Rubella: nasopharyngeal swab, throat swab and urine for amplification or isolation "as close to birth as possible"; IgM only in suspected cases, IgG for immunity.\n- Zika virus: exposure-driven, by travel or sexual history; look up the current CDC specimen and timing at the time of testing.\nCongenital cytomegalovirus follows about 40% of primary maternal infections in pregnancy and under 2% of non-primary infections, so maternal infection does not mean infant infection. And "no IgM result should be assumed to be a false positive in the absence of confirmatory testing".',
      src: ['vi-hse-torch', 'vi-cdc-sti-cs', 'vi-cdc-rubella-lab', 'vi-cdc-cmv-lab'],
      varies: true,
    },
  ],
  traps: [
    'Sending herpes simplex serology to work out whether today\u2019s ulcer is herpes. Seroprevalence is high, IgM is not type-specific, and the lesion swab answers the question.',
    'Accepting a negative culture from a crusted, healing lesion as evidence against herpes simplex.',
    'Stopping after one negative cerebrospinal fluid nucleic acid test in a patient whose syndrome still fits herpes simplex encephalitis, instead of repeating on a second specimen 3 to 7 days later.',
    'Sending a nasopharyngeal swab or serology for a vesicular rash instead of a swab from the base of a lesion.',
    'Collecting a congenital cytomegalovirus saliva swab straight after a breastfeed, then reporting the positive without the urine confirmation.',
    'Calling a cytomegalovirus nucleic acid test positive on day 30 of life congenital infection.',
    'Using a negative dried blood spot to exclude congenital cytomegalovirus, at a sensitivity of 28 to 34%.',
    'Comparing cytomegalovirus or Epstein-Barr virus loads from two laboratories, or acting on a 0.2 log10 wobble.',
    'Treating a persistently very high human herpesvirus 6 load as active infection without excluding chromosomal integration.',
    'Ordering a block "TORCH titre" and believing it has covered cytomegalovirus, syphilis and herpes simplex.',
  ],
};

const Q_HC: Question[] = [
  {
    id: 'herpes-congenital-1', topic: 'herpes-congenital',
    stem: 'A 2-day-old has clustered vesicles on the scalp at the site of a fetal scalp electrode. Which set of specimens should be collected?',
    choices: [
      'A Tzanck smear from the vesicle base',
      'Cerebrospinal fluid culture alone',
      'Vesicle swab for nucleic acid testing alone, with cerebrospinal fluid added only if seizures develop later',
      'HSV IgM and IgG on infant serum',
      'Vesicle swab, surface swabs from four sites, cerebrospinal fluid and whole blood for nucleic acid testing',
    ],
    answer: 4,
    why: 'Neonatal herpes simplex is staged by a specimen set: surface swabs from the four sites, cerebrospinal fluid and whole blood, with a swab of the lesion itself, because skin, central nervous system and disseminated disease carry different implications and the lesion alone cannot separate them. A vesicle swab alone leaves the central nervous system and blood untested. Serology is useless in a neonate because of transplacental maternal IgG and because IgM is unreliable. A Tzanck smear cannot distinguish herpes simplex from varicella-zoster, and culture of cerebrospinal fluid has been replaced by amplification, which returns in a median of 0.8 days rather than 7.6.',
    src: ['vi-dominguez-2018'],
  },
  {
    id: 'herpes-congenital-2', topic: 'herpes-congenital',
    stem: 'A newborn failed the hearing screen. On day 12 of life a saliva cytomegalovirus nucleic acid test is positive. The infant is breastfed. What is the next step?',
    choices: [
      'Report congenital cytomegalovirus infection and arrange follow-up',
      'Confirm with a urine nucleic acid test',
      'Send cytomegalovirus IgM on infant serum',
      'Repeat the saliva test at 6 weeks of age',
      'Send a dried blood spot from the newborn screening card',
    ],
    answer: 1,
    why: 'Cytomegalovirus in breast milk can contaminate the mouth, so a positive saliva result is confirmed on urine; the saliva swab should also be taken more than 1 hour after a feed. Reporting without confirmation risks labelling a breast-milk contaminant as congenital infection. Serology cannot diagnose congenital cytomegalovirus at all. Repeating at 6 weeks puts the test outside the 21-day window, after which a positive cannot prove congenital infection, and a dried blood spot has only 28 to 34% sensitivity.',
    src: ['vi-cdc-cmv-lab', 'vi-boppana-2010'],
  },
  {
    id: 'herpes-congenital-3', topic: 'herpes-congenital',
    stem: 'A 5-week-old is referred with microcephaly and a positive urine cytomegalovirus nucleic acid test taken at 35 days of life. What can be concluded?',
    choices: [
      'Cytomegalovirus is present, but this result cannot establish that it was acquired before birth',
      'The result is a false positive because of the age at collection',
      'Postnatal infection is proved',
      'Cytomegalovirus IgG will settle the timing',
      'Congenital cytomegalovirus infection is proved, because the infant is still well under 2 months of age',
    ],
    answer: 0,
    why: 'CDC states that detection after 3 weeks of age could be the result of post-partum infection, so a true positive at 35 days establishes cytomegalovirus but not its timing, and the timing is what drives hearing and developmental follow-up. It is not a false positive: the assay is highly specific. It does not prove postnatal infection either, since congenital infection also remains positive. Serology cannot diagnose or date congenital infection. Retrospective testing of the newborn dried blood spot can help if positive, but a negative does not exclude.',
    src: ['vi-cdc-cmv-lab', 'vi-boppana-2010'],
  },
  {
    id: 'herpes-congenital-4', topic: 'herpes-congenital',
    stem: 'A 30-year-old has 5 days of fever, confusion and temporal lobe changes on imaging. The first cerebrospinal fluid herpes simplex nucleic acid test, taken on the day of admission, is negative. Cerebrospinal fluid showed 4 white cells/mm3. What is the best next step?',
    choices: [
      'Exclude herpes simplex encephalitis and look elsewhere',
      'Send paired serum and cerebrospinal fluid herpes simplex IgG now and calculate an antibody index',
      'Repeat the nucleic acid test on a second cerebrospinal fluid specimen 3 to 7 days later',
      'Send a brain biopsy',
      'Repeat the test on the same stored specimen',
    ],
    answer: 2,
    why: 'Guidance is explicit that when the syndrome fits and the first test is negative, the amplification should be repeated on a second cerebrospinal fluid specimen 3 to 7 days later; very early sampling and a cell count under 10 white cells/mm3 are exactly the circumstances in which false negatives cluster. Serology on cerebrospinal fluid turns too late to guide the acute decision. Biopsy is not needed when a repeat amplification will answer it, and re-running the same specimen repeats the same false negative.',
    src: ['vi-tunkel-2008'],
  },
  {
    id: 'herpes-congenital-5', topic: 'herpes-congenital',
    stem: 'A 4-year-old has fever, large tonsils with exudate and cervical lymphadenopathy. A heterophile antibody test is negative. Which test best answers the question?',
    choices: [
      'Epstein-Barr virus early antigen IgG alone',
      'Throat culture for Epstein-Barr virus',
      'Repeat the heterophile test in 1 week',
      'Epstein-Barr virus VCA IgM, VCA IgG and EBNA IgG',
      'Quantitative Epstein-Barr virus DNA in whole blood',
    ],
    answer: 3,
    why: 'Heterophile antibodies are often absent in children with infectious mononucleosis, so a negative in a 4-year-old does not exclude it, and the specific panel is the next test: VCA IgM with no EBNA IgG indicates primary infection, while VCA IgG with EBNA IgG indicates past infection. Repeating an insensitive test does not fix its insensitivity. Quantitative DNA is a transplant surveillance tool, not a diagnostic test for mononucleosis. Early antigen IgG alone is neither sensitive nor specific enough to stand alone, and Epstein-Barr virus is not recovered by throat culture.',
    src: ['vi-cdc-ebv-lab'],
  },
  {
    id: 'herpes-congenital-6', topic: 'herpes-congenital',
    stem: 'A liver transplant recipient has a whole-blood human herpesvirus 6 load of 6.2 log10 copies/mL that does not change across three samples over 6 weeks, on or off antiviral treatment. What explains this best?',
    choices: [
      'Antiviral resistance',
      'Chromosomally integrated human herpesvirus 6',
      'Laboratory contamination of all three specimens',
      'Active human herpesvirus 6 encephalitis',
      'A switch between two assays with different calibrators',
    ],
    answer: 1,
    why: 'Chromosomal integration puts one or more viral genomes into every nucleated cell, so the whole-blood load sits persistently above about 5.5 log10 copies/mL and does not fall with treatment; it is found in under 1% of people and is confirmed by a viral-to-cellular genome ratio near 1 to 1 or by testing hair follicles. Resistance would be expected to produce a rising or fluctuating load, not a frozen one. Identical contamination across three runs is implausible. Active disease would move with treatment. An assay change shifts results but does not hold them fixed at an improbably high value.',
    src: ['vi-pellett-2011'],
  },
  {
    id: 'herpes-congenital-7', topic: 'herpes-congenital',
    stem: 'A clinician reports a cytomegalovirus load that fell from 4.0 log10 IU/mL to 3.9 log10 IU/mL in the same laboratory on the same assay and asks whether treatment is working. What is the correct reading?',
    choices: [
      'Treatment failure, because the load has not halved',
      'The result cannot be interpreted without converting to copies/mL',
      'Resistance testing should be sent today',
      'A clear response to treatment',
      'A 0.1 log10 difference is within assay variation and is not a real change',
    ],
    answer: 4,
    why: 'A 0.1 log10 difference is roughly a 1.3-fold change, well inside the variation of a quantitative assay; about 0.5 log10, around 3-fold, is the practical threshold for a real change within one laboratory. It is neither a response nor documented failure. Conversion to copies/mL makes the number less comparable, not more, since international units exist precisely to standardise across assays. Resistance testing is prompted by a load that fails to fall on treatment over time, not by a single flat pair of results.',
    src: ['vi-yamada-2024', 'vi-hirsch-2013'],
  },
  {
    id: 'herpes-congenital-8', topic: 'herpes-congenital',
    stem: 'A neonate is being assessed for possible congenital syphilis. Which specimen and test are correct?',
    choices: [
      'Quantitative nontreponemal test (RPR or VDRL) on the neonate serum',
      'Treponemal IgG on infant serum at 6 months',
      'Nontreponemal test on cord blood',
      'Darkfield examination of infant serum',
      'Treponemal test on cord blood',
    ],
    answer: 0,
    why: 'The test is a quantitative nontreponemal test on the neonate serum; a titre fourfold or more above the parental titre at delivery indicates proven or highly probable congenital syphilis. Cord blood is rejected for either test because contamination with maternal blood produces false positives. Treponemal tests on infant serum are not used because passively transferred maternal antibody can persist for more than 15 months. Darkfield examination is performed on lesion exudate, placenta or cord tissue, never on serum.',
    src: ['vi-cdc-sti-cs'],
  },
  {
    id: 'herpes-congenital-9', topic: 'herpes-congenital',
    stem: 'A 6-year-old develops a sparse vesicular rash 18 days after varicella vaccination. Which test distinguishes vaccine-strain from wild-type disease?',
    choices: [
      'Tzanck smear of the vesicle',
      'Varicella IgM on serum',
      'Nucleic acid testing with genotyping on a swab from the base of a lesion',
      'Varicella IgG avidity',
      'Nasopharyngeal swab for varicella nucleic acid testing',
    ],
    answer: 2,
    why: 'Lesion amplification is the most helpful test for confirming varicella or zoster, using scabs, vesicle fluid or cells from the base of a lesion, and genotyping on that specimen separates wild-type virus from the Oka vaccine strain. Varicella IgM has poor specificity and cannot separate primary infection from reinfection or reactivation, let alone strain. Avidity testing does not address strain. Nasopharyngeal specimens frequently give false negatives in a rash illness, and a Tzanck smear cannot even separate varicella-zoster from herpes simplex.',
    src: ['vi-cdc-vzv-lab'],
  },
];

const F_HC: Flashcard[] = [
  { id: 'fc-herpes-congenital-1', topic: 'herpes-congenital', front: 'Test of choice for a mucocutaneous herpes simplex lesion', back: 'Nucleic acid amplification on a swab from the unroofed lesion base. Culture sensitivity is low and falls as the lesion heals.' },
  { id: 'fc-herpes-congenital-2', topic: 'herpes-congenital', front: 'Why HSV IgM is not useful', back: 'It is not type-specific and can be positive in a recurrence, so it cannot date or locate infection.' },
  { id: 'fc-herpes-congenital-3', topic: 'herpes-congenital', front: 'Sensitivity of cerebrospinal fluid HSV nucleic acid testing', back: '96 to 98% with 95 to 99% specificity in adults; 75 to 100% in neonates and infants.' },
  { id: 'fc-herpes-congenital-4', topic: 'herpes-congenital', front: 'Negative first CSF HSV test, syndrome still fits: what next', back: 'Repeat the amplification on a second cerebrospinal fluid specimen 3 to 7 days later. False negatives cluster with very early sampling, under 10 white cells/mm3 and inhibitors such as haemoglobin.' },
  { id: 'fc-herpes-congenital-5', topic: 'herpes-congenital', front: 'The neonatal HSV specimen set', back: 'Surface swabs (conjunctivae, mouth, nasopharynx, rectum), cerebrospinal fluid and whole blood for nucleic acid testing, plus a swab of any vesicle.' },
  { id: 'fc-herpes-congenital-6', topic: 'herpes-congenital', front: 'Best specimen for confirming varicella or zoster', back: 'Scabs, vesicle fluid or cells from the base of a lesion for nucleic acid testing. Genotyping separates wild-type from the Oka vaccine strain.' },
  { id: 'fc-herpes-congenital-7', topic: 'herpes-congenital', front: 'Standard test and window for congenital cytomegalovirus', back: 'Saliva nucleic acid testing, taken more than 1 hour after a breastfeed and within 3 weeks of birth, with urine to confirm a positive.' },
  { id: 'fc-herpes-congenital-8', topic: 'herpes-congenital', front: 'What a positive cytomegalovirus test after 21 days of life proves', back: 'That cytomegalovirus is present. It cannot establish congenital infection, because detection after 3 weeks could be post-partum infection.' },
  { id: 'fc-herpes-congenital-9', topic: 'herpes-congenital', front: 'Sensitivity of newborn saliva and dried blood spot cytomegalovirus assays', back: 'Liquid saliva 100% (95% CI 95.8 to 100) and dried saliva 97.4%; dried blood spot 28.3% with one primer set and 34.4% with two. All about 99.9% specific.' },
  { id: 'fc-herpes-congenital-10', topic: 'herpes-congenital', front: 'Why pp65 antigenaemia was replaced', back: 'It is less sensitive than quantitative nucleic acid testing and often cannot be performed in severe neutropenia, because it counts antigen-positive neutrophils.' },
  { id: 'fc-herpes-congenital-11', topic: 'herpes-congenital', front: 'The WHO standard behind cytomegalovirus loads', back: 'The First International Standard for CMV nucleic acid amplification, NIBSC 09/162. Loads are reported in IU/mL because copies/mL differed by about 0.5 to 1.5 log10 between assays.' },
  { id: 'fc-herpes-congenital-12', topic: 'herpes-congenital', front: 'Epstein-Barr virus pattern for primary infection and for past infection', back: 'Primary: VCA IgM positive with EBNA IgG absent. Past: VCA IgG with EBNA IgG, no IgM. EBNA IgG appears only 2 to 4 months after onset.' },
  { id: 'fc-herpes-congenital-13', topic: 'herpes-congenital', front: 'Heterophile antibody in a young child', back: 'Often absent in children with infectious mononucleosis, and it gives both false positives and false negatives. Use the VCA and EBNA panel instead.' },
  { id: 'fc-herpes-congenital-14', topic: 'herpes-congenital', front: 'What a persistently high whole-blood HHV-6 load suggests', back: 'Chromosomally integrated HHV-6: under 1% of people, one or more genomes per nucleated cell, loads above about 5.5 log10 copies/mL that do not move. Confirm by genome ratio or hair follicle testing.' },
  { id: 'fc-herpes-congenital-15', topic: 'herpes-congenital', front: 'Congenital syphilis: specimen and the titre rule', back: 'Quantitative nontreponemal test (RPR or VDRL) on neonate serum, not cord blood. An infant titre fourfold or more above the parental titre at delivery is proven or highly probable congenital syphilis.' },
];

const C_HC: CaseFile[] = [
  {
    id: 'case-herpes-congenital-1', topic: 'herpes-congenital',
    title: 'Day 8: a febrile neonate with a seizure',
    setting: 'An 8-day-old born at term is brought in with poor feeding, temperature instability and a brief focal seizure. Delivery was vaginal; the birth parent reported no history of genital herpes. No rash is seen on the first examination.',
    steps: [
      {
        prompt: 'The team starts a sepsis work-up. What virology goes with it?',
        data: [
          { label: 'Age', value: '8 days' },
          { label: 'Temperature', value: '36.1 degrees C', flag: 'low' },
          { label: 'CSF white cells', value: '42 /mm3', flag: 'high' },
          { label: 'Alanine aminotransferase', value: '210 U/L', flag: 'high' },
        ],
        choices: [
          { text: 'HSV testing on cerebrospinal fluid, blood and surface swabs', correct: true, feedback: 'Correct. The absence of a parental history means little: most neonatal herpes follows unrecognised infection, and the set covers skin, central nervous system and disseminated disease.' },
          { text: 'Cerebrospinal fluid HSV nucleic acid testing alone, with no surface swabs', feedback: 'That misses disseminated disease, which the raised alanine aminotransferase already hints at, and gives no surface data.' },
          { text: 'HSV IgM and IgG on the infant', feedback: 'Maternal IgG crosses the placenta and neonatal IgM is unreliable. Serology does not diagnose neonatal herpes.' },
          { text: 'Wait for a rash before testing for herpes simplex', feedback: 'Up to half of neonates with disease never have vesicles, and central nervous system disease presents exactly like this.' },
        ],
      },
      {
        prompt: 'The laboratory asks whether to set up culture as well as amplification. What do you say?',
        choices: [
          { text: 'Culture only, since it is the reference method', feedback: 'Amplification is now the standard method on cerebrospinal fluid and blood, and culture is far slower.' },
          { text: 'Amplification now, with culture kept only for an isolate', correct: true, feedback: 'Right. The median turnaround was 7.6 days for culture against 0.8 days for amplification, and only culture yields a viable isolate for phenotypic susceptibility work.' },
          { text: 'Neither; send a Tzanck smear from the oropharynx', feedback: 'A Tzanck smear cannot separate herpes simplex from varicella-zoster and has been displaced.' },
          { text: 'Amplification on surface swabs only, to spare the infant a lumbar puncture', feedback: 'A positive surface swab does not tell you whether the central nervous system is involved, which changes the duration of treatment.' },
        ],
      },
      {
        prompt: 'Cerebrospinal fluid and blood HSV nucleic acid tests are positive; surface swabs are positive at mouth and conjunctiva. How is the result reported?',
        data: [
          { label: 'CSF HSV DNA', value: 'Detected', flag: 'high' },
          { label: 'Whole blood HSV DNA', value: 'Detected', flag: 'high' },
          { label: 'Surface swabs', value: 'Mouth and conjunctiva detected', flag: 'high' },
        ],
        choices: [
          { text: 'HSV DNA detected, with the type and every specimen listed', correct: true, feedback: 'Yes. Site-by-site reporting is what distinguishes skin-eye-mouth disease from central nervous system and disseminated disease, and a critical result is telephoned.' },
          { text: '"HSV positive" with no specimen detail', feedback: 'The specimen is the result in neonatal herpes: without it the clinician cannot classify the disease.' },
          { text: 'Report only the cerebrospinal fluid result, as the others add nothing', feedback: 'The blood and surface results document dissemination and the extent of replication.' },
          { text: 'Hold all results until the type-specific serology returns', feedback: 'Serology adds nothing here and holding a critical result delays treatment.' },
        ],
      },
      {
        prompt: 'A week later the clinical team asks for a repeat cerebrospinal fluid test. What is that for?',
        choices: [
          { text: 'To document cerebrospinal fluid clearance', correct: true, feedback: 'Correct: a repeat near the end of therapy is used to show the cerebrospinal fluid has cleared, and a persistently positive result extends treatment.' },
          { text: 'To measure the cycle threshold and judge severity', feedback: 'Cycle threshold is semiquantitative and not commutable; it is not a severity score.' },
          { text: 'To type the virus, which the first test could not do', feedback: 'HSV-1 and HSV-2 are distinguished on the original specimen by the type-specific assay.' },
          { text: 'To check for varicella-zoster co-infection', feedback: 'Nothing here suggests varicella-zoster, and a negative cerebrospinal fluid result would not exclude it anyway.' },
        ],
      },
    ],
    takeaway: 'Neonatal herpes is diagnosed on a specimen set, not a test, and the absence of a parental history argues nothing. Amplification gives the answer in a day; culture survives only to grow an isolate for susceptibility work.',
    src: ['vi-dominguez-2018', 'vi-tunkel-2008', 'vi-cdc-sti-herpes'],
  },
  {
    id: 'case-herpes-congenital-2', topic: 'herpes-congenital',
    title: 'A referred saliva result at 23 days',
    setting: 'A 23-day-old is referred from a community clinic with a positive saliva cytomegalovirus nucleic acid test collected on day 22 of life, after the infant failed the newborn hearing screen on one ear. The infant is breastfed and otherwise well. The family wants to know whether the hearing loss is from cytomegalovirus.',
    steps: [
      {
        prompt: 'What does the day 22 saliva result establish?',
        data: [
          { label: 'Day of life at collection', value: '22' },
          { label: 'Saliva CMV DNA', value: 'Detected', flag: 'high' },
          { label: 'Feeding', value: 'Breastfed' },
          { label: 'Hearing screen', value: 'Refer, left ear', flag: 'high' },
        ],
        choices: [
          { text: 'Congenital cytomegalovirus infection, since the infant is under 1 month old', feedback: 'The window is 3 weeks, not a month: a specimen taken on day 22 falls outside it by a day.' },
          { text: 'Cytomegalovirus is present, but congenital infection is not proved', correct: true, feedback: 'Right. Detection after 3 weeks could be post-partum infection, and breast milk is a common route.' },
          { text: 'A false positive from breast milk, which can be dismissed', feedback: 'Breast milk explains a possible saliva contaminant, but it is not a reason to dismiss the result; urine testing addresses it.' },
          { text: 'Nothing at all, because saliva is not a valid specimen', feedback: 'Saliva amplification is the standard test for congenital cytomegalovirus; the problem here is the day, not the specimen.' },
        ],
      },
      {
        prompt: 'Which test do you send now to address the contamination question?',
        choices: [
          { text: 'Urine cytomegalovirus nucleic acid test', correct: true, feedback: 'Correct. Urine confirms a positive saliva result and is not contaminated by breast milk.' },
          { text: 'Cytomegalovirus IgM on infant serum', feedback: 'Congenital cytomegalovirus cannot be diagnosed by antibody testing at all.' },
          { text: 'Cytomegalovirus IgG avidity on the birth parent', feedback: 'Parental results describe parental infection; about 40% of primary maternal infections transmit and under 2% of non-primary ones, so they cannot settle the infant status.' },
          { text: 'Repeat saliva after stopping breastfeeding for 24 hours', feedback: 'A clean saliva result still cannot prove congenital infection past day 21, and interrupting feeding to get it is not justified.' },
        ],
      },
      {
        prompt: 'Urine is positive. The family asks whether anything can still prove the infection was congenital.',
        data: [
          { label: 'Urine CMV DNA', value: 'Detected', flag: 'high' },
          { label: 'Day of life now', value: '23' },
        ],
        choices: [
          { text: 'Retrospective testing of the newborn dried blood spot', correct: true, feedback: 'Yes, and the limits must be stated: dried blood spot sensitivity was 28.3% with one primer set and 34.4% with two, at about 99.9% specificity.' },
          { text: 'A dried blood spot test, which will settle it either way', feedback: 'Only a positive settles it. At that sensitivity a negative leaves the question open.' },
          { text: 'Cytomegalovirus IgG on the infant at 12 months', feedback: 'Persisting IgG beyond maternal antibody shows infection at some point, not that it was congenital.' },
          { text: 'A repeat urine load in 4 weeks to see whether it rises', feedback: 'Shedding continues for months either way, so the trend does not date the infection.' },
        ],
      },
      {
        prompt: 'The dried blood spot is positive. What does the laboratory report say?',
        choices: [
          { text: 'Dried blood spot CMV DNA detected, with the sensitivity stated', correct: true, feedback: 'Right. The report carries the interpretation and the limit of the method, so nobody uses a future negative the same way.' },
          { text: '"CMV PCR positive" with no comment', feedback: 'Without the interpretive comment the next clinician will read a negative dried blood spot as exclusion.' },
          { text: 'Report it as a screening result not for clinical use', feedback: 'It is being used clinically and informatively here; the honest report states what a positive and a negative each mean.' },
          { text: 'Report the cycle threshold as a measure of congenital viral burden', feedback: 'Cycle threshold is not commutable between assays and is not a burden measure.' },
        ],
      },
      {
        prompt: 'What goes to the clinical team alongside the result?',
        choices: [
          { text: 'That congenital infection is supported, with follow-up', correct: true, feedback: 'Yes. The teaching point travels with the result: a saliva swab on day 10 would have answered the question outright.' },
          { text: 'A recommendation for a specific antiviral regimen and dose', feedback: 'Treatment belongs to the clinical team; the laboratory reports what the result proves and what it cannot.' },
          { text: 'A note that parental serology should be sent to confirm', feedback: 'Parental serology does not establish infant infection.' },
          { text: 'Nothing further; the numbers speak for themselves', feedback: 'They do not: the window arithmetic is the whole reason this case needed three specimens.' },
        ],
      },
    ],
    takeaway: 'The congenital cytomegalovirus window is 21 days, and a day 22 specimen cannot prove congenital infection however positive it is. Urine confirms a saliva result; a positive newborn dried blood spot can rescue the diagnosis, but its 28 to 34% sensitivity means a negative cannot.',
    src: ['vi-cdc-cmv-lab', 'vi-boppana-2011', 'vi-boppana-2010', 'vi-hse-torch'],
  },
];

/* ══════════════════ assembled ══════════════════ */

export const DOMAIN: Domain = {
  sources: SOURCES,
  topics: [T_DX, T_BB, T_HC],
  questions: [...Q_DX, ...Q_BB, ...Q_HC],
  flashcards: [...F_DX, ...F_BB, ...F_HC],
  cases: [...C_DX, ...C_BB, ...C_HC],
  notConfirmed: NOT_CONFIRMED,
};
