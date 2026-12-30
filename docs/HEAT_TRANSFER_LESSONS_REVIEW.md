# Heat transfer lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| E06-01 Heat transfer mechanisms and thermal resistance | J. H. Lienhard IV and V, A Heat Transfer Textbook, §1.3 and §2.3; T. Rodgers, Heat Transfer notes | A wall with a layer of glass wool |
| E06-02 Steady one-dimensional conduction | T. Rodgers, Heat Transfer notes; MIT 16.Unified notes, §18.1 | A wire with a growing coat |
| E06-03 Multidimensional conduction and fins | MIT 16.Unified notes, §18.2; NPTEL, Multi-Dimensional Steady State Heat Conduction | A fin with a changing length |
| E06-04 Transient conduction and lumped capacitance | MIT 16.Unified notes, §18.3; Lienhard, §1.3; F. S. Alvi, spatial effects | A steel ball that cools |
| E06-05 Forced convection and correlations | University of Waterloo, ECE 309, Convection; T. Rodgers, Heat Transfer notes | Water in a hot tube |
| E06-06 Natural convection and buoyancy | M. Bahrami, Natural Convection; University of Waterloo, ECE 309, Convection | A flat radiator |
| E06-07 Thermal radiation and view factors | University of Waterloo, ECE 309, Radiation | Shiny sheets between two plates |
| E06-08 Heat exchangers: LMTD and effectiveness | NPTEL, Heat Exchangers | A counterflow cooler with a changing area |
| E06-09 Boiling and condensation | NPTEL, Boiling and Condensation | A boiling curve |
| E06-10 Mass diffusion and coupled heat/mass transfer | NPTEL, Mass Transfer | A wet cloth in humid air |

Each lesson has three exercises, five recall cards, an oral challenge and a bank of 30 questions. E06-01 to E06-04 add 16 concepts, 25 relationships and 7 sources to the atlas. E06-05 to E06-10 add 19 concepts, 29 relationships and 6 sources.

## What was checked

- Definitions, laws and conditions were compared with digests of the linked pages.
- Every number question was solved again by a different method for every combination of its values (`scripts/test_questions.py`).
- Every slider position of the figures is tested, with separately calculated values (`scripts/test_figures.mjs`).

## What was not checked

- Choice answers and explanations were checked by reading only.
- For the textbook by Lienhard, edition 5.10 was read (§1.3 and most of §2.1 to §2.3). The link opens the page of the book, which offers the newest edition.
- E06-01 links a video. Title and channel were checked on the page of the publisher. The video was not watched.
- The radiation law with its constant, the resistance of a hollow ball, contact resistance, the rule for the first moments in a thick wall, 2√(αt), and the values of the diffusivity were not in the text that was read. They are standard.
- The value of the critical heat flux (about 1 MW/m²), the effect of air in steam, h_m = h/(ρc_p) with evaporation, the diffusion coefficients, the ratio Gr/Re² and the behaviour of white paint in the infrared were not in the text that was read. They are standard.
- The formulas for effectiveness were hard to read in the source. The figure test checks them by marching through the device in small steps.
- The boiling curve in the figure is a simple model that passes through 1000 kW/m² at 30 K and 25 kW/m² at 120 K. It shows the shape, not measured values.
- Values of h and k are typical ones. Real cases differ.
