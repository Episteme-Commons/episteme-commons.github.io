# Thermodynamics lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| E04-01 Systems, states and properties | Yan, Introduction to Engineering Thermodynamics, chapter 1 and glossary | A tank of gas with a dividing wall |
| E04-02 Temperature, zeroth law, ideal-gas model | §3.1 and §3.2; University Physics Volume 2, chapter 1 summary | Helium under a piston, down towards absolute zero |
| E04-03 Pure substances and phase change | Chapter 2 | The heating curve of water |
| E04-04 Work and heat | §4.2 and §4.3; chapter 1 summary | A p–V diagram with a changing exponent |
| E04-05 First law for closed systems | §4.1, §4.5 and §5.1; chapter 3 summary | Air under a locked lid and under a free piston |
| E04-06 First law, control volumes | §5.1, §5.2 and §5.5 | A hair dryer with a changing air flow |
| E04-07 Second law and Carnot | §6.1 to §6.4 | A perfect engine with bands for heat and work |
| E04-08 Entropy | §6.5 to §6.7 | Heat flow with bars for entropy |
| E04-09 Isentropic processes and device efficiency | §6.7; Urieli, Engineering Thermodynamics, chapter 6a | Steam in an h–s diagram |

Introduction to Engineering Thermodynamics by C. Y. Yan is published by BCcampus under CC BY-NC-SA. The lessons link to it and use their own words, examples and numbers. University Physics is published by OpenStax. Each lesson has three exercises, five recall cards, an oral challenge and a bank of 30 questions. The first five lessons add 17 concepts, 31 relationships and 10 sources to the atlas. E04-06 to E04-09 add 15 concepts, 31 relationships and 7 sources.

## What was checked

- Definitions, laws and conditions were compared with digests of the linked pages.
- Steam values were calculated with the open `iapws` package, which follows the international formulation IAPWS-IF97. The heat of evaporation at 100 kPa was compared with a second program, CoolProp. The tables in the appendix of the book could not be opened, so they were not compared.
- Every number question was solved again by a different method for every combination of its values (`scripts/test_questions.py`).
- Every slider position of the figures is tested, with separately calculated values (`scripts/test_figures.mjs`).
- Text, examples and questions are original. The titles and channels of the linked videos were checked on the pages of the publisher or on YouTube. The videos were not watched.

## What was not checked

- Saturation values in questions are rounded or invented for easy sums, such as 500 and 2700 kJ/kg. They are not table values.
- The figure in E04-03 uses a constant specific heat for steam. At the last slider position, 3.4 MJ, its temperature is about 6 °C too high. Below 3 MJ, the error is less than 1 °C.
- The formulas for isentropic efficiency on the page by Urieli are pictures, which could not be read as text. The formulas in E04-09 are the standard ones. Typical efficiencies and typical values of the COP are common knowledge, not taken from the sources.
- Statements about flow work and about the smallest work ∫v dp of a steady-flow machine are standard, but they were not on the pages that were read.
- E04-06 has no linked video, because no suitable one could be confirmed.
- Values for the critical point of helium and water, the specific heats of air and the heat of melting are common rounded values.
- Whether a microwave oven transfers heat or work is a matter of definition. E04-04 follows the strict definition of heat.
- Worked examples, exercise solutions and the answers of choice questions were checked by the AI author only.
- Study times are estimates. Nobody has measured them.
