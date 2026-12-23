# MicroPath Master

Interactive clinical microbiology for students, residents, fellows and laboratory staff, checked against primary sources in December 2026.

**Live:** https://micropath-master.vercel.app

## What is inside
- 38 topics in 11 parts: bench and specimens (collection and transport, specimen to report, quality control and bench safety), stains and microscopy (the Gram stain, acid-fast and special stains, reading a direct smear), plates and identification (media, colony reading, biochemicals to MALDI-TOF), Gram-positive bacteria (staphylococci, streptococci and enterococci, Gram-positive rods), Gram-negative bacteria (Enterobacterales, non-fermenters, fastidious and curved organisms, anaerobes), mycobacteria (the AFB bench, tuberculosis in the laboratory, nontuberculous mycobacteria), fungi (yeasts, moulds, dimorphic fungi and the fungal markers), parasites (stool, blood, tissue and urogenital), viruses and molecular tests (choosing a viral test, HIV and hepatitis algorithms, herpesviruses and congenital infection, amplification and sequencing, syndromic panels and stewardship), susceptibility and resistance (MIC, zones and breakpoints, mechanisms at the bench, reporting rules and the antibiogram), and reporting and infection control (blood cultures, urine and respiratory cultures, sterile sites, wounds and stool, isolation precautions, outbreaks and typing).
- 152 interactive tools, among them a Gram stain bench that shows each reagent acting on both cell walls, generated microscope fields and agar plates drawn to scale and read with a ruler, identification walkers from catalase to MALDI score, a triple sugar iron tube reader, an MIC panel and a disk diffusion plate measured in millimetres against named breakpoints, a resistance-mechanism laboratory with its confirmatory tests, a report builder with the suppression rules, egg and cyst galleries measured with an on-screen micrometer, a seeded Giemsa malaria film, a real-time PCR laboratory with its controls, a blood culture bottle simulator, and an outbreak board with typing.
- 338 board-style questions, 76 branching cases, 469 flashcards, and a page of the bench numbers with worked examples.
- Every fact links to its source. The Sources page lists what was read only as an abstract or summary, and what the app leaves out.

## Scope
The app teaches routine clinical microbiology. High-consequence and select agents appear only where a laboratory must recognise that it has to stop work, close the container, telephone and refer the isolate; no handling or identification procedure for them is given. Treatment regimens and doses belong to the clinical sister sites, which the topics link to.

## Develop
```
npm ci
npm run dev
npm run build   # type check, content integrity check (sources, tool keys, math self-tests), then Vite build
```
Stack: Vite 5, React 18, TypeScript, Tailwind, zustand, react-router, vite-plugin-pwa. Content lives in `src/content/domains/*.ts`, tools in `src/components/tools/*.tsx`, bench maths and generators in `src/lib/clinical/*.ts`.
