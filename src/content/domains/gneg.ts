import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* Domain `gneg`: Enterobacterales, non-fermenting Gram negatives, fastidious and curved Gram negatives, anaerobes.
   Checked facts: /mnt/project-files/micropath-work/verified-gneg.md
   No CLSI M100 or M60 table is reproduced anywhere in this file. Breakpoint numbers are EUCAST v16.1 (valid 2026-06-24). */

const sources: Source[] = [
  /* breakpoints and expected phenotypes */
  { id: 'gn-eucast161', label: 'EUCAST: Breakpoint tables for interpretation of MICs and zone diameters, version 16.1, valid from 2026-06-24', year: 2026, url: 'https://www.eucast.org/fileadmin/eucast/pdf/breakpoints/v_16.1_Breakpoint_Tables.pdf', note: 'Enterobacterales tables read in full text; later species tables were beyond the readable extract' },
  { id: 'gn-eucast-exp', label: 'EUCAST: Expected phenotypes (Expected Resistant Phenotypes v1.2, January 2023; EUCAST has replaced the term intrinsic resistance)', year: 2023, url: 'https://www.eucast.org/bacteria/important-additional-information/expected-phenotypes/', note: 'version, date and definition read on the EUCAST page; the PDF itself is robots-disallowed' },
  /* Enterobacterales */
  { id: 'gn-lpsn', label: 'LPSN: Order Enterobacterales Adeolu et al. 2016 (Int J Syst Evol Microbiol 2016;66:5575-99), families currently assigned', year: 2026, url: 'https://lpsn.dsmz.de/order/enterobacterales' },
  { id: 'gn-janda2021', label: 'Janda JM, Abbott SL. The changing face of the family Enterobacteriaceae (order: Enterobacterales): new members, taxonomic issues, geographic expansion, and new diseases and disease syndromes. Clin Microbiol Rev 2021;34:e00174-20', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8262773/' },
  { id: 'gn-cdc-stec', label: 'CDC: E. coli (STEC) information for clinicians, testing and treatment', year: 2024, url: 'https://www.cdc.gov/ecoli/hcp/guidance/index.html' },
  { id: 'gn-cdc-shigella', label: 'CDC: Clinical overview of shigellosis', year: 2024, url: 'https://www.cdc.gov/shigella/hcp/clinical-overview/index.html' },
  { id: 'gn-mmwr-xdrshig', label: 'Logan N and others, XDR Shigella Working Group. Emergence of extensively drug-resistant shigellosis, United States, 2011-2023. MMWR Morb Mortal Wkly Rep 2026;75:173-8', year: 2026, url: 'https://www.cdc.gov/mmwr/volumes/75/wr/mm7513a1.htm' },
  { id: 'gn-cdc-typhoid', label: 'CDC: Clinical guidance for typhoid fever and paratyphoid fever', year: 2026, url: 'https://www.cdc.gov/typhoid-fever/hcp/clinical-guidance/index.html' },
  { id: 'gn-yb-yersinia', label: 'CDC Yellow Book 2024: Yersiniosis', year: 2024, url: 'https://wwwnc.cdc.gov/travel/yellowbook/2024/infections-diseases/yersiniosis' },
  { id: 'gn-choby2019', label: 'Choby JE, Howard-Anderson J, Weiss DS. Hypervirulent Klebsiella pneumoniae: clinical and molecular perspectives. J Intern Med 2020;287:283-300', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7057273/' },
  /* non-fermenters */
  { id: 'gn-behzadi2021', label: 'Behzadi P, Barath Z, Gajdacs M. It is not easy being green: a narrative review on the microbiology, virulence and therapeutic prospects of multidrug-resistant Pseudomonas aeruginosa. Antibiotics (Basel) 2021;10:42', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7823828' },
  { id: 'gn-wang2018', label: 'Wang Y, He T, Shen Z, Wu C. Antimicrobial resistance in Stenotrophomonas spp. Microbiol Spectr 2018;6:ARBA-0005-2017', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11633551/' },
  { id: 'gn-cftrust2022', label: 'UK Cystic Fibrosis Trust Microbiology Laboratory Standards Working Group. Laboratory standards for processing microbiological samples from people with cystic fibrosis, 2nd edition, December 2022', year: 2022, url: 'https://www.cysticfibrosis.org.uk/sites/default/files/2023-01/CF%20Lab%20Standards%20FINAL.pdf' },
  { id: 'gn-verduin2002', label: 'Verduin CM, Hol C, Fleer A, van Dijk H, van Belkum A. Moraxella catarrhalis: from emerging to established pathogen. Clin Microbiol Rev 2002;15:125-44', year: 2002, url: 'https://journals.asm.org/doi/full/10.1128/cmr.15.1.125-144.2002', note: 'abstract read in full; the identification section was not in the readable extract' },
  { id: 'gn-perez1990', label: 'Perez JL, Pulido A, Pantozzi F, Martin R. Butyrate esterase (4-methylumbelliferyl butyrate) spot test, a simple method for immediate identification of Moraxella (Branhamella) catarrhalis. J Clin Microbiol 1990;28:2347-8', year: 1990, url: 'https://journals.asm.org/doi/10.1128/jcm.28.10.2347-2348.1990', note: 'abstract only' },
  /* fastidious and curved */
  { id: 'gn-cdc-hipink', label: 'CDC Pink Book, chapter 8: Haemophilus influenzae', year: 2025, url: 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-8-haemophilus-influenzae.html' },
  { id: 'gn-cdc-hisurv', label: 'CDC Surveillance Manual, chapter 2: Haemophilus influenzae invasive disease', year: 2025, url: 'https://www.cdc.gov/surv-manual/php/table-of-contents/chapter-2-haemophilus-influenzae.html' },
  { id: 'gn-cdc-mening', label: 'CDC Surveillance Manual, chapter 8: Meningococcal disease', year: 2025, url: 'https://www.cdc.gov/surv-manual/php/table-of-contents/chapter-8-meningococcal-disease.html' },
  { id: 'gn-cdc-gc', label: 'CDC: Clinical care of gonorrhea (single 500 mg intramuscular ceftriaxone, from the 2020 MMWR update to the treatment guidelines)', year: 2024, url: 'https://www.cdc.gov/gonorrhea/hcp/clinical-care/index.html' },
  { id: 'gn-yb-campy', label: 'CDC Yellow Book 2024: Campylobacteriosis', year: 2024, url: 'https://wwwnc.cdc.gov/travel/yellowbook/2024/infections-diseases/campylobacteriosis' },
  { id: 'gn-acg2024', label: 'Chey WD and others. ACG clinical guideline: treatment of Helicobacter pylori infection. Am J Gastroenterol 2024;119:1730-53', year: 2024, url: 'https://pubmed.ncbi.nlm.nih.gov/39626064/', note: 'abstract only' },
  { id: 'gn-cdc-legionella', label: 'CDC: Laboratory testing for Legionella', year: 2024, url: 'https://www.cdc.gov/legionella/php/laboratories/index.html' },
  { id: 'gn-cdc-pertussis', label: 'CDC: Laboratory testing for pertussis', year: 2024, url: 'https://www.cdc.gov/pertussis/php/laboratories/index.html' },
  { id: 'gn-cdc-lyme', label: 'CDC: Lyme disease diagnosis and testing', year: 2025, url: 'https://www.cdc.gov/lyme/hcp/diagnosis-testing/index.html' },
  { id: 'gn-liesman2017', label: 'Liesman RM, Pritt BS, Maleszewski JJ, Patel R. Laboratory diagnosis of infective endocarditis. J Clin Microbiol 2017;55:2599-608', year: 2017, url: 'https://journals.asm.org/doi/pdf/10.1128/jcm.00635-17' },
  /* anaerobes */
  { id: 'gn-church2016', label: 'Church DL. Selected topics in anaerobic bacteriology. Microbiol Spectr 2016;4:DMIH2-0015-2015', year: 2016, url: 'https://journals.asm.org/doi/pdf/10.1128/microbiolspec.dmih2-0015-2015' },
  { id: 'gn-jean2022', label: 'Jean S, Wallace MJ, Dantas G, Burnham CD. Time for some group therapy: update on identification, antimicrobial resistance, taxonomy, and clinical significance of the Bacteroides fragilis group. J Clin Microbiol 2022;60:e02361-20', year: 2022, url: 'https://journals.asm.org/doi/10.1128/jcm.02361-20' },
  { id: 'gn-anident', label: 'Thermo Scientific An-Ident discs (vancomycin 5 µg, kanamycin 1000 µg, colistin 10 µg) product information', year: 2026, url: 'https://www.thermofisher.com/order/catalog/product/DD0006A', note: 'manufacturer catalogue page, used only for the disk potencies' },
  { id: 'gn-idsa2018cdi', label: 'McDonald LC and others. Clinical practice guidelines for Clostridium difficile infection in adults and children: 2017 update by IDSA and SHEA. Clin Infect Dis 2018;66:e1-48', year: 2018, url: 'https://academic.oup.com/cid/article/66/7/e1/4855916' },
  /* media formulations (openly published official formulas; no commercial insert reproduced) */
  { id: 'gn-bam-mac', label: 'FDA Bacteriological Analytical Manual, Media M91: MacConkey agar (formula and final pH)', year: 2026, url: 'https://www.fda.gov/food/laboratory-methods-food/bam-media-m91-macconkey-agar' },
  { id: 'gn-bam-smac', label: 'FDA Bacteriological Analytical Manual, Media M139: Sorbitol-MacConkey agar (formula and final pH)', year: 2026, url: 'https://www.fda.gov/food/laboratory-methods-food/bam-media-m139-sorbitol-macconkey-agar' },
  { id: 'gn-cdc-ecoli', label: 'CDC: About Escherichia coli infection (six diarrhoeagenic types; STEC and haemolytic uraemic syndrome)', year: 2024, url: 'https://www.cdc.gov/ecoli/about/index.html' },
];

/* ═══════════════════════════ 1. Enterobacterales */

const tEntero: Topic = {
  id: 'entero',
  name: 'Enterobacterales',
  short: 'Entero',
  pillar: 'gneg',
  hue: 15,
  icon: 'Bug',
  oneLiner: 'Oxidase-negative Gram-negative rods that grow on MacConkey: the route from lactose split to tube reactions, MALDI-TOF and the public-health call.',
  bigIdeas: [
    'Three cheap answers place almost any enteric Gram-negative rod: the Gram field, the oxidase test and the lactose reaction on MacConkey.',
    'The tube biochemicals are not history. They are how you read a MALDI-TOF identification critically and how you recognise a mixed or mislabelled isolate.',
    'For Salmonella, Shigella and Shiga toxin-producing E. coli the laboratory has a duty beyond the report: isolate, keep, refer and notify.',
    'An expected resistant phenotype is a built-in control. A Klebsiella that reads ampicillin-susceptible is a laboratory error until proved otherwise.',
    'Paediatrics changes the stakes, not the method: neonatal E. coli and Klebsiella sepsis, and Shiga toxin as a haemolytic uraemic syndrome alert.',
  ],
  tools: ['maconkey-lab', 'entero-tree', 'swarm-urease', 'stool-pathogen'],
  traps: [
    'Reading MacConkey at 48 h and calling a late lactose fermenter a non-fermenter: Shigella sonnei, Citrobacter and some Serratia only turn pink slowly.',
    'Treating a positive stool NAAT as the end of the work. Salmonella, Shigella and STEC still need an isolate for serotyping, susceptibility and outbreak linking.',
    'Letting a swarming Proteus cover the plate and hide a second organism in a mixed urine or wound.',
    'Reporting ampicillin or amoxicillin susceptible for Klebsiella, or colistin susceptible for Proteus, Morganella or Providencia: these break the expected resistant phenotype and point to a test or identification error.',
    'Calling any pink colony E. coli. Klebsiella, Enterobacter and Citrobacter are pink too; mucoid texture, indole and urease separate them.',
    'Forgetting that urine and tissue cultures are quantitative. A count without the loop volume or the dilution is uninterpretable.',
  ],
  facts: [
    {
      title: 'Enterobacterales: the name on the report',
      body: 'Enterobacterales (Adeolu and others, 2016) is the order. LPSN currently places eight validly named families in it, including Enterobacteriaceae, Morganellaceae, Yersiniaceae and Hafniaceae.\n- Escherichia, Klebsiella, Salmonella and Shigella stayed in Enterobacteriaceae.\n- Proteus, Morganella and Providencia moved to Morganellaceae; Serratia and Yersinia to Yersiniaceae.\n- Many papers and most laboratory reports still use "Enterobacteriaceae" in the pre-2016 sense, so expect both names.',
      src: ['gn-lpsn', 'gn-janda2021'],
      updated: 'Updated 2026',
    },
    {
      title: 'Definitions you need before the plate',
      body: '- Lactose fermenter: splits lactose within 24 h and acidifies the medium (pink on MacConkey).\n- Late fermenter: acidifies only after 48 to 72 h, so a 24 h read calls it colourless.\n- Non-fermenter (in this topic): does not ferment lactose. The separate "non-fermenting Gram negatives" are organisms that ferment no sugar at all.\n- Oxidase negative: no cytochrome c oxidase activity. Enterobacterales are oxidase negative; this single test removes Pseudomonas, Aeromonas, Vibrio and Campylobacter from the differential.\n- Enteric pathogen versus commensal: E. coli in stool is flora; Salmonella, Shigella and STEC in stool are never flora.\n- Serotyping: typing by O (somatic), H (flagellar) and K or Vi (capsular) antigens, done at the public health laboratory.\n- Shiga toxin: the Stx1 and Stx2 phage-encoded toxins that define STEC and drive haemolytic uraemic syndrome.',
      src: ['gn-janda2021', 'gn-cdc-stec', 'gn-cdc-ecoli'],
    },
    {
      title: 'MacConkey agar: what every ingredient is for',
      body: 'Official formula per litre: peptone 17 g, proteose peptone 3 g, lactose 10 g, bile salts no. 3 1.5 g, sodium chloride 5 g, neutral red 0.03 g, crystal violet 0.001 g, agar 13.5 g, final pH 7.1.\n- Selective: crystal violet and bile salts stop Gram positives.\n- Differential: lactose plus neutral red. Acid from lactose drops the pH and the indicator turns the colony pink.\n- The halo: a strong fermenter acidifies enough to precipitate the bile salts, leaving a cloudy ring in the agar around the colony.\n- A non-fermenter grows as a colourless or straw colony with no halo.',
      src: ['gn-bam-mac'],
    },
    {
      title: 'Sorbitol-MacConkey and the O157 screen',
      body: 'Sorbitol-MacConkey is MacConkey with sorbitol 10 g/L as the only carbohydrate, final pH 7.1. Most E. coli ferment sorbitol and go pink; E. coli O157:H7 classically does not and stays colourless, which is how the plate screens for it. Colourless colonies are then confirmed by O157 agglutination or molecular testing. Sorbitol-fermenting O157 strains and non-O157 STEC are missed by the plate alone, which is why a Shiga toxin assay runs in parallel.',
      src: ['gn-bam-smac', 'gn-cdc-stec'],
    },
    {
      title: 'The tube reactions and what each one measures',
      body: '- Indole: tryptophanase splits tryptophan to indole; Kovac reagent gives a red ring. E. coli and Klebsiella oxytoca positive, K. pneumoniae negative.\n- Urease: urea hydrolysed to ammonia, so phenol red turns pink. Fast and strong in Proteus, Morganella and Providencia rettgeri.\n- Citrate (Simmons): citrate used as the only carbon source; bromothymol blue turns from green to blue. Klebsiella and Enterobacter positive, E. coli and Shigella negative.\n- Motility: growth spreading out from the stab line in semisolid agar. Shigella and Klebsiella are non-motile.\n- Hydrogen sulphide: sulphur reduced to H2S, blackening the medium where iron salts are present. Salmonella, Proteus and Citrobacter freundii positive.\n- Phenylalanine deaminase: deaminates phenylalanine to phenylpyruvic acid, green with ferric chloride. Positive only in the Proteus, Morganella and Providencia group.',
      src: ['gn-janda2021'],
    },
    {
      title: 'Reading a triple sugar iron slant',
      body: 'The slant holds glucose 0.1%, lactose 1% and sucrose 1%, phenol red, and iron for H2S.\n- Alkaline slant over acid butt (K/A): glucose only fermented. Shigella and most Salmonella.\n- Acid slant over acid butt (A/A): lactose or sucrose fermented too. E. coli, Klebsiella, Enterobacter.\n- Gas: bubbles or a cracked, lifted butt.\n- Black butt: H2S. Salmonella typically K/A with gas and blackening; Shigella is K/A with no gas and no H2S.\n- Read at 18 to 24 h only. Read late, the slant reverts to alkaline as peptones are used and a fermenter looks like a non-fermenter.',
      src: ['gn-janda2021'],
    },
    {
      title: 'MALDI-TOF is the practical identification',
      body: 'Matrix-assisted laser desorption ionisation time-of-flight mass spectrometry identifies a colony from its ribosomal protein spectrum in minutes rather than the overnight a biochemical panel needs. Two limits matter on this bench: it cannot reliably separate Shigella from E. coli, because they are one species genomically, and it does not separate every Salmonella serovar. Both still need agglutination or molecular serotyping, and Shigella still needs the clinical and epidemiological context.',
      src: ['gn-janda2021', 'gn-cdc-shigella'],
      varies: true,
    },
    {
      title: 'Escherichia coli',
      body: 'Indole positive, lactose positive with a strong halo, beta-glucuronidase positive (the basis of chromogenic urine media), motile. The commonest cause of urinary infection at every age and of Gram-negative bacteraemia. Six diarrhoeagenic types are recognised; stool NAAT panels report them as targets (enterotoxigenic, enteropathogenic, enteroaggregative, enteroinvasive, Shiga toxin-producing, diffusely adherent) rather than as colonies, because none of them can be told apart on a routine plate.',
      src: ['gn-cdc-ecoli', 'gn-janda2021'],
    },
    {
      title: 'Shiga toxin-producing E. coli: the laboratory duty',
      body: 'CDC: stool "should be routinely cultured for E. coli O157" and "simultaneously assayed for non-O157 STEC with a test that detects Shiga toxins". The assay and the culture are not alternatives.\n- Every presumptive O157 isolate and every Shiga toxin-positive specimen goes to the public health laboratory for characterisation.\n- A positive Shiga toxin result is a haemolytic uraemic syndrome alert: telephone the result, do not let it sit in a queue.\n- Antimicrobials may increase the risk of haemolytic uraemic syndrome. That is a clinical decision; the laboratory duty is the fast, explicit report.',
      src: ['gn-cdc-stec', 'gn-cdc-ecoli'],
    },
    {
      title: 'Klebsiella pneumoniae, K. oxytoca and the string test',
      body: 'Large mucoid pink colonies, non-motile, citrate and urease positive, indole negative; K. oxytoca is indole positive. Hypervirulent strains cause community-acquired pyogenic liver abscess, endophthalmitis and central nervous system disease in people with no classical risk factor. The string test is positive when a colony "can be stretched at least five millimetres with an inoculation loop", but it is only a moderate predictor: agreement with clinical definitions has ranged from 51% to 98%. The molecular markers are peg-344, iroB, iucA and plasmid rmpA or rmpA2, and capsule K1 is the commonest, then K2, K5 and K57.',
      src: ['gn-choby2019'],
      varies: true,
    },
    {
      title: 'Proteus, Morganella and Providencia',
      body: 'The phenylalanine deaminase-positive group, now the family Morganellaceae. Proteus mirabilis and P. vulgaris swarm in concentric waves across non-selective agar and are strongly urease positive; the urease raises urine pH, which precipitates struvite (magnesium ammonium phosphate) stones. P. mirabilis is indole negative, P. vulgaris indole positive. All three are expected to be resistant to colistin and to tigecycline, and Morganella and Providencia carry an inducible AmpC cephalosporinase. On a mixed urine or wound plate, swarming has to be contained or a second organism will be missed.',
      src: ['gn-janda2021', 'gn-eucast-exp'],
    },
    {
      title: 'Serratia, Enterobacter, Citrobacter and Yersinia',
      body: '- Serratia marcescens: DNase positive, often a late or non-lactose fermenter, and some strains make the red pigment prodigiosin at 25 °C but not at 37 °C, so a white isolate from blood may be red on a bench-top plate.\n- Enterobacter cloacae complex: motile, citrate positive, ornithine positive, with an inducible chromosomal AmpC that can be selected during third-generation cephalosporin therapy, so a susceptible first result can become resistant mid-treatment.\n- Citrobacter freundii: H2S positive and often confused with Salmonella on Hektoen or XLD, where both give black-centred colonies. Serology or identification, not plate colour, separates them.\n- Yersinia enterocolitica: grown on CIN agar, with cold enrichment or alkali treatment raising recovery; it is motile at 25 °C but not at 37 °C. Tell the laboratory when it is suspected, because CIN is not a routine plate, and remember that panels target only Y. enterocolitica while culture is required for the species and for susceptibility.',
      src: ['gn-janda2021', 'gn-eucast-exp', 'gn-yb-yersinia'],
    },
    {
      title: 'Salmonella: specimen by week, and the referral',
      body: 'Non-lactose fermenting, usually H2S positive, motile. For enteric fever, blood culture is the mainstay; bone marrow culture has about 80% sensitivity in some studies and stays positive after antibiotics start, while stool and urine cultures are positive less often and later in the illness. The Widal test is not recommended because of its false-positive rate. Isolates are referred through the state public health laboratory, since CDC accepts specimens only from public health and other federal laboratories. In returning travellers from Iraq and Pakistan, ceftriaxone resistance is common; fluoroquinolones are not used empirically.',
      src: ['gn-cdc-typhoid'],
    },
    {
      title: 'Shigella and extensively drug-resistant strains',
      body: 'Four species: S. dysenteriae, S. flexneri, S. boydii and S. sonnei; S. dysenteriae and S. boydii are rare in the United States. Non-motile, usually non-lactose fermenting, although S. sonnei is a late fermenter and will look pink on a 48 h plate. A positive culture-independent test must be confirmed by stool culture, and susceptibility testing should precede treatment. Extensively drug-resistant Shigella is "resistant to ampicillin, azithromycin, ceftriaxone, ciprofloxacin, and trimethoprim-sulfamethoxazole"; the XDR share of US isolates rose from 0% in 2011 to 2015 to 8.5% in 2023.',
      src: ['gn-cdc-shigella', 'gn-mmwr-xdrshig'],
      updated: 'Updated 2026',
    },
    {
      title: 'Expected resistant phenotypes as a bench control',
      body: 'EUCAST has dropped the term "intrinsic resistance" for "expected resistant phenotype": the result you would get without testing. A result that contradicts it "should be viewed with suspicion".\n- Klebsiella: ampicillin and amoxicillin (chromosomal SHV or similar).\n- Proteus, Morganella, Providencia: colistin and tigecycline.\n- Serratia and Morganella: colistin.\n- Salmonella and Shigella: aminoglycosides and first- and second-generation cephalosporins are not reported, because they look active in vitro and fail in vivo.\nWhen a result breaks the pattern, repeat the identification first, then the susceptibility test. Do not report it.',
      src: ['gn-eucast-exp', 'gn-eucast161'],
      varies: true,
    },
  ],
};

const qEntero: Question[] = [
  {
    id: 'entero-1', topic: 'entero',
    stem: 'A urine culture from a 4-year-old grows colourless colonies on MacConkey at 24 h. The isolate is oxidase negative, urease strongly positive within 2 h, phenylalanine deaminase positive, and has swarmed across the blood agar plate. Which organism fits, and what urinary consequence does its main enzyme cause?',
    choices: [
      'Klebsiella pneumoniae, with mucoid capsule obstructing the collecting system',
      'Proteus mirabilis, with struvite stones from urease-driven alkalinisation',
      'Escherichia coli, with biofilm formation on the bladder urothelium',
      'Enterobacter cloacae, with inducible AmpC selected during treatment',
      'Serratia marcescens, with pigment deposition in the renal pelvis',
    ],
    answer: 1,
    why: 'Swarming with fast urease and a positive phenylalanine deaminase is Proteus. The urease hydrolyses urea to ammonia, the urine pH rises, and magnesium ammonium phosphate (struvite) precipitates as stones. Klebsiella is non-motile and never swarms; E. coli is urease negative and lactose positive; Enterobacter is urease negative and its AmpC issue is a susceptibility problem, not a stone problem; Serratia is urease negative and its pigment appears on plates at 25 °C, not in urine.',
    src: ['gn-janda2021'],
  },
  {
    id: 'entero-2', topic: 'entero',
    stem: 'A stool NAAT panel on a 3-year-old with bloody diarrhoea reports "Shiga toxin-producing Escherichia coli, stx2 detected". The resident asks whether culture can be skipped now that the organism is named. What does the laboratory owe?',
    choices: [
      'Nothing further; the NAAT result is the final identification',
      'A repeat NAAT in 48 h to confirm the stx2 signal',
      'Culture, telephone the result, and refer the isolate to public health',
      'Reflex susceptibility testing so treatment can be targeted',
      'Serotyping performed in the hospital laboratory before any result is reported',
    ],
    answer: 2,
    why: 'CDC asks that stool be cultured for O157 and assayed for Shiga toxin together, and that every presumptive O157 isolate and Shiga toxin-positive specimen go to the public health laboratory. The isolate is what links cases in an outbreak, so the NAAT alone is not the end. A repeat NAAT adds nothing. Susceptibility testing is not the point, because antimicrobials may raise the risk of haemolytic uraemic syndrome. Serotyping is done at the public health laboratory, not locally.',
    src: ['gn-cdc-stec'],
  },
  {
    id: 'entero-3', topic: 'entero',
    stem: 'A blood isolate is reported by the automated system as Klebsiella pneumoniae, ampicillin susceptible, with everything else susceptible as well. What is the correct next step?',
    choices: [
      'Report it; ampicillin-susceptible Klebsiella is uncommon but valid',
      'Add an ampicillin gradient strip and report the lower of the two values obtained',
      'Report with a comment that ampicillin may fail clinically',
      'Repeat the identification and then the susceptibility test before reporting',
      'Report only the agents other than ampicillin and leave ampicillin blank',
    ],
    answer: 3,
    why: 'Ampicillin is an expected resistant phenotype for Klebsiella because of its chromosomal beta-lactamase, and EUCAST says a result contradicting the expected phenotype should be viewed with suspicion. The likeliest explanation is a misidentification or a mixed well, so the identification is repeated first and then the susceptibility test. Reporting it, with or without a comment, passes a probable error to the ward; a gradient strip confirms the same suspect isolate; suppressing one drug leaves the wrong identification in place.',
    src: ['gn-eucast-exp'],
  },
  {
    id: 'entero-4', topic: 'entero',
    stem: 'A MacConkey plate from a stool culture is read at 48 h. One colony type is faintly pink. The technologist wants to exclude Shigella on that basis. Why is this unsafe?',
    choices: [
      'Shigella sonnei is a late lactose fermenter and can be pink by 48 h',
      'MacConkey cannot support the growth of any Shigella species',
      'Shigella always produces a bile precipitate halo when it grows',
      'Neutral red fades after 24 h, so all colonies read pink',
      'Shigella is oxidase positive and so is excluded by a completely different test',
    ],
    answer: 0,
    why: 'S. sonnei ferments lactose late, so a 48 h plate can show a pink colony that a 24 h plate showed as colourless. Shigella grows well on MacConkey. The halo belongs to strong fermenters, not to Shigella. Neutral red does not fade in a way that colours non-fermenters. Shigella, like all Enterobacterales, is oxidase negative, so that test does not exclude it.',
    src: ['gn-cdc-shigella', 'gn-bam-mac'],
  },
  {
    id: 'entero-5', topic: 'entero',
    stem: 'A traveller returns from Pakistan with two weeks of fever and no diarrhoea. Blood cultures are drawn and the laboratory is asked which specimen gives the best yield and what to do with any isolate.',
    choices: [
      'Stool culture, with the isolate kept for seven days',
      'Serology by Widal test, repeated after one week',
      'Urine culture, with the isolate discarded after reporting',
      'Blood culture, with the isolate referred through the state laboratory',
      'Duodenal string capsule, with serotyping performed in the local laboratory',
    ],
    answer: 3,
    why: 'Blood culture is the mainstay of enteric fever diagnosis, and stool and urine cultures are positive less often. Isolates are referred through the state public health laboratory, because CDC accepts specimens only from public health and other federal laboratories, and ceftriaxone resistance is common in travellers from Pakistan, so the isolate matters. The Widal test is not recommended because of false positives. Local serotyping is not how this is handled.',
    src: ['gn-cdc-typhoid'],
  },
  {
    id: 'entero-6', topic: 'entero',
    stem: 'A triple sugar iron slant read at 22 h shows an alkaline slant over an acid butt, gas in the butt and blackening. Which pattern of organism does this describe?',
    choices: [
      'A lactose fermenter without hydrogen sulphide, such as Escherichia coli',
      'A non-fermenter of all three sugars, such as Pseudomonas aeruginosa',
      'A glucose-only fermenter making hydrogen sulphide, such as Salmonella',
      'A glucose-only fermenter without gas or sulphide, such as Shigella',
      'A sucrose fermenter with a urease, such as Proteus vulgaris',
    ],
    answer: 2,
    why: 'An alkaline slant over an acid butt means only glucose was fermented; gas and blackening add hydrogen sulphide production, which is the Salmonella pattern. E. coli gives an acid slant over an acid butt because it ferments lactose. A true non-fermenter gives an alkaline slant over an alkaline butt. Shigella is the same alkaline-over-acid pattern but with no gas and no blackening, which is exactly what separates it here.',
    src: ['gn-janda2021'],
  },
  {
    id: 'entero-7', topic: 'entero',
    stem: 'A 2-week-old with fever has a blood culture growing a lactose-fermenting, indole-positive, motile Gram-negative rod. Which further laboratory action matters most for this patient?',
    choices: [
      'Add a string test to look for hypervirulence markers',
      'Hold the report until a second blood culture set has also turned positive',
      'Send the isolate for O and H serotyping before reporting',
      'Request a stool specimen to look for the same organism',
      'Check whether a cerebrospinal fluid specimen has been received',
    ],
    answer: 4,
    why: 'Indole-positive, lactose-positive, motile fits Escherichia coli, the leading cause of neonatal Gram-negative sepsis and meningitis, so the laboratory should check that cerebrospinal fluid has been taken and flag the result at once. The string test belongs to Klebsiella hypervirulence work. Serotyping is for diarrhoeagenic and outbreak strains, not routine neonatal bacteraemia. A stool specimen adds nothing here, and holding a positive blood culture from a neonate for a second set is unsafe.',
    src: ['gn-cdc-ecoli'],
  },
  {
    id: 'entero-8', topic: 'entero',
    stem: 'An Enterobacter cloacae complex isolate from a wound tests susceptible to ceftriaxone. Four days into ceftriaxone the same wound grows an isolate that is now ceftriaxone resistant. What explains this best?',
    choices: [
      'A carbapenemase acquired on a plasmid during therapy',
      'Laboratory error in the first susceptibility result',
      'Loss of an outer membrane porin under drug pressure',
      'Selection of stably derepressed chromosomal AmpC',
      'Reinfection by a different, unrelated organism',
    ],
    answer: 3,
    why: 'Enterobacter cloacae complex carries an inducible chromosomal AmpC cephalosporinase; third-generation cephalosporin therapy selects mutants in which it is stably derepressed, so susceptibility is lost mid-treatment. A carbapenemase would also raise carbapenem MICs and is far less likely over four days. The first result is the expected one, not an error. Porin loss matters mainly for carbapenems in Klebsiella. Reinfection is possible but does not explain a predictable, well-described pattern.',
    src: ['gn-eucast-exp', 'gn-janda2021'],
  },
  {
    id: 'entero-9', topic: 'entero',
    stem: 'Which statement about identifying Shigella by matrix-assisted laser desorption ionisation time-of-flight mass spectrometry is correct?',
    choices: [
      'It separates the four Shigella species reliably by spectrum',
      'It cannot reliably separate Shigella from Escherichia coli',
      'It replaces the need for stool culture after a positive NAAT',
      'It gives a serogroup result directly from the colony',
      'It requires a 48 h subculture before a spectrum can be read',
    ],
    answer: 1,
    why: 'Shigella and E. coli are one species genomically, and mass spectrometry cannot reliably separate them, so agglutination and the clinical and epidemiological context are still needed. It does not resolve the four species, and it gives no serogroup. It does not remove the need for culture, because the isolate is what public health needs after a positive culture-independent test. A spectrum is read from a fresh colony in minutes, not after 48 h.',
    src: ['gn-janda2021', 'gn-cdc-shigella'],
  },
];

const fEntero: Flashcard[] = [
  { id: 'fc-entero-1', topic: 'entero', front: 'Which single test removes Pseudomonas, Aeromonas, Vibrio and Campylobacter from a Gram-negative rod differential?', back: 'Oxidase. Enterobacterales are oxidase negative; all four of those are oxidase positive.' },
  { id: 'fc-entero-2', topic: 'entero', front: 'What makes MacConkey selective, and what makes it differential?', back: 'Selective: crystal violet 0.001 g/L and bile salts 1.5 g/L inhibit Gram positives. Differential: lactose 10 g/L plus neutral red, which turns a colony pink when acid drops the pH.' },
  { id: 'fc-entero-3', topic: 'entero', front: 'What is the bile precipitate halo on MacConkey?', back: 'A cloudy ring in the agar around a strong lactose fermenter, where the acid produced has precipitated the bile salts. Late and non-fermenters have no halo.' },
  { id: 'fc-entero-4', topic: 'entero', front: 'How does sorbitol-MacConkey screen for E. coli O157:H7?', back: 'Sorbitol 10 g/L is the only carbohydrate. Most E. coli ferment it and go pink; O157:H7 classically does not and stays colourless. Colourless colonies are then confirmed serologically or molecularly.' },
  { id: 'fc-entero-5', topic: 'entero', front: 'Indole: which Klebsiella is positive?', back: 'Klebsiella oxytoca is indole positive; Klebsiella pneumoniae is indole negative. E. coli is indole positive.' },
  { id: 'fc-entero-6', topic: 'entero', front: 'Which genera are phenylalanine deaminase positive?', back: 'Proteus, Morganella and Providencia, the family Morganellaceae. No other Enterobacterales genus is.' },
  { id: 'fc-entero-7', topic: 'entero', front: 'Triple sugar iron: K/A with gas and a black butt?', back: 'Glucose only fermented, with gas and hydrogen sulphide: the Salmonella pattern. Shigella is K/A with no gas and no blackening.' },
  { id: 'fc-entero-8', topic: 'entero', front: 'What is a positive Klebsiella string test, and how good is it?', back: 'A colony stretches at least 5 mm with an inoculation loop. Only a moderate predictor of hypervirulence; agreement with clinical definitions has ranged from 51% to 98%.' },
  { id: 'fc-entero-9', topic: 'entero', front: 'What does the laboratory do with a Shiga toxin-positive stool?', back: 'Culture for O157 alongside the toxin assay, telephone the result as a haemolytic uraemic syndrome alert, and send the presumptive isolate or the toxin-positive specimen to the public health laboratory.' },
  { id: 'fc-entero-10', topic: 'entero', front: 'Define extensively drug-resistant Shigella.', back: 'Resistant to ampicillin, azithromycin, ceftriaxone, ciprofloxacin and trimethoprim-sulfamethoxazole. Its share of US isolates rose from 0% in 2011 to 2015 to 8.5% in 2023.' },
  { id: 'fc-entero-11', topic: 'entero', front: 'What is an expected resistant phenotype, in EUCAST terms?', back: 'The susceptibility result you would get without testing. EUCAST replaced "intrinsic resistance" with this term, and says a contradicting result should be viewed with suspicion.' },
  { id: 'fc-entero-12', topic: 'entero', front: 'Why must a triple sugar iron slant be read at 18 to 24 h?', back: 'Read later, peptone use turns the slant alkaline again and a true fermenter is misread as a non-fermenter.' },
];

const cEntero: CaseFile[] = [
  {
    id: 'case-entero-1', topic: 'entero',
    title: 'Bloody diarrhoea in a 3-year-old',
    setting: 'Paediatric emergency department. Three days of cramping, now visibly bloody stool, afebrile. A stool specimen reaches the bench at 09:00 with "bloody diarrhoea, nursery outbreak" on the request.',
    steps: [
      {
        prompt: 'The clinical note says bloody diarrhoea in a child. Which primary set do you plate, beyond the routine enteric media?',
        data: [{ label: 'Stool appearance', value: 'Loose, visibly blood-streaked', flag: 'high' }, { label: 'Age', value: '3 years' }, { label: 'Temperature', value: '36.9 °C' }],
        choices: [
          { text: 'Routine enteric media only, and add more if the panel is positive', feedback: 'Too late. Waiting for the panel costs a day, and the O157 screen is cheap.' },
          { text: 'Sorbitol-MacConkey plus a Shiga toxin assay alongside the routine media', correct: true, feedback: 'Right. CDC asks for culture for O157 and a Shiga toxin assay simultaneously, because the plate misses non-O157 and sorbitol-fermenting strains.' },
          { text: 'Sorbitol-MacConkey alone, since it detects O157', feedback: 'It detects classical O157 only. Non-O157 STEC and sorbitol-fermenting O157 would be missed.' },
          { text: 'A Shiga toxin assay alone, since it covers all STEC', feedback: 'It finds the toxin but gives no isolate, and the isolate is what public health needs for outbreak linking.' },
        ],
      },
      {
        prompt: 'At 18 h the sorbitol-MacConkey plate carries many pink colonies and a patch of colourless ones. The Shiga toxin immunoassay is positive for Stx2. What do you do with the colourless colonies?',
        data: [{ label: 'Sorbitol-MacConkey', value: 'Mixed: pink colonies plus colourless colonies', flag: 'high' }, { label: 'Shiga toxin immunoassay', value: 'Stx2 detected', flag: 'high' }],
        choices: [
          { text: 'Report the toxin result and discard the plate', feedback: 'The isolate is the point. Discarding it loses the serotype and the outbreak link.' },
          { text: 'Subculture the pink colonies, since they are the majority', feedback: 'The pink colonies are sorbitol-fermenting flora. The colourless ones are the screen positives.' },
          { text: 'Subculture the colourless colonies and test them for O157 antigen', correct: true, feedback: 'Right. Colourless on sorbitol-MacConkey is the O157 screen positive; confirm with O157 agglutination or a molecular test.' },
          { text: 'Set up susceptibility testing on the colourless colonies at once', feedback: 'Not the priority, and antimicrobials may raise the risk of haemolytic uraemic syndrome, so the report matters more than the panel.' },
        ],
      },
      {
        prompt: 'The colourless isolate agglutinates with O157 antiserum. It is oxidase negative, indole positive and non-motile at 24 h. What is the report line and the action?',
        data: [{ label: 'O157 antiserum', value: 'Agglutination positive', flag: 'high' }, { label: 'Oxidase', value: 'Negative' }, { label: 'Indole', value: 'Positive' }],
        choices: [
          { text: 'Presumptive E. coli O157 isolated; telephone the ward and refer the isolate to public health', correct: true, feedback: 'Right. Presumptive, telephoned, and referred. H typing and full characterisation are done at the public health laboratory.' },
          { text: 'E. coli O157:H7 isolated, confirmed; routine electronic report', feedback: 'H7 has not been shown, and this result is too urgent for an electronic report alone.' },
          { text: 'Shiga toxin-producing E. coli, serotype pending; hold the isolate for 7 days', feedback: 'Holding is not referring. The isolate has to go to public health now.' },
          { text: 'Mixed enteric flora; repeat specimen requested', feedback: 'This is a specific, confirmed screen positive, not mixed flora.' },
        ],
      },
      {
        prompt: 'Two days later the child has a haemoglobin of 78 g/L, platelets 42 x 10^9/L and creatinine three times baseline. The ward asks whether the laboratory should now add a susceptibility panel to guide antibiotics.',
        data: [{ label: 'Haemoglobin', value: '78 g/L', flag: 'low' }, { label: 'Platelets', value: '42 x 10^9/L', flag: 'low' }, { label: 'Creatinine', value: '3 x baseline', flag: 'high' }],
        choices: [
          { text: 'Yes, and report every agent tested so a targeted drug can be chosen', feedback: 'That invites treatment that CDC links with a higher risk of haemolytic uraemic syndrome.' },
          { text: 'Yes, but suppress the beta-lactams and report only the quinolones', feedback: 'Selective reporting still implies that antimicrobial treatment is the plan.' },
          { text: 'Report that this is the haemolytic uraemic syndrome picture, and that antimicrobials may increase its risk', correct: true, feedback: 'Right. The laboratory contribution here is the explicit comment and the referral, not a panel.' },
          { text: 'No, and cancel the referral now the diagnosis is clinical', feedback: 'The referral is more important than ever: this is a nursery cluster.' },
        ],
      },
    ],
    takeaway: 'For bloody diarrhoea the Shiga toxin assay and the O157 culture run together, the result is telephoned as a haemolytic uraemic syndrome alert, and the isolate goes to public health. The laboratory adds a comment about antimicrobial risk rather than a susceptibility panel.',
    src: ['gn-cdc-stec', 'gn-bam-smac', 'gn-cdc-ecoli'],
  },
  {
    id: 'case-entero-2', topic: 'entero',
    title: 'The urine that swarmed over the plate',
    setting: 'A 78-year-old with a long-term urinary catheter and cloudy, ammoniacal urine. A 1 µL calibrated loop was used to plate the urine on blood agar and MacConkey at 23:00.',
    steps: [
      {
        prompt: 'At 24 h the blood agar carries a thin swarming film with concentric terraces and no discrete colonies; MacConkey shows 48 colourless colonies. How do you count this urine?',
        data: [{ label: 'Loop volume', value: '1 µL' }, { label: 'MacConkey colonies', value: '48 colourless' }, { label: 'Blood agar', value: 'Swarming film, terraces at about 4 h intervals' }],
        choices: [
          { text: 'Uncountable, because the blood agar is confluent', feedback: 'The MacConkey plate is countable, and that is the one the count comes from here.' },
          { text: '48 000 CFU/mL from the MacConkey count', correct: true, feedback: 'Right. A 1 µL loop plates 1/1000 mL, so each colony is 1000 CFU/mL: 48 x 1000 = 48 000 CFU/mL.' },
          { text: '4800 CFU/mL, using a 10 µL loop conversion', feedback: 'The loop here was 1 µL. Using the wrong loop volume shifts the count tenfold.' },
          { text: '480 000 CFU/mL, counting both plates together', feedback: 'Counts come from one plate with one known loop volume, never from adding plates.' },
        ],
      },
      {
        prompt: 'The swarming film is hiding whatever else may be in a catheter urine. What do you do about it?',
        data: [{ label: 'Specimen', value: 'Catheter urine, cloudy, ammoniacal' }, { label: 'Problem', value: 'Swarming over the whole blood agar plate', flag: 'high' }],
        choices: [
          { text: 'Report the swarming organism only and note that the plate was overgrown', feedback: 'That leaves a possible co-pathogen unreported in a catheter urine.' },
          { text: 'Subculture to a medium that stops swarming and re-read', correct: true, feedback: 'Right. Media that restrain swarming, such as a selective or increased-agar plate, let discrete colonies and any second organism appear.' },
          { text: 'Incubate another 24 h so discrete colonies appear', feedback: 'Swarming spreads further with time; it does not resolve into colonies.' },
          { text: 'Reject the specimen and ask for a fresh catheter urine', feedback: 'The specimen is fine. The problem is the plate, and it is solvable.' },
        ],
      },
      {
        prompt: 'The isolate is oxidase negative, urease positive within 2 h, phenylalanine deaminase positive, indole negative, and gives hydrogen sulphide. Which organism, and what does the urease explain?',
        data: [{ label: 'Urease', value: 'Positive within 2 h', flag: 'high' }, { label: 'Phenylalanine deaminase', value: 'Positive' }, { label: 'Indole', value: 'Negative' }, { label: 'Hydrogen sulphide', value: 'Positive' }],
        choices: [
          { text: 'Morganella morganii, explaining the inducible AmpC', feedback: 'Morganella is indole positive and does not swarm in waves like this.' },
          { text: 'Proteus vulgaris, explaining the sucrose fermentation', feedback: 'P. vulgaris is indole positive. The indole-negative swarmer is P. mirabilis.' },
          { text: 'Proteus mirabilis, explaining the alkaline urine and struvite stones', correct: true, feedback: 'Right. Indole-negative swarming Proteus with fast urease: the ammonia raises urine pH and magnesium ammonium phosphate precipitates.' },
          { text: 'Providencia stuartii, explaining the catheter biofilm', feedback: 'Providencia is urease variable, does not swarm this way, and is usually indole positive.' },
        ],
      },
      {
        prompt: 'The susceptibility result reads colistin susceptible. What goes in the report?',
        data: [{ label: 'Colistin', value: 'Reported susceptible', flag: 'high' }, { label: 'Identification', value: 'Proteus mirabilis' }],
        choices: [
          { text: 'Colistin susceptible, with a comment on nephrotoxicity', feedback: 'The comment does not fix a result that contradicts the expected phenotype.' },
          { text: 'Repeat the identification and the test; colistin is an expected resistant phenotype for Proteus', correct: true, feedback: 'Right. Proteus is expected resistant to colistin, so this result should be viewed with suspicion and re-checked before anything is reported.' },
          { text: 'Colistin susceptible, since the method was within quality control', feedback: 'Quality control does not override an expected resistant phenotype for a species.' },
          { text: 'Suppress colistin and report the rest as it stands', feedback: 'Suppressing one agent leaves a possible misidentification behind every other result on the panel.' },
        ],
      },
      {
        prompt: 'Repeat identification confirms Proteus mirabilis and the repeat colistin result is resistant. What does the final report say about the count?',
        data: [{ label: 'Final count', value: '48 000 CFU/mL' }, { label: 'Specimen', value: 'Catheter urine' }],
        choices: [
          { text: 'Proteus mirabilis 48 000 CFU/mL, with the loop volume and the specimen type stated', correct: true, feedback: 'Right. A quantitative result is only interpretable with the specimen type and the volume behind the count.' },
          { text: 'Heavy growth of Proteus mirabilis', feedback: 'A verbal grade loses the number the clinician needs to judge significance in a catheter specimen.' },
          { text: 'Proteus mirabilis isolated, count not applicable to catheter urine', feedback: 'Catheter urines are still counted; the threshold for significance is what differs.' },
          { text: 'Proteus mirabilis greater than 100 000 CFU/mL after rounding up', feedback: 'Never round a count across a reporting threshold. 48 000 is 48 000.' },
        ],
      },
    ],
    takeaway: 'A urine count is colonies times the reciprocal of the loop volume, reported with the specimen type. Swarming is contained, not tolerated. A colistin-susceptible Proteus breaks an expected resistant phenotype and is re-checked before it is reported.',
    src: ['gn-eucast-exp', 'gn-janda2021', 'gn-bam-mac'],
  },
];

/* ═══════════════════════════ 2. Non-fermenting Gram negatives */

const tNonferm: Topic = {
  id: 'nonferm',
  name: 'Non-fermenting Gram negatives',
  short: 'Nonferm',
  pillar: 'gneg',
  hue: 25,
  icon: 'Wind',
  oneLiner: 'Oxidative, often multidrug-resistant rods: pigment, odour, texture and an unusual resistance pattern name the organism before the panel does.',
  bigIdeas: [
    'A Gram-negative rod that grows on MacConkey without turning it pink is a non-fermenter until proved otherwise. Oxidase then splits the group in two.',
    'Resistance is a phenotype you can read. Carbapenem resistance with trimethoprim-sulfamethoxazole susceptibility in an oxidase-negative rod names Stenotrophomonas before any identification arrives.',
    'The expected resistant phenotype sets what may be reported. Reporting an agent that is expected to fail, such as a carbapenem for Stenotrophomonas, is a reporting error even when the plate says susceptible.',
    'Cystic fibrosis specimens are processed differently: a Burkholderia selective agar, longer incubation, and referral of any Burkholderia cepacia complex isolate.',
    'Water organisms behind pseudo-outbreaks (Ralstonia, Sphingomonas, Achromobacter) are identified by where they came from as much as by what they are.',
  ],
  tools: ['nonferm-id', 'pigment-plate', 'resist-fingerprint', 'cf-workflow'],
  traps: [
    'Calling a colourless colony on MacConkey a Shigella or a Salmonella without an oxidase test.',
    'Reporting a carbapenem as susceptible for Stenotrophomonas maltophilia: the L1 metallo-beta-lactamase hydrolyses carbapenems whatever the plate shows.',
    'Reading Acinetobacter as Gram-positive cocci on a poorly decolourised smear: the coccobacilli retain crystal violet and are notoriously Gram variable.',
    'Processing a cystic fibrosis sputum like a routine sputum: without a Burkholderia selective agar and a longer incubation, Burkholderia cepacia complex is missed.',
    'Taking the grape-like odour as proof of Pseudomonas. Odour is a hint that points the work, never an identification.',
    'Treating a pigmentless Pseudomonas as something else. Many clinical strains make no visible pigment on blood agar.',
  ],
  facts: [
    {
      title: 'Definitions for this topic',
      body: '- Non-fermenter: a Gram-negative rod that does not ferment glucose. It uses sugars oxidatively, if at all, so a fermentation tube stays unchanged while an open, aerobic one acidifies at the top.\n- Oxidase: cytochrome c oxidase activity, shown by a purple colour on the reagent strip within 10 s. Positive in Pseudomonas, Burkholderia, Achromobacter, Moraxella, Elizabethkingia; negative in Acinetobacter and Stenotrophomonas.\n- Pigment: a diffusible colour in the agar (pyocyanin, pyoverdine) rather than a colour confined to the colony.\n- Mucoid phenotype: alginate overproduction, the sticky colony form of Pseudomonas in chronic cystic fibrosis airway infection.\n- Intrinsic (expected) multidrug resistance: resistance written into the species by chromosomal enzymes, efflux pumps and low outer-membrane permeability, present before any antibiotic exposure.',
      src: ['gn-behzadi2021', 'gn-eucast-exp', 'gn-wang2018'],
    },
    {
      title: 'The five bench clues, in order',
      body: '1. Growth on MacConkey with no pink and no halo: carbohydrate not fermented.\n2. Oxidase: positive puts you in Pseudomonas, Burkholderia, Achromobacter, Elizabethkingia, Moraxella; negative in Acinetobacter and Stenotrophomonas.\n3. Pigment and fluorescence: blue-green diffusing into the agar, yellow-green under ultraviolet light, red-brown or brown-black.\n4. Colony texture and odour: flat with a metallic sheen, mucoid and stringy, or dry and wrinkled; the Pseudomonas smell is described as flower-like, grape juice or fresh tortilla.\n5. Growth at 42 °C and the susceptibility pattern itself, which often narrows the identification before the panel is finished.',
      src: ['gn-behzadi2021'],
      varies: true,
    },
    {
      title: 'Pseudomonas aeruginosa pigments',
      body: 'Four pigments, each with its own chemistry and its own medium:\n- Pyocyanin: a green-blue, lipid-soluble phenazine. Unique to P. aeruginosa, so a true pyocyanin is close to diagnostic. Favoured by a magnesium chloride and potassium sulphate medium (Pseudomonas P agar).\n- Pyoverdine (fluorescein): a fluorescent green-yellow, water-soluble siderophore, best shown on a low-iron, glycerol-rich medium (Pseudomonas F agar) and under long-wave ultraviolet light.\n- Pyorubin: a red-brown, water-soluble pigment made by only 2 to 3% of isolates.\n- Pyomelanin: a brown-black, water-soluble, acidic pigment.\nBlue-green growth is usually both pyocyanin and pyoverdine together. Many clinical strains make no visible pigment at all.',
      src: ['gn-behzadi2021'],
    },
    {
      title: 'Why Pseudomonas aeruginosa is hard to kill',
      body: 'Three mechanisms sit in the chromosome before any exposure:\n- A chromosomally encoded AmpC cephalosporinase, normally expressed at a low level, inducible and capable of stable derepression.\n- The MexAB-OprM efflux pump, whose substrates include beta-lactams and quinolones. Efflux usually gives low-level resistance that raises MICs within the susceptible range before it crosses a breakpoint.\n- Loss of the OprD porin, one of the principal mechanisms of carbapenem resistance in Pseudomonas, and the reason an isolate can be meropenem resistant while remaining susceptible to other beta-lactams.\nRead together, these explain why a Pseudomonas panel looks different from an Enterobacterales panel and why a susceptible result early in treatment can be lost.',
      src: ['gn-behzadi2021'],
    },
    {
      title: 'Acinetobacter baumannii complex',
      body: 'Oxidase negative, non-motile coccobacilli that are plump enough in stationary phase to be mistaken for cocci, and decolourise poorly, so the Gram field often reads Gram variable. Colonies are smooth, sometimes slightly mucoid, with no pigment. The organism survives for weeks on dry hospital surfaces and in ventilator circuits, which is why clusters are environmental. Carbapenem resistance is usually driven by acquired OXA-type carbapenem-hydrolysing class D beta-lactamases on a background of poor permeability. Expect resistance to ertapenem, which has no activity against this group.',
      src: ['gn-eucast-exp', 'gn-behzadi2021'],
    },
    {
      title: 'Stenotrophomonas maltophilia: two enzymes to remember',
      body: 'Oxidase negative, usually lysine decarboxylase positive, DNase positive, with pale yellow-green colonies and an ammonia-like smell. Two chromosomal beta-lactamases explain almost the whole panel:\n- L1: a class B zinc-dependent metallo-beta-lactamase that hydrolyses penicillins, cephalosporins and carbapenems, but not monobactams.\n- L2: a class A clavulanate-sensitive cephalosporinase that hydrolyses penicillins, cephalosporins and monobactams.\nBetween them they cover every beta-lactam, which is why no beta-lactam is a reliable option and why carbapenem resistance is expected rather than acquired.',
      src: ['gn-wang2018'],
    },
    {
      title: 'What may be reported for Stenotrophomonas',
      body: 'Aminoglycoside resistance is chromosomal too, through the acetyltransferase AAC(6\u2032)-Iz and the phosphotransferase APH(3\u2032)-IIc plus the SmeABC, SmeYZ, SmeOP-TolCsm and MacABCsm efflux pumps; the Smqnr gene protects gyrase and topoisomerase IV and gives low-level quinolone resistance. Breakpoints have been commonly adopted for trimethoprim-sulfamethoxazole, minocycline and levofloxacin, and trimethoprim-sulfamethoxazole is the agent the report is built around. Reporting a carbapenem as susceptible for this organism is a reporting error, not a result.',
      src: ['gn-wang2018', 'gn-eucast-exp'],
      varies: true,
    },
    {
      title: 'Burkholderia cepacia complex and the cystic fibrosis rule',
      body: 'Oxidase positive (often weakly), lysine decarboxylase positive, slow growing, with colonies that may take three days to appear. In cystic fibrosis it carries a distinct prognosis and strict segregation, so it must not be missed and must not be over-called. UK laboratory standards ask for "a good quality Bcc selective agar" and, where the manufacturer gives no guidance, incubation "for a minimum of three days". If the diagnostic laboratory cannot do molecular identification, "the isolate should be sent to the reference laboratory". Species-level identification matters: B. cenocepacia and B. multivorans behave differently from the rest of the complex.',
      src: ['gn-cftrust2022'],
    },
    {
      title: 'Processing a cystic fibrosis respiratory specimen',
      body: 'UK CF Trust standards, 2nd edition (December 2022):\n- Pseudomonas aeruginosa: no selective medium recommended, because "there is insufficient evidence to suggest that use of a selective medium enhances the yield".\n- Staphylococcus aureus: mannitol salt agar or a chromogenic medium validated for cystic fibrosis samples.\n- Haemophilus influenzae: chocolate agar with bacitracin or cefsulodin, 35 to 37 °C in 5% carbon dioxide.\n- Burkholderia cepacia complex: a Bcc selective agar, minimum three days.\n- All plates are examined after overnight incubation and again after at least another 24 h, because mucoid and small-colony variants are slow.',
      src: ['gn-cftrust2022'],
      varies: true,
    },
    {
      title: 'The mucoid and small-colony phenotypes',
      body: 'After initial colonisation of the cystic fibrosis airway, strains "with a highly slimy surface and a mucoid phenotype are isolated 3 to 6 months later". The alginate and other polysaccharides of the mucoid variants scavenge reactive oxygen species and protect the cells. On the plate a mucoid Pseudomonas runs and strings off the loop and can flow over neighbouring colonies; a small-colony variant is a pinpoint, slow, sometimes auxotrophic form that an overnight-only read will miss. Both are the same organism, and both must be reported, because they mark chronic infection.',
      src: ['gn-behzadi2021', 'gn-cftrust2022'],
    },
    {
      title: 'Moraxella catarrhalis, the Gram-negative diplococcus look-alike',
      body: 'Oxidase positive, asaccharolytic, DNase positive, and butyrate esterase positive: the 4-methylumbelliferyl butyrate spot test "correctly differentiated M. catarrhalis from Neisseria spp." and works straight from a primary culture, although "false-positive reactions may occur with mixed cultures". The dry colony slides intact across the agar when pushed, the so-called hockey-puck sign. Well above 90% of isolates are beta-lactamase positive, so ampicillin and amoxicillin are not options. In children it is a leading cause of otitis media and sinusitis.',
      src: ['gn-perez1990', 'gn-verduin2002'],
    },
    {
      title: 'Achromobacter, Elizabethkingia and Chryseobacterium',
      body: '- Achromobacter xylosoxidans: oxidase positive, motile, grows on MacConkey, and is a chronic cystic fibrosis coloniser with a broad expected resistance pattern.\n- Elizabethkingia (formerly Chryseobacterium) meningoseptica: oxidase positive, non-motile, with pale yellow colonies and an unusual pattern for a Gram negative, since it is often resistant to the agents used for Gram negatives while being susceptible to some used for Gram positives. It causes neonatal meningitis and nursery outbreaks traced to water and wet equipment.\n- Chryseobacterium species: yellow-pigmented water organisms with a similar paradoxical pattern.\nFor all three the pattern itself is the clue, so an unexpected profile should prompt a second look at the identification rather than a report.',
      src: ['gn-eucast-exp', 'gn-behzadi2021'],
    },
    {
      title: 'Water organisms and pseudo-outbreaks',
      body: 'Ralstonia, Sphingomonas, Cupriavidus, Pseudomonas fluorescens and Burkholderia species live in water, in tap fittings, in saline flushes and in the rinse water of automated washers. A cluster of these organisms from several patients on one unit, especially from blood cultures drawn by one route, is a pseudo-outbreak until the water, the flush solutions and the reagents are checked. Keep the isolates: linking them needs identification to species and often sequencing.',
      src: ['gn-behzadi2021', 'gn-janda2021'],
    },
  ],
};

const qNonferm: Question[] = [
  {
    id: 'nonferm-1', topic: 'nonferm',
    stem: 'A blood culture from a bone-marrow transplant patient grows an oxidase-negative Gram-negative rod. The panel reports meropenem and imipenem resistant, ceftazidime resistant, gentamicin resistant and trimethoprim-sulfamethoxazole susceptible. What is the likely organism and which result must not be reported as susceptible?',
    choices: [
      'Acinetobacter baumannii complex; the aminoglycoside result',
      'Pseudomonas aeruginosa; the ceftazidime result',
      'Stenotrophomonas maltophilia; any carbapenem result',
      'Burkholderia cepacia complex; the colistin result',
      'Achromobacter xylosoxidans; the carbapenem result',
    ],
    answer: 2,
    why: 'Carbapenem resistance with trimethoprim-sulfamethoxazole susceptibility in an oxidase-negative non-fermenter is the Stenotrophomonas fingerprint: the L1 metallo-beta-lactamase hydrolyses carbapenems, so a susceptible carbapenem result is an error whatever the plate shows. Acinetobacter is oxidase negative but is not defined by sulphonamide susceptibility; Pseudomonas and Achromobacter are oxidase positive; Burkholderia is oxidase positive and its problem agent is not colistin alone.',
    src: ['gn-wang2018'],
  },
  {
    id: 'nonferm-2', topic: 'nonferm',
    stem: 'A sputum plate shows blue-green colour diffusing into the agar and a yellow-green fluorescence under long-wave ultraviolet light. Which two pigments are present and what does the blue-green one tell you?',
    choices: [
      'Pyorubin and pyomelanin; the red-brown pigment is species specific',
      'Pyocyanin and pyoverdine; pyocyanin is almost diagnostic on its own',
      'Pyoverdine and pyomelanin; the fluorescence is species specific',
      'Pyocyanin and pyorubin; the fluorescence comes from the phenazine',
      'Prodigiosin and pyoverdine; the red pigment appears only at 25 °C',
    ],
    answer: 1,
    why: 'Pyocyanin is the green-blue lipid-soluble phenazine and pyoverdine is the fluorescent green-yellow water-soluble siderophore; together they give the classic blue-green plate, and pyocyanin is made only by P. aeruginosa. Pyorubin is red-brown and made by 2 to 3% of isolates and pyomelanin is brown-black, so neither explains a blue-green plate. The fluorescence comes from pyoverdine, not from the phenazine. Prodigiosin belongs to Serratia.',
    src: ['gn-behzadi2021'],
  },
  {
    id: 'nonferm-3', topic: 'nonferm',
    stem: 'A 9-year-old with cystic fibrosis has a routine cough swab processed in a laboratory that uses its general respiratory protocol: blood agar, chocolate agar and MacConkey, read at 24 h. What is most likely to be missed?',
    choices: [
      'Burkholderia cepacia complex, which needs a selective agar and 3 days',
      'Pseudomonas aeruginosa, which needs its own selective agar',
      'Staphylococcus aureus, which needs an anaerobic plate',
      'Haemophilus influenzae, which needs an extra 72 hours of selective incubation',
      'Stenotrophomonas maltophilia, which needs a chromogenic medium',
    ],
    answer: 0,
    why: 'UK CF laboratory standards ask for a good-quality Burkholderia cepacia complex selective agar and, without manufacturer guidance, a minimum of three days, because the organism is slow and easily overgrown. Pseudomonas needs no selective medium, since the evidence does not support one. S. aureus is grown on mannitol salt or a validated chromogenic medium, not anaerobically. Haemophilus is grown on chocolate with bacitracin or cefsulodin in 5% carbon dioxide, read overnight and again a day later, not for 72 h extra. Stenotrophomonas grows on the routine plates.',
    src: ['gn-cftrust2022'],
  },
  {
    id: 'nonferm-4', topic: 'nonferm',
    stem: 'A Gram stain from a ventilated patient reports "Gram-positive cocci in pairs" but the culture grows an oxidase-negative, non-motile, non-pigmented Gram-negative rod that survives drying on the ward. What happened?',
    choices: [
      'The culture plate was contaminated during subculture',
      'The organism lost its cell wall during therapy and reverted on subculture',
      'A mixed culture was present and the coccus failed to grow',
      'Acinetobacter coccobacilli decolourised poorly and read as cocci',
      'The smear was made from the wrong specimen',
    ],
    answer: 3,
    why: 'Acinetobacter is a plump coccobacillus that decolourises poorly, so it is notoriously Gram variable and is commonly misread as Gram-positive cocci in pairs. Its oxidase-negative, non-motile, non-pigmented growth and survival on dry surfaces fit. Contamination and wrong-specimen errors are possible but do not explain a reproducible, well-known staining pitfall, and cell-wall-deficient reversion is not how this is explained.',
    src: ['gn-behzadi2021'],
  },
  {
    id: 'nonferm-5', topic: 'nonferm',
    stem: 'Why can a Pseudomonas aeruginosa isolate be meropenem resistant while remaining susceptible to piperacillin-tazobactam and ceftazidime?',
    choices: [
      'A metallo-beta-lactamase that spares the other agents',
      'Loss of the OprD porin, which carbapenems use to enter',
      'Target modification of penicillin-binding protein 3',
      'A plasmid-borne extended-spectrum beta-lactamase',
      'Increased peptidoglycan cross-linking in the mucoid form',
    ],
    answer: 1,
    why: 'OprD is the porin carbapenems use, and its loss is one of the principal mechanisms of carbapenem resistance in Pseudomonas; the other beta-lactams enter by other routes, so they stay active. A metallo-beta-lactamase would raise all beta-lactam MICs except the monobactams. Penicillin-binding protein changes and extended-spectrum beta-lactamases would also affect the penicillins and cephalosporins. The mucoid phenotype is about alginate, not cross-linking.',
    src: ['gn-behzadi2021'],
  },
  {
    id: 'nonferm-6', topic: 'nonferm',
    stem: 'Four blood cultures drawn through a central line on one unit over a week grow a Ralstonia species. Hospital-acquired bacteraemia is suspected. What should the laboratory do first?',
    choices: [
      'Report each as a true bacteraemia and start the outbreak response',
      'Send the isolates for susceptibility testing against an extended panel',
      'Discard the isolates as skin contaminants after reporting',
      'Repeat the cultures from peripheral sites before reporting anything',
      'Keep the isolates, identify to species, and ask about the water supply',
    ],
    answer: 4,
    why: 'Ralstonia is a water organism, so a cluster from one unit drawn by one route is a pseudo-outbreak until the water, the flush solutions and the reagents are excluded; linking the cases needs species-level identification and often sequencing, so the isolates are kept. Declaring true bacteraemia skips the question; Ralstonia is not skin flora; repeat cultures delay the environmental investigation; and an extended susceptibility panel answers nothing about the source.',
    src: ['gn-behzadi2021'],
  },
  {
    id: 'nonferm-7', topic: 'nonferm',
    stem: 'A dry, pale colony from a child with purulent otitis media slides intact across the agar when pushed with a loop. It is oxidase positive and asaccharolytic. Which rapid test will separate it from Neisseria species, and what does its usual beta-lactamase rate mean?',
    choices: [
      'Superoxol; somewhat more than half of isolates are beta-lactamase positive',
      'Nitrate reduction; roughly a quarter are beta-lactamase positive',
      'Butyrate esterase spot test; well above 90% are beta-lactamase positive',
      'Catalase; beta-lactamase is rare and ampicillin remains useful',
      'Sugar utilisation; the rate varies too much to guide therapy',
    ],
    answer: 2,
    why: 'The 4-methylumbelliferyl butyrate (butyrate esterase) spot test correctly differentiated M. catarrhalis from Neisseria species and works directly from a primary culture, and well above 90% of isolates are beta-lactamase positive, which rules out ampicillin and amoxicillin. Superoxol and sugar utilisation are Neisseria tests and do not make this separation; nitrate reduction does not distinguish them reliably; catalase is positive in both.',
    src: ['gn-perez1990', 'gn-verduin2002'],
  },
  {
    id: 'nonferm-8', topic: 'nonferm',
    stem: 'A neonatal unit reports two cases of meningitis caused by an oxidase-positive, non-motile Gram-negative rod with pale yellow colonies, resistant to most agents used for Gram negatives but susceptible to some used for Gram positives. Which organism, and what is the likely source?',
    choices: [
      'Elizabethkingia meningoseptica, from water and wet equipment',
      'Burkholderia cepacia complex, from a contaminated nebuliser drug',
      'Achromobacter xylosoxidans, from the mothers gastrointestinal flora',
      'Acinetobacter baumannii, from dry surfaces in the nursery',
      'Chryseobacterium indologenes, from the infants own skin flora',
    ],
    answer: 0,
    why: 'Elizabethkingia meningoseptica is the classic cause of neonatal meningitis with that paradoxical susceptibility pattern, and nursery clusters are traced to water and wet equipment. Burkholderia cepacia complex outbreaks do occur from contaminated products but the pattern and the pale yellow non-motile colony fit Elizabethkingia better. Achromobacter is motile and is a cystic fibrosis organism. Acinetobacter is oxidase negative. Chryseobacterium is a related water organism but is not the named neonatal meningitis organism.',
    src: ['gn-eucast-exp', 'gn-behzadi2021'],
  },
];

const fNonferm: Flashcard[] = [
  { id: 'fc-nonferm-1', topic: 'nonferm', front: 'Which non-fermenters are oxidase negative?', back: 'Acinetobacter and Stenotrophomonas maltophilia. Pseudomonas, Burkholderia, Achromobacter, Elizabethkingia and Moraxella are oxidase positive.' },
  { id: 'fc-nonferm-2', topic: 'nonferm', front: 'Which Pseudomonas pigment is close to diagnostic, and why?', back: 'Pyocyanin, the green-blue lipid-soluble phenazine. Only P. aeruginosa makes it. Pyoverdine (fluorescent green-yellow siderophore) is made by other fluorescent pseudomonads too.' },
  { id: 'fc-nonferm-3', topic: 'nonferm', front: 'Name Stenotrophomonas maltophilia L1 and L2.', back: 'L1: class B zinc metallo-beta-lactamase, hydrolyses penicillins, cephalosporins and carbapenems but not monobactams. L2: class A clavulanate-sensitive cephalosporinase, hydrolyses penicillins, cephalosporins and monobactams.' },
  { id: 'fc-nonferm-4', topic: 'nonferm', front: 'Which agents have commonly adopted breakpoints for Stenotrophomonas?', back: 'Trimethoprim-sulfamethoxazole, minocycline and levofloxacin. Trimethoprim-sulfamethoxazole is the agent the report is built around; no beta-lactam is reliable.' },
  { id: 'fc-nonferm-5', topic: 'nonferm', front: 'Three chromosomal reasons Pseudomonas aeruginosa resists beta-lactams.', back: 'Inducible AmpC cephalosporinase, MexAB-OprM efflux (beta-lactams and quinolones), and loss of the OprD porin, the principal carbapenem mechanism.' },
  { id: 'fc-nonferm-6', topic: 'nonferm', front: 'Why does Acinetobacter so often get called Gram-positive cocci?', back: 'The coccobacilli are plump and decolourise poorly, so they retain crystal violet and read as Gram-variable or Gram-positive pairs. Culture and oxidase settle it.' },
  { id: 'fc-nonferm-7', topic: 'nonferm', front: 'What does a cystic fibrosis specimen need that a routine sputum does not?', back: 'A Burkholderia cepacia complex selective agar incubated a minimum of three days, chocolate with bacitracin or cefsulodin for Haemophilus in 5% CO2, and a second read after at least another 24 h for mucoid and small-colony variants.' },
  { id: 'fc-nonferm-8', topic: 'nonferm', front: 'When does mucoid Pseudomonas appear in cystic fibrosis?', back: 'Strains with a slimy surface and a mucoid phenotype are isolated 3 to 6 months after initial colonisation. The alginate scavenges reactive oxygen species.' },
  { id: 'fc-nonferm-9', topic: 'nonferm', front: 'What happens to a Burkholderia cepacia complex isolate the laboratory cannot identify to species?', back: 'It is sent to the reference laboratory. Species identity (B. cenocepacia, B. multivorans and the rest) changes prognosis and segregation in cystic fibrosis.' },
  { id: 'fc-nonferm-10', topic: 'nonferm', front: 'Which rapid test separates Moraxella catarrhalis from Neisseria?', back: 'The butyrate esterase (4-methylumbelliferyl butyrate) spot test, positive in M. catarrhalis, usable straight from a primary culture; false positives occur in mixed cultures.' },
  { id: 'fc-nonferm-11', topic: 'nonferm', front: 'A cluster of Ralstonia or Sphingomonas blood cultures on one unit: first thought?', back: 'Pseudo-outbreak from water: tap fittings, saline flushes, washer rinse water or reagents. Keep the isolates and identify to species for linking.' },
  { id: 'fc-nonferm-12', topic: 'nonferm', front: 'Which Gram-negative organism is associated with neonatal meningitis and a susceptibility pattern that looks like a Gram positive?', back: 'Elizabethkingia (formerly Chryseobacterium) meningoseptica, from water and wet equipment in the nursery.' },
];

const cNonferm: CaseFile[] = [
  {
    id: 'case-nonferm-1', topic: 'nonferm',
    title: 'A cystic fibrosis cough swab at the annual review',
    setting: 'An 11-year-old with cystic fibrosis attends the annual review. A cough swab arrives at 10:00 marked "CF, annual review, well". The laboratory has a CF protocol.',
    steps: [
      {
        prompt: 'Which plate set goes up for this specimen?',
        data: [{ label: 'Specimen', value: 'Cough swab, cystic fibrosis' }, { label: 'Clinical state', value: 'Well, routine surveillance' }],
        choices: [
          { text: 'Blood, chocolate and MacConkey agar, read at 24 h', feedback: 'That is the routine respiratory set and it will miss Burkholderia cepacia complex.' },
          { text: 'Blood agar, a Staphylococcus medium, chocolate with bacitracin or cefsulodin, and a Burkholderia selective agar', correct: true, feedback: 'Right. The UK CF standards set, with no selective medium needed for Pseudomonas.' },
          { text: 'Blood agar plus a Pseudomonas selective agar only', feedback: 'There is insufficient evidence that a selective medium raises the yield of P. aeruginosa, and this set misses the other three targets.' },
          { text: 'Anaerobic blood agar and an anaerobic jar', feedback: 'Anaerobes are not what a CF surveillance culture is looking for.' },
        ],
      },
      {
        prompt: 'At 24 h the blood agar has scanty normal flora and nothing else. The Burkholderia plate is blank. What now?',
        data: [{ label: 'Blood agar at 24 h', value: 'Scanty upper respiratory flora' }, { label: 'Burkholderia selective agar at 24 h', value: 'No growth' }],
        choices: [
          { text: 'Report no significant growth and discard the plates', feedback: 'A single overnight read misses mucoid and small-colony variants, and the Burkholderia plate needs three days.' },
          { text: 'Re-incubate and read again after at least another 24 h; hold the Burkholderia plate for a minimum of three days', correct: true, feedback: 'Right. Plates are examined after overnight incubation and again after at least another 24 h, and the Bcc plate gets a minimum of three days where no manufacturer guidance exists.' },
          { text: 'Report no growth but repeat the specimen next week', feedback: 'The protocol answers this without troubling the family for another specimen.' },
          { text: 'Subculture the normal flora to identify every colony type', feedback: 'Upper respiratory flora is not what this culture reports.' },
        ],
      },
      {
        prompt: 'At 48 h the blood agar carries scattered pinpoint colonies and one stringy, running mucoid colony. Oxidase is positive. How is this reported?',
        data: [{ label: 'Blood agar at 48 h', value: 'Pinpoint colonies plus one mucoid, stringy colony', flag: 'high' }, { label: 'Oxidase', value: 'Positive' }, { label: 'Pigment', value: 'None visible' }],
        choices: [
          { text: 'Mixed flora, no pathogen identified', feedback: 'A mucoid oxidase-positive colony in a CF airway is the finding of the culture, not flora.' },
          { text: 'Pseudomonas aeruginosa, mucoid phenotype, with the small-colony forms noted', correct: true, feedback: 'Right. Both forms are the same organism, both are reported, and the mucoid phenotype marks chronic infection.' },
          { text: 'Pseudomonas aeruginosa only, with the pinpoint colonies dismissed as contaminants', feedback: 'Small-colony variants are the same organism and matter clinically; they are not contaminants.' },
          { text: 'Burkholderia cepacia complex, pending confirmation', feedback: 'Burkholderia is slower, is usually only weakly oxidase positive, and should grow on its selective plate, which is still blank.' },
        ],
      },
      {
        prompt: 'On day 3 the Burkholderia selective plate grows a few slow, pale colonies. The system identifies them as Burkholderia cepacia complex but cannot name a species. What is the laboratory duty?',
        data: [{ label: 'Burkholderia selective agar, day 3', value: 'Few slow pale colonies', flag: 'high' }, { label: 'Identification', value: 'Burkholderia cepacia complex, species not resolved' }],
        choices: [
          { text: 'Report the complex and repeat the specimen in three months', feedback: 'Species identity changes prognosis and segregation; three months is too long to wait for it.' },
          { text: 'Report the complex and send the isolate to the reference laboratory for species identification', correct: true, feedback: 'Right. Where the diagnostic laboratory cannot do molecular identification, the isolate goes to the reference laboratory.' },
          { text: 'Hold the report until the species is known locally', feedback: 'Holding delays segregation decisions. Report the complex now and refer for the species.' },
          { text: 'Report as Pseudomonas species, since both are non-fermenters', feedback: 'That erases the single most consequential result in a CF culture.' },
        ],
      },
    ],
    takeaway: 'A cystic fibrosis specimen needs its own plate set, a second read after at least another 24 h, and a Burkholderia selective agar held a minimum of three days. Mucoid and small-colony Pseudomonas are both reported, and a Burkholderia cepacia complex isolate that cannot be identified to species is referred.',
    src: ['gn-cftrust2022', 'gn-behzadi2021'],
  },
  {
    id: 'case-nonferm-2', topic: 'nonferm',
    title: 'The panel that named the organism',
    setting: 'A 61-year-old on a haematology ward, two weeks of meropenem for febrile neutropenia, now spiking again. A blood culture flags at 14 h. The Gram stain shows Gram-negative rods.',
    steps: [
      {
        prompt: 'The Gram field shows slender Gram-negative rods. The oxidase strip stays colourless after 10 s. Which organisms stay on the list?',
        data: [{ label: 'Gram film', value: 'Slender Gram-negative rods' }, { label: 'Oxidase', value: 'Negative at 10 s' }, { label: 'Recent therapy', value: 'Meropenem, 14 days', flag: 'high' }],
        choices: [
          { text: 'Pseudomonas aeruginosa and Burkholderia cepacia complex', feedback: 'Both are oxidase positive, so a negative oxidase takes them off the list.' },
          { text: 'Enterobacterales, Acinetobacter and Stenotrophomonas maltophilia', correct: true, feedback: 'Right. Oxidase negative keeps Enterobacterales, Acinetobacter and Stenotrophomonas in play; the MacConkey reaction and the panel will separate them.' },
          { text: 'Achromobacter and Elizabethkingia', feedback: 'Both are oxidase positive.' },
          { text: 'Moraxella catarrhalis and Neisseria meningitidis', feedback: 'Both are oxidase positive, and both are cocci, not rods.' },
        ],
      },
      {
        prompt: 'The isolate grows on MacConkey as colourless colonies with no halo. Pale yellow-green growth on blood agar, DNase positive. The overnight panel is not back. What does 14 days of meropenem add to your reasoning?',
        data: [{ label: 'MacConkey', value: 'Colourless, no halo' }, { label: 'Blood agar', value: 'Pale yellow-green' }, { label: 'DNase', value: 'Positive' }],
        choices: [
          { text: 'It makes an Enterobacterales breakthrough most likely', feedback: 'Enterobacterales would mostly be covered by meropenem, which is why a breakthrough points elsewhere.' },
          { text: 'It selects for an organism whose carbapenem resistance is expected, not acquired', correct: true, feedback: 'Right. Prolonged carbapenem exposure selects Stenotrophomonas maltophilia, whose L1 metallo-beta-lactamase makes carbapenem resistance an expected phenotype.' },
          { text: 'It points to a Pseudomonas with derepressed AmpC', feedback: 'AmpC does not confer carbapenem resistance by itself, and this isolate is oxidase negative.' },
          { text: 'It is irrelevant to the identification', feedback: 'The drug history is one of the strongest clues on this bench.' },
        ],
      },
      {
        prompt: 'The panel returns: meropenem resistant, ceftazidime resistant, piperacillin-tazobactam resistant, gentamicin resistant, levofloxacin susceptible, minocycline susceptible, trimethoprim-sulfamethoxazole susceptible, and aztreonam susceptible. Which single result should stop you?',
        data: [{ label: 'Carbapenems', value: 'Resistant' }, { label: 'Aztreonam', value: 'Susceptible', flag: 'high' }, { label: 'Trimethoprim-sulfamethoxazole', value: 'Susceptible' }],
        choices: [
          { text: 'The levofloxacin result, because Smqnr gives low-level quinolone resistance', feedback: 'Smqnr gives low-level resistance, but levofloxacin has adopted breakpoints and a susceptible result is reportable.' },
          { text: 'The trimethoprim-sulfamethoxazole result, which should never be susceptible', feedback: 'The opposite: it is the agent the Stenotrophomonas report is built around.' },
          { text: 'The aztreonam result, because L1 spares monobactams but L2 hydrolyses them', correct: true, feedback: 'Right. L1 does not touch monobactams, but the clavulanate-sensitive L2 cephalosporinase does, so an isolate with both enzymes should not read aztreonam susceptible. Check it before reporting.' },
          { text: 'The gentamicin result, because aminoglycosides are always susceptible here', feedback: 'Aminoglycoside resistance is chromosomal in this organism, so resistant is the expected result.' },
        ],
      },
      {
        prompt: 'Identification confirms Stenotrophomonas maltophilia. What goes out on the report?',
        data: [{ label: 'Identification', value: 'Stenotrophomonas maltophilia' }, { label: 'Specimen', value: 'Blood culture, 1 of 2 sets' }],
        choices: [
          { text: 'The full panel as tested, so the team can see every option', feedback: 'Reporting carbapenems and other beta-lactams as susceptible invites a drug that the L1 and L2 enzymes destroy.' },
          { text: 'Trimethoprim-sulfamethoxazole, minocycline and levofloxacin, with beta-lactams suppressed and a comment on expected beta-lactam resistance', correct: true, feedback: 'Right. Report the agents with adopted breakpoints and say why the beta-lactams are not reported.' },
          { text: 'Organism identification only, with susceptibilities to follow after referral', feedback: 'There is no need to refer; the adopted breakpoints are available and the result is needed now.' },
          { text: 'Trimethoprim-sulfamethoxazole alone, with no comment', feedback: 'Minocycline and levofloxacin have adopted breakpoints too, and the team needs to know why no beta-lactam appears.' },
        ],
      },
      {
        prompt: 'The registrar asks whether a carbapenem could still work if the MIC came back low. What do you say?',
        data: [{ label: 'Enzyme', value: 'L1 metallo-beta-lactamase, chromosomal' }, { label: 'Substrate range', value: 'Penicillins, cephalosporins, carbapenems' }],
        choices: [
          { text: 'Yes, if the MIC is below the Pseudomonas breakpoint', feedback: 'Pseudomonas breakpoints do not apply to a different species with a different enzyme.' },
          { text: 'No; L1 is chromosomal and hydrolyses carbapenems, so a low MIC is a test artefact to re-check', correct: true, feedback: 'Right. Carbapenem resistance here is written into the species, so an apparently susceptible carbapenem is re-checked, not reported.' },
          { text: 'Yes, in combination with clavulanate, which inhibits L1', feedback: 'Clavulanate inhibits the class A L2 enzyme, not the class B metallo-beta-lactamase L1.' },
          { text: 'Only with a prolonged infusion, which overcomes the enzyme', feedback: 'Prolonged infusion does not overcome a metallo-beta-lactamase that hydrolyses the drug.' },
        ],
      },
    ],
    takeaway: 'A resistance pattern can name a non-fermenter before the identification does. For Stenotrophomonas the report carries the agents with adopted breakpoints and a comment on expected beta-lactam resistance, and any beta-lactam that reads susceptible is re-checked rather than released.',
    src: ['gn-wang2018', 'gn-eucast-exp'],
  },
];

/* ═══════════════════════════ 3. Fastidious and curved Gram negatives */

const tFast: Topic = {
  id: 'fastidious',
  name: 'Fastidious and curved Gram negatives',
  short: 'Fastidious',
  pillar: 'gneg',
  hue: 5,
  icon: 'ScanSearch',
  oneLiner: 'Organisms that will not grow unless you ask for them: growth factors, atmosphere, temperature, days of incubation, or a serological or molecular test instead.',
  bigIdeas: [
    'A fastidious organism is not rare. It is absent from your plates because the medium, the atmosphere, the temperature or the incubation time was not what it needed.',
    'Growth factor dependence is readable on one plate: X, V and XV disks plus a Staphylococcus streak tell you the species and explain why blood agar was blank.',
    'Molecular tests have taken over the diagnosis of gonorrhoea, pertussis and Campylobacter, but culture is still the only route to a susceptibility result and to an isolate public health can link.',
    'Some organisms are diagnosed without ever growing them: Legionella by urinary antigen, Bordetella by serology late in illness, Coxiella and Bartonella by serology, Borrelia by a two-tier algorithm.',
    'If a high-consequence organism such as Francisella or Brucella is suspected, stop work, close the container, telephone the laboratory director and refer to a reference laboratory.',
  ],
  tools: ['factor-plate', 'curved-field', 'gc-algorithm', 'fastidious-picker'],
  traps: [
    'Reporting "no growth" on a blood agar plate for a Haemophilus specimen. Sheep blood agar supplies X but not V, so H. influenzae grows only as satellite colonies beside a Staphylococcus streak.',
    'Treating a positive gonorrhoea NAAT as the whole answer. Culture is the only way to get a susceptibility result when treatment fails.',
    'Relying on the Legionella urinary antigen alone: it detects L. pneumophila serogroup 1 only, so other species and serogroups are missed.',
    'Taking a single-target IS481 pertussis PCR as species-specific. Assays vary in specificity, and multi-target assays allow speciation among Bordetella.',
    'Sending a pertussis culture three weeks into the cough, or a serology sample in the first week: each is outside its window.',
    'Reading a positive Lyme IgM immunoblot in someone ill for more than 30 days as meaningful. Positive IgM results should be disregarded beyond 30 days.',
    'Holding blood cultures for 14 days to catch HACEK organisms: they grow within the standard 5-day incubation, and extended incubation is unnecessary.',
  ],
  facts: [
    {
      title: 'Definitions for this topic',
      body: '- Fastidious: needs an enriched medium, an added atmosphere or longer incubation than routine culture provides.\n- X factor: haemin, needed for cytochrome synthesis. Present in blood agar but locked inside intact red cells.\n- V factor: nicotinamide adenine dinucleotide (NAD). Released only when red cells are lysed by heat, which is what chocolate agar is.\n- Satellitism: tiny Haemophilus colonies growing in a band beside a Staphylococcus aureus streak, which leaks NAD and lyses red cells nearby.\n- Capnophilic: needs added carbon dioxide, usually 5%.\n- Microaerophilic: needs reduced oxygen, around 5% oxygen with 10% carbon dioxide.\n- HACEK: Haemophilus species, Aggregatibacter, Cardiobacterium hominis, Eikenella corrodens and Kingella, the fastidious Gram negatives of endocarditis.\n- Cell-culture-only or non-cultivable in a routine laboratory: organisms such as Coxiella burnetii and Tropheryma whipplei, diagnosed serologically or molecularly.',
      src: ['gn-cdc-hipink', 'gn-liesman2017', 'gn-yb-campy'],
    },
    {
      title: 'Haemophilus: X, V and the plate that explains itself',
      body: 'H. influenzae "requires hemin (X factor) and nicotinamide-adenine-dinucleotide (NAD, also known as V factor) for in vitro growth". Read the factor plate as a pattern:\n- Growth only around the XV disk, plus satellitism: both factors needed, the H. influenzae pattern.\n- Growth around V and XV, plus satellitism: V only, the H. parainfluenzae pattern, because X is already in the base.\n- Growth around X and XV with no satellitism: X only.\n- Growth everywhere: not a Haemophilus.\nChocolate agar works because heating the blood lyses the red cells and releases both factors; the brown colour is the sign that the lysis has already happened.',
      src: ['gn-cdc-hipink'],
    },
    {
      title: 'Haemophilus serotypes after conjugate vaccination',
      body: '"Six antigenically and biochemically distinct capsular polysaccharide types have been described; these are designated serotypes a through f", with nontypeable strains besides. Nontypeable strains are "generally less virulent than encapsulated strains among previously healthy individuals" and their invasive disease falls mainly on neonates and adults over 65; in 2018, 38 invasive type b cases were reported in US children under 5. Serotype must be determined and reported for every invasive isolate, children under 5 first; laboratories that cannot serotype "forward all H. influenzae isolates". Urine or serum antigen results are unreliable and must not be used for case classification.',
      src: ['gn-cdc-hipink', 'gn-cdc-hisurv'],
    },
    {
      title: 'Haemophilus resistance: beta-lactamase and BLNAR',
      body: 'Two separate mechanisms, and the distinction changes the report.\n- Beta-lactamase production (usually TEM-1 or ROB-1) destroys ampicillin and amoxicillin, and is overcome by a beta-lactamase inhibitor. A chromogenic cephalosporin (nitrocefin) test gives the answer in minutes.\n- Beta-lactamase-negative ampicillin resistance (BLNAR) comes from alterations in penicillin-binding protein 3, so an inhibitor does not help and amoxicillin-clavulanate is also compromised. A nitrocefin test is negative, and only a susceptibility test finds it.\nA nitrocefin-negative isolate therefore still needs ampicillin tested, not assumed.',
      src: ['gn-cdc-hisurv', 'gn-eucast161'],
      varies: true,
    },
    {
      title: 'Neisseria meningitidis',
      body: 'Gram-negative diplococci with flattened adjacent sides, classically intracellular within neutrophils in cerebrospinal fluid; oxidase positive; grown on chocolate agar in 5% carbon dioxide, with a selective medium for non-sterile sites. "Serogroups A, B, C, W, X, and Y are the primary causes of meningococcal disease worldwide." A confirmed case requires isolation from a normally sterile site, from purpuric lesions, or detection of meningococcal nucleic acid from a sterile site by a validated assay. Suspected cases are investigated immediately and reported promptly to the local health department; isolates travel as a category B infectious substance. Sugar utilisation has largely given way to mass spectrometry and molecular serogrouping.',
      src: ['gn-cdc-mening'],
    },
    {
      title: 'Neisseria gonorrhoeae: NAAT first, culture when it matters',
      body: 'Diagnosis is by nucleic acid amplification, which is more sensitive than culture, works on urine and self-collected swabs, and survives transport. Culture on a selective chocolate-based medium in 5% carbon dioxide is still needed in three situations: suspected treatment failure, a report that needs a susceptibility result, and surveillance of resistance. CDC recommends "a single intramuscular dose of ceftriaxone 500 mg" for uncomplicated urogenital, anorectal and pharyngeal infection; if an injection is impossible, a single 800 mg dose of cefixime may be considered for expedited partner therapy. Gonorrhoea is notifiable, and a suspected treatment failure is reported so the isolate can be characterised.',
      src: ['gn-cdc-gc'],
      updated: 'Updated 2024',
    },
    {
      title: 'HACEK and the five-day blood culture',
      body: 'The old teaching that HACEK endocarditis needs 14 to 21 days of incubation is wrong with continuously monitored systems: these organisms are "easily grown and detected within the standard 5-day incubation period", and "extended incubation (and terminal blind subculture) is unnecessary". The exception is Cutibacterium acnes, where "some strains of this species may require prolonged blood culture incubation (e.g., 14 days)". Guidelines ask for "at least three sets of blood cultures collected from different venipuncture sites", or two sets with two aerobic and one anaerobic bottle each, and properly filled bottles, 10 mL per bottle.',
      src: ['gn-liesman2017'],
    },
    {
      title: 'Culture-negative endocarditis: when to stop plating',
      body: 'Three organisms are diagnosed off the plate.\n- Coxiella burnetii: "Serology for C. burnetii is the best established serologic test for the diagnosis of endocarditis."\n- Bartonella: "Bartonella endocarditis is often diagnosed by serologic testing", with valve PCR positive in 92% of cases in one study.\n- Tropheryma whipplei: valve tissue PCR; "the sensitivity of T. whipplei PCR from blood in endocarditis is unknown", so a negative blood result does not exclude it.\nSend the valve for PCR when it comes out, and do not keep sub-culturing a blood set that will never grow these.',
      src: ['gn-liesman2017'],
    },
    {
      title: 'Campylobacter jejuni',
      body: 'Curved, S-shaped or gull-wing Gram-negative rods on a carbol fuchsin-counterstained film, often thin and easy to miss with safranin. Culture uses "selective media incubated under reduced oxygen tension at 42 °C (107.6 °F) for 72 hours". If the stool cannot be processed "within 2 hours of stool sample collection", put it into transport medium such as Cary-Blair. NAAT panels "detect only Campylobacter species, and reflex culture is required for further identification, subtyping, and antimicrobial susceptibility testing", and "laboratories should confirm positive results of stool antigen tests by culture". "Macrolides like azithromycin are the current drugs of choice", with erythromycin used to predict azithromycin; fluoroquinolone resistance has risen sharply, particularly in returning travellers.',
      src: ['gn-yb-campy'],
    },
    {
      title: 'Helicobacter pylori',
      body: 'Curved to spiral, urease positive, microaerophilic and slow. Routine diagnosis is non-invasive: urea breath test or stool antigen, both needing proton pump inhibitors stopped for two weeks and antibiotics for four, or histology from endoscopy. Culture is reserved for susceptibility testing. ACG 2024: "bismuth quadruple therapy (BQT) for 14 days is the preferred regimen when antibiotic susceptibility is unknown", with rifabutin triple therapy or potassium-competitive acid blocker dual therapy for 14 days as empiric alternatives, and "salvage regimens containing clarithromycin or levofloxacin should only be used if antibiotic susceptibility is confirmed". That last sentence is what makes the laboratory relevant: susceptibility, by culture or by a molecular resistance assay, decides the second line.',
      src: ['gn-acg2024'],
      updated: 'Updated 2024',
    },
    {
      title: 'Vibrio, Aeromonas and Plesiomonas',
      body: 'All three are oxidase positive, which is the single test that separates them from Enterobacterales on a stool plate; stool oxidase testing has to be done from a non-selective plate, because selective media interfere. Vibrio needs thiosulphate citrate bile salts sucrose (TCBS) agar: V. cholerae ferments sucrose and gives yellow colonies, V. parahaemolyticus does not and gives green ones; a request must say "query Vibrio", since TCBS is not a routine plate. Aeromonas is beta-haemolytic on blood agar and grows on MacConkey. Plesiomonas shigelloides is oxidase positive, non-lactose fermenting, and shares O antigens with Shigella, so it is easily miscalled on agglutination alone.',
      src: ['gn-janda2021'],
      varies: true,
    },
    {
      title: 'Legionella pneumophila',
      body: 'CDC pairs two tests: "Legionella UAT paired with lower respiratory specimen testing by culture or molecular methods". The urinary antigen detects L. pneumophila serogroup 1 only, with sensitivity 70 to 100% and specificity 95 to 100%; culture has sensitivity 20 to 80% with 100% specificity and is "slow (up to 14 days to grow)", on selective "Buffered Charcoal Yeast Extract [BCYE] agar plus antibiotics". Culture and most molecular tests "can detect Legionella species and serogroups that the UAT does not", and culture "allows for comparison of clinical and environmental isolates during an outbreak investigation", which is why a positive urinary antigen is not a reason to skip the respiratory specimen.',
      src: ['gn-cdc-legionella'],
    },
    {
      title: 'Bordetella pertussis: three tests, three windows',
      body: '- Culture: "can be performed during first 2 weeks of illness following cough onset", after which sensitivity falls and false negatives rise. It needs a nasopharyngeal aspirate or a Dacron or calcium alginate swab, charcoal-based medium and up to 7 days.\n- PCR: "can be performed up to 3 to 4 weeks following cough onset"; "after fourth week of cough, amount of bacterial DNA in nasopharynx rapidly diminishes". "Tests can vary in specificity", and assays with several targets "allow for speciation among Bordetella species", which matters because the commonest target is multi-copy and shared with other Bordetella.\n- Serology: "use 2 to 8 weeks following cough onset for optimal results due to highest antibody titers", up to 12 weeks but less reliably; the most promising assays measure IgG against pertussis toxin only, calibrated to a reference standard.',
      src: ['gn-cdc-pertussis'],
    },
    {
      title: 'Organisms diagnosed by serology or molecular testing, and the ones you refer',
      body: '- Borrelia burgdorferi: standard two-tier testing "uses enzyme immunoassay (EIA) as the first step and western blotting (WB) for the second step"; increasingly laboratories use modified two-tier testing "in which both assays are EIAs". "Positive IgM results should be disregarded if the patient has been ill for more than 30 days."\n- Treponema pallidum: serology, by treponemal and non-treponemal tests, with darkfield or molecular testing of a lesion where available. It is not cultured.\n- Leptospira: serology, with molecular testing early in illness.\n- Bartonella and Coxiella burnetii: serology or molecular testing, not routine culture.\n- If a blood, tissue or respiratory isolate raises a high-consequence organism such as Francisella or Brucella, stop work, close the container, telephone the laboratory director and refer to a reference laboratory; no further bench work belongs in a routine laboratory.',
      src: ['gn-cdc-lyme', 'gn-liesman2017'],
    },
  ],
};

const qFast: Question[] = [
  {
    id: 'fastidious-1', topic: 'fastidious',
    stem: 'Cerebrospinal fluid from a 2-year-old grows nothing on sheep blood agar but gives tiny colonies on chocolate agar. On a factor plate the isolate grows only around the XV disk and in a band beside a Staphylococcus aureus streak. What is the organism, and why was the blood agar blank?',
    choices: [
      'Haemophilus parainfluenzae; blood agar lacks haemin',
      'Haemophilus influenzae; blood agar supplies haemin but not NAD',
      'Neisseria meningitidis; blood agar lacks the added carbon dioxide it needs',
      'Kingella kingae; blood agar needs a longer incubation',
      'Moraxella catarrhalis; blood agar inhibits its growth',
    ],
    answer: 1,
    why: 'Growth only around the XV disk means both haemin and NAD are needed, the H. influenzae pattern, and satellitism confirms NAD is the limiting factor. Sheep blood agar contains haemin but keeps NAD locked in intact red cells, which is why only chocolate agar, where heat has lysed them, supports growth. H. parainfluenzae would also grow around the V disk. Meningococcus grows on blood agar. Kingella and Moraxella grow on blood agar too.',
    src: ['gn-cdc-hipink'],
  },
  {
    id: 'fastidious-2', topic: 'fastidious',
    stem: 'A Haemophilus influenzae isolate from a middle-ear aspirate is nitrocefin negative. The resident concludes that ampicillin will work. What is wrong with that reasoning?',
    choices: [
      'Nitrocefin detects only ROB-1, so TEM-1 strains are missed',
      'Nitrocefin needs a 24 h incubation before it can be read',
      'Beta-lactamase-negative ampicillin resistance comes from altered PBP3',
      'Nitrocefin cannot be used on isolates from sterile sites',
      'Ampicillin is never reported for Haemophilus whatever the result',
    ],
    answer: 2,
    why: 'BLNAR strains resist ampicillin through alterations in penicillin-binding protein 3, not through an enzyme, so a negative nitrocefin test does not predict susceptibility and a beta-lactamase inhibitor does not help. Nitrocefin detects beta-lactamase activity generally, including TEM-1 and ROB-1, and is read in minutes. It is usable on any isolate. Ampicillin is reported for Haemophilus when it has been tested.',
    src: ['gn-cdc-hisurv'],
  },
  {
    id: 'fastidious-3', topic: 'fastidious',
    stem: 'A man treated with 500 mg intramuscular ceftriaxone for urethral gonorrhoea returns with persistent discharge at day 10. The original diagnosis was by nucleic acid amplification. What does the laboratory need now?',
    choices: [
      'A repeat nucleic acid amplification test on a urine specimen',
      'A culture on selective medium so susceptibility can be tested',
      'A serological test for Neisseria gonorrhoeae antibodies',
      'A nucleic acid amplification test from the pharynx and rectum',
      'A Gram stain of the discharge to confirm the diagnosis',
    ],
    answer: 1,
    why: 'A suspected treatment failure is one of the few situations in which gonococcal culture is still required, because only culture yields an isolate for susceptibility testing and for resistance surveillance; it is also reported so the isolate can be characterised. A repeat NAAT can stay positive from residual nucleic acid and gives no susceptibility. There is no useful gonococcal serology. Extragenital NAATs address other sites, not this failure. A Gram stain adds nothing to an established diagnosis.',
    src: ['gn-cdc-gc'],
  },
  {
    id: 'fastidious-4', topic: 'fastidious',
    stem: 'A patient with subacute endocarditis has had blood cultures held 14 days with blind terminal subculture, on the ward team request to catch HACEK organisms. What is the correct position?',
    choices: [
      'HACEK organisms grow within the standard 5-day incubation',
      'HACEK organisms need 21 days, so 14 is still too short',
      'Blind subculture doubles HACEK recovery after 7 days',
      'Extended incubation is needed only for Kingella species',
      'HACEK organisms grow only on chocolate agar, not in bottles',
    ],
    answer: 0,
    why: 'With continuously monitored systems HACEK organisms are easily grown and detected within the standard 5-day incubation, and extended incubation with terminal blind subculture is unnecessary. The organism that may actually need up to 14 days is Cutibacterium acnes. Blind subculture adds contamination, not yield. No single HACEK genus is an exception, and they do grow in standard bottles.',
    src: ['gn-liesman2017'],
  },
  {
    id: 'fastidious-5', topic: 'fastidious',
    stem: 'A stool from a returning traveller has a positive gastrointestinal NAAT panel reading "Campylobacter species detected". The ward asks whether azithromycin will work. What does the laboratory have to do, and under what conditions is culture set up?',
    choices: [
      'Nothing further; the panel result is sufficient to guide therapy',
      'Reflex culture under reduced oxygen at 42 °C for 72 hours',
      'Reflex culture aerobically at 35 °C for 48 hours',
      'Repeat the panel on a second specimen before culturing',
      'Culture anaerobically at 37 °C for 5 days',
    ],
    answer: 1,
    why: 'The panels detect only Campylobacter species, so reflex culture is required for identification, subtyping and susceptibility testing, and the conditions are selective media under reduced oxygen tension at 42 °C for 72 hours. Aerobic and anaerobic incubation both fail: the organism is microaerophilic. The panel result does not answer the azithromycin question, since erythromycin susceptibility must be tested to predict it, and a repeat panel adds nothing.',
    src: ['gn-yb-campy'],
  },
  {
    id: 'fastidious-6', topic: 'fastidious',
    stem: 'A man with severe pneumonia has a positive Legionella urinary antigen. The team asks whether a respiratory specimen is still worth sending.',
    choices: [
      'No, because the antigen test has 100% specificity for all Legionella',
      'No, because culture takes up to 14 days and cannot change management',
      'Yes, because culture allows clinical and environmental isolates to be compared',
      'Yes, because the antigen test cannot distinguish current from past infection',
      'Yes, because urinary antigen is positive only after two weeks of illness',
    ],
    answer: 2,
    why: 'CDC pairs urinary antigen with culture or molecular testing of a lower respiratory specimen, because culture allows comparison of clinical and environmental isolates during an outbreak investigation and detects species and serogroups the antigen misses. Specificity is 95 to 100% and the antigen detects serogroup 1 only. Slowness is not a reason to omit it, since the public health value outlasts the admission. The antigen does not have the two-week delay described here.',
    src: ['gn-cdc-legionella'],
  },
  {
    id: 'fastidious-7', topic: 'fastidious',
    stem: 'A 6-week-old infant has had a paroxysmal cough for 5 weeks. Which pertussis test is in its window, and which is now out of it?',
    choices: [
      'Culture is in window; PCR is now out of window',
      'PCR is in window; culture is now out of window',
      'Serology is in window; PCR is now near the end of its window',
      'Culture and PCR are both in window; serology is out',
      'All three are in window at 5 weeks of cough',
    ],
    answer: 2,
    why: 'Culture can be performed during the first 2 weeks after cough onset and PCR up to 3 to 4 weeks, after which nasopharyngeal DNA rapidly diminishes, so at 5 weeks both are past their best, with PCR only just so. Serology is used 2 to 8 weeks after cough onset for optimal results, which makes it the test in window here, with the caveat that anti-pertussis toxin IgG is harder to interpret in a young infant who may have been vaccinated.',
    src: ['gn-cdc-pertussis'],
  },
  {
    id: 'fastidious-8', topic: 'fastidious',
    stem: 'A patient ill for 6 weeks with an expanding rash and arthralgia has a positive Lyme IgM immunoblot and a negative IgG immunoblot after a reactive first-tier assay. How should the laboratory comment?',
    choices: [
      'Report as positive; IgM confirms recent infection',
      'Report as negative; a reactive first tier with any blot is uninterpretable',
      'Report that positive IgM should be disregarded beyond 30 days of illness',
      'Repeat the first-tier assay before any blot is interpreted',
      'Report as equivocal and recommend testing cerebrospinal fluid',
    ],
    answer: 2,
    why: 'CDC states that positive IgM results should be disregarded if the patient has been ill for more than 30 days, so at 6 weeks an isolated IgM is not evidence of Lyme disease and the comment must say so. Calling it positive would mislead. Calling it negative overstates the case, since the first tier was reactive and the clinical picture still matters. Repeating the first tier does not change the IgM rule, and cerebrospinal fluid testing is for neurological disease.',
    src: ['gn-cdc-lyme'],
  },
  {
    id: 'fastidious-9', topic: 'fastidious',
    stem: 'A stool plate from a patient with profuse watery diarrhoea after eating raw shellfish shows yellow colonies on thiosulphate citrate bile salts sucrose agar. Which organism does the colour indicate, and why was the plate set up at all?',
    choices: [
      'Vibrio parahaemolyticus; TCBS is part of the routine stool set',
      'Vibrio cholerae; the request named a Vibrio, so TCBS was added',
      'Aeromonas hydrophila; it ferments sucrose on TCBS',
      'Plesiomonas shigelloides; it agglutinates with Shigella antisera',
      'Campylobacter jejuni; it grows selectively on TCBS',
    ],
    answer: 1,
    why: 'On TCBS, sucrose fermentation gives yellow colonies, which is V. cholerae; V. parahaemolyticus does not ferment sucrose and gives green ones. TCBS is not part of a routine stool set, so it is added only when the request raises Vibrio, which is why the exposure history matters. Aeromonas and Plesiomonas are not read on TCBS colour this way, and Campylobacter needs microaerophilic selective culture, not TCBS.',
    src: ['gn-janda2021'],
  },
];

const fFast: Flashcard[] = [
  { id: 'fc-fastidious-1', topic: 'fastidious', front: 'What are X and V factors, and why does blood agar supply only one?', back: 'X is haemin, V is NAD. Blood agar contains both but keeps them inside intact red cells; heating to make chocolate agar lyses the cells and releases them, which is why only chocolate grows H. influenzae.' },
  { id: 'fc-fastidious-2', topic: 'fastidious', front: 'Explain satellitism.', back: 'Staphylococcus aureus leaks NAD and lyses nearby red cells, so tiny Haemophilus colonies grow in a band beside the staphylococcal streak on blood agar.' },
  { id: 'fc-fastidious-3', topic: 'fastidious', front: 'Factor plate: growth around V and XV but not X.', back: 'V (NAD) dependence only, the Haemophilus parainfluenzae pattern. X is already present in the base medium.' },
  { id: 'fc-fastidious-4', topic: 'fastidious', front: 'Beta-lactamase positive versus BLNAR Haemophilus.', back: 'Beta-lactamase (TEM-1, ROB-1) destroys ampicillin and is overcome by an inhibitor; nitrocefin is positive. BLNAR is altered penicillin-binding protein 3, nitrocefin negative, and an inhibitor does not help.' },
  { id: 'fc-fastidious-5', topic: 'fastidious', front: 'Which meningococcal serogroups cause most disease worldwide?', back: 'A, B, C, W, X and Y. Suspected cases are investigated immediately and reported promptly to the local health department.' },
  { id: 'fc-fastidious-6', topic: 'fastidious', front: 'When is gonococcal culture still required?', back: 'Suspected treatment failure, when a susceptibility result is needed, and for resistance surveillance. NAAT is the routine diagnostic test but gives no susceptibility.' },
  { id: 'fc-fastidious-7', topic: 'fastidious', front: 'CDC-recommended treatment for uncomplicated gonorrhoea.', back: 'A single intramuscular dose of ceftriaxone 500 mg. If injection is impossible, a single 800 mg dose of cefixime may be considered for expedited partner therapy.' },
  { id: 'fc-fastidious-8', topic: 'fastidious', front: 'How long must blood cultures be held for HACEK endocarditis?', back: 'The standard 5 days. HACEK organisms are detected within it, and extended incubation with blind terminal subculture is unnecessary. Cutibacterium acnes is the exception, up to 14 days.' },
  { id: 'fc-fastidious-9', topic: 'fastidious', front: 'Campylobacter culture conditions.', back: 'Selective media under reduced oxygen tension at 42 °C for 72 hours. Cary-Blair transport if the stool is not processed within 2 hours.' },
  { id: 'fc-fastidious-10', topic: 'fastidious', front: 'What does the Legionella urinary antigen detect, and how sensitive is it?', back: 'L. pneumophila serogroup 1 only; sensitivity 70 to 100%, specificity 95 to 100%. Culture is sensitivity 20 to 80%, specificity 100%, up to 14 days, on selective BCYE with antibiotics.' },
  { id: 'fc-fastidious-11', topic: 'fastidious', front: 'The three pertussis test windows.', back: 'Culture in the first 2 weeks of cough; PCR up to 3 to 4 weeks; serology 2 to 8 weeks for optimal results, up to 12 weeks but less reliable.' },
  { id: 'fc-fastidious-12', topic: 'fastidious', front: 'Modified two-tier Lyme testing, and the IgM rule.', back: 'Two enzyme immunoassays in place of EIA then western blot. Positive IgM results should be disregarded if the patient has been ill for more than 30 days.' },
];

const cFast: CaseFile[] = [
  {
    id: 'case-fastidious-1', topic: 'fastidious',
    title: 'The blank blood agar plate',
    setting: 'A 14-month-old, incompletely immunised, with fever and irritability. Cerebrospinal fluid arrives at 02:30: 1.2 mL, cloudy. The direct Gram film shows neutrophils and small pleomorphic Gram-negative rods.',
    steps: [
      {
        prompt: 'Small pleomorphic Gram-negative rods in cerebrospinal fluid from a toddler. Which primary plates and atmosphere do you set up?',
        data: [{ label: 'Volume', value: '1.2 mL, cloudy', flag: 'high' }, { label: 'Gram film', value: 'Neutrophils, small pleomorphic Gram-negative rods', flag: 'high' }, { label: 'Immunisation', value: 'Incomplete' }],
        choices: [
          { text: 'Blood and MacConkey agar in air at 35 °C', feedback: 'Neither supplies NAD, so a Haemophilus will not grow on either.' },
          { text: 'Chocolate agar in 5% carbon dioxide, with blood agar alongside', correct: true, feedback: 'Right. Chocolate releases both X and V from lysed red cells, and the capnophilic atmosphere is what Haemophilus and Neisseria need.' },
          { text: 'Chocolate agar in an anaerobic jar', feedback: 'Haemophilus is generally aerobic; an anaerobic jar is the wrong atmosphere for this film.' },
          { text: 'Blood agar with a Staphylococcus streak only', feedback: 'Satellitism works as a demonstration, but chocolate agar is the primary medium for a sterile-site specimen.' },
        ],
      },
      {
        prompt: 'At 20 h the chocolate plate carries small grey colonies; the blood agar is blank except for a band of tiny colonies beside the staphylococcal streak. You set up a factor plate. The isolate grows only around the XV disk. What does that mean?',
        data: [{ label: 'Chocolate agar', value: 'Small grey colonies' }, { label: 'Blood agar', value: 'Satellite colonies beside Staphylococcus only', flag: 'high' }, { label: 'Factor plate', value: 'Growth around XV only; none around X or V' }],
        choices: [
          { text: 'V dependence only, the H. parainfluenzae pattern', feedback: 'That pattern also grows around the V disk, which this isolate did not.' },
          { text: 'Both X and V needed, the H. influenzae pattern', correct: true, feedback: 'Right. Growth only where both factors are supplied, with satellitism, is the X plus V pattern.' },
          { text: 'X dependence only, confirmed by the satellitism', feedback: 'Satellitism depends on NAD release, so it contradicts X-only dependence.' },
          { text: 'Not factor dependent; the base medium was contaminated', feedback: 'A non-dependent organism grows everywhere on the base, not around one disk.' },
        ],
      },
      {
        prompt: 'The nitrocefin test on the isolate is negative. What does the report need?',
        data: [{ label: 'Nitrocefin', value: 'Negative' }, { label: 'Site', value: 'Cerebrospinal fluid, sterile site' }],
        choices: [
          { text: 'Ampicillin susceptible, since no beta-lactamase was found', feedback: 'BLNAR strains are nitrocefin negative and ampicillin resistant, so the enzyme test cannot stand in for the susceptibility test.' },
          { text: 'A susceptibility test including ampicillin, because BLNAR is nitrocefin negative', correct: true, feedback: 'Right. A negative nitrocefin result excludes an enzyme, not altered penicillin-binding protein 3.' },
          { text: 'No susceptibility testing; cerebrospinal fluid isolates are treated empirically', feedback: 'A sterile-site isolate is exactly the one that must be tested.' },
          { text: 'Amoxicillin-clavulanate susceptible, since an inhibitor covers both mechanisms', feedback: 'An inhibitor does not overcome altered penicillin-binding protein 3.' },
        ],
      },
      {
        prompt: 'Identification confirms Haemophilus influenzae from cerebrospinal fluid in a child under 5. Beyond the clinical report, what else must happen?',
        data: [{ label: 'Age', value: '14 months' }, { label: 'Site', value: 'Cerebrospinal fluid' }, { label: 'Serotype', value: 'Not determined locally' }],
        choices: [
          { text: 'Report the organism and discard the isolate after 48 h', feedback: 'Discarding loses the serotype, which is the surveillance point.' },
          { text: 'Determine and report the serotype, or forward the isolate; children under 5 are the highest priority', correct: true, feedback: 'Right. Serotype is determined and reported for every invasive isolate, children under 5 first, and laboratories that cannot serotype forward all isolates.' },
          { text: 'Perform a urine antigen test to establish the serotype', feedback: 'Urine or serum antigen results are unreliable and must not be used for case classification.' },
          { text: 'Report the organism as nontypeable, since no capsule was seen', feedback: 'Nontypeable is a serotyping result, not an assumption from colony appearance.' },
        ],
      },
    ],
    takeaway: 'A blank blood agar plate beside a growing chocolate plate is a growth-factor story, not a sterile specimen. Factor disks and satellitism give the species, nitrocefin does not replace an ampicillin susceptibility test, and every invasive Haemophilus isolate from a child under 5 is serotyped or forwarded.',
    src: ['gn-cdc-hipink', 'gn-cdc-hisurv'],
  },
  {
    id: 'case-fastidious-2', topic: 'fastidious',
    title: 'A cough that outran its tests',
    setting: 'A 7-year-old has coughed in paroxysms for 25 days. A younger sibling, aged 5 weeks, has started coughing today. The family asks for testing for both children, and the laboratory has culture, PCR and serology available.',
    steps: [
      {
        prompt: 'For the 7-year-old at 25 days of cough, which test is most likely to answer the question?',
        data: [{ label: 'Age', value: '7 years' }, { label: 'Days of cough', value: '25', flag: 'high' }, { label: 'Specimen available', value: 'Nasopharyngeal swab or serum' }],
        choices: [
          { text: 'Culture of a nasopharyngeal aspirate', feedback: 'Culture is useful during the first 2 weeks after cough onset; at 25 days the yield has collapsed.' },
          { text: 'PCR, which can be performed up to 3 to 4 weeks after cough onset', correct: true, feedback: 'Right, and only just: PCR is within window to 3 to 4 weeks, after which nasopharyngeal DNA rapidly diminishes. Serology becomes the better test from here.' },
          { text: 'Serology at 25 days, which is inside the optimal window', feedback: 'Serology is used 2 to 8 weeks after cough onset, so it is a reasonable second test, but PCR is still in window on day 25 and gives an answer today.' },
          { text: 'Culture and serology together, skipping PCR', feedback: 'Culture is out of window, and skipping the one test still in window makes no sense.' },
        ],
      },
      {
        prompt: 'The laboratory PCR targets a single multi-copy insertion sequence. The 7-year-old is positive with a high cycle threshold. What limits this result?',
        data: [{ label: 'PCR target', value: 'Single multi-copy insertion sequence' }, { label: 'Result', value: 'Positive, high cycle threshold', flag: 'high' }],
        choices: [
          { text: 'Nothing; a positive is a positive whatever the target', feedback: 'Assays vary in specificity, and a single-target result cannot name the species.' },
          { text: 'The target is shared with other Bordetella species, so speciation needs a multi-target assay', correct: true, feedback: 'Right. Assays with several targets allow speciation among Bordetella, and a single-target positive with a high cycle threshold should be interpreted with the clinical and epidemiological picture.' },
          { text: 'A high cycle threshold means the specimen was inhibited', feedback: 'Inhibition is shown by the internal control, not by a high target cycle threshold.' },
          { text: 'The target is only valid in children under 1 year', feedback: 'There is no such age restriction on the target.' },
        ],
      },
      {
        prompt: 'The 5-week-old sibling coughed for the first time today. Which test and specimen do you advise?',
        data: [{ label: 'Age', value: '5 weeks', flag: 'high' }, { label: 'Days of cough', value: '1' }],
        choices: [
          { text: 'Serology on serum, since the infant is the index worry', feedback: 'Serology is used 2 to 8 weeks after cough onset and is hard to interpret in a young, partly vaccinated infant. Day 1 is far too early.' },
          { text: 'Culture and PCR on a nasopharyngeal specimen, both well within window', correct: true, feedback: 'Right. On day 1 both are in window, and in an infant the culture also yields an isolate, which serology and PCR cannot.' },
          { text: 'PCR alone, because culture is too slow to help', feedback: 'Culture is slow but it is the only route to an isolate, and in an infant at day 1 its yield is at its best.' },
          { text: 'Wait two weeks and then test by PCR', feedback: 'Waiting wastes the culture window entirely in the household member most at risk.' },
        ],
      },
      {
        prompt: 'The infant specimen is collected with a cotton-tipped wooden-shafted swab left at the bench for 6 h at room temperature. What do you do?',
        data: [{ label: 'Swab type', value: 'Cotton tip, wooden shaft', flag: 'high' }, { label: 'Delay', value: '6 h at room temperature', flag: 'high' }],
        choices: [
          { text: 'Process it; delay affects only the culture, not the PCR', feedback: 'The swab material itself is the bigger problem, and a 6 h ambient delay affects viability too.' },
          { text: 'Request a repeat with a Dacron or calcium alginate swab or an aspirate, and process this one meanwhile', correct: true, feedback: 'Right. Cotton and wooden shafts inhibit Bordetella; repeat with the correct device and aspirate where possible, but do not discard the specimen you have.' },
          { text: 'Reject it and report that no test was performed', feedback: 'Rejecting without a repeat leaves the infant untested; ask for the right device and still process this one.' },
          { text: 'Process for serology instead, since the swab is unsuitable', feedback: 'Serology needs serum and is out of window on day 1.' },
        ],
      },
    ],
    takeaway: 'Pertussis testing is a calendar problem: culture in the first 2 weeks, PCR to 3 to 4 weeks, serology from 2 to 8 weeks. A single-target PCR cannot name the Bordetella species, and the swab device matters as much as the timing.',
    src: ['gn-cdc-pertussis'],
  },
];

/* ═══════════════════════════ 4. Anaerobes */

const tAnaer: Topic = {
  id: 'anaerobes',
  name: 'Anaerobes',
  short: 'Anaerobes',
  pillar: 'gneg',
  hue: 35,
  icon: 'Flame',
  oneLiner: 'Mostly missed before the plate is read: the wrong specimen, the wrong transport, the plate opened too early. Then disks, bile and pigment name the group.',
  bigIdeas: [
    'Anaerobes are lost at collection, not at identification. A swab through a sinus tract instead of an aspirate or a piece of tissue loses the culture before the laboratory sees it.',
    'An anaerobic jar opened at 24 h is an aerobic culture. Plates are examined no earlier than 48 h, because oxygen exposure kills what has only just begun to grow.',
    'The aerobic bench gives the clue first: a Gram film full of organisms with nothing growing, several morphotypes, gas or a foul smell.',
    'Three special-potency disks plus bile, pigment and spot indole put almost any anaerobic Gram negative into its group, and the Gram reaction is checked first because vancomycin susceptibility means Gram positive.',
    'Clostridioides difficile is a testing-algorithm problem, not a culture problem: who to test, which stool, and how to word a split result.',
  ],
  tools: ['anaerobe-setup', 'anaerobe-tree', 'nagler-plate', 'cdiff-algorithm'],
  traps: [
    'Accepting a swab for anaerobic culture when an aspirate or tissue was available.',
    'Reading an anaerobic plate at 24 h: plates in anaerobic jars should not be examined until 48 h after inoculation.',
    'Calling an organism an anaerobe without an aerotolerance test. Facultative organisms grow on anaerobic plates too.',
    'Forgetting that vancomycin susceptibility on the special-potency disks means a Gram-positive cell wall, so the Gram reaction is re-read before the pattern is interpreted.',
    'Testing a formed stool for C. difficile, or repeating the test within 7 days of a previous one in the same episode.',
    'Testing an infant of 12 months or under for C. difficile: carriage is common and a positive result will be read as disease.',
    'Reporting a bare positive when glutamate dehydrogenase is positive and free toxin is negative: the report has to carry both halves.',
  ],
  facts: [
    {
      title: 'Definitions for this topic',
      body: '- Obligate anaerobe: cannot grow in the presence of oxygen at atmospheric tension; lacks or cannot use the enzymes that detoxify oxygen radicals.\n- Aerotolerance test: pick a single colony from the anaerobic plate and subculture it anaerobically and in air or a microaerophilic atmosphere. Growth only in the anaerobic set confirms an obligate anaerobe.\n- Normal anaerobic flora: anaerobes outnumber aerobes in the mouth, colon and vagina, which is why a specimen contaminated by any of those is uninterpretable.\n- Polymicrobial infection: anaerobic infections are usually mixed, so several morphotypes on the Gram film are the expected finding, not a contaminated specimen.\n- Toxin detection versus culture: for C. difficile and for botulism the answer is a toxin or toxin gene, not a colony.',
      src: ['gn-church2016', 'gn-idsa2018cdi'],
    },
    {
      title: 'Why anaerobes are missed: the specimen',
      body: 'Four decisions before the bench ever sees it:\n- What: an aspirate in a syringe, or a piece of tissue. A swab holds little material, dries, and is almost always contaminated by surface flora.\n- Where from: never a sinus tract, an open ulcer surface, expectorated sputum, a voided urine or a vaginal or perineal swab, because resident anaerobic flora makes the result meaningless.\n- How carried: an oxygen-free transport system, filled and capped, with no air bubble.\n- How fast: straight to the bench. Time at room temperature in air is the part of the process nobody records and everybody loses culture to.',
      src: ['gn-church2016'],
    },
    {
      title: 'The anaerobic plate set and what each part does',
      body: '- Anaerobic blood agar enriched with vitamin K and haemin: the non-selective plate that grows everything.\n- Kanamycin-vancomycin laked blood agar, also enriched with vitamin K and haemin: suppresses facultative Gram negatives and most Gram positives, so anaerobic Gram negatives stand out; the laked blood makes pigment and brick-red fluorescence easier to see.\n- Phenylethyl alcohol agar: suppresses swarming and facultative Gram negatives, which is how a Proteus or a coliform is kept from covering the plate.\n- Bacteroides bile esculin agar: contains bile and esculin with an aminoglycoside, so only bile-resistant, esculin-hydrolysing organisms grow, and the B. fragilis group shows characteristic brown to black colonies.\nAtmosphere: an anaerobic jar, pouch or chamber. The exact reagent concentrations belong to the medium manufacturer and are not reproduced here.',
      src: ['gn-church2016', 'gn-jean2022'],
    },
    {
      title: 'Incubation and the 48-hour rule',
      body: 'Cultures are incubated at 35 to 37 °C for "a minimum of 24 to 48 h before being initially examined for growth", and plates held in anaerobic jars should not be examined until 48 h after inoculation. The reason is mechanical: opening the jar exposes microcolonies to oxygen before they are robust enough to survive it, so an early look destroys the culture it was meant to read. A chamber lets plates be read without exposure, which is why a laboratory with a chamber can read earlier than one with jars.',
      src: ['gn-church2016'],
      varies: true,
    },
    {
      title: 'Clues from the aerobic bench',
      body: 'Before any anaerobic plate is read, the aerobic work has usually already said that anaerobes are present:\n- A Gram film loaded with organisms, several morphotypes, and aerobic plates that stay blank at 24 h.\n- A foul or putrid smell from the specimen or the plate.\n- Gas in the specimen, in the tissue or in the bottle.\n- Sulphur granules in pus, pointing to Actinomyces.\n- A clinical setting that predicts them: abscess, aspiration, bite, bowel or female genital tract surgery, necrotic tissue, a device.',
      src: ['gn-church2016'],
    },
    {
      title: 'The aerotolerance test, drawn on paired plates',
      body: 'Subculture one colony to two plates of the same medium, one incubated anaerobically and one in air or a microaerophilic atmosphere.\n- Growth anaerobically only: obligate anaerobe.\n- Growth in both: facultative anaerobe, which means it should already have grown on the routine aerobic plates, so check whether it did.\n- Growth in the microaerophilic set only: a microaerophile, such as Campylobacter or a nutritionally variant streptococcus.\nWithout this test an organism that happens to grow on an anaerobic plate is reported as an anaerobe, which is one of the commonest errors in this area.',
      src: ['gn-church2016'],
    },
    {
      title: 'Special-potency disks: the pattern and the trap',
      body: 'Vancomycin 5 µg, kanamycin 1000 µg and colistin 10 µg, placed on a pure subculture. They are "not suitable for antibiotic susceptibility testing"; they are an identification aid.\n- Any vancomycin zone means a Gram-positive cell wall. Re-read the Gram film before going further.\n- B. fragilis group: resistant to all three, bile resistant, usually black on Bacteroides bile esculin agar.\n- Pigmented Prevotella: kanamycin resistant, colistin susceptible, brick-red fluorescence under ultraviolet light or a Wood lamp.\n- Fusobacterium nucleatum: kanamycin and colistin susceptible, spot indole positive, no growth on Bacteroides bile esculin agar.\n- Veillonella: kanamycin susceptible with a Gram field of tiny cocci.',
      src: ['gn-anident', 'gn-church2016'],
    },
    {
      title: 'The Bacteroides fragilis group',
      body: 'Now more than 20 Bacteroides, Parabacteroides and Phocaeicola species, and the majority of anaerobic clinical infections in humans. Isolates "are bile resistant (i.e., will grow in the presence of 20% bile)" and give "characteristic brown to black colonies" on Bacteroides bile esculin agar. The CepA cephalosporinase is the commonest beta-lactamase. Resistance is worth knowing: metronidazole resistance 0.2 to 4% worldwide, carbapenem resistance under 5% in the Americas with intermediate or resistant rates up to 20% across Europe and Asia and cfiA behind much of it, and clindamycin and moxifloxacin non-susceptibility of 20 to 60% worldwide, which is why neither is an empirical choice any more.',
      src: ['gn-jean2022'],
      updated: 'Updated 2025',
    },
    {
      title: 'Prevotella, Porphyromonas and Fusobacterium',
      body: '- Prevotella and Porphyromonas: pigmented species darken from tan to black over 5 to 7 days on laked blood, and fluoresce brick red under a Wood lamp before the pigment appears. Mouth, sinus, bite wound and female genital tract.\n- Porphyromonas is asaccharolytic and, unlike Prevotella, is vancomycin susceptible despite being Gram negative, which is a classic trap on the disk pattern.\n- Fusobacterium nucleatum: long, thin, pale, spindle-shaped cells; kanamycin and colistin susceptible, indole positive.\n- Fusobacterium necrophorum: the organism of Lemierre syndrome, septic thrombophlebitis of the internal jugular vein after a sore throat in a teenager or young adult, with septic pulmonary emboli. A Gram-negative anaerobe in the blood of a young person with a recent pharyngitis is this until proved otherwise.',
      src: ['gn-church2016', 'gn-anident'],
    },
    {
      title: 'The Gram-positive anaerobes you still have to recognise',
      body: '- Cutibacterium acnes (formerly Propionibacterium): slow, catalase positive, indole positive diphtheroid. A blood-culture contaminant in most sets but the real pathogen in shoulder prostheses and shunts, where some strains may need blood culture incubation of up to 14 days.\n- Actinomyces: branching, beaded Gram-positive rods; molar-tooth colonies after 7 to 14 days; sulphur granules in pus. Cervicofacial, thoracic, abdominal and pelvic disease, the last often around an intrauterine device.\n- Peptostreptococcus and the other anaerobic Gram-positive cocci: part of almost every polymicrobial abscess.\n- Veillonella is the exception in this list: an anaerobic Gram-negative coccus, kanamycin susceptible, usually a bystander in mixed oral flora.',
      src: ['gn-church2016', 'gn-liesman2017'],
    },
    {
      title: 'Clostridium perfringens and the egg-yolk plate',
      body: 'Large, boxcar-shaped Gram-positive rods with spores rarely seen in clinical material. On anaerobic blood agar it gives double-zone haemolysis: a narrow inner zone of complete haemolysis from theta toxin and a wide outer zone of partial haemolysis from the alpha toxin. Egg-yolk agar is "a differential medium for presumptive identification of Clostridium spp. that produce lecithinase, lipase, and proteolytic enzymes": lecithinase splits the lecithin in the yolk and the medium turns opaque around the growth. Spreading one half of the plate with specific antitoxin before inoculation blocks the opacity on that half only, which is the Nagler reading. Gas gangrene needs tissue, not a swab.',
      src: ['gn-church2016'],
    },
    {
      title: 'The clostridia a routine laboratory does not work up',
      body: 'Clostridium tetani and Clostridium botulinum are named here only so that a learner recognises them on a request. Suspected botulism specimens go to the public health laboratory with a telephone call; no botulism laboratory procedures belong in a routine clinical laboratory. Tetanus is a clinical diagnosis and culture is neither sensitive nor needed.',
      src: ['gn-church2016'],
    },
    {
      title: 'Clostridioides difficile: who gets tested',
      body: 'Formerly Clostridium difficile. The specimen question comes before the assay question. Test "patients with unexplained and new-onset 3 or more unformed stools in 24 hours".\n- A formed stool is not tested, because a toxigenic organism in a formed stool is colonisation.\n- "Do not perform repeat testing (within 7 days) during the same episode of diarrhea", and do not test asymptomatic patients outside epidemiological studies.\n- "Testing for CDI should never be routinely recommended for neonates or infants 12 months of age" or under with diarrhoea, and it "should not be routinely performed in children with diarrhea who are 1 to 2 years of age", although it may be appropriate once other causes are excluded.\n- Laxatives in the previous 48 h make the diarrhoea explained, so it is not an indication.',
      src: ['gn-idsa2018cdi'],
    },
    {
      title: 'Clostridioides difficile: the algorithm and the wording',
      body: 'Where there are no pre-agreed submission criteria, a toxin test within a multistep algorithm is preferred to a NAAT alone: "glutamate dehydrogenase (GDH) plus toxin; GDH plus toxin, arbitrated by nucleic acid amplification test (NAAT); or NAAT plus toxin".\n- Both negative: report negative.\n- Both positive: toxigenic organism present and producing toxin; report, isolate the patient and review the antibiotics.\n- GDH positive, toxin negative: arbitrate with a toxin-gene NAAT. A positive arbitration is reported as toxigenic organism detected with free toxin not detected, a wording that covers early disease and carriage alike. A bare "positive" in this box is how asymptomatic carriers get treated.\nToxigenic culture and the cell cytotoxicity neutralisation assay remain the reference methods but are too slow for clinical use.',
      src: ['gn-idsa2018cdi'],
      varies: true,
    },
    {
      title: 'Anaerobic susceptibility testing',
      body: 'Agar dilution "is largely recognized by the Clinical and Laboratory Standards Institute (CLSI) as the gold-standard method for anaerobic AST", with gradient strips used in practice; neither is quick, and most laboratories do not test anaerobes routinely. The case for testing is that empirical therapy "may not be adequate for treatment of serious infections with BFG, warranting susceptibility testing for serious infections": a sterile-site isolate, endocarditis, osteomyelitis, a prosthetic device, a failing regimen, or a known resistance problem in the unit. For everything else the group identification plus the local resistance pattern is what the report carries.',
      src: ['gn-jean2022'],
    },
  ],
};

const qAnaer: Question[] = [
  {
    id: 'anaerobes-1', topic: 'anaerobes',
    stem: 'A surgeon asks the laboratory to culture pus from an intra-abdominal collection for anaerobes and offers either a swab taken from the drain site or 5 mL of pus drawn into a syringe. Which do you take and why?',
    choices: [
      'The swab, because it fits the anaerobic transport system directly',
      'Both, so that the swab can be used for the Gram film',
      'Either, because an oxygen-free transport system equalises them',
      'The swab, because syringes trap air at the hub',
      'The pus in the syringe: more organisms and less surface flora',
    ],
    answer: 4,
    why: 'An aspirate carries far more organisms and far less resident flora than a swab from a drain site, which dries and is contaminated. The transport system matters but does not make up for a poor specimen. Air at the syringe hub is expelled before capping, so it is not a reason to prefer a swab. Taking both invites the swab result to be reported.',
    src: ['gn-church2016'],
  },
  {
    id: 'anaerobes-2', topic: 'anaerobes',
    stem: 'An anaerobic jar set up at 16:00 on Monday is opened at 16:00 on Tuesday because the registrar wants an early look. Why is this a problem?',
    choices: [
      'The jar atmosphere takes 36 h to become fully anaerobic',
      'Microcolonies are exposed to oxygen before they can survive it',
      'Selective agents in the media need 48 h to take effect',
      'Pigment production cannot be assessed before 24 h',
      'The indicator strip is not valid until the second day',
    ],
    answer: 1,
    why: 'Plates in anaerobic jars should not be examined until 48 h after inoculation, because opening the jar exposes microcolonies to oxygen before they are robust enough to survive, destroying the culture the look was meant to read. The atmosphere is established within hours, not 36. Selective agents work from the start. Pigment and the indicator strip are secondary issues.',
    src: ['gn-church2016'],
  },
  {
    id: 'anaerobes-3', topic: 'anaerobes',
    stem: 'A Gram-negative rod from an abdominal abscess is resistant to vancomycin, kanamycin and colistin disks and grows on Bacteroides bile esculin agar as black colonies. Which group, and which beta-lactamase should you expect?',
    choices: [
      'Fusobacterium; no beta-lactamase expected',
      'Prevotella species; a class B metallo-beta-lactamase enzyme',
      'Bacteroides fragilis group; the CepA cephalosporinase',
      'Veillonella; the BRO beta-lactamase',
      'Porphyromonas; an inducible AmpC',
    ],
    answer: 2,
    why: 'Resistance to all three special-potency disks with growth in 20% bile and brown to black colonies on Bacteroides bile esculin agar is the B. fragilis group, and CepA is its commonest beta-lactamase. Fusobacterium is kanamycin and colistin susceptible and does not grow on that agar. Prevotella is colistin susceptible. Veillonella is a coccus and BRO belongs to Moraxella. Porphyromonas is vancomycin susceptible despite being Gram negative.',
    src: ['gn-jean2022', 'gn-anident'],
  },
  {
    id: 'anaerobes-4', topic: 'anaerobes',
    stem: 'A formed stool arrives from a patient on the ward with "query C. difficile" on the request. What does the laboratory do?',
    choices: [
      'Test it, since the clinical suspicion is stated on the request',
      'Test by NAAT only, which is less affected by stool consistency',
      'Reject it and ask for an unformed stool if diarrhoea develops',
      'Test and add a comment that the stool was formed',
      'Test for toxin only, omitting glutamate dehydrogenase',
    ],
    answer: 2,
    why: 'A formed stool cannot establish C. difficile infection, because toxigenic organism in a formed stool is colonisation, and a positive result will be read as disease and treated. Rejecting and asking for an unformed specimen is the correct action. Testing by any method, with or without a comment, puts a result into the record that will be acted on. Omitting glutamate dehydrogenase does not fix the specimen.',
    src: ['gn-idsa2018cdi'],
  },
  {
    id: 'anaerobes-5', topic: 'anaerobes',
    stem: 'A 10-month-old with diarrhoea has a stool sent for C. difficile testing after an older sibling was diagnosed. What is the correct laboratory response?',
    choices: [
      'Testing is never routinely recommended at 12 months of age or under',
      'Test by the full algorithm but report only the toxin result',
      'Test by NAAT, which distinguishes carriage from disease in infants',
      'Test and report with a comment on the sibling contact',
      'Test only if the stool contains blood or mucus',
    ],
    answer: 0,
    why: 'Testing for C. difficile infection should never be routinely recommended for neonates or infants of 12 months and under with diarrhoea, because carriage of toxigenic strains is common at that age and a positive result does not mean disease. No assay separates carriage from disease, so NAAT does not solve it, and reporting part of the algorithm or adding a comment still puts an actionable positive into the record. Blood or mucus does not change the age rule.',
    src: ['gn-idsa2018cdi'],
  },
  {
    id: 'anaerobes-6', topic: 'anaerobes',
    stem: 'A stool from an adult with 6 unformed stools in 24 h is glutamate dehydrogenase positive and toxin immunoassay negative. What happens next?',
    choices: [
      'Report negative, since free toxin was not detected',
      'Report positive, since the organism is present',
      'Repeat the toxin assay on a second specimen the next day',
      'Arbitrate with a toxin-gene NAAT before reporting',
      'Set up toxigenic culture and report when it is complete',
    ],
    answer: 3,
    why: 'Glutamate dehydrogenase positive with toxin negative is the split result the algorithm is built for, and it is arbitrated by a toxin-gene NAAT before anything is reported. Reporting negative misses early disease; reporting positive treats carriers. A second specimen the next day falls under the no-repeat-within-7-days rule. Toxigenic culture is a reference method and too slow for the clinical answer.',
    src: ['gn-idsa2018cdi'],
  },
  {
    id: 'anaerobes-7', topic: 'anaerobes',
    stem: 'An anaerobic plate from a wound grows a Gram-negative rod. The special-potency disk set shows a clear vancomycin zone. What do you do before interpreting the pattern?',
    choices: [
      'Re-read the Gram film, because vancomycin susceptibility means a Gram-positive wall',
      'Report a Bacteroides species, since Gram negatives can be vancomycin susceptible',
      'Repeat the disks at a higher vancomycin potency',
      'Set up a bile esculin plate to settle the identification',
      'Report the isolate as an anaerobic Gram-negative rod, group undetermined',
    ],
    answer: 0,
    why: 'A vancomycin zone marks a Gram-positive cell wall, so the Gram film is re-read first; poorly decolourised Gram positives are the usual explanation. Porphyromonas is the known Gram-negative exception, but it is found after the Gram film has been confirmed, not assumed before it. The disks are fixed potencies and are not repeated at other strengths. Bile esculin and a bare group-undetermined report both skip the step that resolves it.',
    src: ['gn-anident', 'gn-church2016'],
  },
  {
    id: 'anaerobes-8', topic: 'anaerobes',
    stem: 'A 19-year-old had a sore throat 8 days ago and now has rigors, neck tenderness and nodular lung shadows. An anaerobic Gram-negative rod grows in both blood culture bottles. Which organism and syndrome?',
    choices: [
      'Bacteroides fragilis, with an occult abdominal source',
      'Prevotella melaninogenica, with a dental abscess',
      'Fusobacterium necrophorum, with Lemierre syndrome',
      'Veillonella parvula, with oral flora contamination',
      'Porphyromonas gingivalis, with periodontal bacteraemia',
    ],
    answer: 2,
    why: 'Fusobacterium necrophorum causes Lemierre syndrome, septic thrombophlebitis of the internal jugular vein after pharyngitis in a teenager or young adult, with septic pulmonary emboli, which the nodular shadows represent. B. fragilis bacteraemia points to the abdomen and not to this picture. Prevotella and Porphyromonas are oral but do not produce this syndrome. Veillonella is a coccus and contamination does not explain both bottles with these findings.',
    src: ['gn-church2016'],
  },
  {
    id: 'anaerobes-9', topic: 'anaerobes',
    stem: 'For which Bacteroides fragilis group isolate is susceptibility testing most clearly justified, and by which reference method?',
    choices: [
      'A superficial wound isolate, by disk diffusion',
      'A blood culture isolate in prosthetic joint infection, by agar dilution',
      'A perineal swab isolate, by broth microdilution',
      'Any isolate from a mixed abscess, by gradient strip',
      'A stool isolate, by toxigenic culture',
    ],
    answer: 1,
    why: 'Empirical therapy may not be adequate for serious B. fragilis group infection, so testing is warranted there, and agar dilution is the recognised reference method, with gradient strips used in practice. A superficial wound and a perineal swab are contaminated or colonised sites and disk diffusion is not a validated anaerobic method. Routine testing of every mixed-abscess isolate is not what laboratories do. A stool isolate of this group is flora, and toxigenic culture belongs to C. difficile.',
    src: ['gn-jean2022'],
  },
];

const fAnaer: Flashcard[] = [
  { id: 'fc-anaerobes-1', topic: 'anaerobes', front: 'Best specimen for anaerobic culture?', back: 'An aspirate in a syringe or a piece of tissue, in an oxygen-free transport system, straight to the bench. Not a swab, and never from a sinus tract, open ulcer, expectorated sputum, voided urine or the vagina.' },
  { id: 'fc-anaerobes-2', topic: 'anaerobes', front: 'When may an anaerobic jar first be opened?', back: 'No earlier than 48 h after inoculation. Opening sooner exposes microcolonies to oxygen before they can survive it. A chamber allows earlier reading without exposure.' },
  { id: 'fc-anaerobes-3', topic: 'anaerobes', front: 'How is the aerotolerance test performed and read?', back: 'Subculture one colony to two plates, one anaerobic and one in air or microaerophilic. Anaerobic only means an obligate anaerobe; both means facultative; microaerophilic only means a microaerophile.' },
  { id: 'fc-anaerobes-4', topic: 'anaerobes', front: 'Special-potency disk potencies.', back: 'Vancomycin 5 µg, kanamycin 1000 µg, colistin 10 µg. They are an identification aid and are not suitable for susceptibility testing.' },
  { id: 'fc-anaerobes-5', topic: 'anaerobes', front: 'Disk pattern of the Bacteroides fragilis group.', back: 'Resistant to vancomycin, kanamycin and colistin; grows in 20% bile; brown to black colonies on Bacteroides bile esculin agar. Expect the CepA cephalosporinase.' },
  { id: 'fc-anaerobes-6', topic: 'anaerobes', front: 'Disk pattern of Fusobacterium nucleatum.', back: 'Vancomycin resistant, kanamycin susceptible, colistin susceptible, spot indole positive, no growth on Bacteroides bile esculin agar.' },
  { id: 'fc-anaerobes-7', topic: 'anaerobes', front: 'Which Gram-negative anaerobe is vancomycin susceptible?', back: 'Porphyromonas. It is asaccharolytic and, unlike Prevotella, gives a vancomycin zone despite the Gram-negative wall, which is the classic disk-pattern trap.' },
  { id: 'fc-anaerobes-8', topic: 'anaerobes', front: 'Current B. fragilis group resistance figures.', back: 'Metronidazole 0.2 to 4% resistant worldwide; carbapenem resistance under 5% in the Americas and up to 20% intermediate or resistant in Europe and Asia (cfiA); clindamycin and moxifloxacin non-susceptibility 20 to 60%.' },
  { id: 'fc-anaerobes-9', topic: 'anaerobes', front: 'What is double-zone haemolysis, and whose is it?', back: 'Clostridium perfringens: a narrow inner zone of complete haemolysis from theta toxin inside a wide outer zone of partial haemolysis from alpha toxin.' },
  { id: 'fc-anaerobes-10', topic: 'anaerobes', front: 'What does egg-yolk agar show, and how is the Nagler half read?', back: 'Lecithinase splits lecithin in the yolk and the medium goes opaque around the growth. Spreading one half with specific antitoxin before inoculation blocks the opacity on that half only.' },
  { id: 'fc-anaerobes-11', topic: 'anaerobes', front: 'Who should be tested for C. difficile?', back: 'Patients with unexplained, new-onset 3 or more unformed stools in 24 h. Not formed stool, not a repeat within 7 days in the same episode, not asymptomatic patients, not infants 12 months or under.' },
  { id: 'fc-anaerobes-12', topic: 'anaerobes', front: 'How is GDH positive with toxin negative reported?', back: 'Arbitrate with a toxin-gene NAAT. If positive, report toxigenic organism detected with free toxin not detected, which covers early disease and carriage alike. Never a bare positive.' },
  { id: 'fc-anaerobes-13', topic: 'anaerobes', front: 'Which blood-culture anaerobe may need up to 14 days?', back: 'Cutibacterium acnes (formerly Propionibacterium), the pathogen of shoulder prostheses and shunts. HACEK organisms, by contrast, grow within the standard 5 days.' },
];

const cAnaer: CaseFile[] = [
  {
    id: 'case-anaerobes-1', topic: 'anaerobes',
    title: 'A toddler with diarrhoea and a positive stool test',
    setting: 'An 18-month-old with leukaemia has had loose stools for two days on broad-spectrum antibiotics. The ward sends a stool for C. difficile testing. The specimen is unformed, no laxatives have been given, and nothing has been sent before.',
    steps: [
      {
        prompt: 'Before any assay, what does the algorithm say about this patient?',
        data: [{ label: 'Age', value: '18 months', flag: 'high' }, { label: 'Stool', value: 'Unformed, 4 in 24 h' }, { label: 'Laxatives', value: 'None' }, { label: 'Previous test', value: 'None' }],
        choices: [
          { text: 'Test by the full algorithm; the specimen and the history both qualify', feedback: 'The specimen qualifies but the age does not. Testing is not routine at 1 to 2 years.' },
          { text: 'Testing should not be routinely performed at 1 to 2 years; discuss other causes first', correct: true, feedback: 'Right. It may be appropriate once other causes are excluded, so the conversation comes before the assay.' },
          { text: 'Reject outright; testing is never recommended under 2 years', feedback: 'The absolute rule applies to infants of 12 months and under. At 1 to 2 years it is a weak recommendation against routine testing.' },
          { text: 'Test by NAAT alone, which performs better in children', feedback: 'No assay separates carriage from disease, and NAAT alone is the method the guideline moves away from.' },
        ],
      },
      {
        prompt: 'The paediatric oncology team has excluded rotavirus, norovirus, adenovirus and chemotherapy-related diarrhoea, and asks for the test. You proceed. Which combination do you run?',
        data: [{ label: 'Other causes', value: 'Excluded' }, { label: 'Request', value: 'Explicit, after discussion' }],
        choices: [
          { text: 'Toxin immunoassay alone, since free toxin is what matters', feedback: 'Toxin alone misses cases; the guideline asks for a multistep algorithm.' },
          { text: 'Glutamate dehydrogenase plus toxin, with NAAT held to arbitrate', correct: true, feedback: 'Right. That is one of the three accepted multistep algorithms, and arbitration is what a split result needs.' },
          { text: 'NAAT alone, reported as positive or negative', feedback: 'A toxin test within a multistep algorithm is preferred to NAAT alone, because NAAT alone cannot distinguish carriage.' },
          { text: 'Toxigenic culture, the reference method', feedback: 'Toxigenic culture is a reference method and far too slow for this decision.' },
        ],
      },
      {
        prompt: 'Glutamate dehydrogenase is positive and the toxin immunoassay is negative. The NAAT arbitration detects the toxin gene. What goes on the report?',
        data: [{ label: 'Glutamate dehydrogenase', value: 'Positive' }, { label: 'Toxin immunoassay', value: 'Negative' }, { label: 'Toxin-gene NAAT', value: 'Detected', flag: 'high' }],
        choices: [
          { text: 'Clostridioides difficile infection confirmed', feedback: 'A bare positive is how carriers get treated. The toxin immunoassay was negative and the report has to say so.' },
          { text: 'Toxigenic C. difficile detected, free toxin not detected; interpret with the clinical picture', correct: true, feedback: 'Right. The wording carries both halves and tells the team that this covers early disease and carriage alike.' },
          { text: 'Negative for C. difficile infection', feedback: 'The toxin gene is there. Reporting negative hides a result the team needs.' },
          { text: 'Indeterminate; repeat in 48 h', feedback: 'A repeat within 7 days in the same episode is exactly what the guideline forbids.' },
        ],
      },
      {
        prompt: 'Two days later, with the child improving on oral treatment, the ward sends a second stool to document clearance. What do you do?',
        data: [{ label: 'Days since first test', value: '2', flag: 'high' }, { label: 'Clinical state', value: 'Improving' }],
        choices: [
          { text: 'Test and report, so clearance can be documented', feedback: 'Tests of cure are not done: the gene persists long after symptoms resolve.' },
          { text: 'Test by toxin immunoassay only, which clears faster', feedback: 'There is still no test of cure, and this is also a repeat within 7 days.' },
          { text: 'Reject: no repeat testing within 7 days, and tests of cure are not performed', correct: true, feedback: 'Right. Repeat testing within 7 days in the same episode is not done, and asymptomatic or improving patients are not tested to prove clearance.' },
          { text: 'Hold the specimen until day 7 and then test', feedback: 'Holding does not create an indication; a resolving patient is not tested at all.' },
        ],
      },
    ],
    takeaway: 'For C. difficile the specimen and the patient decide before any assay does. At 1 to 2 years testing is not routine, a split glutamate dehydrogenase and toxin result is arbitrated and then reported with both halves stated, and there is no repeat within 7 days and no test of cure.',
    src: ['gn-idsa2018cdi'],
  },
  {
    id: 'case-anaerobes-2', topic: 'anaerobes',
    title: 'The swab that should have been an aspirate',
    setting: 'A 54-year-old with diabetes has a foul-smelling deep thigh collection four days after a perforated diverticulum was drained. The request asks for aerobic and anaerobic culture. A swab from the drain site arrives first; the surgeon still has 10 mL of pus in a syringe.',
    steps: [
      {
        prompt: 'The swab is already in the laboratory. What do you do about the specimen?',
        data: [{ label: 'Specimen received', value: 'Swab from the drain site' }, { label: 'Also available', value: '10 mL pus in a syringe', flag: 'high' }, { label: 'Smell', value: 'Foul' }],
        choices: [
          { text: 'Process the swab and report it; a second specimen duplicates work', feedback: 'A drain-site swab is contaminated by surface flora, and reporting it gives a misleading answer.' },
          { text: 'Telephone for the aspirate in an oxygen-free transport system and hold the swab', correct: true, feedback: 'Right. The aspirate holds far more organisms and far less resident flora, and it is still in the theatre.' },
          { text: 'Reject the swab and wait for whatever the ward sends next', feedback: 'Rejecting without asking for the aspirate you know exists wastes the opportunity.' },
          { text: 'Process the swab anaerobically only, to avoid the aerobic flora', feedback: 'The contamination is not fixed by the atmosphere; the organisms are on the swab either way.' },
        ],
      },
      {
        prompt: 'The aspirate arrives. The direct Gram film shows abundant neutrophils, large boxcar-shaped Gram-positive rods, slender pale spindle-shaped Gram-negative rods, and Gram-negative coccobacilli. Which plate set goes up?',
        data: [{ label: 'Gram film', value: 'Boxcar Gram-positive rods, spindle Gram-negative rods, Gram-negative coccobacilli', flag: 'high' }, { label: 'Neutrophils', value: 'Abundant', flag: 'high' }],
        choices: [
          { text: 'Anaerobic blood agar alone, since the film is mostly anaerobes', feedback: 'A polymicrobial film needs the selective plates as well, or one morphotype will cover the rest.' },
          { text: 'Anaerobic blood agar, kanamycin-vancomycin laked blood, phenylethyl alcohol and Bacteroides bile esculin, with the aerobic set', correct: true, feedback: 'Right. The non-selective plate grows everything, the selective plates stop the facultative Gram negatives swamping it, and bile esculin screens the B. fragilis group.' },
          { text: 'Aerobic blood agar and MacConkey only, reading the anaerobes from the film', feedback: 'A Gram film is a clue, not an identification, and the anaerobes will never be reported.' },
          { text: 'Anaerobic blood agar and egg-yolk agar only', feedback: 'Egg-yolk agar is a differential plate for lecithinase, not a primary set for a mixed abscess.' },
        ],
      },
      {
        prompt: 'At 48 h the anaerobic blood agar shows a spreading colony with a narrow inner zone of complete haemolysis inside a wide outer zone of partial haemolysis. What do you do next?',
        data: [{ label: 'Haemolysis', value: 'Narrow complete inner zone, wide partial outer zone', flag: 'high' }, { label: 'Gram reaction', value: 'Large Gram-positive rods, no spores seen' }],
        choices: [
          { text: 'Report Clostridium perfringens on the haemolysis pattern alone', feedback: 'Double-zone haemolysis is strongly suggestive but is not an identification by itself.' },
          { text: 'Set up egg-yolk agar with antitoxin on one half and read the lecithinase', correct: true, feedback: 'Right. Lecithinase makes the medium opaque around the growth, and the antitoxin-treated half stays clear, which is the Nagler reading.' },
          { text: 'Set up an aerotolerance test and stop there', feedback: 'Aerotolerance confirms it is an anaerobe but will not identify it.' },
          { text: 'Send for anaerobic susceptibility testing by agar dilution', feedback: 'The organism has not been identified yet, and this is not the isolate that most needs testing.' },
        ],
      },
      {
        prompt: 'The Bacteroides bile esculin plate carries black colonies. The special-potency disks on that isolate show no zone to vancomycin, kanamycin or colistin. Which group is it, and what does the surgeon need to know about clindamycin?',
        data: [{ label: 'Bacteroides bile esculin agar', value: 'Black colonies' }, { label: 'Disks', value: 'Vancomycin R, kanamycin R, colistin R' }],
        choices: [
          { text: 'Prevotella; clindamycin remains a reliable empirical choice', feedback: 'Prevotella is colistin susceptible and does not grow on this agar, and clindamycin is no longer reliable for any of these.' },
          { text: 'Bacteroides fragilis group; clindamycin non-susceptibility is 20 to 60% worldwide', correct: true, feedback: 'Right. Resistant to all three disks with growth in bile and black colonies is the B. fragilis group, and clindamycin and moxifloxacin non-susceptibility of 20 to 60% removes them from empirical use.' },
          { text: 'Fusobacterium; clindamycin resistance is rare in this genus', feedback: 'Fusobacterium is kanamycin and colistin susceptible and does not grow on Bacteroides bile esculin agar.' },
          { text: 'Veillonella; clindamycin is active against anaerobic cocci', feedback: 'Veillonella is a coccus, and the Gram film here showed rods.' },
        ],
      },
      {
        prompt: 'The patient is septic, the collection is being re-drained and the team asks whether susceptibility testing is justified on the Bacteroides isolate.',
        data: [{ label: 'Source', value: 'Deep abscess, surgical re-drainage' }, { label: 'Clinical state', value: 'Septic, failing first regimen', flag: 'high' }],
        choices: [
          { text: 'No; anaerobic susceptibility testing is never performed clinically', feedback: 'Most laboratories do not test routinely, but serious infection is the recognised exception.' },
          { text: 'Yes; serious infection warrants testing, by agar dilution or a gradient strip', correct: true, feedback: 'Right. Empirical therapy may not be adequate for serious B. fragilis group infection; agar dilution is the reference method and gradient strips are the practical one.' },
          { text: 'Yes, by disk diffusion, which is quickest', feedback: 'Disk diffusion is not a validated method for anaerobes.' },
          { text: 'No; report the group identification and the local resistance pattern only', feedback: 'That is right for routine isolates, but this one is from a serious, failing infection.' },
        ],
      },
    ],
    takeaway: 'Anaerobic culture is won or lost at collection: ask for the aspirate while it still exists. A polymicrobial Gram film gets the full selective plate set, double-zone haemolysis is confirmed on egg-yolk agar, and the B. fragilis group pattern carries a clindamycin warning and, in serious infection, a susceptibility test.',
    src: ['gn-church2016', 'gn-jean2022', 'gn-anident'],
  },
];

const notConfirmed: string[] = [
  'The EUCAST Expected Resistant Phenotypes PDF (v1.2, January 2023) is robots-disallowed, so the per-organism agent lists in this domain were not read in that document. Its version, date and definition come from the EUCAST Expected Phenotypes page, and the expected-resistance statements here are the ones a bench would check against the current table rather than quotations from it. Confirm each against your laboratory copy before using it to suppress a result.',
  'Growth of Pseudomonas aeruginosa at 42 °C is given in the app as a classic bench clue but was not confirmed in full primary text; the review read states that the organism grows best at 37 °C over a range of 4 to 40 °C and does not mention 42 °C.',
  'The exact formulations of the anaerobic media (haemin and vitamin K1 in anaerobic blood agar, kanamycin and vancomycin in laked blood agar, the aminoglycoside in Bacteroides bile esculin agar) are manufacturer insert values and were not read in an openly readable primary source. This app teaches the selective principle and names no concentration.',
  'The Nagler reading as described here, with specific antitoxin spread on half the egg-yolk plate inhibiting the lecithinase opacity, was not read in full primary text; the egg-yolk agar lecithinase principle is confirmed in Church 2016.',
  'The ribotype 027 story (tcdC deletion, binary toxin, fluoroquinolone resistance, the 2000s outbreaks and the recent decline) is not taught here with any mechanism or figure, because the 2025 review could not be read; a safety check stopped that fetch.',
  'The requirement of Legionella for L-cysteine and iron, and the no-growth-on-blood-agar confirmation, were not read in full primary text; a safety check stopped that fetch. CDC confirms selective buffered charcoal yeast extract agar with antibiotics and up to 14 days to grow.',
  'Burkholderia cepacia complex selective media are named generically (a good-quality Bcc selective agar, per the UK CF Trust standards) because the comparative evaluation of BCSA, OFPBL and related media could not be read; a safety check stopped that fetch.',
  'Haemophilus influenzae ampicillin breakpoints and the Stenotrophomonas, Acinetobacter and Pseudomonas sections of the EUCAST v16.1 tables sit beyond the readable extract of that PDF. Only the Enterobacterales ciprofloxacin breakpoints are quoted numerically in this domain; every other agent is described qualitatively.',
  'The sensitivity and specificity of the butyrate esterase spot test for Moraxella catarrhalis are not given in the paper abstract, which reports only that it correctly differentiated M. catarrhalis from Neisseria species in the strains tested.',
  'Several classic bench facts are taught here from standard clinical microbiology rather than from a primary text read for this app, because the sources that were readable did not state them: that mass spectrometry cannot reliably separate Shigella from Escherichia coli; the sugar concentrations in a triple sugar iron slant; the attribution of the inner complete haemolytic zone of Clostridium perfringens to theta toxin and the outer partial zone to alpha toxin; the vancomycin susceptibility of Porphyromonas despite its Gram-negative wall; and the yellow and green colony colours of Vibrio cholerae and V. parahaemolyticus on thiosulphate citrate bile salts sucrose agar. Check each against your own reference before teaching it as a quotation.',
  'Haemophilus beta-lactamase and BLNAR detail (TEM-1 and ROB-1 as the usual enzymes, nitrocefin as the rapid test, and altered penicillin-binding protein 3 as the BLNAR mechanism) was not confirmed in the CDC pages read for this app, and the Haemophilus section of the EUCAST v16.1 tables was beyond the readable extract. The teaching point, that a nitrocefin-negative isolate still needs ampicillin tested, is the part that matters and is not method dependent.',
  'Bordetella pertussis collection and culture detail beyond the CDC timing windows (a charcoal-based medium, a Dacron or calcium alginate swab or a nasopharyngeal aspirate, and up to 7 days of incubation) was not read in full primary text, nor was the Legionella culture atmosphere and temperature, nor the requirement to stop proton pump inhibitors for two weeks and antibiotics for four before a urea breath test or stool antigen test for Helicobacter pylori.',
  'The acquired OXA-type carbapenem-hydrolysing class D enzymes of the Acinetobacter baumannii complex, and the statement that ertapenem has no activity against the group, are taught from standard practice; neither was read in a primary text for this app.',
  'Francisella and Brucella are named in this domain only in a single sentence instructing the bench to stop work, close the container, telephone the laboratory director and refer to a reference laboratory. No handling, enrichment, identification or rule-out procedure for them appears anywhere in this app, and no tool, case or question covers them.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [tEntero, tNonferm, tFast, tAnaer],
  questions: [...qEntero, ...qNonferm, ...qFast, ...qAnaer],
  flashcards: [...fEntero, ...fNonferm, ...fFast, ...fAnaer],
  cases: [...cEntero, ...cNonferm, ...cFast, ...cAnaer],
  notConfirmed,
};
