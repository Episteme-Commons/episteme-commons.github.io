# Question system: review record

Status: preview. No subject expert has reviewed the questions.

## What it does

- **While learning:** five untimed questions in each lesson, each placed near the idea it tests. A wrong answer names the likely slip where the bank holds a reason, and can be retried. Nothing is recorded.
- **Closing a topic:** ten questions drawn at random, spread over the lesson's three learning goals. Eight right completes the topic. A retake prefers questions not seen recently, so the first retake shares none. This replaces the "Mark lesson studied" button. Lessons marked before this change stay completed.
- **Missed questions:** they return on the study desk the next day, then after three days, and clear after two right answers in a row. Wrong answers also go to the error journal, one entry per question.
- **Final exam:** 10 to 100 questions drawn evenly from completed topics. Marking is always +3, −1 and 0, at 72 seconds a question with four choices. These follow the [BARC OCES/DGFS brochure](https://www.barc.gov.in/careers/barc_ts_OCES_DGFS_brochure.pdf), read on 30 December 2026: 100 questions in 120 minutes.

## Question banks

`curriculum/questions/` holds at least 30 questions per lesson: 5 for the lesson and 25 for closing sets and exams. The first option of a choice question is the right one; the site shuffles the order. Number questions change their values each time. In the exam they become four choices, built from the stored mistakes.

The questions are original and were written with AI help. The choice of 8 out of 10, the intervals and the bank size are design decisions, not findings from research.

## Levels (first topic: E03-11)

A topic is taught in up to four levels: 1 Foundations, 2 Core, 3 GATE and BARC, 4 Mastery. Each one has its own article (`src/lessons/<id>-level-<n>.mdx`), its own questions (`"level": 2`, `3` or `4`; no entry means level 1) and its own check.

- **Checks:** level 1 keeps the closing set of ten with eight right. Levels 2 to 4 ask five questions, because each needs several steps. Four right passes.
- **Skipping ahead:** any check can be taken first. Passing one also counts for the levels below it and completes the topic. A topic completed before it had levels counts as level 1.
- **Final exam:** it draws from the levels passed in each topic. With level 3 passed, about 60% of the questions of that topic are at level 3, 30% at level 2 and 10% at level 1. With level 4 passed, the shares are 10, 20, 50 and 20%.
- **Drawings:** a question can name a drawing from `src/lib/diagrams.mjs`. The labels take the numbers of the question.
- Topics without levels work as before.

The coverage against the BARC test is in [BARC_COVERAGE_REVIEW.md](BARC_COVERAGE_REVIEW.md).

Compared by the author with these questions of the official papers: 2022 ME-2 Q18, Q50 and Q53; 2023 Q26; 2024 Q56 and Q57; 2025 Q22 and Q43; 2026 Q34, Q51 and Q52. No question is copied. The comparison looked at the number of steps, the ideas that must be joined, and the theory that is assumed. Nobody has measured the difficulty with learners. GATE gives about 2.8 minutes for a question on average. The exam here keeps the 72 seconds of the BARC exam.

## What was checked

- Every number question was solved again in Python by a separately written formula, for every combination of its values (`scripts/test_questions.py`).
- Number questions of levels 2 to 4 were solved again with general methods: eigenvalues of the full stress tensor, a numeric search, a cut through the traction vector, and numeric second moments of area.
- Eight questions on dimensions were recomputed from base exponents.
- Wrong choices differ from the right answer and from each other for every combination.
- Drawing, marking, timing, storage and the retry queue have tests (`scripts/test_questions.mjs`), and the whole cycle runs in a browser (`tests/questions.spec.ts`).

## What was not checked

- The wording and answers of the other choice questions were checked only by reading them.
- Nobody has measured how hard the questions are, or whether 25 per topic is enough for repeated exams.
- Results stay in one browser. There is no sync between devices.

## Moving figures and answers given on a figure

- `src/lib/motion.mjs` draws every movement from the numbers of the question. `src/lib/beam.mjs` solves the beams. No figure is a recording.
- Before the answer, a figure may only show how the part moves under its load. The movement is drawn larger than it is, and it shows no value that the question asks for.
- After the answer, the solution runs in steps. Each step has one sentence. The reader can play, pause, go back and go on.
- `act` in a bank lets the reader answer on the figure: `turn` an element, `place` a mark or `sketch` a line. Every handle also has a slider, so the keyboard is enough. `tolerance` says how near the answer has to be.
- An exam keeps its figures still. There, an answer on a figure becomes four choices, and sketches are left out.
- With "reduce motion" on, nothing plays by itself, and each step shows its final state.
- Tests draw every scene for every number set at the start, the middle and the end. They compare the sketch answers with the beam solver and with a separate solution in Python.
