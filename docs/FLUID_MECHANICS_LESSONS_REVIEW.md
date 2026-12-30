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

The two maths lessons come first, because the description of flows needs them. Each lesson has three exercises, five recall cards, an oral challenge and a bank of 30 questions. The five lessons add 21 concepts, 29 relationships and 9 sources to the atlas.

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
- None of these lessons has a linked video, because no suitable one was confirmed.
- Worked examples, exercise solutions and the answers of choice questions were checked by the AI author only.
- Study times are estimates. Nobody has measured them.
