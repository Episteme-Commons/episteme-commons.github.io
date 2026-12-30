# Matrices and probability lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| M04-01 Matrices and linear systems | OpenStax, College Algebra 2e §7.6 and corequisite edition §7.7 | Two lines, the second one turns |
| M04-02 Linear transformations and vector spaces | Margalit and Rabinoff, Interactive Linear Algebra, §2.5, §2.9, §3.1 and §4.3 | A grid that leans |
| M04-03 Eigenvalues and eigenvectors | MIT 18.06SC, session on eigenvalues and summary of session 3.1 | An arrow and its image |
| M04-04 Probability and conditional probability | MIT 18.05, readings of classes 1 to 5 | True and false alarms as areas |
| M04-05 Random variables and distributions | MIT 18.05 readings and the NIST handbook page on the Weibull distribution | Number of bad parts in a box |
| M04-06 Expectation, variance and sampling | OpenStax, Introductory Statistics 2e §7.3 and MIT 18.05 readings | A mean that scatters less and less |
| M04-07 Estimation, confidence intervals and testing | MIT 18.05 statistics readings, OpenStax, Introductory Statistics 2e §8.1 and the NIST handbook on confidence limits | An interval that shrinks with more tests |
| M04-08 Regression, correlation and uncertainty | OpenStax, Introductory Statistics 2e §12.3 and the NIST handbook on propagation of error | Squares at five points while the line turns |

They add 37 concepts, 58 relationships and 17 sources to the atlas.

## How it was checked

- The OpenStax and MIT pages were read as summaries. Of Interactive Linear Algebra, only the table of contents was read; the sections are linked because their titles match. The text, examples, exercises and questions are original.
- Every number question is solved a second time by a different method, for all combinations of its values: determinants by the sum over all orders, systems by determinants, ranks by the largest square part, and eigenvalues by a search for the change of sign.
- The figure test puts each point back into the equations, adds the columns, and finds angles from the dot product.
- Three moving figures (`src/lib/matrix.mjs`) show row steps, row times column, and an arrow that turns with its image. A test compares them with independent values: the solution must fit each later table, (A·B)·x must equal A·(B·x), and the largest stretch is found by turning in small steps.
- Chance questions are solved a second time by listing all cases, by counting a crowd, by adding areas in thin strips, or by a search for the limit. The function `normal()` of the questions is compared with a strip sum of the bell curve.
- Eight moving figures (`src/lib/chance.mjs`) show paths, areas, bars, bells, densities, tests, repeated samples and a cloud of points. A test compares their numbers with independent sums.

## What was not checked

- The MIT readings, the OpenStax sections and the NIST pages on limits and propagation were read as summaries; of the MIT statistics readings, only classes 10 to 14. The NIST page was found by search and was not read in full.
- The articles of levels 2 to 4 were written from standard linear algebra and probability theory and compared by their author with the topics of the GATE 2027 syllabus. M04-07 and M04-08 go further than this syllabus, since quality control and experiments need them. They were not compared line by line with a book.
- The operation counts, the loss of digits with the condition number and the uses in data and reactors are common knowledge of the field, without a source on the page.
- Choice answers and explanations were checked by reading only.
- The lessons have not been tried with learners.
