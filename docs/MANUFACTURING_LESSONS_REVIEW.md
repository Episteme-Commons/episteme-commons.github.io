# Manufacturing lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| E08-01 Manufacturing processes and tolerances | King Saud University, tolerances and fits; University of Florida, ABE 4171; MIT, 2.810 lecture 4 | The cost per part of three processes |
| E08-02 Casting and solidification | MIT, 2.008 casting; NJIT, ME 215; Mustansiriyah University; NPTEL, gating | A casting with a riser of changing size |
| E08-03 Metal forming and plasticity | VSSUT; IIT Guwahati; MIT, 2.008 lecture 13; Mustansiriyah University, sheet metal | A rolling mill with a changing draft |
| E08-04 Machining and cutting mechanics | King Saud University, metal cutting; MIT, 2.008 cutting; Michigan State University, ME 478 | The cost of a part against the cutting speed |
| E08-05 Joining and welding | IIT Guwahati, metal welding processes; King Saud University, fusion welding | A seam with a changing welding speed |
| E08-06 Nontraditional and additive manufacturing | VSSUT, non-traditional machining; Montana State University, rapid prototyping | A printed dome with changing layers |
| E08-07 Metrology, inspection and surface quality | VSSUT, metrology; NIST, surface finish tutorial | A sine bar |
| E08-09 Production planning and inventory | MIT, 15.760B and ESD.260J; University of Kentucky, forecasting and scheduling | The yearly cost against the order size |
| E08-11 Work study, productivity and engineering economics | King Saud University, work measurement and line balancing; Eastern Mediterranean University, time study; VSSUT, engineering economics | A machine at changing interest |
| E08-08 Quality control and process capability | NIST handbook, control charts and process capability | A process that moves away from the middle of its tolerance |
| E08-10 Operations research and linear programming | Applied Finite Mathematics, 3.1; Project Management from Simple to Complex, 8.3; MIT 2.854, M/M/1 queue | A line of equal profit over the allowed plans |
| E08-12 Reliability, maintenance and process improvement | NIST handbook, chapter 8 (series, parallel and r out of n models) | The same pumps in a row and side by side |

They add 64 concepts, 91 relationships and 34 sources to the atlas.

## How it was checked

- The sources were read as summaries of the web pages. The text, examples, exercises and questions are original.
- Every number question is solved a second time by a different method, for all combinations of its values.
- The figure test checks each figure with a different method: paying part by part, a thin skin for the surface, the circle of the roll, and logarithms.

## What was not checked

- Not in the text that was read, and given in the standard form: the tolerances in millimetres for each grade, the modulus of a cylinder as d/6, the factor 1.2 for risers, the 63% limit of wire drawing with its derivation, f²/(8R) for the surface, the values of n for tools, and the specific energies of aluminium and steel.
- The prices in the figures and examples are invented to show the idea.
- Choice answers and explanations were checked by reading only.
- The lessons have not been tried with learners.

## Levels 2 to 4

- These articles were written from standard manufacturing theory and compared by their author with the topics of the GATE 2027 syllabus and past papers. They were not compared line by line with a book.
- Ten moving figures (`src/lib/make.mjs`) take the numbers of each question. A test compares them with independent values: constant volume, sums of small steps, the circle of the roll, the sum of speeds and the balance of power in cutting.
- Eleven more figures (`src/lib/shop.mjs`) show seams, spot welds, ECM and sparks, printed layers, the sine bar, roughness, thread wires, stock, jobs on machines, stations of a line and payments. Another test compares them with independent values: counted electrons, all 24 orders of four jobs, a stock followed in small steps and a bank account.
- Typical values in welding, printing and work study (for example the energy to melt steel or the time to reach a part) come from general engineering knowledge and have no separate source. They are given in each question.
- Values such as friction hills, strain-rate exponents, tool temperatures, specific energies, drawing ratios and springback of strong steels are typical values from memory, without a source on the page. They need a check by a specialist.
- E08-08: sampling plans, the loss function, the funnel experiment and the rule "test all or none" are given in their standard form. They were not found in the text that was read.
- E08-10: the simplex steps, shadow prices, PERT, transport tables, assignment, the time in a queue with two servers and the formula for general scatter are given in their standard form.
- E08-12: the Weibull law, common causes, hidden failures, OEE, FMEA and the best interval of checks are given in their standard form. This topic has no video, since none could be confirmed.
