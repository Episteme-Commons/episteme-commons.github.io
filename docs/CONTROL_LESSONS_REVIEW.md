# Control lessons: review record

**Status:** draft for learning. No subject expert has reviewed these lessons.

The lessons F00-04 (models, assumptions and falsifiability), C09-01 (systems, signals and feedback) and C09-02 (physical modelling and dynamic balances) were written with AI help. They add 13 concepts, 17 relationships and 4 sources to the atlas. C09-03 (Laplace transforms and transfer functions), C09-04 (block diagrams) and C09-05 (first- and second-order response) add 12 concepts, 16 relationships and 3 sources. C09-06 (stability), C09-07 (frequency response) and C09-08 (PID control) add 12 concepts, 16 relationships and 3 sources. C09-09 (state space) and C09-10 (digital control and an introduction to predictive control) add 8 concepts, 12 relationships and 2 sources.

## How it was checked

- The sources were read as summaries of the web pages. The text, examples, exercises and questions are original.
- Every number question is solved a second time by a different method, for all combinations of its values.
- The figures are tested against direct steps in time: a fall with air, water that comes one turn late, a tank, a thermostat, a spring with a damper, and walking round a loop until nothing changes.

## What was not checked

- F00-04: the largest speed of a table tennis ball in air (8.6 m/s) was calculated from its mass, its size and a usual drag number of 0.47. The ball thrown at 10 m/s was calculated in the same way (5.3 m). These are no measurements.
- F00-04 shows mostly the view of Popper. Criticism of it is only named.
- The values for ovens, rooms and tanks are invented to show the idea.
- Choice answers and explanations were checked by reading only.
- The lessons have not been tried with learners.
- C09-03 (3Blue1Brown), C09-08, C09-09 and C09-10 (MATLAB) have a video. For the others, none could be confirmed.

## Levels 2 to 4

- These articles were written from standard control and system theory. They were not compared line by line with a book.
- Control is not part of the GATE 2027 Mechanical syllabus. Level 3 has the difficulty of GATE questions, but no past papers to compare with.
- Four moving figures (`src/lib/ctrl.mjs`) take the numbers of each question: a loop, a tank, a thermostat, and a mass with spring and damper.
- F00-04: the dates of Neptune, Vulcan and general relativity, and the ideas of Popper, Duhem, Quine and Kuhn are given in a very short form from general knowledge. The rule AIC and the split into bias and scatter are given in their standard form.
- C09-01: the year of Black's amplifier, Bode's integral and the limit K·θ = π/2 are given in their standard form.
- C09-02: the numbers for delayed neutrons (0.65%, mean life about 0.085 s) and for decay heat (6 to 7% right after the stop) are typical textbook values for uranium-235 reactors, without a source on the page. They need a check by a specialist.
- C09-09: the statements on the separation principle, the margin of 60° for a quadratic regulator, and the loss of this margin with an observer are given in their standard form.
- C09-10: the cart that plans ahead is a mass without friction. Its plans are found by a simple search inside the limits (`src/lib/state.mjs`), and one of them is tested against a search over all pushes from a grid.
