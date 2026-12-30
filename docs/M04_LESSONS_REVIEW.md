# Matrices and probability lessons: review record

30 December 2026. Status: preview. No subject expert has reviewed these lessons.

## What was added

| Lesson | Sources | Interactive figure |
| --- | --- | --- |
| M04-01 Matrices and linear systems | OpenStax, College Algebra 2e §7.6 and corequisite edition §7.7 | Two lines, the second one turns |
| M04-02 Linear transformations and vector spaces | Margalit and Rabinoff, Interactive Linear Algebra, §2.5, §2.9, §3.1 and §4.3 | A grid that leans |
| M04-03 Eigenvalues and eigenvectors | MIT 18.06SC, session on eigenvalues and summary of session 3.1 | An arrow and its image |

They add 14 concepts, 21 relationships and 8 sources to the atlas.

## How it was checked

- The OpenStax and MIT pages were read as summaries. Of Interactive Linear Algebra, only the table of contents was read; the sections are linked because their titles match. The text, examples, exercises and questions are original.
- Every number question is solved a second time by a different method, for all combinations of its values: determinants by the sum over all orders, systems by determinants, ranks by the largest square part, and eigenvalues by a search for the change of sign.
- The figure test puts each point back into the equations, adds the columns, and finds angles from the dot product.
- Three moving figures (`src/lib/matrix.mjs`) show row steps, row times column, and an arrow that turns with its image. A test compares them with independent values: the solution must fit each later table, (A·B)·x must equal A·(B·x), and the largest stretch is found by turning in small steps.

## What was not checked

- The articles of levels 2 to 4 were written from standard linear algebra and compared by their author with the topics of the GATE 2027 syllabus. They were not compared line by line with a book.
- The operation counts, the loss of digits with the condition number and the uses in data and reactors are common knowledge of the field, without a source on the page.
- Choice answers and explanations were checked by reading only.
- The lessons have not been tried with learners.
