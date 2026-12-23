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
  { id: 'mo-gi-cost', label: 'Beal SG and others. A gastrointestinal PCR panel improves clinical management and lowers health care costs. J Clin Microbiol 2017;56:e01457-17', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5744222' },
  { id: 'mo-maldi-tat', label: 'Mauri C and others. Identification by mass spectrometry and automated susceptibility testing from positive bottles: a simple, rapid and standardized approach to reduce the turnaround time in the management of blood cultures. BMC Infect Dis 2017', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5717835' },
  { id: 'mo-ji-bmx', label: 'bioMerieux. BIOFIRE Joint Infection (JI) panel product information: 39 targets on 0.2 mL synovial fluid, about one hour', year: 2026, url: 'https://www.biomerieux.com/us/en/our-offer/clinical-products/biofire-joint-infection-panel.html', note: 'manufacturer product page' },
  { id: 'mo-cpt-tiers', label: 'The laboratory billing process and its applications to molecular microbiology testing: guidance for laboratorians. J Clin Microbiol 2025', year: 2025, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12505987' },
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
      'Efficiency of about 115%, a sign of inhibition or pipetting error',
      'Efficiency close to 100%, the expected result',
      'Efficiency close to 85%, so the assay loses yield each cycle',
      'Nothing about efficiency; only the correlation coefficient of the fit does',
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
      'Invalid; repeat on a fresh aliquot or by another method',
      'Negative for the bacterial targets, indeterminate for the viral targets',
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
      'Verification of accuracy, precision and reportable range against the manufacturer\'s claims',
      'A letter to the manufacturer requesting an extension of the clearance to this specimen',
      'Establish full performance specifications for the new matrix before reporting',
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
      'Shared calibration harmonises the unit, not the measurement, so results stay assay-specific',
      'The difference is within the stated accuracy of any viral load and is not meaningful',
    ],
    answer: 2,
    why: 'The international standard fixes the unit, not the whole measurement: amplicon length, target region, extraction recovery and whether plasma or whole blood is used all shift the result, which is why trends are followed on one platform. Both results are already in International Units, so a unit mismatch is not the issue. A 0.7 log10 gap between platforms is a known systematic difference rather than an outright error, and it is larger than the roughly 0.5 log10 change usually taken as clinically significant, so dismissing it as noise is wrong.',
    src: ['mo-nibsc-cmv'],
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

/* ═════════════════ 2. syndromic panels and stewardship ═════════════════ */

const T_PANELS: Topic = {
  id: 'panels',
  name: 'Syndromic panels and stewardship',
  short: 'Panels',
  pillar: 'virus',
  hue: 180,
  icon: 'Layers',
  oneLiner: 'A panel answers for its target list and nothing else; whether that helps depends on who is waiting for the result and what they will do with it.',
  bigIdeas: [
    'A syndromic panel trades depth for breadth. It names many organisms in an hour, quantifies almost nothing, gives no isolate and no susceptibility, and answers nothing about a target that is not on the list.',
    'Analytical sensitivity is not clinical usefulness. The same panel that reaches 98% sensitivity for Enterobacterales in a positive blood bottle reaches 84% for herpes simplex 1 in cerebrospinal fluid and finds carried organisms in well children.',
    'Prevalence, not the assay, decides what a positive means. Run a 97%-specific panel in a population where 0.3% have the target and most positives are false.',
    'The hour saved is worth nothing unless someone acts in that hour: pooled mortality benefit from rapid blood culture identification exists only where a stewardship programme is in place.',
    'Diagnostic stewardship is built at the order, the specimen and the report: who may order, what specimen is accepted, what reflexes, and what comment goes out with the result.',
    'A molecular result does not replace culture where an isolate is owed to someone else: susceptibility testing, serotyping and outbreak comparison all need growth.',
  ],
  tools: ['panel-picker', 'bcid-timeline', 'panel-result', 'steward-rules'],
  facts: [
    {
      title: 'The vocabulary, once',
      body: '- Syndromic panel: one multiplex assay that tests a single specimen for the organisms that cause one clinical syndrome, reported as detected or not detected for each target.\n- Target list: the fixed set of organisms and genes the assay covers. On-panel and off-panel describe whether an organism is in that set; a negative panel means only that the targets on the list were not found.\n- Colonisation or carriage: the organism is present without causing the illness being investigated. The panel cannot tell the difference.\n- Positive predictive value: the proportion of positive results that are true, which falls as prevalence falls even when sensitivity and specificity do not change.\n- Diagnostic stewardship: modifying the ordering, performing or reporting of diagnostic tests to improve the diagnosis and treatment of infections.\n- Reflex rule: a second test the laboratory performs automatically on a defined result, such as culture after a bacterial target is detected.\n- Blood culture identification panel: a multiplex assay run on an aliquot from a bottle that has already flagged positive, naming organisms and resistance genes without waiting for subculture.\n- Semiquantitative bin: a result reported as an approximate order of magnitude of genomic copies, not as a colony count.',
      src: ['mo-shea-dxstew', 'mo-fda-pneumo', 'mo-peri-2022'],
    },
    {
      title: 'What is actually on each panel',
      body: '- Respiratory (BIOFIRE RP2.1): 22 targets, 18 viruses and 4 bacteria, on a nasopharyngeal swab, about 45 min with about 2 min of hands-on time.\n- Gastrointestinal (BIOFIRE GI): 22 targets across bacteria, diarrhoeagenic Escherichia coli pathotypes, parasites and viruses, on unformed stool in Cary-Blair, about 1 h.\n- Meningitis and encephalitis (BIOFIRE ME): 14 targets, 7 viruses, 6 bacteria and 1 yeast, on 0.2 mL of cerebrospinal fluid, about 1 h.\n- Blood culture identification (BIOFIRE BCID2): 43 targets including resistance genes, from a positive bottle, about 1 h.\n- Pneumonia (BIOFIRE Pneumonia): 26 organism targets and 7 resistance gene targets on sputum-like or lavage-like specimens, with bacteria reported in semiquantitative bins, about 1 h.\n- Joint infection (BIOFIRE JI): 39 targets, 15 Gram-positive, 14 Gram-negative, 2 yeasts and 8 resistance markers, on 0.2 mL of synovial fluid, about 1 h.\n- Chlamydia and gonorrhoea: not a syndromic panel but a two-target transcription-mediated amplification assay against 23S rRNA of Chlamydia trachomatis and 16S rRNA of Neisseria gonorrhoeae.',
      src: ['mo-rp21', 'mo-buss-2015', 'mo-me-bmx', 'mo-peri-2022', 'mo-fda-pneumo', 'mo-ji-bmx', 'mo-aptima'],
    },
    {
      title: 'Prevalence decides what a positive means',
      body: 'Positive predictive value = (prevalence x sensitivity) / (prevalence x sensitivity + (1 - prevalence) x (1 - specificity)). Put the published vanB screening figures into it: sensitivity 85.4%, specificity 83.9% and a true prevalence of 82 in 30 367 specimens (0.27%) give a positive predictive value of 1.4%, which is what the study measured (70 of 4925 PCR-positive swabs grew vancomycin-resistant enterococci). Nothing is wrong with the assay; the population is wrong for it. The same arithmetic explains why a panel target with a prevalence of 1 in 1000 produces mostly false positives at 99% specificity, and why restricting who may order a panel raises its predictive value without touching the chemistry.',
      src: ['mo-vanb-2009'],
    },
    {
      title: 'Meningitis and encephalitis panel: what two meta-analyses found',
      body: 'Across 8 studies and 3059 patients with suspected community-acquired meningitis or encephalitis, pooled sensitivity was 90% (95% CI 86-93) and specificity 97% (94-99). False-positive detections were 11.4% before adjudication and 4% after, with Streptococcus pneumoniae the commonest, followed by Streptococcus agalactiae. A second meta-analysis of 19 studies and 11 351 participants found sensitivity 89.5% (81.1-94.4) and specificity 97.4% (94-98.9) for all bacteria against culture, with suboptimal sensitivity for Listeria monocytogenes, Haemophilus influenzae, Escherichia coli and herpes simplex 1, and rated the certainty of evidence low.',
      src: ['mo-tansarli-2020', 'mo-trujillo-2022'],
    },
    {
      title: 'Herpes simplex 1 is the target the panel misses most',
      body: 'A meta-analysis of 31 studies and 9924 cerebrospinal fluid samples containing 95 herpes simplex 1 infections found pooled panel sensitivity of 84.3% (95% credible interval 72.3-93.0) against real-time PCR, with specificity 99.8%. Industry-sponsored studies reported sensitivities 10.0 (herpes simplex 1) and 13.0 (herpes simplex 2) percentage points higher than independent ones. The operational consequence is a standing rule: when herpes encephalitis fits the clinical picture and the panel is negative, send a single-target herpes simplex PCR or repeat the tap, and do not stop aciclovir on the panel alone. False-negative Cryptococcus results clustered in patients who were on treatment, had cleared disease or had positive antigen titres, which is why cryptococcal antigen stays in the algorithm.',
      src: ['mo-vaugon-2022', 'mo-tansarli-2020'],
    },
    {
      title: 'Gastrointestinal panel: strong analytically, hard to interpret',
      body: 'In 1556 prospectively collected stools against conventional culture and molecular comparators, sensitivity was 100% for 12 of 22 targets and at least 94.5% for 7 more, and specificity was at least 97.1% for every target; three targets were too rare to measure. In practice the detection rate rises sharply: one single-centre study found 32.8% of panels positive (79 of 241) against 6.7% positivity with conventional testing, with a result in 8.94 h against 54.75 h for stool culture, and 19 specimens (7.9%) reporting more than one organism. Interpretation, not detection, is the work: 103 organisms were reported in those 79 positives.',
      src: ['mo-buss-2015', 'mo-gi-cost'],
    },
    {
      title: 'A panel does not give you an isolate',
      body: 'Nucleic acid detection ends the laboratory\'s work and not the public health laboratory\'s. CDC guidance is that stool from acute community-acquired diarrhoea is cultured for Escherichia coli O157 on selective and differential agar and simultaneously assayed for Shiga toxin or its genes, and that toxin-positive specimens or broths from which no O157 is recovered are forwarded to a state or local public health laboratory as soon as possible. The 2017 IDSA diarrhoea guideline makes the same point for every bacterial pathogen found by a culture-independent test: culture it in the clinical or the public health laboratory wherever isolate submission is required or requested, because serotyping, whole-genome comparison and outbreak detection all need the organism.',
      src: ['mo-cdc-stec', 'mo-idsa-diarrhea'],
    },
    {
      title: 'Carriage is the panel\'s central problem in children',
      body: '- Diarrhoeagenic Escherichia coli: in 93 Peruvian children aged 6-13 months, 330 of 774 non-diarrhoeal stools (42.6%) were PCR-positive, enteroaggregative Escherichia coli in 16.4% and enteropathogenic in 9.2%; diarrhoeal stools were positive in 50.0%, and only enteropathogenic Escherichia coli was significantly commoner in diarrhoea.\n- Clostridioides difficile: asymptomatic carriage exceeds 40% in infants under 12 months and stays high through the second year, falling to about 1-3% by 2-3 years. Testing is never routinely recommended under 12 months, and should not be routine at 1-2 years until other causes are excluded.\n- Respiratory viruses: about 28% of routine monthly nasopharyngeal specimens from healthy infants are virus-positive, rhinovirus most often, against 76% of specimens taken during an illness.\n- All three are true detections of real nucleic acid. The error is reading them as the cause of today\'s illness.',
      src: ['mo-ochoa-2016', 'mo-idsa-cdi', 'mo-asx-infants'],
    },
    {
      title: 'The respiratory panel changes placement more often than treatment',
      body: 'A single-centre randomised trial of 913 children (908 analysed) presenting to a paediatric emergency department with acute respiratory illness found no reduction in antibiotic prescribing when the rapid respiratory result was released: 25% (115 of 452) against 19% (88 of 456), unadjusted risk ratio 1.3 (95% CI 1.0-1.7) and adjusted 1.1 (0.9-1.3); emergency-department length of stay was unchanged. What a panel does reliably change is isolation and cohorting, infection-control decisions during a season with several viruses circulating, and antiviral treatment when influenza is the target found.',
      src: ['mo-rao-2021'],
    },
    {
      title: 'A semiquantitative bin is not a colony count',
      body: 'The pneumonia panel reports bacterial targets in bins of approximately 10^4, 10^5, 10^6 or at least 10^7 genomic copies per millilitre on sputum-like and lavage-like specimens. The FDA review states plainly that these results are not equivalent to CFU/mL and do not consistently correlate with the quantity of bacterial analyte. A bin therefore cannot be compared with the 10^4 CFU/mL lavage or 10^5 CFU/mL endotracheal-aspirate thresholds used in quantitative culture, and must not be reported as though it were.',
      src: ['mo-fda-pneumo'],
    },
    {
      title: 'From a flagged bottle: four routes, one clock',
      body: '- Gram stain from the bottle, within about 30 min: organism class only, which supports covering the class.\n- Blood culture identification panel, about 1 h after the aliquot reaches the bench: species and resistance markers, with pooled sensitivities of 98.2% for Enterobacterales, 96.0% for Staphylococcus aureus, 96.7% for streptococci, 92.7% for Pseudomonas aeruginosa and 93.9% for mecA/C with MREJ.\n- Short-incubation subculture (about 3 h) with mass spectrometry and automated susceptibility set up from the same growth: in 400 blood cultures this cut total laboratory turnaround from 83.1 h to 61.4 h, with processing time falling from 67.1 h to 45.3 h; final reports available at 72 h rose from 37.3% to 74.6%.\n- Overnight subculture with identification the next morning and susceptibility the day after: nothing changes today.',
      src: ['mo-peri-2022', 'mo-maldi-tat'],
    },
    {
      title: 'A rapid result only works if somebody acts on it',
      body: 'In 31 studies and 5920 patients with bloodstream infection, molecular rapid diagnostic testing was associated with a mortality odds ratio of 0.66 (95% CI 0.54-0.80), a number needed to treat of 20, a 5.03 h (1.45-8.60) shorter time to effective therapy and a 2.48-day shorter stay. Split by whether an antimicrobial stewardship programme was in place, the odds ratio was 0.64 (0.51-0.79) with one and 0.72 (0.46-1.12), not significant, without one. There was no mortality benefit for yeast (0.90, 0.49-1.67). The result is the argument for building the telephone call, the alert and the authority to change therapy into the same business case as the instrument.',
      src: ['mo-timbrook-2017'],
    },
    {
      title: 'Diagnostic stewardship: the definition and the menu',
      body: 'The SHEA diagnostic stewardship task force defines it as modifying the ordering, performing or reporting of diagnostic tests to improve the diagnosis and treatment of infections. Its named intervention types are informational alerts about test utility, requiring an indication at ordering, hard stops (its own example is a hard stop on Clostridioides difficile orders for patients receiving laxatives), standard collection procedures with training, conditional or reflex testing (its example is urine culture only when the urinalysis is abnormal), withholding susceptibility testing where it would mislead, suppressing species known to be contaminants, nomenclature comments, and prioritising which antimicrobials appear on the report.',
      src: ['mo-shea-dxstew'],
      updated: 'Updated 2023',
    },
    {
      title: 'The rules a laboratory actually writes down',
      body: '- Specimen: no panel on formed stool; unformed stool in Cary-Blair, 0.2 mL of cerebrospinal fluid, an aliquot from a bottle that has flagged.\n- Repeat interval: no repeat panel within seven days of the same diarrhoeal episode and no second panel on the same date of service; the same seven-day rule applies to Clostridioides difficile testing.\n- Indication: Medicare coverage for gastrointestinal panels of 11 or fewer targets requires outpatient acute diarrhoea of at least 7 days, persistent diarrhoea of 14 to 30 days, or acute diarrhoea with signs or risk factors for severe disease; panels of 12 or more targets are covered only with an immunocompromising condition.\n- Not covered, anywhere: test of cure, testing asymptomatic people, and testing that will not change management.\n- Age: do not test for Clostridioides difficile under 12 months, and report the toxin-gene target with a carriage comment where the panel includes it.\n- Reflex: culture every bacterial target detected, and forward the isolate or broth for serotyping.',
      src: ['mo-lcd-gip', 'mo-idsa-cdi', 'mo-cdc-stec', 'mo-shea-dxstew'],
      varies: true,
    },
    {
      title: 'Bringing a panel in, and auditing it after',
      body: 'Four questions decide it: the prevalence of the targets in the population to be tested, the action that a result changes on the day, whether a cheaper single-target test answers the same question, and who will be standing by to act. Billing follows the target count, with current panel codes grouped as 3-5, 6-11 and 12-25 targets, and coverage rules attached to those tiers. Cost is not only the cartridge: in the single-centre gastrointestinal study, laboratory cost per patient rose from $61.17 to $178.24 while repeat stool tests fell from 3.02 to 0.58 per patient, imaging studies from 0.39 to 0.18, and the proportion discharged before a result was available from 34.1% to 5.4%, giving an estimated net saving of $293.61 per patient (historical controls, personnel time not counted). Audit the same numbers afterwards: tests sent, positives found, how many changed a step, and how many isolates reached the public health laboratory.',
      src: ['mo-cpt-tiers', 'mo-lcd-gip', 'mo-gi-cost'],
      varies: true,
    },
  ],
  traps: [
    'Reading a negative panel as a negative specimen. It answers for its target list; Mycobacterium tuberculosis, arboviruses, Treponema and most moulds are not on the cerebrospinal fluid panel.',
    'Stopping aciclovir on a negative meningitis and encephalitis panel in a patient whose picture fits herpes encephalitis. Pooled sensitivity for herpes simplex 1 is 84.3%.',
    'Treating a Clostridioides difficile toxin-gene detection in an infant, or in an adult on laxatives, as Clostridioides difficile infection.',
    'Comparing a pneumonia panel bin with a quantitative culture threshold. The bins are genomic copies and the FDA review says they are not equivalent to CFU/mL.',
    'Reporting a bacterial enteric target and keeping no isolate. The public health laboratory needs the organism, and the request comes weeks later.',
    'Buying a blood culture identification panel without the stewardship programme that acts on it, then expecting the published mortality benefit.',
    'Using any nucleic acid panel as a test of cure. Nucleic acid persists after the organism is cleared.',
  ],
};

/* ───────── questions: panels ───────── */

const Q_PANELS: Question[] = [
  {
    id: 'panels-1',
    topic: 'panels',
    stem: 'A 4-month-old infant admitted with fever has a cerebrospinal fluid white cell count of 180/µL. The meningitis and encephalitis panel is negative for all 14 targets. The clinician asks whether bacterial meningitis is now excluded. What is the accurate answer?',
    choices: [
      'Yes: panel specificity is 97%, so a negative result excludes every bacterium on the target list',
      'Yes, provided the specimen volume was at least 0.2 mL',
      'No: 6 bacteria are on the list, bacterial sensitivity is about 89%, and culture is pending',
      'No, because the panel is not cleared for use in infants under 6 months',
    ],
    answer: 2,
    why: 'Two things are true at once: the list is short, and sensitivity against culture for the bacteria on it is about 89.5%, with Listeria monocytogenes, Haemophilus influenzae and Escherichia coli among the weaker targets, so culture remains the answer. Specificity governs false positives, not false negatives, so quoting 97% does not exclude anything. Adequate volume improves yield but does not convert a 90% test into a rule-out, and the panel is cleared across ages including infants.',
    src: ['mo-trujillo-2022', 'mo-me-bmx'],
  },
  {
    id: 'panels-2',
    topic: 'panels',
    stem: 'A screening assay has sensitivity 85% and specificity 84%. In the population being screened the true prevalence of the target is 0.27%. Roughly what proportion of positive results will be true positives?',
    choices: [
      'About 1 in 70',
      'About 1 in 7',
      'About 1 in 2, an even split',
      'About 6 in 7 of all positives',
    ],
    answer: 0,
    why: 'Positive predictive value is (0.0027 x 0.85) / (0.0027 x 0.85 + 0.9973 x 0.16), which is about 1.4%, or roughly 1 in 70 - the figure measured in the published vanB screening series, where 70 of 4925 PCR-positive swabs grew the organism. The higher estimates all come from intuitions anchored on sensitivity and specificity rather than prevalence; with 0.27% prevalence and 16% false positives, the false positives outnumber the true positives by about seventy to one.',
    src: ['mo-vanb-2009'],
  },
  {
    id: 'panels-3',
    topic: 'panels',
    stem: 'A gastrointestinal panel on a 6-year-old with bloody diarrhoea reports Shiga toxin stx2 with Escherichia coli O157. The laboratory has no isolate. What must happen next?',
    choices: [
      'Report the result and repeat the panel in 7 days to confirm clearance',
      'Report the result; no further laboratory work is indicated once the genes are detected',
      'Hold the report until a reference laboratory confirms the toxin genes',
      'Culture for O157 and forward the isolate or toxin-positive broth to public health',
    ],
    answer: 3,
    why: 'CDC guidance is that toxin-positive specimens or broths, and all O157 isolates, go to a state or local public health laboratory as soon as possible, because serotyping and genome comparison for outbreak detection need the organism, which a molecular result does not provide. A repeat panel is a test of cure, which nucleic acid cannot support and coverage rules exclude. Stopping at the report leaves a potential outbreak uncharacterised, and withholding the result delays the clinical decisions it drives.',
    src: ['mo-cdc-stec', 'mo-idsa-diarrhea'],
  },
  {
    id: 'panels-4',
    topic: 'panels',
    stem: 'A hospital plans to buy a blood culture identification panel and asks the laboratory what the published mortality benefit depends on. What does the pooled evidence show?',
    choices: [
      'The benefit is confined to Gram-negative bloodstream infection',
      'It appears where a stewardship programme acts on the result, and not without one',
      'The benefit is independent of how and when the result is communicated to the team',
      'The benefit depends mainly on how many resistance genes the panel carries',
    ],
    answer: 1,
    why: 'In 31 studies and 5920 patients the mortality odds ratio was 0.64 (0.51-0.79) in hospitals with a stewardship programme and 0.72 (0.46-1.12), not significant, in those without, so the acting matters as much as the testing. The pooled benefit was not restricted to Gram-negative organisms, although it was absent for yeast. Communication is precisely what the stewardship finding is about, and no study ties the outcome to the length of the resistance-gene list.',
    src: ['mo-timbrook-2017'],
  },
  {
    id: 'panels-5',
    topic: 'panels',
    stem: 'An endotracheal aspirate pneumonia panel reports Staphylococcus aureus at approximately 10^6 genomic copies per millilitre. The intensivist reads this as above the 10^5 CFU/mL threshold for aspirate culture. What is wrong with that reading?',
    choices: [
      'The threshold for an aspirate is 10^4 CFU/mL, so the bin is below it',
      'Genomic copies must be divided by the organism\'s genome copy number before comparison',
      'The bins are genomic copies and the FDA review states they are not equivalent to CFU/mL',
      'Nothing is wrong: the bins were cleared as equivalent to quantitative culture',
    ],
    answer: 2,
    why: 'The decision summary for the panel states that the semiquantitative results are not equivalent to CFU/mL and do not consistently correlate with the quantity of bacterial analyte, so the bin cannot be set against a culture threshold at all. The aspirate threshold in quantitative culture is 10^5 CFU/mL, so correcting the number does not rescue the comparison, and no arithmetic conversion is validated. Culture still provides the quantitative result and the isolate.',
    src: ['mo-fda-pneumo'],
  },
  {
    id: 'panels-6',
    topic: 'panels',
    stem: 'A paediatric emergency department asks whether releasing rapid respiratory panel results will reduce antibiotic prescribing. What did the randomised trial in this setting find?',
    choices: [
      'No reduction: 25% against 19%, adjusted risk ratio 1.1 (0.9-1.3)',
      'A halving of prescriptions in the rapid-result arm',
      'A reduction confined to the children in whom influenza was detected',
      'A reduction in prescribing but a longer stay in the department',
    ],
    answer: 0,
    why: 'In 913 children, prescribing was 25% (115 of 452) with the rapid result against 19% (88 of 456) with usual care, with an adjusted risk ratio of 1.1 (0.9-1.3) and no change in length of stay, so the honest answer is that the result did not cut prescribing. The trial reported no subgroup in which prescribing fell, and the claimed halving has no basis in the data. What panels do change in this setting is isolation and cohorting.',
    src: ['mo-rao-2021'],
  },
  {
    id: 'panels-7',
    topic: 'panels',
    stem: 'An 11-month-old with 2 days of diarrhoea has a gastrointestinal panel reporting rotavirus A and Clostridioides difficile toxin A/B genes. How should the laboratory report and the team act?',
    choices: [
      'Treat the Clostridioides difficile infection and attribute the diarrhoea to it',
      'Report both, with a comment that carriage exceeds 40% under 12 months',
      'Suppress the rotavirus result as a vaccine-strain artefact',
      'Repeat the panel in 48 h to see which organism persists',
    ],
    answer: 1,
    why: 'Toxigenic carriage above 40% under 12 months is why guidance says not to test this age group routinely, and why a detection in an infant is reported with an interpretive comment rather than treated. Rotavirus explains the illness and the result stands; vaccine-strain detection is a recognised possibility but is not a reason to suppress the result. A repeat inside seven days of the same episode adds nothing and is excluded by coverage rules.',
    src: ['mo-idsa-cdi', 'mo-lcd-gip'],
  },
  {
    id: 'panels-8',
    topic: 'panels',
    stem: 'A laboratory wants one rule that will raise the positive predictive value of its gastrointestinal panel without changing the assay. Which does that?',
    choices: [
      'Lowering the amplification threshold so weak curves are called positive',
      'Adding a second extraction replicate to every specimen',
      'Reporting cycle threshold values beside each detected target',
      'Restricting the panel to patients who meet the coverage criteria',
    ],
    answer: 3,
    why: 'Predictive value is a function of prevalence, so selecting the population tested is the only one of these that moves it; coverage criteria such as duration of at least 7 days, persistent diarrhoea of 14 to 30 days, severity, or an immunocompromising condition are built exactly for that. Lowering the threshold raises false positives, extra replicates affect sensitivity rather than the prior probability, and reporting cycle thresholds adds information without changing which specimens arrive.',
    src: ['mo-lcd-gip', 'mo-shea-dxstew'],
  },
  {
    id: 'panels-9',
    topic: 'panels',
    stem: 'A 30-year-old with fever has a blood culture that flags positive at 14 h. The Gram stain shows Gram-positive cocci in clusters and the identification panel reports Staphylococcus aureus with mecA/C and MREJ not detected. What does the panel support now, and what does it not?',
    choices: [
      'Continue vancomycin until phenotypic susceptibility is available, because genotype cannot guide therapy',
      'Report methicillin-susceptible Staphylococcus aureus as a final susceptibility result',
      'Change to a beta-lactam such as cefazolin, with phenotypic testing to follow',
      'Treat as a contaminant until a second bottle is positive',
    ],
    answer: 2,
    why: 'Absence of mecA/C with MREJ alongside a Staphylococcus aureus call is the result that supports moving off vancomycin to a beta-lactam in the same shift, which is where the time-to-effective-therapy benefit comes from; the pooled sensitivity for that marker is 93.9%, so the isolate still goes on for phenotypic testing and the report says so. Holding vancomycin for two more days discards the benefit the panel exists for, a genotypic marker is not a susceptibility report, and Staphylococcus aureus in a blood culture is not treated as a contaminant.',
    src: ['mo-peri-2022', 'mo-timbrook-2017'],
  },
];

/* ───────── flashcards: panels ───────── */

const F_PANELS: Flashcard[] = [
  { id: 'fc-panels-1', topic: 'panels', front: 'Syndromic panel, in one sentence', back: 'One multiplex assay that tests a single specimen for the organisms causing one syndrome, reporting each target as detected or not detected, with no isolate and no susceptibility.' },
  { id: 'fc-panels-2', topic: 'panels', front: 'Diagnostic stewardship (SHEA definition)', back: 'Modifying the ordering, performing or reporting of diagnostic tests to improve the diagnosis and treatment of infections.' },
  { id: 'fc-panels-3', topic: 'panels', front: 'Pooled sensitivity and specificity of the meningitis and encephalitis panel', back: '90% (95% CI 86-93) and 97% (94-99) across 8 studies and 3059 patients with suspected community-acquired meningitis or encephalitis.' },
  { id: 'fc-panels-4', topic: 'panels', front: 'Panel sensitivity for herpes simplex 1 in cerebrospinal fluid', back: '84.3% (95% credible interval 72.3-93.0) against real-time PCR: a negative panel does not stop aciclovir when the picture fits herpes encephalitis.' },
  { id: 'fc-panels-5', topic: 'panels', front: 'Why a positive bacterial enteric target still goes to culture', back: 'The public health laboratory needs the isolate for serotyping and genome comparison; CDC asks for toxin-positive specimens or broths and all O157 isolates to be forwarded as soon as possible.' },
  { id: 'fc-panels-6', topic: 'panels', front: 'Clostridioides difficile testing in infants', back: 'Carriage exceeds 40% under 12 months, so testing is never routinely recommended under 12 months and is not routine at 1-2 years until other causes are excluded.' },
  { id: 'fc-panels-7', topic: 'panels', front: 'What the pneumonia panel bins mean', back: 'Approximately 10^4, 10^5, 10^6 or at least 10^7 genomic copies per millilitre; the FDA review states they are not equivalent to CFU/mL and must not be read as culture thresholds.' },
  { id: 'fc-panels-8', topic: 'panels', front: 'Mortality effect of rapid blood culture identification', back: 'Odds ratio 0.66 (0.54-0.80) overall and a number needed to treat of 20, but 0.64 with a stewardship programme and 0.72 (not significant) without one; no benefit for yeast.' },
  { id: 'fc-panels-9', topic: 'panels', front: 'Positive predictive value formula', back: '(prevalence x sensitivity) / (prevalence x sensitivity + (1 - prevalence) x (1 - specificity)); at 0.27% prevalence with 85% sensitivity and 84% specificity it is about 1.4%.' },
  { id: 'fc-panels-10', topic: 'panels', front: 'Turnaround gained by mass spectrometry with direct susceptibility from positive bottles', back: 'Total laboratory turnaround fell from 83.1 h to 61.4 h in 400 blood cultures, and final reports available at 72 h rose from 37.3% to 74.6%.' },
  { id: 'fc-panels-11', topic: 'panels', front: 'Three things no syndromic panel reports', back: 'A susceptibility result, a viable organism for public health work, and anything about a target that is not on its list.' },
  { id: 'fc-panels-12', topic: 'panels', front: 'Repeat-testing rule for a gastrointestinal panel', back: 'No repeat with the same or a different panel within seven days of the same diarrhoeal episode, no second panel on the same date of service, and never as a test of cure.' },
];

/* ───────── cases: panels ───────── */

const C_PANELS: CaseFile[] = [
  {
    id: 'case-panels-1',
    topic: 'panels',
    title: 'Bloody diarrhoea in a 10-month-old',
    setting: 'A 10-month-old is brought to the emergency department with 3 days of diarrhoea, blood in the last four nappies, and reduced intake. She attends a nursery where two other children have diarrhoea. A gastrointestinal panel is requested.',
    steps: [
      {
        prompt: 'The nurse sends a nappy liner with a formed stool smear on it, labelled "stool, panel". What does the laboratory do?',
        data: [
          { label: 'Age', value: '10 months' },
          { label: 'Stool described on the ward', value: 'Bloody, unformed' },
          { label: 'Specimen received', value: 'Nappy liner, formed smear, no transport medium', flag: 'low' },
        ],
        choices: [
          { text: 'Accept it and note the suboptimal specimen in the report', feedback: 'The specimen rule exists because a formed or dried smear gives a result that cannot be interpreted and consumes a cartridge. A comment does not fix it.' },
          { text: 'Reject it, and ask for unformed stool in Cary-Blair transport medium, collected into a clean container', correct: true, feedback: 'Right. Collection standards are part of diagnostic stewardship, and the panel is validated on unformed stool in transport medium. The clinical description says unformed stool exists; the laboratory needs that specimen.' },
          { text: 'Run the panel and hold the report until a second specimen arrives', feedback: 'Running an invalid specimen to hold the result wastes the test and still answers nothing.' },
          { text: 'Swab the liner into saline and extract from that', feedback: 'An unvalidated matrix makes this a modified assay, with performance specifications to establish before any patient result is reported.' },
        ],
      },
      {
        prompt: 'A proper specimen arrives. The panel reports two targets: Shiga toxin stx2 with Escherichia coli O157, and enteroaggregative Escherichia coli. How are these read?',
        data: [
          { label: 'stx2 / E. coli O157', value: 'Detected', flag: 'high' },
          { label: 'Enteroaggregative E. coli', value: 'Detected' },
          { label: 'Other 20 targets', value: 'Not detected' },
        ],
        choices: [
          { text: 'Both are causes of this illness and both need treatment', feedback: 'Enteroaggregative Escherichia coli is carried in 16.4% of non-diarrhoeal stools in infant cohorts, and antibiotics are not the answer for Shiga toxin-producing disease.' },
          { text: 'stx2 with O157 explains the bloody diarrhoea; enteroaggregative Escherichia coli is a frequent co-detection and is not acted on here', correct: true, feedback: 'Right. Only enteropathogenic Escherichia coli was significantly commoner in diarrhoea than in healthy stools in the infant cohort, and the toxin result is the one that changes management.' },
          { text: 'Report only the stx2 result and suppress the second detection', feedback: 'Suppressing a true detection hides information the clinician may need later; the answer is a comment, not deletion.' },
          { text: 'Neither can be interpreted without a cycle threshold value', feedback: 'The assay is qualitative by design and no cycle threshold cut-off is validated for separating carriage from disease.' },
        ],
      },
      {
        prompt: 'What laboratory work does the stx2 result oblige, beyond the report?',
        choices: [
          { text: 'Nothing further: the genes are the result', feedback: 'That leaves no organism for serotyping or outbreak comparison, and a nursery cluster is exactly when those are needed.' },
          { text: 'Culture on selective and differential agar for Escherichia coli O157, and forward the isolate, or the toxin-positive broth if nothing grows, to the public health laboratory', correct: true, feedback: 'Right. CDC guidance pairs simultaneous toxin or gene detection with culture, and asks for toxin-positive specimens or broths and all O157 isolates to be forwarded as soon as possible.' },
          { text: 'Send the stool to a reference laboratory for toxin gene sequencing', feedback: 'Sequencing the genes does not recover the organism, which is what serotyping and genome comparison require.' },
          { text: 'Repeat the panel on a second specimen to confirm', feedback: 'A confirmatory panel repeats the same chemistry on the same question and is not covered within seven days of the same episode.' },
        ],
      },
      {
        prompt: 'The paediatric team asks whether to start azithromycin while awaiting culture. What does the laboratory report say?',
        data: [
          { label: 'Haemoglobin', value: '10.8 g/dL' },
          { label: 'Platelets', value: '148 x 10^9/L', flag: 'low' },
          { label: 'Creatinine', value: 'Rising from baseline', flag: 'high' },
        ],
        choices: [
          { text: 'Antibiotic choice follows the susceptibility report, which will be available tomorrow', feedback: 'Susceptibility testing on an enteric isolate does not drive therapy here, and the report should say what the detection means rather than defer.' },
          { text: 'Report the detection with the standing comment that antibiotics are not indicated for Shiga toxin-producing Escherichia coli, and telephone the result', correct: true, feedback: 'Right. The comment and the call are the laboratory\'s two stewardship levers; falling platelets and rising creatinine make the telephone call urgent.' },
          { text: 'Add a comment that azithromycin is acceptable in children under 1 year', feedback: 'That is a treatment recommendation the laboratory has no basis to make and contradicts standing guidance for this organism.' },
          { text: 'Withhold the comment: interpretation is the clinician\'s job', feedback: 'Interpretive comments are a named diagnostic stewardship intervention, and a result this consequential is the case for them.' },
        ],
      },
      {
        prompt: 'Four days later a second nursery child has a panel reporting stx1 only, with no O157. The public health laboratory asks what the clinical laboratory holds. What is the honest answer?',
        choices: [
          { text: 'Both isolates, ready for serotyping', feedback: 'Only the first specimen grew O157; the second is toxin-gene positive with nothing recovered.' },
          { text: 'The first isolate, plus the second specimen\'s broth and stool, which are forwarded because no isolate was recovered', correct: true, feedback: 'Right, and this is the gap the forwarding rule covers: a molecular-only result leaves the outbreak investigation without an organism unless the specimen itself is sent on.' },
          { text: 'Nothing, because non-O157 Shiga toxin-producing organisms are not notifiable', feedback: 'The guidance covers toxin-positive specimens from which no O157 is recovered precisely because non-O157 serogroups matter.' },
          { text: 'The sequencing files from the panel run', feedback: 'A multiplex PCR panel produces no sequence, only detection calls.' },
        ],
      },
    ],
    takeaway: 'A panel gave the answer in an hour and the laboratory still owed three things: the right specimen, a culture to recover the organism for public health, and a comment plus a telephone call so that the detection changed what happened to the child.',
    src: ['mo-cdc-stec', 'mo-idsa-diarrhea', 'mo-ochoa-2016', 'mo-shea-dxstew'],
  },
  {
    id: 'case-panels-2',
    topic: 'panels',
    title: 'The hour after the bottle flags',
    setting: 'A 68-year-old on haemodialysis is admitted with fever and rigors. Two sets of blood cultures are taken and empirical vancomycin with piperacillin-tazobactam is started. The aerobic bottle from both sets flags positive at 14.2 h.',
    steps: [
      {
        prompt: 'It is 02:10. The Gram stain from the bottle shows Gram-positive cocci in clusters. What does this support on its own?',
        data: [
          { label: 'Time to positivity', value: '14.2 h' },
          { label: 'Gram stain', value: 'Gram-positive cocci in clusters, both bottles', flag: 'high' },
          { label: 'Current therapy', value: 'Vancomycin and piperacillin-tazobactam' },
        ],
        choices: [
          { text: 'Staphylococcus aureus bacteraemia: begin treatment for it', feedback: 'Clusters cover both Staphylococcus aureus and the coagulase-negative staphylococci, and the difference decides whether this is a line infection, a contaminant or endocarditis.' },
          { text: 'Cover for staphylococci and go on to identification: the stain gives class and arrangement, not species', correct: true, feedback: 'Right. A stain within 30 min of the flag buys the class. Everything that follows - species, mecA, de-escalation - needs a further step.' },
          { text: 'Nothing, until subculture grows', feedback: 'The stain already changed the empirical choice, and the growth on a plate is hours away.' },
          { text: 'Probable contaminant, since dialysis patients are often colonised', feedback: 'Two positive sets with clusters is not a contamination pattern, and colonisation does not fill blood bottles.' },
        ],
      },
      {
        prompt: 'The laboratory runs the blood culture identification panel on an aliquot. At 03:25 it reports Staphylococcus aureus detected, mecA/C with MREJ not detected. What changes now?',
        data: [
          { label: 'Panel result', value: 'Staphylococcus aureus detected', flag: 'high' },
          { label: 'mecA/C and MREJ', value: 'Not detected' },
          { label: 'Clock since flag', value: '1 h 15 min' },
        ],
        choices: [
          { text: 'Nothing until the phenotypic susceptibility report is signed out', feedback: 'That discards the 5.03 h reduction in time to effective therapy that is the whole point of the assay.' },
          { text: 'Telephone the result to the on-call team: the combination supports moving from vancomycin to a beta-lactam such as cefazolin, with phenotypic testing to follow', correct: true, feedback: 'Right, and the call is the intervention. Pooled sensitivity for mecA/C with MREJ is 93.9% and for Staphylococcus aureus 96.0%, so the isolate still goes to susceptibility testing and the report says so.' },
          { text: 'Report methicillin-susceptible Staphylococcus aureus as the final susceptibility result', feedback: 'A resistance-gene result is not a susceptibility report; it predicts one target mechanism and nothing else.' },
          { text: 'Stop all antibiotics and await the isolate', feedback: 'Staphylococcus aureus in two bottles is a treated infection, not an observation.' },
        ],
      },
      {
        prompt: 'The night registrar asks why the laboratory did not simply wait for the morning plate. Put the four routes out of a flagged bottle on the clock.',
        data: [
          { label: 'Gram stain', value: 'about 30 min after the flag' },
          { label: 'Identification panel', value: 'about 1 h after the aliquot reaches the bench' },
          { label: 'Short-incubation subculture with mass spectrometry', value: 'about 3-4 h' },
          { label: 'Overnight subculture, identification, susceptibility', value: 'next morning, then the day after' },
        ],
        choices: [
          { text: 'They are equivalent once the patient is on broad empirical cover', feedback: 'Broad cover is itself the harm being treated here: vancomycin in a dialysis patient has costs, and clinical outcome tracks time to effective therapy.' },
          { text: 'Each route buys a different decision, and the laboratory picks by what can change tonight', correct: true, feedback: 'Right. In 400 blood cultures, mass spectrometry with susceptibility set up from a short subculture cut total turnaround from 83.1 h to 61.4 h; the panel moves the species decision into the same hour as the flag.' },
          { text: 'The panel replaces subculture entirely', feedback: 'Subculture still provides the isolate for phenotypic susceptibility testing, storage and any off-panel organism.' },
          { text: 'Only the overnight route is defensible for a final report', feedback: 'The final report comes from the isolate either way; the question is what happens in the hours before it.' },
        ],
      },
      {
        prompt: 'The hospital has no stewardship programme and no overnight pharmacist, and the panel result sits unread until the 09:00 round. What does the evidence predict?',
        choices: [
          { text: 'The same mortality benefit, since the test was performed', feedback: 'The meta-analysis separated exactly this: the odds ratio without a stewardship programme was 0.72 (0.46-1.12) and not significant.' },
          { text: 'A benefit limited to the shorter length of stay', feedback: 'The length-of-stay and mortality findings both come from acting on the result; neither is automatic.' },
          { text: 'Most of the benefit is lost: the pooled mortality reduction is confined to settings with a stewardship programme acting on the result', correct: true, feedback: 'Right. The instrument buys an hour; the programme converts it into a change of therapy. Business cases that fund one without the other buy the hour and waste it.' },
          { text: 'A benefit only for Gram-negative organisms', feedback: 'The subgroup without a pooled benefit was yeast, not Gram-positives, and the stewardship split is the finding that matters here.' },
        ],
      },
      {
        prompt: 'What does the final report carry, 48 h later?',
        data: [
          { label: 'Identification from the isolate', value: 'Staphylococcus aureus' },
          { label: 'Phenotypic susceptibility', value: 'Oxacillin susceptible' },
          { label: 'Panel resistance markers', value: 'mecA/C and MREJ not detected' },
        ],
        choices: [
          { text: 'The phenotypic result alone, with the panel result removed to avoid confusion', feedback: 'Removing the earlier result hides the basis of the therapy change made at 03:25.' },
          { text: 'Both, with the panel result dated and labelled as a genotypic marker from the positive bottle and the phenotypic susceptibility as the result therapy follows', correct: true, feedback: 'Right. The report tells the story in order: what was known at 03:25, on what basis, and what the isolate then confirmed.' },
          { text: 'Both, with a comment that genotype and phenotype agreed and no further action is needed', feedback: 'Agreement is worth stating but the report must still make clear which result governs therapy.' },
          { text: 'The panel result alone, since it came first', feedback: 'Susceptibility testing, not a resistance-gene marker, is the result that governs the beta-lactam choice.' },
        ],
      },
    ],
    takeaway: 'From a flagged bottle the laboratory can give class in 30 min, species and a resistance marker in an hour, and an isolate with phenotypic susceptibility a day sooner than the overnight route. Which of those reaches the patient depends on whether anyone is awake to act, which is why the pooled mortality benefit vanishes without a stewardship programme.',
    src: ['mo-peri-2022', 'mo-timbrook-2017', 'mo-maldi-tat'],
  },
];

/* ══════════════════════════ export ══════════════════════════ */
const NOT_CONFIRMED: string[] = [
  'Turnaround, target counts and hands-on times for the BIOFIRE respiratory 2.1, meningitis/encephalitis and joint infection panels were read from the manufacturer product pages, not from the cleared package inserts, which are not openly readable.',
  'The BCID2 meta-analysis was read through its PubMed record after the publisher site refused a fetch.',
  'No per-test price is given. The Medicare Clinical Laboratory Fee Schedule payment files could not be downloaded in this environment, so cost is taught through the CPT target-count tiers, the coverage rules, and the per-patient laboratory costs measured in one single-centre gastrointestinal panel study.',
  'Two drawing values in the amplification tool are illustrative rather than sourced: the melting temperatures shown (amplicon 82 °C, primer dimer 73 °C) and the fixed 5000-copy internal-control spike. The principles they illustrate are sourced.',
  'The gastrointestinal panel cost and management figures come from a single-centre study with historical controls in which clinicians were blinded to the panel result, not from a randomised comparison.',
  'The blood culture turnaround figures (83.1 h against 61.4 h) come from one before-and-after study of 400 blood cultures at a single centre, not from a randomised comparison, and the short-incubation subculture step is part of that workflow rather than identification directly from the bottle.',
]

export const DOMAIN: Domain = {
  sources: SOURCES,
  topics: [T_METHODS, T_PANELS],
  questions: [...Q_METHODS, ...Q_PANELS],
  flashcards: [...F_METHODS, ...F_PANELS],
  cases: [...C_METHODS, ...C_PANELS],
  notConfirmed: NOT_CONFIRMED,
};
