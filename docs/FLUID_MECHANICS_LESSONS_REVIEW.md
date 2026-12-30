# Fluid mechanics lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| M03-06 Multivariable functions and partial derivatives | OpenStax Calculus Volume 3, key concepts of chapter 4 | A hill as a map, with a cut along x |
| M03-07 Gradient, divergence and curl | Calculus Volume 3, key concepts of chapter 4 and §6.5 | A field of arrows with a box and a paddle wheel |
| E05-01 Fluid properties and continuum model | F. Stern, class notes, chapter 1; University Physics Volume 1, §14.9 | Oil between two plates |
| E05-02 Fluid statics and buoyancy | J. M. Cimbala, handout on plane surfaces and lesson 3D; A. H. Techet, MIT 13.012, reading 3 | A gate with a changing water level |
| E05-03 Flow description and kinematics | J. M. Cimbala, Descriptions of Fluid Flows; University of Iowa, lecture notes, chapter 4; Fluid Mechanics Wikibook | A drop that moves through a nozzle |
| E05-04 Mass conservation and control volumes | J. M. Cimbala, Control Volume Technique; University Physics Volume 1, §14.7 | A pipe with a narrow part |
| E05-05 Momentum conservation and forces | J. M. Cimbala, Conservation of Momentum using Control Volumes | A blade that turns a jet |
| E05-06 Energy equation and Bernoulli’s principle | University Physics Volume 1, §14.8 | A Venturi tube |
| E05-07 Dimensional analysis and similarity | J. M. Cimbala, Dimensional Analysis and Similarity | A car model in a wind tunnel |
| E05-08 Viscous flow and Reynolds number | University Physics Volume 1, §14.9; C. Wassgren, Pipe Flows | A line of dye in a pipe |
| E05-09 Pipe flow, losses and networks | C. Wassgren, Pipe Flows | A pipe with a changing diameter |
| E05-10 Boundary layers, drag and lift | C. Wassgren, Laminar Boundary Layers; J. M. Cimbala, Lesson 13D; NASA, Shape Effects on Drag and Inclination Effects on Lift | A wing with a changing angle |
| E05-11 Compressible flow and choking | NASA, Mass Flow Choking and Isentropic Flow Equations | A nozzle and the pressure in the room |
| E05-12 Pumps, turbines and fluid machinery | C. Hős, Fluid Machinery | A pump curve and a pipe curve |

The two maths lessons come first, because the description of flows needs them. Each lesson has three exercises, five recall cards, an oral challenge and a bank of 30 questions. The first five lessons add 21 concepts, 29 relationships and 9 sources to the atlas. E05-04 to E05-07 add 12 concepts, 20 relationships and 5 sources. E05-08 to E05-12 add 20 concepts, 34 relationships and 8 sources.

## What was checked

- Definitions, laws and conditions were compared with digests of the linked pages.
- Every number question was solved again by a different method for every combination of its values (`scripts/test_questions.py`).
- Every slider position of the figures is tested, with separately calculated values (`scripts/test_figures.mjs`).
- Text, examples and questions are original.

## What was not checked

- The formula for the centre of pressure, h_p = h_c + I/(h_c·A), was not on the page that was read. It is the standard one, and the figure was compared with a sum over 2000 thin strips.
- The formula BM = I/V was not readable in the source. It is the standard one.
- The statement that the curl of a gradient is zero is standard, but that part of §6.5 was not readable.
- The law h ∝ 1/r for thin tubes and the bulk modulus of water, 2.2 GPa, are common knowledge. The mean free path in air is given as about 10⁻⁸ m in the class notes by Stern. The lesson uses the common value of about 0.07 µm, rounded.
- Only E05-06 and E05-12 have a linked video. Title and channel were checked on the page of the publisher. The videos were not watched. For the other lessons, no suitable one was confirmed.
- The energy equation with heads, the speed from a hole √(2gh), the Venturi tube and the groups Fr, Ma and We were not in the pages that were read. They are standard.
- The Colebrook equation, the typical values of K, the rules for pipes in series and in parallel, the values of the drag coefficient for a car and a streamlined body, the effect of dimples, the area rule dA/A = (M² − 1)dV/V, the jump across a shock and the use of Pelton, Francis and Kaplan turbines were not in the text that was read. They are standard.
- The wing figure uses simplified lift values: 0.1 per degree up to 14°, then falling values chosen for the picture. The turbulent profile uses the 1/7 power law, and its friction factor the Blasius formula for smooth pipes.
- The limit of about 100 m/s for treating air as a fluid of constant density is a common rule (30% of the speed of sound).
- Worked examples, exercise solutions and the answers of choice questions were checked by the AI author only.
- Study times are estimates. Nobody has measured them.
