# Lessons M03-10, F00-05, P02-07 and module R10: review record

31 December 2026. Status: preview. No subject expert has reviewed these lessons.

The lessons M03-10 (Taylor expansions and numerical approximation), F00-05 (evidence, causation and scientific explanation) and P02-07 (temperature and microscopic matter) were written with AI help. They add 12 concepts, 19 relationships and 4 sources. Each one has four levels: foundations, core, GATE and BARC, and mastery.

## What was checked

- M03-10: the form of the Taylor series and the Taylor polynomial was compared with a summary of OpenStax Calculus Volume 2 §6.3. The part of this page about the remainder was not read. The bound for the error is standard.
- P02-07: mean energy, rms speed, pressure and free path were compared with a summary of OpenStax University Physics Volume 2 §2.2.
- F00-05: Hill's nine considerations were compared with a summary of Höfler (2005). The accounts of Hempel and Salmon were compared with a summary of the entry by Lauren Ross in the Stanford Encyclopedia of Philosophy.
- Every number question was solved again by a different method for every combination of its values (`scripts/test_questions.py`). Every slider position of the figures was tested (`scripts/test_figures.mjs`).
- The titles and channels of the linked videos were checked, but the videos were not watched.

## What was not checked

- F00-05: the numbers of the kidney stone study of 1986, the story of Abraham Wald, and the views of Hume, Lewis and Woodward are given in a short form from general knowledge. The other examples (pumps, courses, additives) are invented.
- P02-07: material data (α, melting heat, E) are common rounded values. The energies of enrichment and the range of Invar are from general knowledge.
- The particles in the moving figure are far too large, and they do not hit each other.
- Worked examples and the answers of choice questions were checked by the AI author only.
- Study times are estimates. Nobody has measured them.

## Research question, experiment design, numerical errors (R10-01 to R10-03)

- Four levels each: 12 concepts, 16 relationships and 4 sources added to the atlas.
- Figures in `src/lib/research.mjs`: search sieve, two-level plan with interaction lines, uncertainty budget, binary digits, results on refined grids. Two of them take the answer by a slider (binary digits, value at step zero).
- Sources: National Academies 2019 on reproducibility and replicability, Keshav on reading papers, the NIST/SEMATECH handbook on experiment design, and the NASA Glenn page on grid convergence. They were used as links for further reading. Their full texts were not compared line by line with the lessons.
- The numbers of the 1991 clock error (24 binary digits, 100 hours, 0.34 s) are the widely published ones. They were recalculated here, but the official report was not read for this review.
- All number questions are solved a second time by another method in `scripts/test_questions.py`.
- No independent expert has reviewed these lessons.

## Root finding, numerical integration, PDEs (R10-04 to R10-06)

- Four levels each: 12 concepts, 16 relationships and 4 sources added to the atlas.
- Figures in `src/lib/solve.mjs`: search for a root (tangent, secant, halving), two lines solved in rounds, steps in time on a field of slopes, a rod in nodes, and a grid point with its neighbours. Three of them take the answer on the figure (next point on the axis, value after one step, new temperature of a node).
- `scripts/test_figures.mjs` compares these figures with exact answers and measures the order of the time stepping methods (1, 1, 2 and 4).
- Sources: OpenStax Calculus Volume 1 §4.9 and Volume 2 §3.6, the Templates book on iterative methods, and the slides on the diffusion equation by Langtangen and Linge. They are links for further reading. Their full texts were not compared line by line with the lessons.
- Material data (α of steel 12 mm²/s, speed of sound 5000 m/s) are rounded common values.
- No independent expert has reviewed these lessons.

## Finite volumes, calibration, data-driven models, communication (R10-07 to R10-10)

- Four levels each: 16 concepts, 19 relationships and 4 sources added to the atlas. With them, all 135 places of the lesson plan are filled.
- Figures in `src/lib/model.mjs`: cells with flows through their faces, a front that is carried along (upwind, central, limited), a curve with one knob, a polynomial with used and hidden points, bars over a cut axis, and results with ranges. Two of them take the answer on the figure (flow through a face, value of the knob).
- `scripts/test_figures.mjs` checks that the cells keep the total, that the front keeps its amount and stays between 0 and 1 with the limiter, and that the fits agree with formulas.
- Sources: Greenshields and Weller on finite volumes, Preston et al. on identifiability, notes of the University of Edinburgh on regularization, and Mensh and Kording on papers. They were read as summaries only, and they are links for further reading.
- Rules of thumb (balance error below 0.1–1%, about 2 minutes for each slide, two joint uncertainties) are common practice, not laws.
- The examples with companies, seals, oils and pumps are invented.
- The titles and channels of the linked videos were checked, but the videos were not watched.
- No independent expert has reviewed these lessons.
