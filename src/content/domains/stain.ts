import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

const sources: Source[] = [
  { id: 'st-beveridge2001', label: 'Beveridge TJ. Use of the Gram stain in microbiology. Biotech Histochem 2001;76:111-18', year: 2001, url: 'https://pubmed.ncbi.nlm.nih.gov/11475313/', note: 'abstract only' },
  { id: 'st-bionum-pg', label: 'BioNumbers (Harvard): thickness of murein in Gram-positive bacteria, 20-80 nm by cryo-electron microscopy', year: 2011, url: 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=106723', note: 'database entry citing Matias and Beveridge' },
  { id: 'st-wslh-gram2021', label: 'Wisconsin State Laboratory of Hygiene. Gram stain: principle, procedure and reading (laboratory teaching presentation)', year: 2021, url: 'https://www.slh.wisc.edu/wp-content/uploads/2021/03/WSLH-Gram-Stain-Presentation.pdf' },
  { id: 'st-lascolea1984', label: 'La Scolea LJ, Dryja D. Quantitation of bacteria in cerebrospinal fluid and blood of children with meningitis and its diagnostic significance. J Clin Microbiol 1984;19:187-90', year: 1984, url: 'https://doi.org/10.1128/jcm.19.2.187-190.1984' },
  { id: 'st-tunkel2004', label: 'Tunkel AR and others. Practice guidelines for the management of bacterial meningitis. IDSA. Clin Infect Dis 2004;39:1267-84', year: 2004, url: 'https://academic.oup.com/cid/article/39/9/1267/402080' },
  { id: 'st-nugent1991', label: 'Nugent RP, Krohn MA, Hillier SL. Reliability of diagnosing bacterial vaginosis is improved by a standardized method of gram stain interpretation. J Clin Microbiol 1991;29:297-301', year: 1991, url: 'https://doi.org/10.1128/jcm.29.2.297-301.1991' },
  { id: 'st-amsel1983', label: 'Amsel R and others. Nonspecific vaginitis: diagnostic criteria and microbial and epidemiologic associations. Am J Med 1983;74:14-22', year: 1983, url: 'https://doi.org/10.1016/0002-9343(83)91112-9', note: 'abstract only' },
  { id: 'st-cdc-bv', label: 'CDC. Sexually Transmitted Infections Treatment Guidelines: bacterial vaginosis', year: 2021, url: 'https://www.cdc.gov/std/treatment-guidelines/bv.htm' },
  { id: 'st-cdc-gc', label: 'CDC. Sexually Transmitted Infections Treatment Guidelines: gonococcal infections among adolescents and adults', year: 2021, url: 'https://www.cdc.gov/std/treatment-guidelines/gonorrhea-adults.htm' },
  { id: 'st-cmpt-afb', label: 'CMPT. Acid-fast staining fact sheet, reproducing the CDC acid-fast smear reporting table', year: 2026, url: 'https://cmpt.ca/eqa-programs-old/acid-fast-bacilli/acid-fast-staining-fact-sheet/', note: 'undated page, year is the access year; reproduces the CDC table' },
  { id: 'st-msf-tb', label: 'Medecins Sans Frontieres. Tuberculosis, appendix 4: sputum smear microscopy (WHO/IUATLD grading tables)', year: 2022, url: 'https://medicalguidelines.msf.org/en/node/1200', note: 'secondary: reproduces the WHO/IUATLD grading tables' },
  { id: 'st-steingart2006', label: 'Steingart KR and others. Fluorescence versus conventional sputum smear microscopy for tuberculosis: a systematic review. Lancet Infect Dis 2006;6:570-81', year: 2006, url: 'https://doi.org/10.1016/S1473-3099(06)70578-3', note: 'abstract only' },
  { id: 'st-cdc-mycomanual', label: 'CDC. Public health mycobacteriology: a guide for the level III laboratory', year: 1985, url: 'https://stacks.cdc.gov/view/cdc/52472/cdc_52472_DS1.pdf', note: 'read in part; the reporting table lies past the readable window' },
  { id: 'st-kinyoun-afb', label: 'Modified Kinyoun acid-fast stain procedure for aerobic actinomycetes (laboratory procedure document)', year: 2026, url: 'https://ltac.medtraining.org/ltac/docs/custom/202/9802_Modified%20Kinyoun%27s%20Acid%20Fast%20Stain%20Procedure%20for%20A.pdf', note: 'undated procedure document, year is the access year' },
  { id: 'st-dpdx-stain', label: 'CDC DPDx. Diagnostic procedures: stool specimens, staining procedures', year: 2024, url: 'https://www.cdc.gov/dpdx/diagnosticprocedures/stool/staining.html' },
  { id: 'st-cdc-cyclo', label: 'CDC. Clinical diagnosis and testing for cyclosporiasis', year: 2024, url: 'https://www.cdc.gov/cyclosporiasis/hcp/diagnosis-testing/index.html' },
  { id: 'st-chakravorty2017', label: 'Chakravorty S and others. The new Xpert MTB/RIF Ultra: improving detection of Mycobacterium tuberculosis and resistance to rifampin. mBio 2017;8:e00812-17', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5574709' },
  { id: 'st-uddin2013', label: 'Uddin MKM and others. Comparison of direct versus concentrated smear microscopy in detection of pulmonary tuberculosis. BMC Res Notes 2013;6:291', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3733684' },
  { id: 'st-idsa-vap2016', label: 'Kalil AC and others. Management of adults with hospital-acquired and ventilator-associated pneumonia: 2016 clinical practice guidelines by IDSA and ATS. Clin Infect Dis 2016;63:575-82', year: 2016, url: 'https://academic.oup.com/cid/article/63/5/575/2237827' },
  { id: 'st-nair2002', label: 'Nair B and others. Utility of Gram staining for evaluation of the quality of cystic fibrosis sputum samples. J Clin Microbiol 2002;40:2791-4', year: 2002, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC120690/' },
  { id: 'st-martin1978', label: 'Martin RS, Sumarah RK, Robart EM. Assessment of expectorated sputum for bacteriological analysis based on polymorphs and squamous epithelial cells. J Clin Microbiol 1978;8:635-7', year: 1978, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC275316' },
  { id: 'st-aap-uti2011', label: 'American Academy of Pediatrics. Urinary tract infection: clinical practice guideline for the diagnosis and management of the initial UTI in febrile infants and children 2 to 24 months. Pediatrics 2011;128:595-610', year: 2011, url: 'https://doi.org/10.1542/peds.2011-1330', note: 'criteria read in the AAFP summary of the guideline' },
  { id: 'st-temfack2020', label: 'Temfack E and others. Cryptococcal antigen in serum and cerebrospinal fluid for detecting cryptococcal meningitis in adults with HIV: a systematic review and meta-analysis. Clin Infect Dis 2020', year: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8522332' },
  { id: 'st-cdc-tbdx', label: 'CDC. Clinical and laboratory diagnosis for tuberculosis', year: 2024, url: 'https://www.cdc.gov/tb/hcp/testing-diagnosis/clinical-and-laboratory-diagnosis.html' },
  { id: 'st-cardoso1998', label: 'Cardoso CL and others. Simplified technique for detection of significant bacteriuria by microscopic examination of urine. J Clin Microbiol 1998;36:820-3', year: 1998, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC104635/' },
  { id: 'st-who-tbdx2025', label: 'WHO. Launch of the updated consolidated guidelines on tuberculosis, module 3: diagnosis', year: 2025, url: 'https://www.who.int/news/item/17-04-2025-who-launches-an-update-on-the-consolidated-guidelines-to-diagnose-tuberculosis' },
  { id: 'st-leica-stains', label: 'Leica Biosystems. Special stains: which one, why and how? Part III, microorganisms, bacteria and fungi', year: 2018, url: 'https://www.leicabiosystems.com/pathologyleaders/special-stains-which-one-why-and-how-part-iii-microorganisms-bacteria-and-fungi/', note: 'secondary: histology education page' },
];

const topics: Topic[] = [];
const questions: Question[] = [];
const flashcards: Flashcard[] = [];
const cases: CaseFile[] = [];

/* ──────────────────────────── 1. The Gram stain ──────────────────────────── */

topics.push({
  id: 'gram',
  name: 'The Gram stain',
  short: 'Gram stain',
  pillar: 'stains',
  hue: 275,
  icon: 'Droplets',
  oneLiner: 'Four reagents, two cell walls, and the only microbiology result a ward can have inside an hour.',
  bigIdeas: [
    'Crystal violet enters every walled cell. Iodine locks it in as a complex. The decolorizer is the only step that discriminates. Safranin merely shows what the decolorizer emptied.',
    'A Gram-positive wall is 20-80 nm of cross-linked peptidoglycan that dehydrates shut around the dye complex. A Gram-negative wall is a thin peptidoglycan sheet under an outer membrane that alcohol dissolves away.',
    'Report morphology, not a name: "Gram-positive cocci in chains", never "Streptococcus". The plate names the organism; the slide narrows it.',
    'Most wrong Gram stains are not reading errors. They are smear-thickness, decolorization-time and culture-age errors, and each has a recognisable look.',
    'The host cells carry as much information as the bacteria: neutrophils mean inflammation, squamous cells mean the specimen crossed a mucosal surface.',
    'A smear with nothing on it is a result. It redirects you to an acid-fast stain, a fungal stain, a silver stain or a nucleic acid test.',
  ],
  tools: ['gram-bench', 'gram-field', 'gram-report', 'morph-tree'],
  traps: [
    'Over-decolorizing: Gram-positive cells read as Gram-negative. Look for a few surviving purple cells, and for cocci that have gone pink only where the smear is thin.',
    'Under-decolorizing: Gram-negative cells read as Gram-positive. The giveaway is a uniformly purple field with purple host-cell nuclei and no colour contrast at all.',
    'Crystal violet precipitate mimics Gram-positive cocci. Precipitate sits at different focal depths and is never the same size twice; cocci are.',
    'Old cultures: Gram-positive organisms lose wall integrity and stain Gram-variable. Stain from an 18-24 h plate, not a week-old one.',
    'Calling a species from a smear. "Gram-positive diplococci" covers pneumococcus and several others; optochin, bile solubility or a molecular test decides.',
    'Reading one field. Quantity, polymicrobial mixtures and intracellular organisms are only visible across 20-40 oil fields.',
    'Antibiotic-treated patients: cells swell, elongate or lose their reaction, so a smear can look negative while culture still grows the organism.',
    'Assuming a blank smear excludes infection. Organisms with no wall, with mycolic acid, or too slender for brightfield never appear on a Gram stain.',
  ],
  facts: [
    {
      title: 'The four reagents and the job of each',
      body: '- Primary stain: crystal violet, taken up by every cell that has a wall.\n- Mordant: Gram iodine. It forms an insoluble crystal violet-iodine complex inside the cell. A mordant is not a fixative; fixation happened before any dye touched the slide.\n- Decolorizer: acetone-alcohol. The only discriminating step in the method.\n- Counterstain: safranin. It colours whatever the decolorizer emptied, so Gram-negative cells and host cells read pink to red.',
      src: ['st-beveridge2001', 'st-wslh-gram2021'],
    },
    {
      title: 'Why the decolorizer is the whole test',
      body: 'In a Gram-positive cell the thick cross-linked peptidoglycan dehydrates as alcohol pulls water out, the mesh closes, and the crystal violet-iodine complex is trapped inside. In a Gram-negative cell the alcohol dissolves the lipid of the outer membrane, and the thin peptidoglycan layer underneath cannot hold the complex, which washes out: Gram-positives have "a thick, relatively impermeable wall that resists decolorization", while the Gram-negative outer membrane "can be disrupted by decolorization".',
      src: ['st-beveridge2001'],
    },
    {
      title: 'The wall, in numbers',
      body: '- Gram-positive peptidoglycan is 20-80 nm thick by cryo-electron microscopy, and carries teichoic and lipoteichoic acids.\n- Gram-negative cells have a thin peptidoglycan layer plus an overlying lipid-protein bilayer, the outer membrane, with lipopolysaccharide on its outer leaflet.\n- Some organisms have walls of intermediate structure and stain variably even though their lineage classifies them as Gram-positive.',
      src: ['st-bionum-pg', 'st-beveridge2001'],
    },
    {
      title: 'Gram variable, Gram indeterminate, Gram negative: three different statements',
      body: '- Gram variable: one organism gives purple and pink cells in the same field, from wall structure, culture age or decolorization.\n- Gram indeterminate: the reader cannot assign a reaction at all, usually in a too-thick or over-stained smear. The stain is repeated, not reported.\n- Gram negative: the cell reproducibly loses the complex and takes the counterstain. Only the third is a finding about the organism.',
      src: ['st-beveridge2001', 'st-wslh-gram2021'],
    },
    {
      title: 'Organisms the Gram stain cannot show you',
      body: '- Mycoplasma and Ureaplasma have no cell wall, so there is nothing to trap crystal violet in.\n- Mycobacteria have mycolic-acid walls and need an acid-fast method; that stain is decolorized with 3% HCl, far stronger than acetone-alcohol.\n- Treponema and Leptospira are too slender for brightfield at these stains; darkfield, silver stains or serology are used instead.\n- Legionella stains poorly from clinical material, which is why silver methods were devised.\n- A purulent specimen with no visible organism is therefore an instruction: order an acid-fast stain, a fungal stain, a silver stain on tissue, or a nucleic acid test.',
      src: ['st-kinyoun-afb', 'st-leica-stains', 'st-beveridge2001'],
    },
    {
      title: 'Fixation: heat or methanol',
      body: 'The air-dried smear is heat fixed or methanol fixed before staining. Methanol is preferred where host cells matter - cerebrospinal fluid, body fluids, positive blood culture broth - because heat distorts leukocytes and can lift cellular material off the glass. Either way, fixation is a separate step, and it is not what iodine does.',
      src: ['st-wslh-gram2021'],
    },
    {
      title: 'How the slide is actually read',
      body: '- Scan 10-20 fields at 10x to quantify cellular material: neutrophils, squamous cells, mucus.\n- Scan 20-40 fields at 100x oil immersion to quantify organisms and look for intracellular ones.\n- Decolorize "until the run off is clear". There is no fixed clock time, because it depends on smear thickness and on which decolorizer the laboratory uses. A thick smear needs longer and still ends over-stained in its centre and over-decolorized at its edge.',
      src: ['st-wslh-gram2021'],
      varies: true,
    },
    {
      title: 'Morphology vocabulary',
      body: '- Shape: coccus (round), bacillus (rod), coccobacillus (short plump rod), filament.\n- Arrangement: single, diplococci (pairs), chains, clusters, tetrads, palisades and Chinese-letter figures (snapping division), branching and beading filaments.\n- Extras worth naming: spores (unstained oval voids inside a rod), pleomorphism (one organism in many shapes), capsule (a clear halo), budding cells and hyphae for fungi.',
      src: ['st-wslh-gram2021'],
    },
    {
      title: 'Judging size at the bench',
      body: 'Use the host cells on the same slide as the ruler: a red cell, a neutrophil, a squamous cell, each far larger than a bacterium. The conventional bench approximations are cocci about 0.5-1.5 micrometres across, enteric rods about 1-3 micrometres long, yeasts about 3-8 micrometres. Those three figures are orientation only; the measured sizes this app relies on, the parasite oocysts and microsporidian spores, come from CDC bench aids.',
      src: ['st-wslh-gram2021', 'st-cdc-cyclo'],
    },
    {
      title: 'Gram-positive cocci: pattern to differential',
      body: '- Clusters: staphylococci. Next step catalase, then coagulase.\n- Chains, or pairs and short chains: streptococci and enterococci. Next step hemolysis on blood agar, then bile-esculin, PYR or Lancefield grouping.\n- Lancet-shaped diplococci, often capsulate: pneumococcus is the first thought, but viridans streptococci look the same. Optochin and bile solubility separate them.\n- Tetrads: Micrococcus and Aerococcus, usually from skin or air.',
      src: ['st-wslh-gram2021'],
    },
    {
      title: 'Gram-positive rods: pattern to differential',
      body: '- Large rods with unstained oval spores: Bacillus and Clostridium species, aerobic and anaerobic respectively.\n- Small pleomorphic rods in palisades and Chinese letters: Corynebacterium species and Cutibacterium acnes (formerly Propionibacterium acnes), both skin flora and both capable of real device infection.\n- Short regular rods with tumbling motility in a wet mount: Listeria monocytogenes, which matters in neonates, pregnancy and immunosuppression.\n- Branching beaded filaments: Nocardia (partially acid fast) and Actinomyces (not acid fast).\n- A spore-forming Gram-positive rod, or a slow-growing small Gram-negative coccobacillus from blood, that the laboratory cannot place belongs with a reference laboratory rather than an open bench.',
      src: ['st-kinyoun-afb', 'st-wslh-gram2021'],
    },
    {
      title: 'Gram-negative rods, cocci and yeast: pattern to differential',
      body: '- Straight plump rods from gut, urine or blood: Enterobacterales (formerly Enterobacteriaceae). Next step lactose on MacConkey and oxidase.\n- Slender faintly staining rods: non-fermenters such as Pseudomonas aeruginosa and Stenotrophomonas. Acinetobacter is a plump coccobacillus that resists decolorization and is often misread as Gram-positive.\n- Curved or gull-wing rods: Campylobacter, Vibrio and Helicobacter morphotypes.\n- Tiny coccobacilli, easily lost against a proteinaceous background: Haemophilus and Bordetella.\n- Gram-negative diplococci with flattened adjacent sides: Neisseria and Moraxella catarrhalis. Inside neutrophils in a urethral smear from a symptomatic man this is diagnostic of gonorrhoea.\n- Yeasts are fungi, so "yeast versus fungi" is not a contrast. The real distinction is budding yeast cells, pseudohyphae (elongated budding cells constricted at the septa) and true hyphae with parallel walls.',
      src: ['st-wslh-gram2021', 'st-cdc-gc'],
    },
    {
      title: 'What the report may and may not say',
      body: 'A Gram stain report carries four things: the Gram reaction, the shape, the arrangement and a quantity. It carries no genus. Quantitation is "at best a semi-quantitative estimation", so each laboratory defines and prints its own scale (rare, few, moderate, many, or 1+ to 4+ per oil field) and the clinician reads that scale rather than an absolute count. Host cells are reported separately, and a critical finding such as organisms in cerebrospinal fluid is telephoned, not left in the record.',
      src: ['st-wslh-gram2021'],
      varies: true,
    },
    {
      title: 'Pitfalls with their mechanisms',
      body: '- Over-decolorization: Gram-positive cells go pink, because the alcohol dwelt long enough to re-open the dehydrated mesh.\n- Under-decolorization: everything purple, nuclei included, because the complex was never washed out of thin-walled cells.\n- Thick smear: both errors on one slide, purple centre and pink edge.\n- Old culture: Gram-positive organisms become Gram-variable as the wall degrades.\n- Prior antibiotics: cells elongate, swell or fail to take up dye, and the smear underestimates what grows. In cerebrospinal fluid the Gram stain yield is about 20 percentage points lower after antimicrobial therapy.',
      src: ['st-wslh-gram2021', 'st-tunkel2004'],
    },
  ],
});

questions.push(
  {
    id: 'gram-1',
    topic: 'gram',
    stem: 'A student states that Gram iodine "fixes" the crystal violet to the slide. What does iodine actually do?',
    choices: [
      'It fixes the smear to the glass so cells are not washed off',
      'It dehydrates the peptidoglycan so dye cannot escape',
      'It forms an insoluble crystal violet-iodine complex inside the cell',
      'It oxidises safranin so the counterstain binds Gram-negative walls',
    ],
    answer: 2,
    why: 'Iodine is a mordant: it reacts with crystal violet inside the cell to make a large insoluble complex that cannot diffuse out of a thick peptidoglycan mesh. Fixation is a separate earlier step done with heat or methanol, so the first choice names the wrong step. Dehydration of peptidoglycan is what the alcohol decolorizer does, and safranin is simply the counterstain and needs no activation.',
    src: ['st-beveridge2001', 'st-wslh-gram2021'],
  },
  {
    id: 'gram-2',
    topic: 'gram',
    stem: 'A Gram stain of a 24-hour Staphylococcus aureus culture is read as Gram-negative cocci in clusters. A repeat stain by a second technologist from the same plate reads Gram-positive. What most likely happened the first time?',
    choices: [
      'The decolorizer was left on too long',
      'The smear was fixed with methanol instead of heat',
      'Iodine was omitted from the sequence',
      'The counterstain was left on for only five seconds',
      'The plate was too young to stain reliably',
    ],
    answer: 0,
    why: 'Over-decolorization is the commonest reason a Gram-positive organism reads as Gram-negative, because prolonged alcohol re-opens the dehydrated peptidoglycan and the dye complex leaves. Omitting iodine would do the same but would have affected the second reader too, since both stained from the same plate. Methanol fixation is an accepted alternative, a short counterstain would weaken the pink rather than create it, and 24 hours is the recommended plate age.',
    src: ['st-wslh-gram2021', 'st-beveridge2001'],
  },
  {
    id: 'gram-3',
    topic: 'gram',
    stem: 'Which finding on a Gram stain is reported as seen rather than converted into an organism name?',
    choices: [
      'Lancet-shaped diplococci in sputum reported as Streptococcus pneumoniae',
      'Gram-negative diplococci reported as Neisseria gonorrhoeae',
      'Branching filaments reported as Nocardia species',
      'Gram-positive cocci in chains reported as Gram-positive cocci in chains',
      'Budding yeast reported as Candida albicans',
    ],
    answer: 3,
    why: 'A Gram stain supports a reaction, a shape, an arrangement and a quantity and nothing further, so the morphological wording is the only correct report of the five. Lancet diplococci are shared by pneumococcus and viridans streptococci and need optochin or bile solubility; Gram-negative diplococci in a urethral smear are clinically diagnostic but the stain still cannot name a species; branching filaments need a modified acid-fast stain to separate Nocardia from Actinomyces; yeasts need a germ tube, chromogenic agar or mass spectrometry.',
    src: ['st-wslh-gram2021', 'st-cdc-gc'],
  },
  {
    id: 'gram-4',
    topic: 'gram',
    stem: 'A sputum Gram stain from a patient with cavitary lung disease shows abundant neutrophils and no organisms across 40 oil fields. What is the correct next action?',
    choices: [
      'Report "no organisms seen" and stop, since the smear excludes bacterial infection',
      'Request an acid-fast stain and a nucleic acid amplification test',
      'Repeat the Gram stain with a longer decolorization step',
      'Report the specimen as unsatisfactory and ask for another',
    ],
    answer: 1,
    why: 'Mycobacteria have mycolic-acid walls and are not shown by the Gram stain, so pus with no visible organism in a cavitary presentation points to an acid-fast method and a molecular test rather than to an absent pathogen. Reporting the smear as excluding infection is the error under test. Longer decolorization would only destroy what little is there, and the specimen is not unsatisfactory: abundant neutrophils with few squamous cells is a good lower-respiratory sample.',
    src: ['st-cdc-tbdx', 'st-kinyoun-afb'],
  },
  {
    id: 'gram-5',
    topic: 'gram',
    stem: 'Which structural feature best explains why a Gram-positive cell keeps the dye complex during decolorization?',
    choices: [
      'Lipopolysaccharide in the outer leaflet of its outer membrane',
      'A periplasmic space that concentrates crystal violet',
      'Peptidoglycan 20-80 nm thick that dehydrates and closes',
      'Teichoic acid that binds safranin preferentially',
    ],
    answer: 2,
    why: 'Cryo-electron microscopy puts Gram-positive peptidoglycan at 20 to 80 nm, and it is this thick cross-linked mesh, closing as alcohol removes water, that traps the crystal violet-iodine complex. Lipopolysaccharide and a wide periplasm are Gram-negative features, and the outer membrane is what alcohol dissolves rather than what retains dye. Teichoic acid is a genuine Gram-positive wall polymer but has no role in binding the counterstain.',
    src: ['st-bionum-pg', 'st-beveridge2001'],
  },
  {
    id: 'gram-6',
    topic: 'gram',
    stem: 'A technologist reports "Gram-positive cocci, moderate" from a wound. The clinician asks how many organisms per millilitre of pus that means. What is the accurate answer?',
    choices: [
      'The scale is semiquantitative and laboratory-defined, with no count per millilitre',
      'Moderate corresponds to 10^5 organisms per millilitre by convention',
      'Moderate means 10 to 100 organisms per oil field in every laboratory',
      'The count can be derived by multiplying the fields read by the volume of smear examined',
    ],
    answer: 0,
    why: 'Gram stain quantitation is "at best a semi-quantitative estimation" of one smear, and each laboratory defines and prints its own rare-to-many or 1+ to 4+ scale, so no universal count per millilitre exists. The 10^5 figure belongs to quantitative urine culture, not to smears. No standard per-field definition of "moderate" holds across laboratories, and a smear is not a measured volume, so no arithmetic recovers a concentration.',
    src: ['st-wslh-gram2021'],
  },
  {
    id: 'gram-7',
    topic: 'gram',
    stem: 'Which pairing of a smear artefact with its recognisable appearance is correct?',
    choices: [
      'Under-decolorization: pink Gram-positive cocci at the thin edge of the smear only',
      'Crystal violet precipitate: debris at varying focal depths, never the same size',
      'Old culture: uniformly purple field including host-cell nuclei',
      'Thick smear: an evenly stained field that is easy to read',
      'Prior antibiotics: spores appearing inside Gram-negative rods',
    ],
    answer: 1,
    why: 'Precipitated crystal violet sits at different depths in the preparation and varies in size and shape, which is exactly how it is told from cocci, whose size is reproducible and which lie in the plane of the cells. Pink Gram-positive cells at the thin edge is over-decolorization, and a uniformly purple field with purple nuclei is under-decolorization; an old culture gives a Gram-variable mixture instead. A thick smear is over-stained centrally and over-decolorized peripherally, and antibiotic effect produces elongated or swollen cells, not spores.',
    src: ['st-wslh-gram2021'],
  },
  {
    id: 'gram-8',
    topic: 'gram',
    stem: 'A plump Gram-positive-appearing coccobacillus is seen in a tracheal aspirate from a ventilated patient; culture grows an oxidase-negative, non-fermenting Gram-negative coccobacillus. Which organism is classically misread this way on the smear?',
    choices: [
      'Haemophilus influenzae, because it is small and faintly staining',
      'Pseudomonas aeruginosa, because it is slender and takes little dye',
      'Listeria monocytogenes, because it is a short regular rod',
      'Acinetobacter species, because it resists decolorization',
    ],
    answer: 3,
    why: 'Acinetobacter is a plump coccobacillus that decolorizes poorly, so it frequently reads as Gram-positive on the smear while culture shows an oxidase-negative non-fermenter, the pattern described. Haemophilus and Pseudomonas are under-read rather than mis-read in reaction: they stain faintly and are missed against protein. Listeria genuinely is Gram-positive, so there is no misreading to explain.',
    src: ['st-wslh-gram2021'],
  },
  {
    id: 'gram-9',
    topic: 'gram',
    stem: 'A cerebrospinal fluid Gram stain is negative in a child who had two days of oral antibiotics before lumbar puncture. How should this be interpreted?',
    choices: [
      'Prior therapy lowers yield by about 20 percentage points, so this is weak evidence',
      'Prior therapy does not change smear yield because dead organisms still stain',
      'A negative smear after antibiotics excludes bacterial meningitis with 97% sensitivity',
      'The smear should be repeated after 24 h of further antibiotics',
    ],
    answer: 0,
    why: 'The IDSA bacterial meningitis guideline states that Gram stain yield "may be about 20% lower for patients who have received prior antimicrobial therapy", so a negative smear in a pre-treated child does little to lower the probability of bacterial meningitis. Dead organisms may stain, but partially treated fluid also holds fewer organisms with altered morphology, so yield falls in practice. The 97% figure describes specimens above 10^5 colony-forming units per millilitre rather than overall sensitivity, and repeating the stain after more antibiotics lowers the yield further.',
    src: ['st-tunkel2004', 'st-lascolea1984'],
  },
);

flashcards.push(
  { id: 'fc-gram-1', topic: 'gram', front: 'Primary stain, in the Gram method', back: 'Crystal violet: the first dye, taken up by every cell that has a wall.' },
  { id: 'fc-gram-2', topic: 'gram', front: 'Mordant', back: 'A reagent that fixes a dye in place chemically. In the Gram stain, iodine forming an insoluble crystal violet-iodine complex inside the cell. It is not the fixative.' },
  { id: 'fc-gram-3', topic: 'gram', front: 'Decolorizer, and why it matters', back: 'Acetone-alcohol. The only discriminating step: it closes Gram-positive peptidoglycan around the complex and dissolves the Gram-negative outer membrane so the complex washes out.' },
  { id: 'fc-gram-4', topic: 'gram', front: 'Counterstain', back: 'Safranin: colours whatever the decolorizer emptied, so Gram-negative organisms and host cells read pink to red.' },
  { id: 'fc-gram-5', topic: 'gram', front: 'Gram-positive peptidoglycan thickness', back: '20-80 nm by cryo-electron microscopy, cross-linked and carrying teichoic and lipoteichoic acids.' },
  { id: 'fc-gram-6', topic: 'gram', front: 'Gram variable versus Gram indeterminate', back: 'Variable: purple and pink cells of one organism in one field. Indeterminate: the reader cannot assign a reaction, so the stain is repeated rather than reported.' },
  { id: 'fc-gram-7', topic: 'gram', front: 'How many fields are scanned, and at what power?', back: '10-20 fields at 10x for cells; 20-40 oil-immersion fields at 100x for organisms.' },
  { id: 'fc-gram-8', topic: 'gram', front: 'How long is the decolorization step?', back: 'No fixed time: until the runoff is clear. It depends on smear thickness and on the decolorizer the laboratory uses.' },
  { id: 'fc-gram-9', topic: 'gram', front: 'Four organisms or groups a Gram stain will not show', back: 'Mycoplasma and Ureaplasma (no wall), mycobacteria (mycolic acid), Treponema and Leptospira (too slender for brightfield), Legionella (stains poorly from clinical material).' },
  { id: 'fc-gram-10', topic: 'gram', front: 'Palisades and Chinese letters', back: 'The arrangement of small pleomorphic Gram-positive rods that divide by snapping: Corynebacterium species and Cutibacterium acnes (formerly Propionibacterium acnes).' },
  { id: 'fc-gram-11', topic: 'gram', front: 'Effect of prior antibiotics on CSF Gram stain yield', back: 'About 20 percentage points lower (IDSA bacterial meningitis guideline), so a negative smear in a pre-treated patient is weak evidence.' },
  { id: 'fc-gram-12', topic: 'gram', front: 'Yeast, pseudohyphae, true hyphae', back: 'All fungal. Yeast: round budding cells. Pseudohyphae: elongated budding cells constricted at the septa. True hyphae: filaments with parallel walls.' },
);

cases.push(
  {
    id: 'case-gram-1',
    topic: 'gram',
    title: 'Day 24 of life, fever and a positive bottle',
    setting: 'A 24-day-old term infant, 3.9 kg, is admitted with fever 38.6 C and poor feeding. Blood and cerebrospinal fluid were taken before antibiotics. At 11 h the aerobic bottle signals positive and the bench makes a direct smear from the broth.',
    steps: [
      {
        prompt: 'How should the smear from positive blood culture broth be fixed?',
        data: [
          { label: 'Age', value: '24 days' },
          { label: 'Temperature', value: '38.6 C', flag: 'high' },
          { label: 'Time to bottle positivity', value: '11 h' },
        ],
        choices: [
          { text: 'Methanol fixation, which preserves host cells and broth material', correct: true, feedback: 'Right. Methanol is preferred where cellular material matters and where heat would lift the film off the glass.' },
          { text: 'Heat fixation over a flame for 30 s, exactly as for growth taken from a plate', feedback: 'Acceptable for plate growth, but heat distorts leukocytes and can detach broth material. Methanol is the better choice here.' },
          { text: 'No fixation: stain the wet film directly', feedback: 'Unfixed material washes off during the reagent steps and the Gram reaction becomes unreliable.' },
        ],
      },
      {
        prompt: 'The smear shows purple cocci in pairs and short chains, with a few longer chains. What goes in the preliminary report?',
        data: [
          { label: 'Reaction', value: 'Gram positive' },
          { label: 'Arrangement', value: 'pairs and short chains' },
        ],
        choices: [
          { text: 'Gram-positive cocci in pairs and chains', correct: true, feedback: 'Correct: reaction, shape, arrangement, quantity, and no genus.' },
          { text: 'Streptococcus agalactiae, telephoned to the ward', feedback: 'The morphology fits group B streptococcus but the smear cannot name it. Hemolysis, CAMP or a molecular test does.' },
          { text: 'Enterococcus species, pending bile-esculin', feedback: 'Enterococci share this arrangement, which is exactly why the smear must not commit to a genus.' },
          { text: 'Gram-positive cocci, probably a skin contaminant', feedback: 'Chains in a neonate at 11 h are not a contaminant pattern; clusters from one of two bottles would raise that question.' },
        ],
      },
      {
        prompt: 'The cerebrospinal fluid Gram stain from the same admission shows no organisms. CSF has 820 white cells per microlitre, 86% neutrophils, glucose 1.4 mmol/L. How do you weigh the negative smear?',
        data: [
          { label: 'CSF white cells', value: '820/µL', flag: 'high' },
          { label: 'Neutrophils', value: '86%', flag: 'high' },
          { label: 'CSF glucose', value: '1.4 mmol/L', flag: 'low' },
          { label: 'CSF Gram stain', value: 'no organisms seen' },
        ],
        choices: [
          { text: 'Smear sensitivity tracks organism load: a negative smear does not exclude meningitis', correct: true, feedback: 'Exactly. La Scolea and Dryja measured 25% positive at or below 10^3 CFU/mL, 60% from 10^3 to 10^5, and 97% above 10^5.' },
          { text: 'A negative smear with this cell count means viral meningitis', feedback: 'A neutrophil-predominant pleocytosis with low glucose is a bacterial pattern; the smear simply has a load-dependent floor.' },
          { text: 'The specimen must have been mishandled, since 820 white cells guarantees visible organisms', feedback: 'Cell count correlates with bacterial concentration but does not guarantee the smear threshold was crossed.' },
          { text: 'Repeat the lumbar puncture now to get a better smear', feedback: 'A second tap adds risk and little information while cultures are incubating and therapy has started.' },
        ],
      },
      {
        prompt: 'At 24 h the blood plate grows small grey colonies with a narrow zone of beta-hemolysis, catalase negative; the CSF culture is sterile. What should the bench call and the telephone call be?',
        data: [
          { label: 'Colony', value: 'grey, 1 mm, narrow beta zone' },
          { label: 'Catalase', value: 'negative' },
        ],
        choices: [
          { text: 'Identify, report susceptibility and telephone the growth', correct: true, feedback: 'Right: a catalase-negative beta-hemolytic chain organism in a neonate is identified, reported and called, with the limits of a treated CSF culture made explicit.' },
          { text: 'Report as contaminant because only one bottle grew', feedback: 'Chains from a febrile neonate with a short time to positivity are not treated as contamination.' },
          { text: 'Hold the result until the second bottle signals', feedback: 'Delaying a neonatal bacteraemia report costs hours of targeted therapy for no diagnostic gain.' },
          { text: 'Report Enterococcus and add high-level gentamicin screening', feedback: 'Beta-hemolysis and the colony description point away from enterococci; identification must come before added testing.' },
        ],
      },
    ],
    takeaway: 'The smear names a pattern and a quantity, not an organism, and its sensitivity has a floor set by how many organisms are present. In a neonate both of those statements belong in the telephone call.',
    src: ['st-lascolea1984', 'st-wslh-gram2021', 'st-tunkel2004'],
  },
  {
    id: 'case-gram-2',
    topic: 'gram',
    title: 'A diabetic foot ulcer and a smear that reads wrong',
    setting: 'A 61-year-old with type 2 diabetes has a 3 cm plantar ulcer probing to bone. Deep tissue is taken in theatre after debridement. The first Gram stain is reported as "Gram-negative cocci in clusters, many".',
    steps: [
      {
        prompt: 'Gram-negative cocci in clusters is a morphologically improbable report. What is the first thing to check?',
        data: [
          { label: 'Specimen', value: 'deep tissue, intra-operative' },
          { label: 'Reported morphology', value: 'Gram-negative cocci in clusters' },
        ],
        choices: [
          { text: 'Whether the smear was over-decolorized, making staphylococci read pink', correct: true, feedback: 'Right. Clusters of cocci are a staphylococcal pattern; a Gram-negative reading in that arrangement is an over-decolorization artefact until proved otherwise.' },
          { text: 'Whether the patient could be carrying an unusual Neisseria species in the wound', feedback: 'Neisseria are diplococci with flattened sides, not clusters, and are not plantar wound organisms.' },
          { text: 'Whether the tissue was collected into formalin', feedback: 'Formalin would stop culture entirely, but it does not reverse a Gram reaction.' },
        ],
      },
      {
        prompt: 'The repeat smear, made thinner and decolorized until the runoff was clear, shows purple cocci in clusters plus a second population of purple rods in palisades, with moderate neutrophils and rare squamous cells. How is this reported?',
        data: [
          { label: 'Neutrophils', value: 'moderate' },
          { label: 'Squamous cells', value: 'rare' },
          { label: 'Morphotypes', value: 'two' },
        ],
        choices: [
          { text: 'Both morphotypes, in clusters and in palisades, with the cell description', correct: true, feedback: 'Correct. Both morphotypes and the host cells are reported; two morphotypes in deep tissue change what the plates must cover.' },
          { text: 'Gram-positive cocci in clusters only, since the rods are skin flora and can be omitted', feedback: 'Diphtheroid morphotypes are common skin flora, but this is deep intra-operative tissue with rare squamous cells, so they are reported rather than deleted.' },
          { text: 'Mixed Gram-positive flora, quantity not assessable', feedback: 'The morphotypes are distinguishable and quantifiable; "mixed flora" throws away what the surgeon needs.' },
          { text: 'Staphylococcus aureus and Corynebacterium species', feedback: 'Naming genera from a smear is the error this topic exists to prevent.' },
        ],
      },
      {
        prompt: 'At 24 h the plates grow golden beta-hemolytic catalase-positive colonies, plus scanty small dry white colonies. The surgeon asks whether to cover the second organism. What does the smear contribute?',
        data: [
          { label: 'Colony 1', value: 'golden, beta-hemolytic, catalase positive' },
          { label: 'Colony 2', value: 'small, dry, white, scanty' },
        ],
        choices: [
          { text: 'The smear showed the rods in moderate numbers alongside neutrophils', correct: true, feedback: 'Right: smear quantity and the inflammatory response are what separate a real second organism from plate contamination.' },
          { text: 'The smear cannot help here, since only a quantitative culture can answer this', feedback: 'Quantitative culture is not done on tissue in most laboratories, and the smear is the available evidence of what was in the specimen.' },
          { text: 'Scanty growth always means contamination regardless of smear', feedback: 'Scanty growth of an organism abundant on smear suggests a fastidious or partly treated organism, not contamination.' },
          { text: 'The smear argues against coverage because cocci outnumbered rods', feedback: 'Relative numbers alone do not exclude a second pathogen in deep tissue with a neutrophil response.' },
        ],
      },
      {
        prompt: 'The laboratory director asks how to stop the original error recurring. Which change addresses the mechanism?',
        choices: [
          { text: 'Add a control slide to each run and flag improbable reaction-arrangement pairs', correct: true, feedback: 'Right: a control slide detects reagent and timing drift, and a flag rule catches the improbable pair before release.' },
          { text: 'Lengthen decolorization so all slides are treated identically', feedback: 'Longer decolorization makes exactly this error more frequent; the step cannot be standardised by clock time.' },
          { text: 'Switch all smears to heat fixation', feedback: 'Fixation method is not the cause of a false Gram-negative reading.' },
          { text: 'Report every wound smear as mixed flora so that reaction errors cannot be released', feedback: 'Withholding the Gram reaction removes the clinical value of the smear instead of fixing the method.' },
        ],
      },
    ],
    takeaway: 'An improbable reaction-arrangement pair is a method alarm, not a microbiological discovery. Quantity and the host-cell picture on the smear are what let a surgeon treat or ignore a second organism.',
    src: ['st-wslh-gram2021', 'st-beveridge2001'],
  },
);

/* ───────────────── 2. Acid-fast and special stains ───────────────── */

topics.push({
  id: 'afb-special',
  name: 'Acid-fast and special stains',
  short: 'AFB/special',
  pillar: 'stains',
  hue: 285,
  icon: 'Microscope',
  oneLiner: 'When the Gram stain shows nothing, the right second stain is a diagnosis; the wrong one is a lost week.',
  bigIdeas: [
    'Acid fastness is a wall property, not a colour preference: mycolic acid holds carbol fuchsin against an acid decolorizer. Change the strength of that acid and you change which organisms stay red.',
    'Fluorochrome and carbol fuchsin look at the same slide at different magnifications, so they have different grading scales. Quoting a grade without the magnification is meaningless.',
    'A smear needs 10^4 to 10^5 bacilli per millilitre. A molecular test detects 15.6 CFU/mL. The gap between those two numbers is why a smear-negative patient can still have tuberculosis.',
    'A positive acid-fast smear says acid-fast bacilli, not Mycobacterium tuberculosis. A negative one says the load was below threshold, not that the patient is uninfected.',
    'Special stains are chosen by what the organism is made of: chitin takes calcofluor, capsule takes mucicarmine, fungal wall polysaccharide takes silver, intracellular parasites take Giemsa.',
    'Every stain buys speed and pays in sensitivity. Say what the stain cannot exclude in the same breath as what it showed.',
  ],
  tools: ['afb-reader', 'smear-limit', 'stain-picker', 'special-gallery'],
  traps: [
    'Reporting a fluorochrome grade from the carbol fuchsin scale. The two scales differ because the fields differ in area; a fluorochrome positive is confirmed on a carbol fuchsin stain.',
    'Treating "acid-fast bacilli seen" as "tuberculosis". Non-tuberculous mycobacteria give the same picture, and the species comes from a molecular test or culture.',
    'Using the mycobacterial decolorizer on a suspected Nocardia. The 3% HCl strips the partial acid fastness and the organism reads negative; 1% sulfuric acid for 2-3 min is the stain to ask for.',
    'Calling one or two bacilli on a slide a positive. Rare acid-fast bacilli are "of doubtful or no significance" and the smear is repeated.',
    'Collecting one early-morning sputum and calling the work-up done: at least three consecutive specimens at 8-24 h intervals, with at least one early morning, is the recommendation.',
    'Expecting Cryptosporidium to autofluoresce. Cyclospora does and Cryptosporidium does not, which is half of how the two are told apart.',
    'Ordering India ink instead of cryptococcal antigen. Antigen on cerebrospinal fluid is about 99.5% sensitive; India ink has been as low as 86%.',
    'Forgetting that a modified acid-fast stain on stool is a different reagent set from the mycobacterial one, with a 10% sulfuric acid-alcohol and no heating.',
  ],
  facts: [
    {
      title: 'Definitions you need before the reagents',
      body: '- Acid fastness: the ability of a cell to hold carbol fuchsin after an acid decolorizer, conferred by mycolic acid in the wall.\n- Partial or modified acid fastness: the cell holds the dye only against a weak acid. The aerobic actinomycetes behave this way.\n- Fluorochrome stain: a fluorescent dye (auramine-O, auramine-rhodamine) read on a fluorescence microscope, where organisms glow against a dark field.\n- Counterstain: here methylene blue for carbol fuchsin methods, potassium permanganate or thiazine for fluorochrome methods, and light green for silver stains.\n- Mounting fluid: the liquid a preparation is read through, such as calcofluor white for chitin-containing organisms.',
      src: ['st-kinyoun-afb', 'st-dpdx-stain', 'st-cmpt-afb'],
    },
    {
      title: 'Ziehl-Neelsen and Kinyoun: hot and cold',
      body: 'Both use carbol fuchsin as primary stain, an acid-alcohol decolorizer and methylene blue as counterstain. Ziehl-Neelsen heats the carbol fuchsin to drive dye through the waxy wall; Kinyoun raises the phenol concentration instead and stains cold, which is simpler and safer at the bench. Acid-fast bacilli read red against a blue background. The mycobacterial decolorizer is 3% HCl in alcohol.',
      src: ['st-kinyoun-afb', 'st-cmpt-afb'],
    },
    {
      title: 'Fluorochrome screening, and why it is read at low power',
      body: 'Auramine-based stains are read at 250x with a minimum of 30 fields examined, so each field covers far more smear than an oil field at 1000x and screening is much faster. A systematic review of 45 studies found fluorescence microscopy "more sensitive than conventional microscopy, and has similar specificity". Because the fluorescence signal is non-specific for artefact, a positive fluorochrome slide is conventionally confirmed with a carbol fuchsin stain before the species work-up.',
      src: ['st-cmpt-afb', 'st-steingart2006'],
    },
    {
      title: 'The CDC carbol fuchsin reporting scale (1000x)',
      body: '- 0 acid-fast bacilli: negative for AFB.\n- 1-2 per 300 fields: report the number seen; doubtful, repeat the smear.\n- 1-9 per 100 fields: 1+\n- 1-9 per 10 fields: 2+\n- 1-9 per field: 3+\n- More than 9 per field: 4+\nThe grade tracks infectiousness: "The greater the number, the more infectious the patient."',
      src: ['st-cmpt-afb', 'st-cdc-tbdx'],
    },
    {
      title: 'The WHO/IUATLD scale, and why it differs',
      body: 'WHO and the Union grade by "length" of smear, where one length read at 1000x is about 100 high-power fields:\n- 0 per length: no AFB.\n- 1-9 per length: report the exact number (scanty).\n- 10-99 per length: 1+\n- 1-10 per field in at least 50 fields: 2+\n- More than 10 per field in at least 20 fields: 3+\nThe scales are not interchangeable with the CDC table, so a grade must always carry the scale and the magnification it came from.',
      src: ['st-msf-tb'],
      varies: true,
    },
    {
      title: 'The WHO/IUATLD fluorescence scale (200-250x)',
      body: 'One length at 200-250x is about 300 fields:\n- 0 per length: no AFB.\n- 1-29 per length: report the exact number (scanty).\n- 30-299 per length: 1+\n- 10-100 per field on average: 2+\n- More than 100 per field: 3+\nNote that the same slide can be 1+ on one scale and scanty on another; the laboratory states which scale it uses.',
      src: ['st-msf-tb'],
      varies: true,
    },
    {
      title: 'What a smear can and cannot detect',
      body: 'The detection threshold for acid-fast bacilli in sputum "under optimal conditions is between 10^4 and 10^5 bacilli per ml". A single smear has 22-43% sensitivity against culture, rising to about 60% under optimal conditions; in a Bangladeshi series direct smear reached 70.5% and concentrated smear 82.9%. That is the entire explanation for smear-negative, culture-positive tuberculosis.',
      src: ['st-uddin2013'],
    },
    {
      title: 'Where molecular testing sits on the same axis',
      body: 'Xpert MTB/RIF Ultra has a measured limit of detection of 15.6 CFU/mL of sputum, against 112.6 CFU/mL for the original Xpert: roughly three log10 below the smear threshold. Molecular testing returns a result in hours, but CDC is explicit that these assays "do not replace the need for AFB smear, culture, growth-based drug susceptibility testing, and genotyping". WHO updated its consolidated tuberculosis diagnosis guidance on 17 April 2025, adding two new classes of technology for initial detection of tuberculosis and rifampicin resistance.',
      src: ['st-chakravorty2017', 'st-cdc-tbdx', 'st-who-tbdx2025'],
      updated: 'Updated 2025',
    },
    {
      title: 'Specimens, and what the report must say',
      body: '- Collection: "at least three consecutive sputum specimens", "each collected in 8 to 24-hour intervals (at least one collected early in the morning)".\n- A positive smear does not identify the organism: "The AFB in a smear may be organisms other than M. tuberculosis."\n- A negative smear does not exclude disease: "Negative smears do not exclude TB disease."\n- Rare bacilli are "of doubtful or no significance" and prompt a repeat rather than a positive report.\n- In young children, expectorated sputum is often unobtainable and gastric aspirate or induced sputum is used, with a lower bacillary load and so a lower smear yield.',
      src: ['st-cdc-tbdx', 'st-cdc-mycomanual'],
    },
    {
      title: 'The partially acid-fast stain: a different acid',
      body: 'For aerobic actinomycetes the modified Kinyoun method "uses a weaker decolorizer (1% H2SO4) than does the mycobacterial stain (3% HCl)", applied for 2-3 min, with carbol fuchsin and a methylene blue counterstain. It separates partially acid-fast Nocardia, Gordonia, Rhodococcus and Tsukamurella from acid-fast-negative Streptomyces and from fully acid-fast Mycobacterium. The reading is deliberately cautious: "cells that stain purple or light pink may or may not be truly acid-fast", and frequently only the beads along a filament are positive.',
      src: ['st-kinyoun-afb'],
    },
    {
      title: 'Stool coccidia: two stains, two acids',
      body: '- CDC modified acid-fast for stool uses an acid alcohol of "10 ml Sulfuric Acid + 90 ml Absolute ethanol", needs no heating, and shows Cryptosporidium pinkish-red on a green background.\n- Modified safranin, hot method, decolorized with 3 mL HCl in 97 mL methanol, stains Cyclospora reddish-orange and is more uniform than the cold modified acid-fast method.\n- Size and fluorescence separate the species: Cryptosporidium parvum and hominis oocysts are about 4-6 micrometres and do not autofluoresce; Cyclospora cayetanensis oocysts are about 8-10 micrometres, are "variably acid fast", and autofluoresce with a UV filter set at 330-365 nm or 450-490 nm.',
      src: ['st-dpdx-stain', 'st-cdc-cyclo'],
    },
    {
      title: 'Microsporidia and the chromotrope stains',
      body: 'The chromotrope (modified trichrome) stain was developed from trichrome components to separate microsporidian spores from fecal debris: "Microsporidia spore walls stain pinkish-red and measure about 1 micrometre", decolorized with acidified 90% ethanol rather than any sulfuric acid. The quick-hot Gram-chromotrope variant shows spores as dark violet ovoids on a pale green background and also works on tissue sections. Calcofluor white screens the same organisms, which fluoresce brilliant blue-white on a black background, but it is "a screening tool, not for species identification".',
      src: ['st-dpdx-stain'],
    },
    {
      title: 'Trichrome, and what else turns up on it',
      body: 'Wheatley trichrome is the routine permanent stain for intestinal protozoa: trophozoite cytoplasm blue-green, cysts slightly more purple, and nuclei, chromatoid bodies, red cells, bacteria and Charcot-Leyden crystals red, all on a green background. Human cells, yeasts and artefacts are visible on the same slide, which is why a trichrome report comments on them rather than ignoring them.',
      src: ['st-dpdx-stain'],
    },
    {
      title: 'Tissue and capsule stains, and the antigen test that replaced one',
      body: '- Gomori methenamine silver shows fungal walls, including Histoplasma capsulatum and Pneumocystis, by reducing silver to visible metal, with light green as counterstain.\n- Mucicarmine demonstrates the Cryptococcus capsule.\n- Warthin-Starry silver shows Helicobacter pylori "and many varied microorganisms, not just H. Pylori", which is why it is reached for when an organism will not Gram stain.\n- Fite-Faraco is the preferred stain for Mycobacterium leprae.\n- India ink on cerebrospinal fluid is a negative stain for the cryptococcal capsule, but its sensitivity has been "as low as 86%", whereas cryptococcal antigen lateral flow on cerebrospinal fluid pools at 99.5% sensitivity and 99.5% specificity in adults with HIV. Antigen, not ink, is the test to order.',
      src: ['st-leica-stains', 'st-temfack2020'],
    },
  ],
});

questions.push(
  {
    id: 'afb-special-1',
    topic: 'afb-special',
    stem: 'A respiratory specimen is screened by auramine-O at 250x and 40 bacilli are counted in one length of smear. The technologist wants to report the grade. What is required first?',
    choices: [
      'Nothing: 40 bacilli is 2+ on every scale',
      'The grading scale and magnification the count belongs to',
      'A repeat count at 1000x on the same fluorochrome slide',
      'A second specimen before any grade is issued',
    ],
    answer: 1,
    why: 'Grades are scale-specific: on the WHO fluorescence scale 30-299 bacilli per length is 1+, while the carbol fuchsin scales count per 10 or per 100 fields at 1000x, so the number alone is uninterpretable without the scale and magnification. Reading a fluorochrome slide at 1000x defeats the point of low-power screening and is not how the scale is defined. A second specimen is part of the diagnostic work-up but has nothing to do with grading this slide.',
    src: ['st-msf-tb', 'st-cmpt-afb'],
  },
  {
    id: 'afb-special-2',
    topic: 'afb-special',
    stem: 'A sputum acid-fast smear is negative and Xpert MTB/RIF Ultra is positive. Which single fact best explains the combination?',
    choices: [
      'The molecular assay cross-reacts with non-tuberculous mycobacteria',
      'Fluorochrome stains lose sensitivity in treated patients',
      'Smear needs 10^4-10^5 bacilli/mL while Ultra detects 15.6 CFU/mL',
      'The smear was over-decolorized with 1% sulfuric acid',
      'Concentration of the specimen reduces smear sensitivity',
    ],
    answer: 2,
    why: 'The measured limit of detection of Ultra is 15.6 CFU/mL of sputum, roughly three log10 below the 10^4-10^5 bacilli/mL a smear needs, so paucibacillary disease is routinely molecular-positive and smear-negative. Cross-reaction is not the explanation: Ultra targets M. tuberculosis complex sequences. Concentration raises smear sensitivity rather than lowering it, and the 1% sulfuric acid decolorizer belongs to the actinomycete stain, not the mycobacterial one.',
    src: ['st-chakravorty2017', 'st-uddin2013'],
  },
  {
    id: 'afb-special-3',
    topic: 'afb-special',
    stem: 'A lung abscess aspirate from a transplant recipient shows branching, beaded Gram-positive filaments. The routine acid-fast stain with 3% HCl decolorizer is negative. What should be requested?',
    choices: [
      'A modified acid-fast stain decolorized with 1% sulfuric acid',
      'A repeat Ziehl-Neelsen with longer heating of carbol fuchsin',
      'An auramine-O fluorochrome stain at 250x',
      'A Gomori methenamine silver stain on the aspirate',
    ],
    answer: 0,
    why: 'Nocardia and the other aerobic actinomycetes are only partially acid fast and lose the dye to the strong mycobacterial decolorizer, so the stain to ask for uses 1% aqueous sulfuric acid for 2-3 min. More heating will not rescue a stain whose decolorizer is too strong, and auramine methods carry the same mycobacterial decolorization problem. Silver stains will show the filaments but will not answer the acid-fastness question that separates Nocardia from Actinomyces and Streptomyces.',
    src: ['st-kinyoun-afb'],
  },
  {
    id: 'afb-special-4',
    topic: 'afb-special',
    stem: 'Stool from a traveller with watery diarrhoea shows round structures about 9 micrometres across that stain patchily on modified acid-fast and glow under a UV filter set at 365 nm. Which organism is this?',
    choices: [
      'Cryptosporidium hominis',
      'Cystoisospora belli',
      'Cyclospora cayetanensis',
      'Enterocytozoon bieneusi',
    ],
    answer: 2,
    why: 'Cyclospora oocysts are about 8-10 micrometres, are variably acid fast so that one field shows unstained and deep red forms together, and autofluoresce under a 330-365 nm or 450-490 nm filter. Cryptosporidium oocysts are about 4-6 micrometres and explicitly do not autofluoresce. Cystoisospora oocysts are much larger and ellipsoidal, and microsporidian spores are about 1 micrometre and need a chromotrope or calcofluor method.',
    src: ['st-cdc-cyclo', 'st-dpdx-stain'],
  },
  {
    id: 'afb-special-5',
    topic: 'afb-special',
    stem: 'Which statement about a 3+ acid-fast smear is correct?',
    choices: [
      'It establishes Mycobacterium tuberculosis and so justifies reporting to species level',
      'It reports acid-fast bacilli only, and a higher grade means more infectiousness',
      'It excludes non-tuberculous mycobacteria because of the organism load',
      'It makes culture unnecessary if a molecular test is also positive',
    ],
    answer: 1,
    why: 'CDC states plainly that "the AFB in a smear may be organisms other than M. tuberculosis", while the grade does carry meaning for transmission: "the greater the number, the more infectious the patient". A high load does not distinguish tuberculous from non-tuberculous mycobacteria. Culture stays necessary even beside a positive molecular test, because growth-based susceptibility testing and genotyping depend on it.',
    src: ['st-cdc-tbdx'],
  },
  {
    id: 'afb-special-6',
    topic: 'afb-special',
    stem: 'A clinician asks for India ink on the cerebrospinal fluid of an adult with HIV and headache. What is the better advice?',
    choices: [
      'India ink first, with antigen testing only if the ink is negative',
      'Both tests, since their sensitivities are equivalent',
      'Neither: culture alone is definitive for cryptococcal meningitis',
      'Cryptococcal antigen on CSF, which pools at about 99.5% sensitivity',
    ],
    answer: 3,
    why: 'Pooled sensitivity and specificity of the cryptococcal antigen lateral flow assay on cerebrospinal fluid are both about 99.5% in adults with HIV, while India ink sensitivity has been reported as low as 86%, so antigen is the test that changes management fastest. Using the weaker test first adds delay without adding information. Culture remains valuable but is slower, and the question is which test to send now.',
    src: ['st-temfack2020'],
  },
  {
    id: 'afb-special-7',
    topic: 'afb-special',
    stem: 'A technologist finds 2 acid-fast bacilli in 300 fields on a carbol fuchsin smear read at 1000x. How is this handled?',
    choices: [
      'Report the number seen and repeat the smear, as the finding is doubtful',
      'Report as 1+ and telephone the result to infection control',
      'Report as negative, since fewer than 10 bacilli in total falls below every published scale',
      'Report as 2+ because the fields were read at high power',
    ],
    answer: 0,
    why: 'On the CDC scale, 1-2 bacilli per 300 fields falls in the band where the number seen is reported and the smear repeated, and the CDC manual calls the detection of only rare acid-fast bacilli "of doubtful or no significance". Calling it 1+ would require 1-9 per 100 fields and would over-state infectiousness. Reporting it as plainly negative discards a real observation, and 2+ requires 1-9 bacilli per 10 fields.',
    src: ['st-cmpt-afb', 'st-cdc-mycomanual'],
  },
  {
    id: 'afb-special-8',
    topic: 'afb-special',
    stem: 'Which stain-and-target pairing is correct?',
    choices: [
      'Mucicarmine for the Cryptococcus capsule in tissue',
      'Calcofluor white for species identification of microsporidia',
      'Fite-Faraco for Helicobacter pylori in gastric biopsy',
      'Gomori methenamine silver for intracellular Plasmodium',
      'Wheatley trichrome for mycobacteria in stool',
    ],
    answer: 0,
    why: 'Mucicarmine demonstrates the capsule of Cryptococcus, which is its classic histological use. Calcofluor white is explicitly a screening tool and not an identification method, and Fite-Faraco is the preferred stain for Mycobacterium leprae rather than for H. pylori, which is shown by Warthin-Starry or Giemsa. Silver stains show fungal walls and Pneumocystis rather than blood parasites, and trichrome is for intestinal protozoa, not acid-fast organisms.',
    src: ['st-leica-stains', 'st-dpdx-stain'],
  },
  {
    id: 'afb-special-9',
    topic: 'afb-special',
    stem: 'A 3-year-old with a household tuberculosis contact cannot expectorate. Three gastric aspirates are smear-negative. How should the laboratory frame the report?',
    choices: [
      'Smear-negative gastric aspirates exclude pulmonary tuberculosis in young children',
      'Paediatric disease is paucibacillary, so a negative smear does not exclude it',
      'A fourth aspirate should be requested before any molecular test is run',
      'Gastric aspirate is unsuitable for acid-fast examination and should be rejected',
    ],
    answer: 1,
    why: 'Negative smears "do not exclude TB disease", and young children carry low bacillary loads so a smear whose threshold is 10^4-10^5 bacilli/mL is expected to be negative; culture and a molecular assay carry the diagnosis. Requesting a fourth aspirate ahead of a molecular test delays a result that needs hours rather than weeks. Gastric aspirate is an accepted specimen when sputum cannot be produced, so rejection would be wrong.',
    src: ['st-cdc-tbdx', 'st-uddin2013'],
  },
);

flashcards.push(
  { id: 'fc-afb-special-1', topic: 'afb-special', front: 'Acid fastness', back: 'The ability of a cell to hold carbol fuchsin against an acid decolorizer, conferred by mycolic acid in the wall.' },
  { id: 'fc-afb-special-2', topic: 'afb-special', front: 'Ziehl-Neelsen versus Kinyoun', back: 'Same carbol fuchsin, acid-alcohol and methylene blue. Ziehl-Neelsen heats the primary stain; Kinyoun raises phenol and stains cold.' },
  { id: 'fc-afb-special-3', topic: 'afb-special', front: 'Decolorizer strength: mycobacteria versus aerobic actinomycetes', back: 'Mycobacteria 3% HCl in alcohol. Nocardia and relatives 1% aqueous sulfuric acid for 2-3 min, which is what makes them "partially" acid fast.' },
  { id: 'fc-afb-special-4', topic: 'afb-special', front: 'At what magnification is a fluorochrome smear read, and how many fields?', back: '250x, with a minimum of 30 fields examined. More sensitive than conventional microscopy with similar specificity.' },
  { id: 'fc-afb-special-5', topic: 'afb-special', front: 'CDC carbol fuchsin scale at 1000x', back: '1-2/300 fields report the number (doubtful); 1-9/100 fields 1+; 1-9/10 fields 2+; 1-9/field 3+; more than 9/field 4+.' },
  { id: 'fc-afb-special-6', topic: 'afb-special', front: 'WHO/IUATLD Ziehl-Neelsen scale', back: 'Per length (about 100 fields at 1000x): 1-9 scanty, report the number; 10-99 is 1+; 1-10 per field in 50 fields is 2+; more than 10 per field in 20 fields is 3+.' },
  { id: 'fc-afb-special-7', topic: 'afb-special', front: 'Detection threshold of an acid-fast smear', back: '10^4 to 10^5 bacilli per mL of sputum under optimal conditions. A single smear is 22-43% sensitive against culture, up to about 60% at best.' },
  { id: 'fc-afb-special-8', topic: 'afb-special', front: 'Xpert MTB/RIF Ultra limit of detection', back: '15.6 CFU/mL of sputum, against 112.6 CFU/mL for the original Xpert: about three log10 below the smear threshold.' },
  { id: 'fc-afb-special-9', topic: 'afb-special', front: 'How many sputum specimens for AFB, and when?', back: 'At least three consecutive specimens at 8-24 h intervals, with at least one collected early in the morning.' },
  { id: 'fc-afb-special-10', topic: 'afb-special', front: 'Cryptosporidium versus Cyclospora on stool stains', back: 'Cryptosporidium 4-6 micrometres, pinkish-red, no autofluorescence. Cyclospora 8-10 micrometres, variably acid fast, autofluoresces at 330-365 or 450-490 nm.' },
  { id: 'fc-afb-special-11', topic: 'afb-special', front: 'Which stains show microsporidia?', back: 'Chromotrope (modified trichrome): pinkish-red spore walls about 1 micrometre. Quick-hot Gram-chromotrope: dark violet ovoids. Calcofluor white: brilliant blue-white, screening only.' },
  { id: 'fc-afb-special-12', topic: 'afb-special', front: 'India ink or cryptococcal antigen on CSF?', back: 'Antigen. CSF lateral flow pools at about 99.5% sensitivity and 99.5% specificity; India ink has been as low as 86%.' },
);

cases.push(
  {
    id: 'case-afb-special-1',
    topic: 'afb-special',
    title: 'A 3-year-old, a coughing grandfather, and three negative smears',
    setting: 'A 3-year-old with 5 weeks of cough and weight loss is admitted. The grandfather living in the house has smear-positive pulmonary tuberculosis. The child cannot expectorate, so three early-morning gastric aspirates are collected on consecutive days.',
    steps: [
      {
        prompt: 'The first aspirate reaches the laboratory at 15:00, six hours after collection, unneutralised. What limits this specimen?',
        data: [
          { label: 'Age', value: '3 years' },
          { label: 'Specimen', value: 'gastric aspirate' },
          { label: 'Transport delay', value: '6 h' },
        ],
        choices: [
          { text: 'Gastric acid damages mycobacteria, so a delayed aspirate lowers culture yield', correct: true, feedback: 'Right. The smear can still be read, but viability for culture falls, which is why these specimens are neutralised and transported promptly.' },
          { text: 'Nothing: mycobacteria are acid fast, so hours in gastric acid are irrelevant to them', feedback: 'Acid fastness is a staining property of the wall, not resistance to gastric acid over hours.' },
          { text: 'The specimen must be rejected outright', feedback: 'It is still worth staining and culturing, with the delay noted; rejection would waste an invasive paediatric collection.' },
        ],
      },
      {
        prompt: 'All three aspirates are smear-negative on auramine-O at 250x. How should that be interpreted?',
        data: [
          { label: 'Fluorochrome smears', value: '3 of 3 negative' },
          { label: 'Smear threshold', value: '10^4-10^5 bacilli/mL' },
        ],
        choices: [
          { text: 'Expected: paediatric disease is paucibacillary and sits below the smear threshold', correct: true, feedback: 'Correct. A negative smear here is a statement about load, not about infection.' },
          { text: 'Tuberculosis is excluded, so the contact investigation around the household can close', feedback: 'CDC is explicit that negative smears do not exclude tuberculosis disease.' },
          { text: 'The fluorochrome stain failed, since the contact is smear-positive', feedback: 'Infectiousness of the source case does not set the child\'s bacillary load; controls, not inference, judge a stain.' },
          { text: 'Switch to Ziehl-Neelsen, which is more sensitive than auramine', feedback: 'Fluorescence microscopy is the more sensitive method, with similar specificity.' },
        ],
      },
      {
        prompt: 'Which test should be run next on the stored aspirate sediment?',
        choices: [
          { text: 'A rapid molecular assay, whose limit of detection is about 15.6 CFU/mL', correct: true, feedback: 'Right: roughly three log10 below the smear threshold, and reported in hours rather than weeks.' },
          { text: 'A fourth gastric aspirate on another morning, before any molecular test is run', feedback: 'A fourth invasive specimen delays a result that the existing sediment can already give.' },
          { text: 'A modified acid-fast stain with 1% sulfuric acid', feedback: 'That stain is for aerobic actinomycetes; it does not help with a suspected mycobacterium.' },
          { text: 'Serology for tuberculosis infection', feedback: 'Antibody tests are not used for diagnosing active tuberculosis.' },
        ],
      },
      {
        prompt: 'The molecular assay detects M. tuberculosis complex with no rifampicin resistance. Culture is still incubating. What does the report say about culture?',
        data: [
          { label: 'Molecular result', value: 'MTB complex detected' },
          { label: 'Rifampicin resistance', value: 'not detected' },
        ],
        choices: [
          { text: 'Culture continues: it is needed for susceptibility testing and genotyping', correct: true, feedback: 'Exactly the CDC position: the assays "do not replace the need for AFB smear, culture, growth-based drug susceptibility testing, and genotyping".' },
          { text: 'Culture may be cancelled now that the species is known', feedback: 'That discards phenotypic susceptibility and strain typing for a paediatric case linked to a known source.' },
          { text: 'Culture should be repeated on a fresh specimen because the smear was negative', feedback: 'A negative smear is no reason to re-collect once a molecular result is in hand and culture is already set up.' },
          { text: 'Culture is only needed if the molecular test had shown resistance', feedback: 'Phenotypic testing matters whatever the molecular resistance result, and so does genotyping for the contact investigation.' },
        ],
      },
      {
        prompt: 'The ward asks whether this child needs an airborne-infection isolation room on smear grounds alone.',
        choices: [
          { text: 'Report the grade and its meaning, and leave placement to infection control', correct: true, feedback: 'Right: the laboratory supplies the grade and its meaning; the placement decision belongs to the clinical and infection-control team.' },
          { text: 'The laboratory should state that no isolation is required', feedback: 'Isolation decisions weigh more than smear grade, and that call is not the bench\'s to make.' },
          { text: 'A positive molecular test overrides smear grade and mandates isolation', feedback: 'A molecular result establishes the organism but does not by itself set the transmission risk the grade describes.' },
          { text: 'The smears should be regraded on the carbol fuchsin scale to settle the question', feedback: 'Regrading a negative smear on another scale changes nothing; negative is negative on both.' },
        ],
      },
    ],
    takeaway: 'In a small child the smear is expected to be negative. The laboratory\'s job is to say why - a load below 10^4 bacilli/mL - and to move the diagnosis onto a molecular test while culture runs for susceptibility and typing.',
    src: ['st-cdc-tbdx', 'st-uddin2013', 'st-chakravorty2017', 'st-cmpt-afb'],
  },
  {
    id: 'case-afb-special-2',
    topic: 'afb-special',
    title: 'Branching filaments after a kidney transplant',
    setting: 'A 54-year-old kidney transplant recipient on tacrolimus and prednisolone has a cavitating right upper lobe lesion. A computed-tomography-guided aspirate is sent for Gram stain, acid-fast stain, fungal stain and culture.',
    steps: [
      {
        prompt: 'The Gram stain shows thin, branching, beaded Gram-positive filaments with abundant neutrophils. Which two organisms head the differential, and what distinguishes them on a stain?',
        data: [
          { label: 'Neutrophils', value: 'many' },
          { label: 'Morphology', value: 'branching beaded filaments' },
        ],
        choices: [
          { text: 'Nocardia and Actinomyces: a modified acid-fast stain separates them', correct: true, feedback: 'Right. Nocardia is partially acid fast with a weak-acid decolorizer; Actinomyces is not acid fast at all.' },
          { text: 'Mycobacterium and Candida: a fluorochrome stain separates them', feedback: 'Neither matches branching Gram-positive filaments with this appearance.' },
          { text: 'Streptomyces and Aspergillus, which a methenamine silver stain separates', feedback: 'Aspergillus is a mould with septate hyphae far wider than these filaments, and Streptomyces is a rare clinical isolate.' },
        ],
      },
      {
        prompt: 'The routine acid-fast stain, decolorized with 3% HCl, is reported negative. What do you do?',
        data: [
          { label: 'AFB stain decolorizer', value: '3% HCl' },
          { label: 'Result', value: 'negative' },
        ],
        choices: [
          { text: 'Request the modified stain with 1% sulfuric acid for 2-3 min', correct: true, feedback: 'Correct. The strong mycobacterial decolorizer strips partial acid fastness, so a negative result here does not exclude Nocardia.' },
          { text: 'Accept the negative and report Actinomyces morphology', feedback: 'That converts a method limitation into a wrong identification.' },
          { text: 'Repeat the same stain on a thicker smear', feedback: 'A thicker smear does not change the decolorizer strength that caused the problem.' },
          { text: 'Add a Gomori methenamine silver stain to settle acid fastness', feedback: 'Silver shows the filaments but says nothing about acid fastness.' },
        ],
      },
      {
        prompt: 'The modified stain shows red beads along otherwise blue filaments. How is this read and reported?',
        data: [
          { label: 'Modified AFB', value: 'beads red, filaments blue' },
        ],
        choices: [
          { text: 'Partially acid-fast branching filaments: an aerobic actinomycete', correct: true, feedback: 'Right: "frequently only the beads are acid-fast positive", and that is exactly how partial acid fastness is reported.' },
          { text: 'Negative, because most of the filament is blue', feedback: 'Partial acid fastness is a mixed picture by definition; requiring uniform red would miss every Nocardia.' },
          { text: 'Fully acid-fast bacilli, so report as mycobacteria', feedback: 'The weak decolorizer used means the result cannot be equated with mycobacterial acid fastness.' },
          { text: 'Uninterpretable, so the stain must be repeated with the 3% HCl decolorizer', feedback: 'Repeating with the strong acid returns to the stain that already gave a falsely negative answer.' },
        ],
      },
      {
        prompt: 'The clinician asks what else the laboratory should be doing while culture runs, given the host.',
        data: [
          { label: 'Immunosuppression', value: 'tacrolimus, prednisolone' },
          { label: 'Imaging', value: 'cavitating upper lobe lesion' },
        ],
        choices: [
          { text: 'Hold cultures for slow growers and add fungal and mycobacterial cultures', correct: true, feedback: 'Right: the differential in profound immunosuppression is not exclusive, and the incubation conditions decide what is recovered.' },
          { text: 'Nothing further: the stain has answered the question', feedback: 'A stain narrows the differential but neither identifies the species nor excludes a second organism.' },
          { text: 'Report the stain and discard the remaining material to avoid contamination', feedback: 'Discarding a computed-tomography-guided aspirate removes the only material available for further testing.' },
          { text: 'Send the aspirate for cryptococcal antigen instead of culture', feedback: 'Antigen is valuable for cryptococcal disease but is not a substitute for culture of a branching filamentous organism.' },
        ],
      },
    ],
    takeaway: 'Acid fastness is not one test: the strength of the decolorizer chooses which organisms stay red. When branching filaments are seen, the stain that is ordered next decides whether Nocardia is found or missed.',
    src: ['st-kinyoun-afb', 'st-cdc-tbdx'],
  },
);

/* ───────────────── 3. Reading a direct smear ───────────────── */

topics.push({
  id: 'direct-exam',
  name: 'Reading a direct smear',
  short: 'Direct smear',
  pillar: 'stains',
  hue: 265,
  icon: 'ScanSearch',
  oneLiner: 'The host cells say whether the specimen is worth culturing; the organisms say what to cover tonight.',
  bigIdeas: [
    'Read the cells before the bacteria. Neutrophils mean inflammation at the site, squamous cells mean the swab or the sputum crossed a colonised surface.',
    'Specimen quality scores exist to stop a laboratory culturing saliva. A Bartlett Q score below 1 means the culture result would describe the mouth, not the lung.',
    'Smear sensitivity is a function of organism load, and the numbers are known: 25% below 10^3 CFU/mL, 60% from 10^3 to 10^5, 97% above 10^5 in cerebrospinal fluid.',
    'An intracellular organism is worth more than an extracellular one of the same morphology: it places the organism inside the inflammatory response rather than beside it.',
    'Morphotype counting turns a vaginal smear into a reproducible number. Nugent scored only the morphotypes that two laboratories could agree on.',
    'When smear and culture disagree, the disagreement is the finding: name which of the four mechanisms explains it and what to do next.',
  ],
  tools: ['smear-grader', 'csf-smear', 'nugent-lab', 'smear-vs-culture'],
  traps: [
    'Culturing a specimen the smear already condemned. More than 10 squamous cells per low-power field means the result will describe oral flora.',
    'Quoting a BAL or brush threshold without the specimen: protected brush is 10^3 CFU/mL and bronchoalveolar lavage is 10^4 CFU/mL, and an endotracheal aspirate has no numeric cut-off in the IDSA/ATS guideline.',
    'Treating a negative cerebrospinal fluid Gram stain as a negative result rather than as a load-limited one.',
    'Using a cervical, pharyngeal or rectal Gram stain to look for gonococci: CDC calls it insensitive and does not recommend it.',
    'Scoring Gram-positive cocci into a Nugent total. Nugent deliberately excluded them, because two centres could not agree on them (r = 0.23).',
    'Reading clue cells as needing 20% of epithelial cells: the current CDC criteria define clue cells without a percentage.',
    'Reporting "no organisms seen" on a cytospin preparation as though a non-concentrated smear had been read; concentration changes the threshold.',
    'Assuming growth without organisms on smear means contamination. Below the smear threshold a true pathogen is invisible.',
  ],
  facts: [
    {
      title: 'The words on the request form',
      body: '- Direct examination: microscopy of the specimen itself, before any growth, reported within the hour.\n- Intracellular organism: an organism inside a neutrophil or monocyte, which places it inside the host response rather than next to it.\n- Specimen quality score: a count of host cells used to accept, reject or qualify the specimen, such as the Bartlett Q score.\n- Wet mount: unstained, unfixed material read for motility, cysts, larvae, hyphae, clue cells or crystals.\n- Cytospin: centrifugation of a low-cellularity fluid onto a small area of slide, concentrating both cells and organisms before staining.',
      src: ['st-nair2002', 'st-dpdx-stain', 'st-tunkel2004'],
    },
    {
      title: 'What the host cells tell you',
      body: '- Neutrophils: acute inflammation at the sampled site. Their number is reported separately from the organisms.\n- Squamous epithelial cells: the specimen passed over a colonised mucosal or skin surface, so any flora seen may be from there.\n- Mononuclear cells: a lymphocytic or chronic pattern, seen in viral, tuberculous and fungal processes.\n- Red cells: bleeding, a traumatic collection, or a haemorrhagic process.\n- Charcot-Leyden crystals: eosinophil breakdown product, stained red on a trichrome preparation, pointing to an eosinophilic or parasitic process.',
      src: ['st-martin1978', 'st-dpdx-stain'],
    },
    {
      title: 'Grading a sputum: the Bartlett Q score',
      body: 'Neutrophils score 0 to +3 and squamous epithelial cells score -3 to 0, both counted per low-power field with the 10x objective, and "a Q score of at least 1 is the standard cutoff for acceptance of a sample for culture". A negative total means squamous contamination outweighs the inflammatory response and the culture would report the mouth. The score is a gate on culturing, not a diagnosis.',
      src: ['st-nair2002'],
    },
    {
      title: 'Why a cell-count gate was needed at all',
      body: 'Martin and colleagues showed that when squamous epithelial cells numbered fewer than 10 per field, cultures grew only one to four bacterial species, while a rule based on 25 or more polymorphs alone rejected specimens that were in fact usable. A combined rule using both cell types salvaged specimens that a single-parameter rule discarded, which is the structure every modern grading scheme still follows.',
      src: ['st-martin1978'],
    },
    {
      title: 'Quantitative thresholds for lower respiratory specimens',
      body: 'The 2016 IDSA/ATS hospital-acquired and ventilator-associated pneumonia guideline uses "PSB with <10^3 colony-forming units [CFU]/mL, BAL with <10^4 CFU/mL" as the growth below which antibiotics are withheld or stopped. It suggests non-invasive sampling with semiquantitative culture and gives no numeric CFU/mL cut-off for endotracheal aspirate. The direct smear is what tells the unit, before any of those counts exist, whether the specimen was purulent and what morphotypes are present.',
      src: ['st-idsa-vap2016'],
      varies: true,
    },
    {
      title: 'Cerebrospinal fluid: the smear is load-limited',
      body: 'In 2031 consecutive paediatric cerebrospinal fluid specimens the proportion of positive smears "increased from 25% with less than or equal to 10^3 CFU/ml to 60% in the range of greater than 10^3 to 10^5 CFU/ml and to 97% at concentrations of greater than 10^5 CFU/ml". Cell count moves with bacterial concentration (P < 0.01), so a high neutrophil count makes a positive smear more likely but never guarantees it. Cytospin concentration is used precisely to push a low-load specimen over the threshold.',
      src: ['st-lascolea1984'],
    },
    {
      title: 'Cerebrospinal fluid: overall and organism-specific yield',
      body: 'The IDSA guideline puts Gram stain identification of the organism at 60-90% of patients with community-acquired bacterial meningitis, with "a specificity of at least 97%". Organism by organism: 90% for Streptococcus pneumoniae, 86% for Haemophilus influenzae, 75% for Neisseria meningitidis, 50% for aerobic Gram-negative bacilli, and about one third for Listeria monocytogenes. A negative smear is therefore most reassuring against pneumococcus and nearly worthless against Listeria.',
      src: ['st-tunkel2004'],
    },
    {
      title: 'What prior antibiotics do to a direct smear',
      body: 'Gram stain yield in cerebrospinal fluid "may be about 20% lower for patients who have received prior antimicrobial therapy". The same effect operates in any site: partially treated organisms are fewer, swollen, elongated or non-viable, so a smear can be negative, or positive while culture is sterile. The request form should carry the antibiotic history, and the report should name it when it matters.',
      src: ['st-tunkel2004'],
    },
    {
      title: 'Urine: what microscopy of the uncentrifuged specimen means',
      body: 'Finding at least two organisms uniformly distributed per oil-immersion field of an uncentrifuged urine gave sensitivity 96.0% and specificity 99.2% for significant bacteriuria, and one or more organisms per oil field "correlates with 90% of cases of significant bacteriuria", defined as 100 000 or more organisms per mL. Many epithelial cells instead suggest contamination. A dipstick detects leukocyte esterase and nitrite rather than organisms, so it cannot tell a Gram-positive coccus from an Enterobacterales, and nitrite-negative does not exclude infection by an organism that does not reduce nitrate.',
      src: ['st-cardoso1998'],
    },
    {
      title: 'Urine in young children',
      body: 'For febrile infants and children 2-24 months the AAP requires both "urinalysis results that suggest infection (pyuria or bacteriuria)" and "at least 50 000 colony-forming units per mL of a uropathogen" from a specimen "obtained by catheterization or suprapubic aspiration". The guideline sets no numeric white-cell cut-off. A bag specimen cannot satisfy the culture criterion, so a positive bag culture in this age group is a reason to re-collect rather than to treat.',
      src: ['st-aap-uti2011'],
    },
    {
      title: 'Genital specimens: where a Gram stain is diagnostic and where it is not',
      body: 'A urethral Gram stain showing polymorphonuclear leukocytes with intracellular Gram-negative diplococci is diagnostic in a symptomatic man, with specificity above 99% and sensitivity above 95%. A negative stain "should not be considered sufficient for ruling out infection among asymptomatic men". Gram stain of endocervical, pharyngeal and rectal specimens "is insensitive and is not recommended"; nucleic acid amplification is used there. Methylene blue or gentian violet smears perform similarly to the Gram stain as a point-of-care test.',
      src: ['st-cdc-gc'],
    },
    {
      title: 'The Nugent score: counting morphotypes, not species',
      body: 'Nugent, Krohn and Hillier built a 0-10 score as "a weighted combination of the following morphotypes: lactobacilli, Gardnerella vaginalis or bacteroides (small gram-variable rods or gram-negative rods), and curved gram-variable rods". Lactobacillus morphotypes score inversely (plenty of them lowers the score), the Gardnerella and Bacteroides morphotypes score directly, and curved Gram-variable rods are weighted most heavily per cell but contribute at most 2 points. Gram-positive cocci were deliberately left out because two centres agreed on them poorly (r = 0.23). The standardized score reached r = 0.82 between centres against 0.61 for the Spiegel criteria.',
      src: ['st-nugent1991'],
    },
    {
      title: 'Nugent bands and the Amsel criteria beside them',
      body: 'CDC reads the score as 0-3 Lactobacillus-predominant, 4-6 intermediate with emergence of Gardnerella, and 7-10 bacterial vaginosis, and calls vaginal Gram stain "the reference standard laboratory method for diagnosing BV". Clinically, Amsel requires "at least three of the following four symptoms or signs": homogeneous thin milk-like discharge coating the walls, clue cells on microscopy, vaginal fluid pH above 4.5, and a fishy odour before or after adding 10% KOH. The current CDC text defines clue cells with no percentage threshold, so the widely quoted 20% figure is not part of the criteria as written.',
      src: ['st-cdc-bv', 'st-amsel1983', 'st-nugent1991'],
      varies: true,
    },
    {
      title: 'When the smear and the culture disagree',
      body: '- Organisms seen, nothing grows: fastidious organism, strict anaerobe plated aerobically, prior antibiotics, or non-viable organisms in a treated or old specimen. Action: anaerobic and enriched media, extended incubation, molecular testing, and a comment on the report.\n- Growth, nothing seen on smear: the load was below the smear threshold, or the isolate is a contaminant from collection or plating. Action: weigh the host-cell picture and the specimen type, and repeat if it changes management.\n- Different morphotype grows from the one seen: overgrowth of a faster organism, or a mixed specimen read incompletely.\n- The disagreement itself belongs in the report; silently releasing the culture alone hides information the clinician needs.',
      src: ['st-nair2002', 'st-tunkel2004', 'st-idsa-vap2016'],
    },
    {
      title: 'What a direct smear changes within the hour',
      body: 'Before anything grows, a direct smear can tell the team: whether the specimen is worth culturing at all, whether there is an inflammatory response at the site, whether organisms are present and in what quantity, whether they are inside cells, how many morphotypes there are, and which further stain or molecular test is needed next. In cerebrospinal fluid it is also a critical result that is telephoned rather than filed, because therapy changes immediately.',
      src: ['st-tunkel2004', 'st-wslh-gram2021'],
    },
  ],
});

questions.push(
  {
    id: 'direct-exam-1',
    topic: 'direct-exam',
    stem: 'A sputum low-power field shows 22 squamous epithelial cells and 8 neutrophils per field. What should the laboratory do?',
    choices: [
      'Culture it, reporting the cell counts alongside',
      'Decline culture and request a fresh specimen, since the Q score is negative',
      'Culture it anaerobically to recover the true pathogen',
      'Report "mixed oral flora" after a full identification work-up',
    ],
    answer: 1,
    why: 'Squamous cells score negatively and neutrophils positively in the Bartlett Q score, and a total below 1 means contamination outweighs the inflammatory response, so the culture would describe the mouth. Culturing anyway and reporting the counts passes an uninterpretable result to the clinician. Anaerobic culture of an oral-contaminated specimen amplifies the problem, and running a full identification on oral flora spends bench time on a known answer.',
    src: ['st-nair2002', 'st-martin1978'],
  },
  {
    id: 'direct-exam-2',
    topic: 'direct-exam',
    stem: 'A ventilated patient has a bronchoalveolar lavage growing 5 x 10^3 CFU/mL of Klebsiella pneumoniae. Which statement matches the 2016 IDSA/ATS guideline?',
    choices: [
      'This is above the brush threshold, so it is diagnostic of pneumonia',
      'Endotracheal aspirate thresholds apply instead because the lavage was non-bronchoscopic',
      'A count this low rules out pneumonia whatever the smear showed',
      'Below the 10^4 CFU/mL lavage threshold, where the guideline supports stopping therapy',
    ],
    answer: 3,
    why: 'The guideline frames the decision as growth below 10^4 CFU/mL for lavage and below 10^3 CFU/mL for protected specimen brush, so 5 x 10^3 CFU/mL sits below the lavage threshold. The brush figure is a different, lower threshold and does not apply to a lavage specimen. The guideline does not give a numeric cut-off for endotracheal aspirate at all, and a sub-threshold count does not by itself rule out pneumonia in every clinical circumstance.',
    src: ['st-idsa-vap2016'],
  },
  {
    id: 'direct-exam-3',
    topic: 'direct-exam',
    stem: 'Which organism is a negative cerebrospinal fluid Gram stain least able to argue against?',
    choices: [
      'Listeria monocytogenes',
      'Streptococcus pneumoniae',
      'Haemophilus influenzae',
      'Neisseria meningitidis',
    ],
    answer: 0,
    why: 'Only about one third of Listeria meningitis cases have a positive Gram stain, so a negative smear barely lowers the probability. Pneumococcus is positive in about 90% and Haemophilus in 86%, so a negative smear is much more informative against those. Meningococcus sits at 75%, still well above Listeria.',
    src: ['st-tunkel2004'],
  },
  {
    id: 'direct-exam-4',
    topic: 'direct-exam',
    stem: 'A vaginal Gram stain is scored for bacterial vaginosis. Which morphotype is deliberately excluded from the Nugent total?',
    choices: [
      'Curved Gram-variable rods',
      'Small Gram-variable or Gram-negative rods',
      'Gram-positive cocci',
      'Large Gram-positive rods',
    ],
    answer: 2,
    why: 'Nugent and colleagues dropped Gram-positive cocci because intercentre agreement on them was poor (Spearman r = 0.23), and removing them maximised the reliability of the 0-10 score. Curved Gram-variable rods were kept and weighted most heavily because agreement on them was best at 0.85. The small Gram-variable or Gram-negative rods are the Gardnerella and Bacteroides morphotypes, and the large Gram-positive rods are the lactobacilli, both of which are scored.',
    src: ['st-nugent1991'],
  },
  {
    id: 'direct-exam-5',
    topic: 'direct-exam',
    stem: 'A patient has a homogeneous thin discharge, vaginal pH 5.0 and a positive whiff test, but no clue cells are seen. How does this read against the Amsel criteria?',
    choices: [
      'Not diagnostic, because clue cells are mandatory',
      'Not diagnostic, because four of four criteria are required',
      'Diagnostic only if the Nugent score is also 7 or more',
      'Not assessable without a clue-cell percentage',
      'Diagnostic, because three of the four criteria are met',
    ],
    answer: 4,
    why: 'CDC requires "at least three of the following four symptoms or signs", and discharge, pH above 4.5 and a positive whiff test are three of them, so the clinical diagnosis stands without clue cells. No single criterion is mandatory and all four are not required. The Nugent score is the reference laboratory method but is not needed to satisfy Amsel, and the current CDC text attaches no percentage to clue cells.',
    src: ['st-cdc-bv', 'st-amsel1983'],
  },
  {
    id: 'direct-exam-6',
    topic: 'direct-exam',
    stem: 'A deep wound smear shows many neutrophils and many Gram-negative rods, but 48 h of aerobic and anaerobic culture grows nothing. Which explanation should the report name first?',
    choices: [
      'Prior antibiotics or a fastidious organism, with extended incubation offered',
      'A reading error, since Gram-negative rods in this quantity always grow on routine media',
      'Contamination of the slide by stain reagents',
      'A laboratory mix-up requiring the specimen to be discarded',
    ],
    answer: 0,
    why: 'Organisms seen without growth is a recognised pattern with four mechanisms, and prior antibiotics and fastidious or strictly anaerobic organisms head the list, which is why extended incubation, enriched media and molecular testing are the right offers. Many Gram-negative rods do not grow on routine aerobic media, so the second option is wrong on fact. Stain reagent precipitate mimics Gram-positive cocci rather than rods, and discarding the specimen destroys the only material that could resolve the question.',
    src: ['st-nair2002', 'st-tunkel2004'],
  },
  {
    id: 'direct-exam-7',
    topic: 'direct-exam',
    stem: 'An uncentrifuged urine from an adult shows three organisms per oil-immersion field, uniformly distributed, with few epithelial cells. What does this predict?',
    choices: [
      'Contamination, because any organism seen on microscopy comes from the perineum',
      'Pyuria, which is what urine microscopy measures',
      'Significant bacteriuria, at about 96% sensitivity and 99% specificity',
      'Nothing, because only a dipstick can estimate bacterial load',
    ],
    answer: 2,
    why: 'At least two organisms uniformly distributed per oil field performed at 96.0% sensitivity and 99.2% specificity for significant bacteriuria, so three per field in a clean specimen predicts a positive quantitative culture. Uniform distribution with few epithelial cells argues against perineal contamination, which typically brings epithelial cells with it. Microscopy for organisms is a separate observation from the white-cell count, and a dipstick detects esterase and nitrite rather than organisms.',
    src: ['st-cardoso1998'],
  },
  {
    id: 'direct-exam-8',
    topic: 'direct-exam',
    stem: 'A 9-month-old with fever has a bag urine growing 80 000 CFU/mL of Escherichia coli and a urinalysis showing pyuria. What does the AAP guideline support?',
    choices: [
      'Treating now, since both pyuria and more than 50 000 CFU/mL are present',
      'Re-collecting by catheterization or suprapubic aspiration before the diagnosis is made',
      'Repeating the bag specimen to confirm the count',
      'Treating only if the count exceeds 100 000 CFU/mL on the bag specimen',
    ],
    answer: 1,
    why: 'The AAP criteria require the culture threshold to be met on a specimen "obtained by catheterization or suprapubic aspiration", so a bag culture cannot establish the diagnosis whatever its count. Repeating the bag specimen repeats the same limitation. Raising the bag threshold to 100 000 CFU/mL does not fix the collection method, which is the problem, and pyuria alone does not complete the criteria.',
    src: ['st-aap-uti2011'],
  },
  {
    id: 'direct-exam-9',
    topic: 'direct-exam',
    stem: 'A clinician wants a Gram stain of a rectal swab to look for gonococci in an asymptomatic patient. What should the laboratory advise?',
    choices: [
      'Perform it, since intracellular diplococci are diagnostic at any site',
      'Perform it after enrichment to raise the organism load',
      'Decline and recommend nucleic acid amplification at this site',
      'Decline because Gram stain cannot show Gram-negative diplococci',
    ],
    answer: 2,
    why: 'CDC states that Gram stain of endocervical, pharyngeal and rectal specimens is insensitive and is not recommended, and molecular testing is the method used at those sites. Intracellular diplococci are diagnostic only in the urethral smear of a symptomatic man, because commensal Neisseria and other morphotypes confound other sites. Enrichment does not make a non-recommended method valid, and the Gram stain certainly can show Gram-negative diplococci: that is precisely why it over-calls at these sites.',
    src: ['st-cdc-gc'],
  },
);

flashcards.push(
  { id: 'fc-direct-exam-1', topic: 'direct-exam', front: 'Bartlett Q score: what is counted and what is the cut-off?', back: 'Neutrophils 0 to +3 and squamous epithelial cells -3 to 0 per low-power field at 10x. A Q score of at least 1 is the standard acceptance cut-off for culture.' },
  { id: 'fc-direct-exam-2', topic: 'direct-exam', front: 'Squamous epithelial cells on a sputum smear mean', back: 'The specimen crossed a colonised oral surface. Fewer than 10 per field marked specimens whose cultures grew only one to four species.' },
  { id: 'fc-direct-exam-3', topic: 'direct-exam', front: 'Quantitative thresholds in suspected ventilator-associated pneumonia', back: 'Protected specimen brush below 10^3 CFU/mL and bronchoalveolar lavage below 10^4 CFU/mL support withholding or stopping antibiotics. No numeric cut-off is given for endotracheal aspirate.' },
  { id: 'fc-direct-exam-4', topic: 'direct-exam', front: 'CSF Gram stain sensitivity by organism load', back: '25% at or below 10^3 CFU/mL, 60% from 10^3 to 10^5, 97% above 10^5.' },
  { id: 'fc-direct-exam-5', topic: 'direct-exam', front: 'CSF Gram stain yield by organism', back: 'S. pneumoniae 90%, H. influenzae 86%, N. meningitidis 75%, aerobic Gram-negative bacilli 50%, L. monocytogenes about one third. Overall 60-90%, specificity at least 97%.' },
  { id: 'fc-direct-exam-6', topic: 'direct-exam', front: 'Cytospin', back: 'Centrifugation of a low-cellularity fluid onto a small slide area, concentrating cells and organisms so a low-load specimen can cross the smear threshold.' },
  { id: 'fc-direct-exam-7', topic: 'direct-exam', front: 'Urine microscopy cut-off for significant bacteriuria', back: 'At least two organisms uniformly distributed per oil-immersion field of uncentrifuged urine: sensitivity 96.0%, specificity 99.2%. One or more per field correlates with 90% of cases.' },
  { id: 'fc-direct-exam-8', topic: 'direct-exam', front: 'AAP urinary tract infection criteria, 2-24 months', back: 'Urinalysis suggesting infection (pyuria or bacteriuria) plus at least 50 000 CFU/mL of a uropathogen from a catheter or suprapubic specimen. No numeric white-cell cut-off is set.' },
  { id: 'fc-direct-exam-9', topic: 'direct-exam', front: 'Urethral Gram stain for gonorrhoea: where it is diagnostic', back: 'Symptomatic men: intracellular Gram-negative diplococci, sensitivity above 95% and specificity above 99%. Endocervical, pharyngeal and rectal stains are insensitive and not recommended.' },
  { id: 'fc-direct-exam-10', topic: 'direct-exam', front: 'The three Nugent morphotypes', back: 'Lactobacilli (scored inversely), Gardnerella or Bacteroides morphotypes as small Gram-variable or Gram-negative rods, and curved Gram-variable rods (weighted most, maximum 2 points). Gram-positive cocci are excluded.' },
  { id: 'fc-direct-exam-11', topic: 'direct-exam', front: 'Nugent bands', back: '0-3 Lactobacillus-predominant, 4-6 intermediate, 7-10 bacterial vaginosis. Vaginal Gram stain is the reference standard laboratory method.' },
  { id: 'fc-direct-exam-12', topic: 'direct-exam', front: 'Four Amsel criteria, and how many are needed', back: 'At least three of: homogeneous thin discharge coating the walls, clue cells, vaginal pH above 4.5, fishy odour before or after 10% KOH.' },
);

cases.push(
  {
    id: 'case-direct-exam-1',
    topic: 'direct-exam',
    title: 'Nine months old, fever, and a bag of urine',
    setting: 'A 9-month-old presents with 39.1 C fever and no focus. A bag urine collected in triage shows leukocyte esterase 2+, nitrite negative, and 25 white cells per high-power field. The parents ask whether antibiotics can start now.',
    steps: [
      {
        prompt: 'What is the problem with using this specimen to diagnose urinary tract infection?',
        data: [
          { label: 'Age', value: '9 months' },
          { label: 'Temperature', value: '39.1 C', flag: 'high' },
          { label: 'Collection', value: 'adhesive bag' },
          { label: 'Nitrite', value: 'negative' },
        ],
        choices: [
          { text: 'The AAP criterion requires a catheter or suprapubic specimen', correct: true, feedback: 'Right. Pyuria plus at least 50 000 CFU/mL is required, and the count must come from catheterization or suprapubic aspiration.' },
          { text: 'A negative nitrite excludes urinary tract infection in this age group', feedback: 'Nitrite depends on an organism that reduces nitrate and on bladder dwell time, so a negative result excludes nothing.' },
          { text: 'Twenty-five white cells per high-power field is below the AAP pyuria threshold', feedback: 'The AAP guideline sets no numeric white-cell cut-off at all; it asks for a urinalysis that suggests infection.' },
          { text: 'Nothing: a bag specimen is acceptable if pyuria is present', feedback: 'Pyuria does not repair the collection method, which is where the criterion fails.' },
        ],
      },
      {
        prompt: 'A catheter specimen is obtained. The laboratory makes a Gram stain of the uncentrifuged urine. What finding would predict a culture above 10^5 CFU/mL?',
        data: [
          { label: 'Specimen', value: 'catheter urine' },
          { label: 'Epithelial cells', value: 'none seen' },
        ],
        choices: [
          { text: 'At least two organisms uniformly distributed per oil-immersion field', correct: true, feedback: 'Correct: that cut-off gave sensitivity 96.0% and specificity 99.2% for significant bacteriuria.' },
          { text: 'Any organism anywhere on the slide, however it is distributed across fields', feedback: 'Patchy single organisms are the pattern of contamination or debris; uniform distribution is part of the criterion.' },
          { text: 'More than 10 white cells per oil-immersion field', feedback: 'That is a measure of pyuria, not of bacterial load, and the two are reported separately.' },
          { text: 'Squamous epithelial cells with adherent bacteria', feedback: 'That is a contamination picture, and in a catheter specimen it would raise doubt about collection.' },
        ],
      },
      {
        prompt: 'The smear shows 4 Gram-negative rods per oil field with many neutrophils and no epithelial cells. What goes to the ward now?',
        data: [
          { label: 'Organisms', value: '4 Gram-negative rods per oil field' },
          { label: 'Neutrophils', value: 'many', flag: 'high' },
          { label: 'Squamous cells', value: 'none' },
        ],
        choices: [
          { text: 'Gram-negative rods with many neutrophils, predicting significant bacteriuria', correct: true, feedback: 'Right: morphology, host cells and the prediction, with no genus named and no susceptibility implied.' },
          { text: 'Escherichia coli, which is the commonest paediatric uropathogen by some distance', feedback: 'The smear cannot name the organism however likely that genus is.' },
          { text: 'Probable contamination given the organism count', feedback: 'Many neutrophils with no epithelial cells in a catheter specimen is the opposite of a contamination picture.' },
          { text: 'Await culture before any report is issued', feedback: 'Withholding the smear discards the one result available within the hour.' },
        ],
      },
      {
        prompt: 'Culture grows 90 000 CFU/mL of a single Gram-negative uropathogen. Does this satisfy the AAP criteria?',
        data: [
          { label: 'Colony count', value: '90 000 CFU/mL' },
          { label: 'Specimen', value: 'catheter' },
          { label: 'Urinalysis', value: 'pyuria present' },
        ],
        choices: [
          { text: 'Yes: pyuria plus at least 50 000 CFU/mL from a catheter specimen', correct: true, feedback: 'Correct on both halves of the criterion, collection method included.' },
          { text: 'No: the count must reach 100 000 CFU/mL', feedback: 'The AAP threshold is 50 000 CFU/mL, not 100 000; the higher figure comes from adult quantitative culture conventions.' },
          { text: 'No: pyuria must be quantified as a white-cell count per mm3 first', feedback: 'The guideline requires a urinalysis that suggests infection and sets no numeric cut-off.' },
          { text: 'Only if a second catheter specimen confirms it', feedback: 'A confirmatory second catheterisation is not required by the criteria and adds an invasive procedure.' },
        ],
      },
    ],
    takeaway: 'In a child under two the collection method is part of the diagnosis. The direct smear of a properly collected urine predicts the culture within the hour, and reports morphology and host cells rather than a genus.',
    src: ['st-aap-uti2011', 'st-cardoso1998'],
  },
  {
    id: 'case-direct-exam-2',
    topic: 'direct-exam',
    title: 'Day 6 on the ventilator: a smear and a culture that disagree',
    setting: 'A 58-year-old has been ventilated for 6 days after polytrauma. New fever, a rising oxygen requirement and a right lower zone infiltrate prompt a bronchoalveolar lavage. He received 48 h of empirical piperacillin-tazobactam two days earlier, stopped when cultures from admission were sterile.',
    steps: [
      {
        prompt: 'The lavage smear shows many neutrophils, no squamous cells, and moderate Gram-positive cocci in clusters. What is the immediate value of this smear?',
        data: [
          { label: 'Neutrophils', value: 'many', flag: 'high' },
          { label: 'Squamous cells', value: 'none' },
          { label: 'Organisms', value: 'moderate Gram-positive cocci in clusters' },
        ],
        choices: [
          { text: 'It confirms a purulent specimen and names a morphotype today', correct: true, feedback: 'Right: quality, inflammation and morphotype, all available before the quantitative culture.' },
          { text: 'It establishes ventilator-associated pneumonia by itself', feedback: 'The guideline frames the diagnosis around quantitative culture and clinical criteria, not the smear alone.' },
          { text: 'It is uninterpretable until the colony count is known', feedback: 'That discards the only same-day information the unit has.' },
          { text: 'It shows contamination, since clusters of cocci in a lavage are skin flora', feedback: 'No squamous cells and many neutrophils argue against contamination in a lavage specimen.' },
        ],
      },
      {
        prompt: 'Quantitative culture grows 2 x 10^3 CFU/mL of methicillin-susceptible Staphylococcus aureus. How does this read against the 2016 IDSA/ATS thresholds?',
        data: [
          { label: 'Specimen', value: 'bronchoalveolar lavage' },
          { label: 'Count', value: '2 x 10^3 CFU/mL', flag: 'low' },
          { label: 'Lavage threshold', value: '10^4 CFU/mL' },
        ],
        choices: [
          { text: 'Below the 10^4 CFU/mL lavage threshold', correct: true, feedback: 'Correct, and the recent antibiotic exposure is the context that has to be reported with it.' },
          { text: 'Above threshold, because the brush cut-off of 10^3 CFU/mL applies', feedback: 'The brush threshold is for a protected specimen brush, a different specimen with a different number.' },
          { text: 'Diagnostic regardless of count because the smear showed the same morphotype', feedback: 'Smear concordance supports that the organism was in the specimen but does not move the quantitative threshold.' },
          { text: 'Uninterpretable, since no thresholds exist for lavage', feedback: 'The guideline states the lavage figure explicitly.' },
        ],
      },
      {
        prompt: 'The intensivist asks why a moderate smear went with a sub-threshold count. Which explanation should the report give?',
        data: [
          { label: 'Recent antibiotics', value: 'piperacillin-tazobactam, stopped 2 days ago' },
        ],
        choices: [
          { text: 'Recent antibiotics reduce viable counts while organisms stay visible on the smear', correct: true, feedback: 'Right: this is the classic treated-specimen discordance, and naming it is part of the report.' },
          { text: 'The smear must have been over-read; moderate cocci cannot coexist with 10^3 CFU/mL', feedback: 'They coexist routinely after antibiotics, when organisms are present but no longer viable.' },
          { text: 'The culture plates were under-incubated and should be re-read at 72 h', feedback: 'Extending incubation is reasonable for fastidious organisms but does not explain a treated specimen with a visible morphotype.' },
          { text: 'The lavage was diluted, so no interpretation is possible', feedback: 'Dilution is inherent to lavage and is why the threshold is set where it is.' },
        ],
      },
      {
        prompt: 'What should the final report contain?',
        choices: [
          { text: 'The smear, the count against its threshold, and the antibiotic exposure', correct: true, feedback: 'Right: the disagreement and its cause are the information the clinician needs to decide about stopping therapy.' },
          { text: 'The culture count alone, since the smear is only a screening test', feedback: 'Releasing the count without the smear and the exposure history hides the reason the two disagree.' },
          { text: 'A recommendation to treat for ventilator-associated pneumonia', feedback: 'The laboratory reports findings and their limits; the treatment decision is the team\'s.' },
          { text: 'A comment that the specimen should be repeated after 48 h off antibiotics', feedback: 'Withholding therapy for two days to improve a culture is not a laboratory decision, and the patient may deteriorate.' },
        ],
      },
    ],
    takeaway: 'A purulent smear with a sub-threshold count is not a contradiction to be hidden. Name the mechanism, give the threshold with the specimen it belongs to, and put the antibiotic exposure in the report.',
    src: ['st-idsa-vap2016', 'st-nair2002', 'st-tunkel2004'],
  },
);

export const DOMAIN: Domain = {
  sources,
  topics,
  questions,
  flashcards,
  cases,
  notConfirmed: [
    'Bacterial cell dimensions in micrometres (cocci about 0.5-1.5, enteric rods about 1-3 long, yeasts about 3-8) are the conventional bench approximations and were not re-checked against a primary measurement source. The measured sizes the app relies on, the parasite oocysts and microsporidian spores, come from CDC bench aids.',
    'The rare / few / moderate / many and 1+ to 4+ Gram stain quantitation cut-offs per oil field are defined by each laboratory. No openly readable primary table was found, so no per-field numbers are taught; the structure of the scale is taught instead.',
    'The often-quoted mycobacterial culture detection limit of 10 to 100 viable bacilli per millilitre could not be confirmed in any openly readable primary text. The molecular end of the detection scale is anchored instead on the measured Xpert MTB/RIF Ultra limit of detection of 15.6 CFU/mL.',
    'The acid-fast smear detection threshold is taught as 10^4 to 10^5 bacilli per millilitre of sputum (Uddin and others, BMC Res Notes 2013). The lower figure of 5000 to 10 000 bacilli per millilitre that circulates in teaching material was not found in a primary source.',
    'The CDC acid-fast smear reporting table was read in the CMPT fact sheet, which reproduces it; the CDC mycobacteriology manual PDF holding the original table could not be read past its first 100 000 characters.',
    'The WHO/IUATLD sputum smear grading tables were read in the Medecins Sans Frontieres tuberculosis guide, which reproduces them, because the WHO knowledge-sharing platform page returned a client error.',
    'The AAP urinary tract infection criteria (pyuria or bacteriuria plus at least 50 000 CFU/mL from a catheter or suprapubic specimen) were read in the American Family Physician summary of the 2011 guideline rather than in the guideline itself.',
    'The 20% clue-cell threshold widely attached to the Amsel criteria is not in the current CDC text, which defines clue cells qualitatively. Clue cells are therefore taught without a percentage and the discrepancy is named.',
    'The Nugent per-morphotype quantity bands (4+ more than 30, 3+ 5-30, 2+ 1-4, 1+ fewer than 1 per oil-immersion field) and the exact point values are the published scoring table. The PubMed abstract confirms the 0-10 range, the three morphotypes, the exclusion of Gram-positive cocci, the heavier weighting of curved rods and the cut-off of 7, but the full table itself was not readable in open text.',
    'The Bartlett Q score band boundaries used in the tools (neutrophils under 10, 10-24, 25-50, over 50 per low-power field, and the mirror image for squamous cells) are this app\'s explicit implementation of the component ranges Nair and others state (0 to +3 and -3 to 0, cut-off 1). The original Bartlett paper was not readable in open text.',
    'Lactophenol cotton blue as the mount for mould morphology appears in the stain gallery and picker as standard practice, without a primary citation. Calcofluor white\'s uses and appearance are from CDC DPDx.',
    'Bacilli per microscope field in the acid-fast reader are modelled from a 0.01 mL smear spread over 200 mm2 so that load maps onto the published grading bands. This is a teaching model, not a measured calibration of any laboratory\'s smears.',
    'That the Kinyoun cold method works by raising the phenol concentration of the carbol fuchsin in place of heat is standard bench teaching; the procedure documents read here confirm only that it stains cold while Ziehl-Neelsen heats the primary stain.',
    'That Mycoplasma and Ureaplasma lack a cell wall, and that Treponema is too slender for brightfield Gram staining, are standard microbiology stated here on the strength of the Gram stain review\'s wall-structure argument rather than a dedicated primary measurement.',
  ],
};
