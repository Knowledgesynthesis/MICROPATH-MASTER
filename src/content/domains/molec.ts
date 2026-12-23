import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* ═════════════════════════════ sources ═════════════════════════════ */

const SOURCES: Source[] = [
  { id: 'mo-fda-ldt', label: 'US Food and Drug Administration. Laboratory developed tests: status of the May 2024 final rule after vacatur', year: 2025, url: 'https://www.fda.gov/medical-devices/in-vitro-diagnostics/laboratory-developed-tests' },
  { id: 'mo-miqe2', label: 'Bustin SA and others. MIQE 2.0: revision of the minimum information for publication of quantitative real-time PCR experiments guidelines. Clin Chem 2025', year: 2025, url: 'https://doi.org/10.1093/clinchem/hvaf043' },
  { id: 'mo-ung-1990', label: 'Longo MC, Berninger MS, Hartley JL. Use of uracil DNA glycosylase to control carry-over contamination in polymerase chain reactions. Gene 1990;93:125-8', year: 1990, url: 'https://doi.org/10.1016/0378-1119(90)90145-h' },
  { id: 'mo-cfr-1253', label: '42 CFR 493.1253: establishment and verification of performance specifications (CLIA)', year: 2026, url: 'https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-G/part-493/subpart-K/subject-group-ECFR3869d7579e73f91/section-493.1253' },
  { id: 'mo-cfr-1256', label: '42 CFR 493.1256: control procedures (CLIA)', year: 2026, url: 'https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-G/part-493/subpart-K/subject-group-ECFR3869d7579e73f91/section-493.1256' },
  { id: 'mo-janda-2007', label: 'Janda JM, Abbott SL. 16S rRNA gene sequencing for bacterial identification in the diagnostic laboratory: pluses, perils, and pitfalls. J Clin Microbiol 2007;45:2761-4', year: 2007, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2045242' },
  { id: 'mo-nibsc-cmv', label: 'NIBSC 09/162. First WHO International Standard for human cytomegalovirus for nucleic acid amplification techniques: instructions for use', year: 2010, url: 'https://www.nibsc.org/documents/ifu/09-162.pdf' },
  { id: 'mo-karius-2019', label: 'Blauwkamp TA and others. Analytical and clinical validation of a microbial cell-free DNA sequencing test for infectious disease. Nat Microbiol 2019;4:663-74', year: 2019, url: 'https://doi.org/10.1038/s41564-018-0349-6' },
  { id: 'mo-wilson-2019', label: 'Wilson MR and others. Clinical metagenomic sequencing for diagnosis of meningitis and encephalitis. N Engl J Med 2019;380:2327-40', year: 2019, url: 'https://doi.org/10.1056/NEJMoa1803396' },
  { id: 'mo-aptima', label: 'Hologic. Aptima Combo 2 assay for Chlamydia trachomatis and Neisseria gonorrhoeae: instructions for use (FDA-cleared package insert)', year: 2022, url: 'https://www.hologic.com/sites/default/files/package-insert/502446-IFU-PI_003_01.pdf' },
  { id: 'mo-kanwar-2020', label: 'Kanwar N and others. Comparison of the ID Now Influenza A and B 2, cobas Influenza A/B, and Xpert Xpress Flu point-of-care nucleic acid amplification tests for influenza A/B virus detection in children. J Clin Microbiol 2020;58:e01611-19', year: 2020, url: 'https://doi.org/10.1128/JCM.01611-19' },
  { id: 'mo-carbar', label: 'US Food and Drug Administration. 510(k) decision summary K152614: Xpert Carba-R assay', year: 2016, url: 'https://www.accessdata.fda.gov/cdrh_docs/reviews/K152614.pdf' },
  { id: 'mo-vanb-2009', label: 'Mak A, Miller MA, Chong G, Monczak Y. Comparison of PCR and culture for screening of vancomycin-resistant enterococci: highly disparate results for vanA and vanB. J Clin Microbiol 2009;47:4136-7', year: 2009, url: 'https://doi.org/10.1128/JCM.01547-09' },
  { id: 'mo-rpob-2021', label: 'Fitzgibbon MM and others. False detection of rifampicin resistance using Xpert MTB/RIF Ultra assay due to an A451V mutation in Mycobacterium tuberculosis. JAC Antimicrob Resist 2021;3:dlab101', year: 2021, url: 'https://doi.org/10.1093/jacamr/dlab101' },
  { id: 'mo-idsa-asm-2024', label: 'Miller JM and others. Guide to utilization of the microbiology laboratory for diagnosis of infectious diseases: 2024 update by the IDSA and ASM. Clin Infect Dis 2024', year: 2024, url: 'https://doi.org/10.1093/cid/ciae104', note: 'abstract and scope read; full tables behind subscription' },
  { id: 'mo-shea-dxstew', label: 'Fabre V and others. Principles of diagnostic stewardship: a practical guide from the SHEA diagnostic stewardship task force. Infect Control Hosp Epidemiol 2023', year: 2023, url: 'https://doi.org/10.1017/ice.2023.5' },
  { id: 'mo-tansarli-2020', label: 'Tansarli GS, Chapin KC. Diagnostic test accuracy of the BioFire FilmArray meningitis/encephalitis panel: a systematic review and meta-analysis. Clin Microbiol Infect 2020;26:281-90', year: 2020, url: 'https://doi.org/10.1016/j.cmi.2019.11.016' },
  { id: 'mo-trujillo-2022', label: 'Trujillo-Gomez J and others. BioFire FilmArray meningitis/encephalitis panel for the aetiological diagnosis of central nervous system infections: systematic review and diagnostic test accuracy meta-analysis. EClinicalMedicine 2022;44:101275', year: 2022, url: 'https://doi.org/10.1016/j.eclinm.2022.101275' },
  { id: 'mo-vaugon-2022', label: 'Vaugon E and others. Diagnostic accuracy of rapid one-step PCR assays for detection of herpes simplex virus-1 and -2 in cerebrospinal fluid: systematic review and meta-analysis. Clin Microbiol Infect 2022;28:1547-57', year: 2022, url: 'https://doi.org/10.1016/j.cmi.2022.06.004' },
  { id: 'mo-peri-2022', label: 'Peri AM and others. Performance of the BioFire blood culture identification 2 panel (BCID2) for detection of bloodstream pathogens and their resistance markers: systematic review and meta-analysis. BMC Infect Dis 2022;22:794', year: 2022, url: 'https://doi.org/10.1186/s12879-022-07772-x', note: 'publisher site refused a fetch; read through the PubMed record' },
  { id: 'mo-timbrook-2017', label: 'Timbrook TT and others. The effect of molecular rapid diagnostic testing on clinical outcomes in bloodstream infections: a systematic review and meta-analysis. Clin Infect Dis 2017;64:15-23', year: 2017, url: 'https://doi.org/10.1093/cid/ciw649' },
  { id: 'mo-buss-2015', label: 'Buss SN and others. Multicenter evaluation of the BioFire FilmArray gastrointestinal panel for etiologic diagnosis of infectious gastroenteritis. J Clin Microbiol 2015;53:915-25', year: 2015, url: 'https://doi.org/10.1128/JCM.02674-14' },
  { id: 'mo-fda-pneumo', label: 'US Food and Drug Administration. 510(k) decision summary K180966: BioFire FilmArray Pneumonia Panel', year: 2018, url: 'https://www.accessdata.fda.gov/cdrh_docs/reviews/K180966.pdf' },
  { id: 'mo-rp21', label: 'bioMerieux. BIOFIRE Respiratory 2.1 (RP2.1) panel product information: 22 targets, 45-minute turnaround', year: 2026, url: 'https://www.biomerieux.com/us/en/our-offer/clinical-products/biofire-respiratory-2-1-panels.html', note: 'manufacturer product page' },
  { id: 'mo-me-bmx', label: 'bioMerieux. BIOFIRE FILMARRAY meningitis/encephalitis (ME) panel product information: 14 targets, one-hour turnaround', year: 2026, url: 'https://biomerieux.com/us/en/our-offer/clinical-products/biofire-meningitis-encephalitis-panel.html', note: 'manufacturer product page' },
  { id: 'mo-cdc-stec', label: 'Centers for Disease Control and Prevention. Recommendations for diagnosis of Shiga toxin-producing Escherichia coli infections by clinical laboratories. MMWR 2009;58(RR-12)', year: 2009, url: 'https://www.cdc.gov/mmWR/preview/mmwrhtml/rr5812a1.htm' },
  { id: 'mo-idsa-diarrhea', label: 'Shane AL and others. 2017 IDSA clinical practice guidelines for the diagnosis and management of infectious diarrhea. Clin Infect Dis 2017;65:e45-80', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5850553' },
  { id: 'mo-idsa-cdi', label: 'McDonald LC and others. Clinical practice guidelines for Clostridium difficile infection in adults and children: 2017 update by the IDSA and SHEA', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/6018983' },
  { id: 'mo-ochoa-2016', label: 'Ochoa TJ and others. Diarrheagenic Escherichia coli: prevalence and pathotype distribution in children from Peruvian rural communities. Am J Trop Med Hyg 2016;95:574-9', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5014262' },
  { id: 'mo-asx-infants', label: 'Prospective cohort of 362 healthy infants followed to 12 months with monthly nasopharyngeal quantitative PCR: symptomatic and asymptomatic respiratory viral infection in the first year of life. Clin Infect Dis 2015', year: 2015, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4318943', note: 'read as PMC full text; cited for its asymptomatic-detection figures' },
  { id: 'mo-rao-2021', label: 'Rao S and others. Effect of rapid respiratory virus testing on antibiotic prescribing among children presenting to the emergency department with acute respiratory illness: a randomized clinical trial. JAMA Netw Open 2021;4:e2111836', year: 2021, url: 'https://doi.org/10.1001/jamanetworkopen.2021.11836' },
  { id: 'mo-lcd-gip', label: 'Centers for Medicare and Medicaid Services. Local coverage determination L38227: gastrointestinal pathogen panels utilizing multiplex nucleic acid amplification techniques', year: 2023, url: 'https://www.cms.gov/medicare-coverage-database/view/lcd.aspx?LCDId=38227' },
];

/* ═════════════════ 1. amplification and sequencing ═════════════════ */

const T_METHODS: Topic = {
  id: 'nat-methods',
  name: 'Amplification and sequencing',
  short: 'Amplify',
  pillar: 'virus',
  hue: 195,
  icon: 'Dna',
  oneLiner: 'A curve crossing a threshold is a measurement, not a diagnosis: the controls, the calibrator and the validation decide what it means.',
  bigIdeas: [
    'Amplification turns a few copies into a signal. Everything that makes it powerful - exponential gain, sub-copy sensitivity - also makes it fragile: one microlitre of yesterday\'s amplicon reproduces perfectly.',
    'The quantification cycle is a position on a curve, not a quantity. It becomes a quantity only through a calibrator traceable to an international standard, and only inside the log-linear range.',
    'Every control answers one question. Negative: did anything contaminate the reagents? Extraction: did nucleic acid come out of this specimen? Internal amplification: did this reaction work? Positive: can the assay detect the target at all?',
    'Verification and validation are different jobs. A cleared assay used as cleared is verified against the manufacturer\'s claims; any modification, or any assay built in-house, must have its performance established from scratch.',
    'Sequencing answers questions in layers: one gene names a genus or species, a targeted panel names mutations, a whole genome relates isolates, metagenomics finds the unexpected and is read against a background of commensals.',
    'Nucleic acid is not an organism. Dead bacteria, cleared infections, carried genes and colonising flora all give true-positive amplification and the wrong clinical answer.',
  ],
  tools: ['pcr-lab', 'method-picker', 'contamination-hunt', 'seq-ladder'],
  facts: [
    {
      title: 'The vocabulary, once',
      body: '- Nucleic acid amplification test (NAAT): the umbrella term for every test that copies a nucleic acid target. PCR, transcription-mediated amplification and loop-mediated amplification are all NAATs.\n- Target amplification copies the target itself; signal amplification multiplies the label on a fixed number of targets (branched DNA, hybrid capture).\n- Primer: short oligonucleotide that defines where copying starts. Probe: labelled oligonucleotide that reports a specific product. Amplicon: the copied fragment.\n- Quantification cycle (Cq, often reported as Ct): the cycle at which fluorescence crosses the threshold.\n- Internal control: a target added to or present in every reaction to prove that this reaction amplified.\n- Limit of detection: lowest concentration detected in a stated proportion of replicates, usually 95%. Analytical specificity: the assay does not detect what it should not.\n- Laboratory-developed test: an assay designed, made and used inside one laboratory.',
      src: ['mo-miqe2', 'mo-cfr-1253'],
    },
    {
      title: 'What the amplification curve is made of',
      body: 'Fluorescence is flat while product is below the detection floor (the baseline), rises exponentially while reagents are in excess, then flattens as primers and nucleotides run out. Only the exponential phase carries quantitative information. The threshold is a horizontal line drawn in that phase; the cycle at which the curve crosses it is the Cq. A high starting copy number crosses early; a low one crosses late. The plateau height says nothing about input.',
      src: ['mo-miqe2'],
    },
    {
      title: 'Efficiency: the slope of the standard curve',
      body: 'Plot Cq against log10 of input copies across a dilution series. Efficiency is calculated as %E = 100 x (-1 + 10^(-1/slope)). A slope of -3.32 is 100% efficiency: every tenfold change in input moves the Cq by 3.32 cycles, so a hundredfold change moves it by 6.64. A slope flatter than -3.32 (for example -3.9) means the reaction is losing yield each cycle; a slope steeper than -3.32 means an apparent efficiency above 100%, which is a sign of inhibition at the high-concentration end or of pipetting error, not of a better assay.',
      src: ['mo-miqe2'],
    },
    {
      title: 'RNA targets need a transcription step first',
      body: 'Reverse transcriptase copies RNA into complementary DNA before amplification. In a one-step assay the reverse transcription and the PCR run in the same tube; in a two-step assay cDNA is made first and aliquoted. RNA is the substrate for respiratory virus assays, enterovirus and parechovirus in cerebrospinal fluid, and all quantitative plasma viral loads for RNA viruses, which is why pre-analytical RNase exposure and delayed separation of plasma lower the result. Transcription-mediated amplification needs no separate step: it amplifies RNA directly.',
      src: ['mo-aptima', 'mo-miqe2'],
    },
    {
      title: 'Probe chemistry or melting curve',
      body: '- A hydrolysis probe sits between the primers and is cut during extension, releasing its reporter from its quencher. Signal appears only when the specific product is made, so several targets can be read in one tube by using different dyes.\n- An intercalating dye binds any double-stranded product, including primer dimers and mispriming. A melting curve is then obligatory: after cycling, the product is heated slowly and the fluorescence derivative plotted against temperature. A specific amplicon melts as one sharp peak at its own melting temperature; a primer dimer, being short and AT-rich, melts well below it.\n- Melting analysis is also diagnostic in its own right: probe-based melting shifts are how resistance mutations inside a probe window are reported.',
      src: ['mo-miqe2', 'mo-rpob-2021'],
    },
    {
      title: 'Digital PCR counts instead of comparing',
      body: 'The reaction is divided into thousands of droplets or wells, each with zero, one or a few targets. After end-point amplification the partitions are scored positive or negative and the starting concentration is calculated from the Poisson distribution. There is no standard curve and no Cq, so results are less disturbed by inhibitors and by small differences in efficiency. The cost is throughput and price, so clinical use is confined to very low targets and to small differences that a comparative assay cannot resolve.',
      src: ['mo-miqe2'],
    },
    {
      title: 'Isothermal chemistries behind point-of-care devices',
      body: 'These amplify at one temperature, so they need no thermal cycler and fit in a cartridge. Transcription-mediated amplification uses reverse transcriptase and RNA polymerase to make RNA copies from a DNA intermediate and is the chemistry of the cleared chlamydia and gonorrhoea assays, which target 23S rRNA of Chlamydia trachomatis and 16S rRNA of Neisseria gonorrhoeae and detect them with acridinium-ester probes read as relative light units. Loop-mediated amplification uses several primers and a strand-displacing polymerase; nicking-enzyme amplification drives the influenza point-of-care platforms. In 201 children tested against a reference influenza PCR, a nicking-enzyme device reached 93.2% sensitivity for influenza A and 97.2% for B, with specificity above 97% and a 0.5% invalid rate.',
      src: ['mo-aptima', 'mo-kanwar-2020'],
    },
    {
      title: 'Quantitative results and international units',
      body: 'A viral load is comparable between laboratories only if the calibrator is traceable to a WHO international standard. The first international standard for human cytomegalovirus for nucleic acid amplification (NIBSC 09/162, whole Merlin-strain virus) is assigned 5 x 10^6 International Units per vial when reconstituted in 1 mL, and is used to calibrate secondary reference material. Report in IU/mL and log10 IU/mL. The lower limit of quantification is the lowest value that meets the assay\'s accuracy and precision criteria; the limit of detection lies below it. "Detected, below the limit of quantification" means target is present and cannot be counted, which is not the same as "not detected".',
      src: ['mo-nibsc-cmv', 'mo-miqe2'],
      varies: true,
    },
    {
      title: 'Controls, and what each one proves',
      body: '- No-template control: water in place of specimen, carried through amplification. Amplification here means reagent or cross-contamination; in a diagnostic run the results are not reported and the analysis is repeated.\n- Negative control: the full matrix without target. A sample counts as positive only if its Cq precedes the negative control\'s by at least 5 cycles.\n- Positive control: target at or just above the limit of detection, so it tests sensitivity rather than merely proving the enzyme is alive.\n- Extraction control: added before lysis, it proves that nucleic acid was recovered from this specimen.\n- Internal amplification control: a separate target in each reaction. If the specimen target is negative AND the internal control fails, the reaction was inhibited and the result is invalid, not negative.\n- CLIA requires controls at least once each day patient specimens are assayed: two concentrations for a quantitative procedure, a negative and a positive control material for a qualitative one.',
      src: ['mo-miqe2', 'mo-cfr-1256'],
    },
    {
      title: 'Inhibition looks like a negative and is not one',
      body: 'Haem, heparin, bile salts, polysaccharides, urine urea and melanin carried through extraction slow or stop polymerase. The signature is a late or absent internal control with a negative target, sometimes with a flattened standard-curve slope on a quantitative assay. The responses are dilution of the extract (which also dilutes the target), re-extraction with a different chemistry, or a different specimen. Reporting such a run as negative is the error that matters, because the clinician reads it as absence.',
      src: ['mo-miqe2'],
    },
    {
      title: 'Carry-over contamination and how it is engineered out',
      body: 'A single successful reaction makes about 10^9 to 10^12 copies, perfectly structured for re-amplification. Two defences work together. Physically, the workflow runs one way: separate rooms or hoods for reagent preparation, specimen addition and post-amplification handling, with dedicated coats, pipettes and filtered tips, and air flowing from clean to dirty. Chemically, dUTP replaces dTTP in all products, and every new reaction is pre-treated with uracil-DNA glycosylase, which cleaves uracil from uracil-containing DNA and blocks its replication while leaving natural thymine-containing template untouched; the enzyme is then heat-inactivated before cycling. After a contamination event, the response is to stop reporting from the affected assay, decontaminate surfaces and pipettes with hypochlorite followed by water, open fresh reagent lots, run blanks across the suspect area, and only then re-run patient material.',
      src: ['mo-ung-1990', 'mo-miqe2'],
    },
    {
      title: 'Verification against validation',
      body: 'Under CLIA, an unmodified cleared or approved assay is verified: the laboratory shows that it obtains accuracy, precision and a reportable range comparable to those established by the manufacturer, and confirms that the manufacturer\'s reference intervals suit its own population. Change the specimen type, the extraction platform, the volume or the primers, or build the assay in-house, and the laboratory must establish, before reporting any patient result, accuracy, precision, analytical sensitivity, analytical specificity including interfering substances, the reportable range and reference intervals. In practice that means a limit-of-detection dilution series with replicates, within-run and between-run precision, a linearity panel for a quantitative assay, and a cross-reactivity panel.',
      src: ['mo-cfr-1253'],
    },
    {
      title: 'Who regulates a laboratory-developed test in 2026',
      body: 'The FDA final rule of May 2024 that would have brought laboratory-developed tests under medical-device regulation was vacated by a federal district court on 31 March 2025. The agency did not appeal, and on 19 September 2025 it published a rule reverting the regulation to the text in force before May 2024. As of December 2026, laboratory-developed tests are therefore overseen through CLIA and accreditation bodies, not as FDA-regulated devices, and the staged phase-out of enforcement discretion described in the 2024 rule does not apply. Nothing about the laboratory\'s own obligation to establish performance specifications changed.',
      src: ['mo-fda-ldt', 'mo-cfr-1253'],
      updated: 'Updated 2025',
    },
    {
      title: 'Sequencing layer one: Sanger of 16S rRNA and ITS',
      body: 'For a cultured isolate that biochemical and mass-spectrometric identification cannot place, amplify and sequence the 16S rRNA gene (bacteria) or the internal transcribed spacer region (fungi) and compare with a curated database. Sequence at least 500 to 525 bases, ideally 1300 to 1500. Species identification needs more than 99% similarity, ideally more than 99.5%; genus identification succeeds in over 90% of cases. Two limits are structural: some species pairs share more than 99.5% 16S similarity while sharing only 23 to 50% DNA relatedness, so the closest match is not an identification; and public databases carry errors, with at least 5% of searched sequences in one audit substantially wrong.',
      src: ['mo-janda-2007'],
    },
    {
      title: 'Sequencing layers two to four: targeted, whole-genome, metagenomic',
      body: '- Targeted next-generation sequencing reads a defined gene set deeply: resistance determinants, mixed populations, minority variants.\n- Whole-genome sequencing of an isolate answers relatedness questions. It is the reference method for outbreak comparison and for full resistance-gene inventories, in days rather than hours.\n- Metagenomic sequencing reads everything in the specimen without a target. In 204 children and adults with suspected meningitis or encephalitis at eight hospitals, cerebrospinal fluid metagenomics found 13 of 58 nervous-system infections (22%) that routine testing missed, of which 8 had a likely clinical effect and 7 changed treatment; it also missed 26 infections, 11 diagnosed by serology alone, 7 from tissue other than cerebrospinal fluid and 8 because pathogen titres in cerebrospinal fluid were too low.\n- Plasma microbial cell-free DNA sequencing reports 1250 organisms; in validation it agreed with blood culture in 93.7% of 350 sepsis alerts and identified an adjudicated cause more often than all other microbiology combined (169 against 132), but in 166 patients with no adjudicated cause it still reported organisms in 62, read as commensals and incidental findings.',
      src: ['mo-wilson-2019', 'mo-karius-2019'],
    },
    {
      title: 'When a nucleic acid test is the wrong test',
      body: '- After treatment: DNA and RNA persist in cleared infections, so a positive result is not relapse and panels must not be used as a test of cure.\n- Colonisation: carriage gives a true positive with no disease. Asymptomatic infants shed respiratory virus in about 28% of routine nasopharyngeal specimens, rhinovirus most often.\n- A gene without expression, or in the wrong organism: vanB PCR on rectal swabs had a positive predictive value of 1.42% against culture (70 of 4925 positives grew vancomycin-resistant enterococci) because anaerobic gut flora carry vanB on transposons.\n- A variant inside a probe window read as resistance: an rpoB A451V substitution at codon 532, inside the probe covering codons 525 to 536, was reported as rifampicin resistance in isolates that were phenotypically susceptible, which is why a genotypic resistance call in a low-prevalence setting is confirmed by sequencing or phenotype.\n- Off-panel: a syndromic panel answers only for its target list. A negative panel is not a negative specimen, and susceptibility still comes from an isolate.',
      src: ['mo-vanb-2009', 'mo-rpob-2021', 'mo-asx-infants', 'mo-carbar'],
    },
  ],
  traps: [
    'Reading a Cq as a quantity. Without a calibrator traceable to an international standard, a Cq compares only with other Cq values from the same run of the same assay.',
    'Reporting a target-negative, internal-control-failed reaction as negative. It is invalid: the reaction was inhibited and nothing was asked of the specimen.',
    'Calling a slope steeper than -3.32 a high-efficiency assay. Apparent efficiency above 100% signals inhibition or pipetting error at one end of the curve.',
    'Treating "detected, below the limit of quantification" as "not detected". Target is present; it cannot be counted.',
    'Trusting the closest BLAST hit. Two species can share over 99.5% 16S similarity, and some database entries are simply wrong.',
    'Running a repeat of a contaminated assay on patient material before blanks have come back clean across the affected area.',
    'Using a verified cleared assay on a specimen type the clearance does not cover and calling it verified. Changing the matrix makes it a modified assay, with full performance specifications to establish.',
  ],
};

/* ───────── questions: nat-methods ───────── */

const Q_METHODS: Question[] = [
  {
    id: 'nat-methods-1',
    topic: 'nat-methods',
    stem: 'A laboratory builds a standard curve for a new quantitative assay over six tenfold dilutions. The fitted slope is -3.02 and the correlation coefficient is 0.998. What does the slope indicate?',
    choices: [
      'Efficiency close to 115%, suggesting inhibition or dilution error at one end of the curve',
      'Efficiency close to 100%, the expected result',
      'Efficiency close to 85%, so the assay loses yield each cycle',
      'Nothing about efficiency; only the correlation coefficient does',
    ],
    answer: 0,
    why: 'Efficiency is 100 x (-1 + 10^(-1/slope)); with slope -3.02 that is about 114%, and an apparent efficiency above 100% means the curve is distorted, usually by inhibitor carried into the concentrated dilutions or by a pipetting error, not by a superior reaction. A slope of -3.32 is 100%, so the second choice names the wrong number. A slope of about -3.9 would be the 85% case. The correlation coefficient describes how well the points fit a line, which can be excellent while the slope is wrong.',
    src: ['mo-miqe2'],
  },
  {
    id: 'nat-methods-2',
    topic: 'nat-methods',
    stem: 'A cerebrospinal fluid specimen is negative for every target on a multiplex panel, and the internal amplification control for that pouch also fails to amplify. What should the report say?',
    choices: [
      'No targets detected',
      'No targets detected, with a comment that the sample was of low volume',
      'Invalid result; repeat testing on a fresh aliquot or by another method',
      'Negative for bacteria, indeterminate for viruses',
    ],
    answer: 2,
    why: 'The internal control proves that this reaction amplified. When it fails alongside negative targets, nothing was asked of the specimen, so the only honest report is invalid with a repeat. Any wording containing "no targets detected" tells the clinician the pathogens are absent, which the run cannot support. Splitting the result by organism class is arbitrary: the failed control applies to the whole reaction.',
    src: ['mo-miqe2', 'mo-cfr-1256'],
  },
  {
    id: 'nat-methods-3',
    topic: 'nat-methods',
    stem: 'A molecular laboratory finds low-level amplification of one target in three unrelated specimens and in the no-template control on the same run, all with late quantification cycles. Which single measure addresses the most likely cause at its source?',
    choices: [
      'Raise the fluorescence threshold so late curves are not called',
      'Switch the assay from a hydrolysis probe to an intercalating dye with melting analysis',
      'Add dUTP to all reactions and pre-treat each new reaction with uracil-DNA glycosylase',
      'Increase the extraction input volume to improve sensitivity',
    ],
    answer: 2,
    why: 'Amplification in the no-template control with the same target across unrelated specimens is amplicon carry-over, and substituting dUTP for dTTP with uracil-DNA glycosylase pre-treatment destroys previous products before cycling begins. Raising the threshold hides the contamination without removing it and would also lose genuine low-positive results. An intercalating dye is less specific than a probe and would make matters worse. A larger input volume amplifies the contaminating template along with everything else.',
    src: ['mo-ung-1990', 'mo-miqe2'],
  },
  {
    id: 'nat-methods-4',
    topic: 'nat-methods',
    stem: 'A hospital wants to run a cleared respiratory panel, which is cleared for nasopharyngeal swabs, on tracheal aspirates from ventilated children. Under CLIA, what must happen before results are reported?',
    choices: [
      'Nothing beyond the usual verification; the assay is FDA-cleared',
      'Verification of accuracy, precision and reportable range only',
      'A letter to the manufacturer requesting an extension of the clearance',
      'The laboratory must establish accuracy, precision, analytical sensitivity, analytical specificity, reportable range and reference intervals for the new matrix',
    ],
    answer: 3,
    why: 'Changing the specimen type makes the assay modified, and 42 CFR 493.1253(b)(2) then requires the laboratory to establish the full set of performance specifications for itself before any patient result leaves. Verification alone, whether of everything or of three parameters, is what an unmodified cleared assay used as cleared requires. Writing to the manufacturer does not relieve the laboratory of its own regulatory duty, and no reply changes what must be on file.',
    src: ['mo-cfr-1253'],
  },
  {
    id: 'nat-methods-5',
    topic: 'nat-methods',
    stem: 'In December 2026, which statement about oversight of laboratory-developed tests in the United States is correct?',
    choices: [
      'The FDA rule of May 2024 was vacated in court in 2025 and such tests are overseen through CLIA',
      'The FDA rule of May 2024 is in its second stage of phase-out of enforcement discretion',
      'Laboratory-developed tests now require premarket clearance before first clinical use',
      'Oversight passed from the FDA to the Centers for Medicare and Medicaid Services by statute in 2025',
    ],
    answer: 0,
    why: 'A federal district court vacated the rule on 31 March 2025, the FDA did not appeal, and on 19 September 2025 it reverted the regulatory text to its pre-2024 form, leaving CLIA and accreditation as the operating framework. The phase-out stages described in the 2024 rule never took effect, and no premarket clearance requirement applies. No statute transferred oversight; CLIA oversight of laboratories predates all of this and was never removed.',
    src: ['mo-fda-ldt'],
    updated: 'Updated 2025',
  },
  {
    id: 'nat-methods-6',
    topic: 'nat-methods',
    stem: 'A blood isolate cannot be identified by mass spectrometry. Sequencing 1400 bases of the 16S rRNA gene gives 99.7% similarity to two different named species, the top two hits differing from each other by three bases. What is the appropriate report?',
    choices: [
      'Report the top hit as the species identification',
      'Report to genus level and note that 16S cannot separate the two species',
      'Report as an unidentifiable organism and discard the isolate',
      'Report the top hit with a comment that similarity exceeded 99.5%',
    ],
    answer: 1,
    why: 'Similarity above 99.5% to more than one species, with only a few bases between the hits, is exactly the situation in which 16S cannot discriminate, and genus-level reporting with an explanatory comment is accurate while the species call is not. Naming the top hit, with or without the similarity figure, presents a tie as a result. The organism is identified to genus, so calling it unidentifiable understates what is known and discarding the isolate forfeits susceptibility testing.',
    src: ['mo-janda-2007'],
  },
  {
    id: 'nat-methods-7',
    topic: 'nat-methods',
    stem: 'A cytomegalovirus viral load on the same patient is 3.4 log10 IU/mL at one hospital and 4.1 log10 IU/mL at another on the same day. Both assays are calibrated to the WHO international standard. What explains the difference best?',
    choices: [
      'One laboratory reported copies and the other International Units',
      'Calibration to the international standard removes assay differences, so one result is an error',
      'Shared calibration harmonises units but not the target region, extraction or specimen matrix, so results remain assay-specific',
      'The difference is within the stated accuracy of any viral load and is not meaningful',
    ],
    answer: 2,
    why: 'The international standard fixes the unit, not the whole measurement: amplicon length, target region, extraction recovery and whether plasma or whole blood is used all shift the result, which is why trends are followed on one platform. Both results are already in International Units, so a unit mismatch is not the issue. A 0.7 log10 gap between platforms is a known systematic difference rather than an outright error, and it is larger than the roughly 0.5 log10 change usually taken as clinically significant, so dismissing it as noise is wrong.',
    src: ['mo-nibsc-cmv'],
    varies: true,
  },
  {
    id: 'nat-methods-8',
    topic: 'nat-methods',
    stem: 'A rectal screening swab is vanB-positive by PCR. Culture on selective medium grows no vancomycin-resistant enterococci. In a published series of 30 367 paired specimens, what was the positive predictive value of the vanB PCR, and why?',
    choices: [
      'About 85%, limited mainly by the sensitivity of selective culture',
      'About 1.4%, because anaerobic gut flora carry vanB on transposons',
      'About 50%, because enterococci lose the gene on subculture',
      'About 99%, so culture should be abandoned for screening',
    ],
    answer: 1,
    why: 'In that series 70 of 4925 PCR-positive specimens grew vancomycin-resistant enterococci, a positive predictive value of 1.42%, because Clostridium species, Eggerthella lenta and Ruminococcus species carry vanB on Tn1549 or Tn5382 and are abundant in stool. The 85% figure is the assay sensitivity, not its predictive value. Enterococci do not routinely shed vanB on subculture, and the negative predictive value, not the positive one, was near 99.9%, which is why the assay is useful for ruling out and useless for ruling in.',
    src: ['mo-vanb-2009'],
  },
  {
    id: 'nat-methods-9',
    topic: 'nat-methods',
    stem: 'Which finding is the expected signature of PCR inhibition rather than of a true negative?',
    choices: [
      'A sharp single melting peak at the expected melting temperature',
      'A negative target with a late or absent internal amplification control',
      'A negative target with an internal control at its usual quantification cycle',
      'Amplification in the no-template control at a late quantification cycle',
    ],
    answer: 1,
    why: 'Inhibition slows or stops polymerase for everything in the tube, so the internal control shifts late or disappears while the target stays negative; that pattern makes the result invalid. An internal control at its usual cycle with a negative target is the signature of a genuine negative. A clean melting peak describes a specific product, and amplification in the no-template control is contamination, a different failure with a different corrective action.',
    src: ['mo-miqe2'],
  },
];

/* ───────── flashcards: nat-methods ───────── */

const F_METHODS: Flashcard[] = [
  { id: 'fc-nat-methods-1', topic: 'nat-methods', front: 'Standard-curve slope for 100% PCR efficiency, and the formula', back: '-3.32. %E = 100 x (-1 + 10^(-1/slope)). A tenfold change in input moves the Cq by 3.32 cycles.' },
  { id: 'fc-nat-methods-2', topic: 'nat-methods', front: 'What does an internal amplification control prove?', back: 'That this particular reaction amplified. Target-negative plus failed internal control is invalid, not negative.' },
  { id: 'fc-nat-methods-3', topic: 'nat-methods', front: 'Two engineering defences against amplicon carry-over', back: 'Unidirectional workflow (separate reagent, specimen and post-amplification areas, clean-to-dirty airflow); dUTP in all products with uracil-DNA glycosylase pre-treatment of every new reaction.' },
  { id: 'fc-nat-methods-4', topic: 'nat-methods', front: 'Verification or validation: a cleared assay run on a specimen type outside its clearance', back: 'Validation. Changing the matrix makes it a modified assay, so accuracy, precision, analytical sensitivity and specificity, reportable range and reference intervals must all be established.' },
  { id: 'fc-nat-methods-5', topic: 'nat-methods', front: 'Status of FDA regulation of laboratory-developed tests, December 2026', back: 'The May 2024 rule was vacated on 31 March 2025, not appealed, and the regulatory text was reverted on 19 September 2025. Oversight runs through CLIA.' },
  { id: 'fc-nat-methods-6', topic: 'nat-methods', front: '16S rRNA sequencing: bases to sequence and similarity needed for a species call', back: 'At least 500-525 bases, ideally 1300-1500; more than 99% similarity (ideally >99.5%) for species, with genus achievable in over 90% of cases.' },
  { id: 'fc-nat-methods-7', topic: 'nat-methods', front: 'Lowest limit of detection physically possible for any qPCR, and why', back: 'Three target copies. Below that, Poisson sampling means the target is not reliably present in the reaction at all.' },
  { id: 'fc-nat-methods-8', topic: 'nat-methods', front: 'What does transcription-mediated amplification use, and at what temperature profile?', back: 'Reverse transcriptase and RNA polymerase making RNA copies through a DNA intermediate, isothermally - no thermal cycler. It is the chemistry of cleared chlamydia and gonorrhoea rRNA assays.' },
  { id: 'fc-nat-methods-9', topic: 'nat-methods', front: 'Meaning of "detected, below the limit of quantification"', back: 'Target is present but cannot be counted. It is not a negative, and it is not zero.' },
  { id: 'fc-nat-methods-10', topic: 'nat-methods', front: 'Yield of cerebrospinal fluid metagenomic sequencing in the 204-patient multicentre study', back: '13 of 58 nervous-system infections (22%) found that routine testing missed; 8 of those 13 had likely clinical effect, 7 changed treatment. It missed 26 infections, mostly serology-only or non-CSF diagnoses.' },
  { id: 'fc-nat-methods-11', topic: 'nat-methods', front: 'Why a genotypic rifampicin-resistance call may need confirmation', back: 'A variant inside the probe window can shift the melting curve without conferring resistance: rpoB A451V at codon 532 read as resistant in phenotypically susceptible isolates.' },
  { id: 'fc-nat-methods-12', topic: 'nat-methods', front: 'Positive predictive value of rectal vanB PCR against culture, and the reason', back: '1.42% (70 of 4925 positives). Anaerobic gut flora - Clostridium spp., Eggerthella lenta, Ruminococcus spp. - carry vanB on Tn1549/Tn5382.' },
];

/* ───────── cases: nat-methods ───────── */

const C_METHODS: CaseFile[] = [
  {
    id: 'case-nat-methods-1',
    topic: 'nat-methods',
    title: 'Four positives on one run',
    setting: 'Monday morning, molecular bench. A 24-well enterovirus run on cerebrospinal fluid from a paediatric ward reports four positives where the laboratory usually sees one a week. You are the technologist reviewing the run before results are released.',
    steps: [
      {
        prompt: 'The curves are shown with the controls. What do you look at first?',
        data: [
          { label: 'Patient 3 Cq', value: '24.1' },
          { label: 'Patients 7, 11, 18 Cq', value: '37.8, 38.2, 38.0', flag: 'high' },
          { label: 'No-template control', value: 'Cq 38.6', flag: 'high' },
          { label: 'Positive control Cq', value: '31.4 (expected 31 +/- 1)' },
          { label: 'Extraction control', value: 'passed in all wells' },
        ],
        choices: [
          { text: 'Release patient 3 and the three late positives; all crossed the threshold', feedback: 'The no-template control crossed too. Any patient result whose Cq does not precede the negative control by at least 5 cycles cannot be distinguished from contamination.' },
          { text: 'Compare each patient Cq with the no-template control before anything else', correct: true, feedback: 'Right. Patients 7, 11 and 18 sit within a cycle of the no-template control; patient 3 precedes it by 14.5 cycles. The run has a contamination problem and one probable true positive.' },
          { text: 'Repeat the whole run immediately on the same extracts', feedback: 'Premature. Repeating on contaminated extracts, in a contaminated area, reproduces the problem and uses up specimen.' },
          { text: 'Report all four as detected with a comment about low-level signal', feedback: 'A comment does not rescue a result that the negative control cannot be separated from. The clinician will treat four children for enteroviral meningitis.' },
        ],
      },
      {
        prompt: 'The three late positives and the no-template control are all within one cycle of each other. Which contamination pattern does this fit, and what is the immediate action?',
        data: [
          { label: 'Same target in all four', value: 'yes' },
          { label: 'Spread across the plate', value: 'wells 7, 11, 18 and NTC in well 24' },
          { label: 'Previous run on this instrument', value: 'enterovirus, high positive at Cq 19' },
        ],
        choices: [
          { text: 'Specimen-to-specimen carry-over during pipetting; re-extract from the primary tubes', feedback: 'Possible but less likely: specimen-to-specimen spread clusters next to a strong specimen and does not usually reach the no-template control, which never leaves the clean area with specimen.' },
          { text: 'Amplicon carry-over from the previous high-positive run; stop reporting from this assay and decontaminate', correct: true, feedback: 'Correct. A no-template control positive for the same target that was strongly positive on the last run points to amplicon, which is airborne and reaches the reagent area. Reporting stops first.' },
          { text: 'Reagent lot failure; open a new lot and continue reporting', feedback: 'A failing lot gives weak or absent amplification, not extra positives. Opening a new lot is part of the later recovery, not a reason to keep reporting.' },
          { text: 'Index hopping from a sequencing run next door', feedback: 'Index hopping is a sequencing artefact and has no mechanism in a probe-based qPCR run.' },
        ],
      },
      {
        prompt: 'Decontamination is under way. Which order of corrective actions is right?',
        choices: [
          { text: 'Hypochlorite then water on surfaces and pipettes, fresh reagent lots, blanks across the area, then re-run patients', correct: true, feedback: 'Yes. Clean, replace, prove clean with blanks, and only then put patient material back through.' },
          { text: 'Re-run patients first to see whether the problem persists', feedback: 'That spends specimen to answer a question blanks answer for free, and risks a second set of uninterpretable results.' },
          { text: 'Replace the instrument optics and recalibrate', feedback: 'Optics do not create target-specific amplification in a water control.' },
          { text: 'Raise the threshold above Cq 37 and resume', feedback: 'That hides the contamination and discards genuine low positives, which in cerebrospinal fluid is where enterovirus often sits.' },
        ],
      },
      {
        prompt: 'Patient 3, Cq 24.1, is a 3-week-old infant with fever and pleocytosis. What goes in the report?',
        data: [
          { label: 'Cq', value: '24.1' },
          { label: 'Internal control', value: 'passed' },
          { label: 'Margin over no-template control', value: '14.5 cycles' },
        ],
        choices: [
          { text: 'Enterovirus RNA detected in cerebrospinal fluid; qualitative result, no viral load implied', correct: true, feedback: 'Correct. A strong, well-separated positive with a passing internal control stands on its own, and the assay is qualitative so no quantity is reported.' },
          { text: 'Enterovirus RNA detected at 10^5 copies/mL', feedback: 'The assay has no calibrator, so no concentration may be reported. A Cq is not a quantity.' },
          { text: 'Enterovirus RNA detected; result invalidated by run contamination', feedback: 'Over-cautious. The result precedes the negative control by 14.5 cycles, far beyond the 5-cycle rule, and the internal control passed.' },
          { text: 'Enterovirus RNA not detected; repeat in 48 hours', feedback: 'This is a clear positive. Delaying it in a febrile neonate prolongs empirical antibiotics for no reason.' },
        ],
      },
      {
        prompt: 'Whom do you call, and with what?',
        choices: [
          { text: 'No call; the result will appear in the record', feedback: 'A cerebrospinal fluid pathogen in a neonate is a critical result. It also releases the ward from empirical treatment hours earlier.' },
          { text: 'The neonatal team: enterovirus detected in cerebrospinal fluid, three patient results from the run withheld as invalid, repeats pending', correct: true, feedback: 'Right on both counts. The positive is actionable now, and the withheld results must be declared so nobody treats a phantom.' },
          { text: 'Infection prevention, to open an enterovirus outbreak investigation across the four patients', feedback: 'There is one patient result, not four. An outbreak investigation built on contamination wastes effort and alarms the unit.' },
          { text: 'The manufacturer, to report an assay failure', feedback: 'Contamination in the laboratory is not an assay defect. The internal and positive controls behaved exactly as designed, which is how the problem was caught.' },
        ],
      },
    ],
    takeaway: 'Controls are read before results, not after. A patient Cq that does not precede the negative control by at least 5 cycles is contamination until proved otherwise, and the first corrective action is to stop reporting, not to repeat.',
    src: ['mo-miqe2', 'mo-ung-1990', 'mo-cfr-1256'],
  },
  {
    id: 'case-nat-methods-2',
    topic: 'nat-methods',
    title: 'Bringing an in-house assay into service',
    setting: 'A 300-bed hospital wants a same-day quantitative cytomegalovirus viral load for its transplant patients instead of sending plasma out with a three-day turnaround. The laboratory has a real-time thermal cycler and primers from a published method.',
    steps: [
      {
        prompt: 'Before a single patient result is reported, what does CLIA require of this assay?',
        choices: [
          { text: 'Verification of accuracy, precision and reportable range against the published method', feedback: 'Verification is the lighter path, and it is reserved for an unmodified cleared or approved assay used as cleared. A published in-house method is not that.' },
          { text: 'Establishment of accuracy, precision, analytical sensitivity, analytical specificity, reportable range and reference intervals', correct: true, feedback: 'Correct. 42 CFR 493.1253(b)(2) applies in full to a laboratory-developed test, whatever its published pedigree.' },
          { text: 'FDA premarket clearance before clinical use', feedback: 'The 2024 rule that pointed that way was vacated in 2025 and the text reverted; laboratory-developed tests run under CLIA.' },
          { text: 'Nothing beyond an external quality assessment enrolment', feedback: 'Proficiency testing checks ongoing performance. It is no substitute for establishing performance specifications first.' },
        ],
      },
      {
        prompt: 'The team must choose a calibrator. Which choice makes results comparable with the reference laboratory the hospital is replacing?',
        data: [
          { label: 'Reference laboratory reports', value: 'IU/mL and log10 IU/mL' },
          { label: 'Candidate A', value: 'plasmid dilutions, copies/reaction' },
          { label: 'Candidate B', value: 'secondary standard calibrated to NIBSC 09/162' },
        ],
        choices: [
          { text: 'Plasmid dilutions, reported in copies/mL with a conversion factor applied later', feedback: 'A plasmid does not pass through extraction like whole virus, and a locally invented conversion factor is not traceability. Results will not transfer.' },
          { text: 'A secondary standard calibrated to the WHO international standard, reported in IU/mL', correct: true, feedback: 'Right. The first international standard for human cytomegalovirus (NIBSC 09/162) is assigned 5 x 10^6 IU per vial and exists to calibrate secondary material, which is what makes IU/mL mean the same thing in two laboratories.' },
          { text: 'Patient plasma pools assayed by the outgoing reference laboratory', feedback: 'That anchors the new assay to one laboratory rather than to the standard, and the pools will run out. It is a useful cross-check, not a calibrator.' },
          { text: 'Whichever calibrator the thermal cycler manufacturer supplies', feedback: 'Instrument vendors do not supply traceable viral calibrators, and the question is traceability, not hardware.' },
        ],
      },
      {
        prompt: 'The limit-of-detection study extracts 0.2 mL of plasma and elutes into a volume giving the whole extract to one reaction. At which claimed limit of detection does the arithmetic stop making sense?',
        data: [
          { label: 'Claim A: 100 IU/mL', value: '20 copies to the reaction' },
          { label: 'Claim B: 35 IU/mL', value: '7 copies to the reaction' },
          { label: 'Claim C: 10 IU/mL', value: '2 copies to the reaction', flag: 'low' },
        ],
        choices: [
          { text: 'Claim C: Poisson sampling puts the floor for any qPCR at three target copies, so 2 copies cannot be detected in 95% of replicates', correct: true, feedback: 'Correct. Below three copies per reaction the target is often simply absent from the tube, whatever the chemistry does afterwards.' },
          { text: 'Claim A, because 20 copies is too few for a probe assay', feedback: 'Twenty copies is comfortably detectable; assays routinely claim limits in this range.' },
          { text: 'None; limit of detection depends only on replicate hit rate', feedback: 'Hit rate is how it is measured, but the measurement cannot beat the sampling statistics of the input volume.' },
          { text: 'All three, because plasma always inhibits at low volumes', feedback: 'Plasma carries inhibitors, which is what the internal control monitors, but 0.2 mL inputs are standard and do not invalidate every claim.' },
        ],
      },
      {
        prompt: 'In verification of linearity the assay reads a 6-log panel well, but the two lowest members read higher than expected and the slope flattens. What is reported as the lower limit of quantification?',
        choices: [
          { text: 'The lowest panel member tested, since it was detected', feedback: 'Detection is not quantification. A value that fails the accuracy and precision criteria is reported as detected below the limit of quantification, not as a number.' },
          { text: 'The lowest concentration that still met the assay accuracy and precision criteria, with lower results reported as detected below it', correct: true, feedback: 'Correct. The limit of quantification is defined by meeting stated accuracy and precision; the limit of detection sits below it and carries no number.' },
          { text: 'The limit of detection, since they describe the same point', feedback: 'They are different points. MIQE 2.0 is explicit that the limit of detection lies below the limit of quantification.' },
          { text: 'Three times the standard deviation of the no-template control', feedback: 'That rule belongs to analyte assays with a continuous blank signal, not to a qPCR whose blank should have no signal at all.' },
        ],
      },
      {
        prompt: 'Six months in, a transplant physician asks why the in-house result on a patient is 0.6 log10 IU/mL below the old reference laboratory value. What is the correct answer?',
        choices: [
          { text: 'One of the assays is out of control and the patient should be re-drawn', feedback: 'Nothing here points to a control failure. Re-drawing will reproduce the same between-assay difference.' },
          { text: 'International Units harmonise the unit, not the measurement; follow the trend on one platform and state the platform on every report', correct: true, feedback: 'Right. Target region, amplicon length, extraction recovery and matrix all shift the value between assays, which is why a change of platform resets the baseline for a given patient.' },
          { text: 'The in-house assay is less sensitive and should be abandoned', feedback: 'A systematic offset is not a sensitivity failure, and the limit-of-detection work already answered that question.' },
          { text: 'Convert the in-house result with a fixed factor so the two agree', feedback: 'A local conversion factor invents traceability and will not hold across the measuring range. Report the platform instead.' },
        ],
      },
    ],
    takeaway: 'A laboratory-developed quantitative assay needs three things before it reports: performance specifications established under CLIA, a calibrator traceable to an international standard, and limits of detection and quantification that respect the three-copy Poisson floor. Even then, viral loads follow a patient on one platform, not across platforms.',
    src: ['mo-cfr-1253', 'mo-nibsc-cmv', 'mo-miqe2'],
  },
];

/* ══════════════════════════ export ══════════════════════════ */

const NOT_CONFIRMED: string[] = [
  'Turnaround, target counts and hands-on times for the BIOFIRE respiratory 2.1 and meningitis/encephalitis panels were read from the manufacturer product pages, not from the cleared package inserts, which are not openly readable.',
  'The BCID2 meta-analysis was read through its PubMed record after the publisher site refused a fetch.',
];

export const DOMAIN: Domain = {
  sources: SOURCES,
  topics: [T_METHODS],
  questions: [...Q_METHODS],
  flashcards: [...F_METHODS],
  cases: [...C_METHODS],
  notConfirmed: NOT_CONFIRMED,
};
