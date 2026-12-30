# Mechanics lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| M02-05 Dot products and projections | University Physics Volume 1, chapter 2 summary | The shadow of a force on a rail |
| M02-06 Cross products, moments and coordinate changes | Chapter 2 and chapter 10 summaries, §2.2 | A spanner with a push at any angle |
| P02-01 Motion, velocity and acceleration | Chapter 3 summary | A ball thrown straight up |
| P02-02 Newton's laws and forces | Chapter 5 summary, §5.3, §5.5 | A scale in a lift |
| E03-01 Free-body diagrams and constraints | Mechanics Map, page on free body diagrams; chapter 5 summary | A crate freed from its ramp step by step |
| P02-08 Pressure, density and physical properties | Chapter 14 summary | A dive into a tank of water |
| E03-02 Equilibrium of particles and rigid bodies | §12.1 and chapter 12 summary | A load that moves along a beam |
| E03-03 Friction and contact | Mechanics Map, dry friction | A push on a box that gives way |
| E03-04 Centroids and area moments of inertia | Strength of Materials, chapter 8 (LibreTexts); Mechanics Map, centroids of composite shapes | Sections of equal area and different height |
| E03-06 Stress, strain and material behaviour | §12.3 and chapter 12 summary | A steel bar that is stretched and released |
| E03-07 Axial deformation and thermal stress | Strength of Materials, chapter 5 | A heated rod with a gap to the wall |
| E03-08 Shear force and bending moment | Strength of Materials, chapter 7 | A moving load with V and M diagrams |
| E03-10 Torsion and combined loading | Strength of Materials, chapters 6 and 14 | Tubes with the same amount of steel |
| M03-08 First-order ordinary differential equations | Calculus Volume 2, chapter 4 key concepts | A cooling cup of coffee with its slope |
| E03-09 Beam bending, slope and deflection | Strength of Materials, chapters 9 and 11 | A box beam that gets longer |
| E03-11 Principal stresses, failure and fatigue | Strength of Materials, chapter 12; Roylance, Mechanics of Materials, §6.1 and §6.5 | A cut that turns, with Mohr's circle |
| E03-12 Materials, microstructure and mechanical properties | Roylance, §6.2; DoITPoMS library on steels; Introduction to Inorganic Chemistry, §7.4 | Grains of changing size |
| P02-03 Work, energy and power | University Physics Volume 1, summaries of chapters 7 and 8 | A ball on a track with two energy bars |
| P02-04 Momentum, impulse and conservation | Chapter 9 summary | A collision of two carts, from sticking to elastic |
| P02-05 Rotation, torque and angular momentum | Summaries of chapters 10 and 11 | A turntable with two weights |
| E03-05 Kinematics and kinetics of rigid bodies | Mechanics Map, §11.4 and §12.3; chapter 11 summary | A rolling wheel with the path of one point |

University Physics is published by OpenStax. Each lesson has three exercises, five recall cards, an oral challenge and a bank of 30 questions. The first five lessons add 18 concepts, 28 relationships and 7 sources to the atlas. P02-08, E03-02, E03-04 and E03-06 add 17 concepts, 26 relationships and 6 sources. E03-03, E03-07, E03-08 and E03-10 add 14 concepts, 22 relationships and 5 sources. M03-08, E03-09, E03-11 and E03-12 add 15 concepts, 24 relationships and 9 sources. P02-03, P02-04, P02-05 and E03-05 add 16 concepts, 29 relationships and 6 sources.

## What was checked

- Definitions, laws and conditions were compared with digests of the chapter summaries and of the Mechanics Map page, including its list of supports. The linked sections 5.3 and 5.5 were not compared line by line.
- Every number question was solved again by a different method for every combination of its values: components, the area of a parallelogram for moments, time integrals and balances of forces (`scripts/test_questions.py`).
- Every slider position of the figures is tested, with separately calculated values (`scripts/test_figures.mjs`).
- Text, examples and questions are original. The titles and channels of the linked videos were checked through web pages about them. The videos were not watched.

## What was not checked

- The formulas for turned axes in M02-06, the couple, the two-force member and the count of three equations for a rigid body in a plane are standard, but they were not found on the pages that were read.
- The second moments listed for a circle and a triangle in E03-04 are standard, but they were not on the pages that were read. The densities in P02-08 are common rounded values.
- The relation P = Tω, the slide-or-tip comparison, the tilting-board limit tan θ = μₛ and the table of largest moments were derived here. They are standard, but they were not on the pages that were read. Chapters 5, 6 and 14 of Strength of Materials were read except for their last parts.
- E03-07 has no linked video, because no suitable one could be confirmed.
- The table of largest sags in E03-09, the equivalent stresses with 3τ² and 4τ² for shafts, and the comparison of a light panel in E03-12 were not on the pages that were read. The sags were checked by numerical integration, the others by hand. Chapters 9, 11 and 12 of Strength of Materials were read except for their last parts.
- The numbers 70 MPa and 740 MPa·√µm for the grain size in E03-12 are assumed example values for a soft steel. The grains in its figure are drawn, not photographed.
- The source on iron and steel uses the word tempering for slow cooling. E03-12 uses it in the usual sense: gentle heating after quenching.
- The coefficient of restitution in P02-04, the table of moments of inertia in P02-05 and the instantaneous centre in E03-05 are standard, but they were not on the pages that were read. The disc and the ball in the table were checked by numerical integration, the rod by hand.
- The steel in the figure of E03-06 is a simplified model. Its yield stress of 250 MPa and its slope after yielding are assumed values, not measurements.
- Worked examples, exercise solutions and the answers of choice questions were checked by the AI author only.
- Study times are estimates. Nobody has measured them.
