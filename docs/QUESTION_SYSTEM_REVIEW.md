# Question system: review record

Status: preview. No subject expert has reviewed the questions.

## What it does

- **While learning:** five untimed questions in each lesson, each placed near the idea it tests. A wrong answer names the likely slip where the bank holds a reason, and can be retried. Nothing is recorded.
- **Closing a topic:** ten questions drawn at random, spread over the lesson's three learning goals. Eight right completes the topic. A retake prefers questions not seen recently, so the first retake shares none. This replaces the "Mark lesson studied" button. Lessons marked before this change stay completed.
- **Missed questions:** they return on the study desk the next day, then after three days, and clear after two right answers in a row. Wrong answers also go to the error journal, one entry per question.
- **Final exam:** 10 to 100 questions drawn evenly from completed topics. Marking is always +3, −1 and 0, at 72 seconds a question with four choices. These follow the [BARC OCES/DGFS brochure](https://www.barc.gov.in/careers/barc_ts_OCES_DGFS_brochure.pdf), read on 30 December 2026: 100 questions in 120 minutes.

## Question banks

`curriculum/questions/` holds 30 questions per lesson: 5 for the lesson and 25 for closing sets and exams. The first option of a choice question is the right one; the site shuffles the order. Number questions change their values each time. In the exam they become four choices, built from the stored mistakes.

The questions are original and were written with AI help. The choice of 8 out of 10, the intervals and the bank size are design decisions, not findings from research.

## What was checked

- Every number question was solved again in Python by a separately written formula, for every combination of its values (`scripts/test_questions.py`).
- Eight questions on dimensions were recomputed from base exponents.
- Wrong choices differ from the right answer and from each other for every combination.
- Drawing, marking, timing, storage and the retry queue have tests (`scripts/test_questions.mjs`), and the whole cycle runs in a browser (`tests/questions.spec.ts`).

## What was not checked

- The wording and answers of the other choice questions were checked only by reading them.
- Nobody has measured how hard the questions are, or whether 25 per topic is enough for repeated exams.
- Results stay in one browser. There is no sync between devices.
