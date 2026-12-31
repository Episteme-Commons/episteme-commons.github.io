# Live figures in the lessons

Record of 31 December 2026. It covers the first topic with live figures, shear force and bending moment (E03-08).

## Why

A count of all 135 lessons showed that level 1 had about one figure with a slider in each lesson. Levels 2 to 4 had only still pictures next to the text. The moving figures were in the questions, not in the teaching. The design references in `MASTER_SPECIFICATION.md` (Ciechanowski, Distill, 3Blue1Brown, Seeing Theory, PhET, Brilliant) ask for more: the reader should learn by acting on the figure.

The specification allowed at most ten interactive labs for the first version. The project owner has asked for live figures in the topics themselves, so this limit no longer applies.

## What a live figure is

- The reader drags handles on the drawing itself. Arrow keys do the same. A Play button runs it.
- It moves once by itself when it comes into view. This does not happen if the reader's system asks for less motion.
- One sentence below the figure explains the present state with its numbers.
- Two or three small tasks are ticked when the reader reaches them. The automatic run ticks nothing.
- Without scripts, the first state and its sentence stay on the page.

E03-08 has 11 of them: two in level 1 and three in each of the other levels. All are drawn by this project's own code. Nothing is copied from the references.

## More questions

The bank of E03-08 grew from 71 to 146 questions: 40, 41, 43 and 22 in levels 1 to 4. The 75 new ones are new kinds of problems, not old ones with new numbers. Most are in levels 2 and 3. Level 1 may now hold more than 30 questions.

## Topics so far

| Topic | Live figures | Questions |
| --- | --- | --- |
| E03-01 free-body diagrams | 11 | 101 |
| E03-02 balance and trusses | 11 | 100 |
| E03-03 friction | 12 | 122 |
| E03-04 centroids and second moments | 13 | 112 |
| E03-05 motion of rigid bodies | 12 | 113 |
| E03-06 stress, strain and materials | 11 | 112 |
| E03-07 stretched bars | 11 | 119 |
| E03-12 metals and how to choose them | 14 | 130 |
| E03-08 shear force and bending moment | 11 | 146 |
| E03-09 bending stress and sag | 14 | 152 |
| E03-10 torsion and combined loads | 18 | 144 |
| E03-11 principal stresses, failure and fatigue | 15 | 153 |
| E04-01 systems, states and properties | 12 | 112 |
| E04-02 temperature and the ideal gas | 13 | 107 |
| E04-03 boiling water and steam | 12 | 106 |
| E04-04 work and heat | 12 | 101 |
| E04-05 first law, closed systems | 13 | 107 |
| E04-06 first law, flows | 13 | 99 |
| E04-07 second law and Carnot | 13 | 97 |
| E04-08 entropy | 12 | 97 |
| E04-09 Isentropic processes and efficiency | 13 | 104 |
| E04-10 Exergy | 13 | 93 |
| E04-11 Steam power cycles | 13 | 97 |
| E04-12 Engines and gas turbines | 12 | 105 |
| E04-13 Refrigeration and heat pumps | 12 | 100 |
| E04-14 Gas mixtures and moist air | 13 | 97 |
| E05-01 Fluid properties and viscosity | 14 | 94 |
| E05-02 Fluids at rest | 13 | 94 |
| E05-03 Motion of fluids | 12 | 96 |
| E05-04 Balance of mass | 13 | 94 |
| E05-05 Forces of a flow | 14 | 93 |
| E05-06 Bernoulli and energy | 14 | 94 |
| E05-07 Dimensional analysis and models | 12 | 94 |
| E05-08 Laminar and turbulent flow | 13 | 97 |
| E05-09 Losses in pipes | 14 | 96 |
| E05-10 Boundary layers, drag and lift | 13 | 95 |
| E05-11 Fast flow of gases | 12 | 91 |
| E05-12 Pumps and turbines | 16 | 110 |
| E06-01 The three ways of heat | 14 | 89 |
| E06-02 Steady conduction | 11 | 91 |
| E06-03 Fins and grids | 15 | 89 |
| E06-04 Heating and cooling in time | 14 | 89 |
| E06-05 Heat and moving fluids | 14 | 91 |
| E06-06 Heat and rising air | 13 | 89 |
| E06-07 Radiation | 12 | 89 |
| E06-08 Heat exchangers | 12 | 90 |
| E06-09 Boiling and condensing | 13 | 87 |
| E06-10 Coupled heat and mass transfer | 14 | 92 |
| E07-01 Mechanisms | 14 | 89 |
| E07-02 Velocities and accelerations | 14 | 88 |
| E07-03 Gears | 17 | 101 |
| E07-04 Cams | 13 | 87 |
| E07-05 Balancing and flywheels | 15 | 91 |
| E07-06 Vibrations | 15 | 87 |
| E07-07 Fatigue | 16 | 83 |
| E07-08 Shafts, keys and couplings | 15 | 84 |
| E07-09 Bearings and springs | 14 | 85 |
| E07-10 Bolts, joints and brakes | 18 | 98 |
| E08-01 Processes, tolerances and fits | 15 | 85 |
| E08-02 Casting | 14 | 85 |
| E08-03 Forming | 15 | 87 |
| E08-04 Cutting metal | 21 | 103 |
| E08-05 Welding and joining | 15 | 97 |
| E08-06 Sparks, currents and printing | 13 | 89 |
| E08-07 Measuring | 15 | 88 |
| E08-08 Quality control | 14 | 88 |

## Checks

- `scripts/test_labs.mjs`: clean drawings at 300 and 680 pixels, handles inside the frame, every task reachable, and key numbers against formulas by hand.
- `tests/labs.spec.ts`: pointer, arrow keys, Play, start buttons, automatic run, phone width, and the page without scripts.
- Every number question is solved a second time by another method in `scripts/test_questions.py`.

## Limits

- No expert has reviewed the figures or the questions.
- The other 73 topics do not have live figures yet.
