# G4 — F00-01 Observation and inference

Status: authored lesson preview; scientific status **source-checked**, not technically verified or independently reviewed. 2026-12-29. AI-assisted original drafting and author self-check: ChatGPT. Independent reviewer: none. This is not a publication-acceptance decision or a measured learner result.

## Acceptance and scope

- First authored lesson of the existing five-lesson pilot; no changes to 135-slot curriculum, 24 atlas concepts, 31 atlas relationships or 15 pilot outcomes.
- Original [MDX explanation](../src/lessons/f00-01.mdx), [sensor-swap figure and worked example](../src/components/SensorSwap.astro), [synthetic data](../curriculum/examples/f00-01-sensor-swap.json) and [metadata, exercises, recall and oral challenge](../curriculum/pilot-lessons.json).
- Three exercises (one per existing outcome), two progressive hints per exercise, one model solution and mastery criterion per exercise. Five recall prompts with answers, one 90-second oral challenge and four follow-up probes. Solutions and worked example outcome are collapsed by default; learner attempts before revealing. No forced timing, grading or tracking claimed.
- 45-minute learner-time estimate remains provisional. Suggested allocation: 15 min reading/prediction, 20 min exercises, 10 min retrieval/oral work. Measure actual authoring and learner effort in G7.
- No video embedded: this Type A guided lesson combines a short public reading with an original annotated figure/example. No simulation or interactive lab allocated; the sensor swap is a synthetic illustration, not G5.

## Claim and source record

| Claim | Public source checked | Handling |
|---|---|---|
| Observation, hypothesis, empirical testing, model limitations | [OpenStax Physics §1.2 Scientific Methods](https://openstax.org/books/physics/pages/1-2-the-scientific-methods) | Original paraphrase and engineering illustration; not a universal linear method. |
| Deliberately varying factors and observing responses; other influences | [NIST/SEMATECH e-Handbook §5.1.1](https://itl.nist.gov/div898/handbook/pri/section1/pri11.htm) | Original sensor-position manipulation and controls; no statistical inference claim. |
| Celsius reading differences and kelvin intervals have equal numerical magnitudes | [BIPM SI Brochure 9th ed., v4.01, kelvin passage](https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-EN.pdf/2d2b50bf-f2b4-9661-f402-5f9d66e4b507?version=7.0#page=19) | Use Celsius reading notation and kelvin difference, not absolute Celsius-to-kelvin equivalence. |
| Comparative fit is not unique proof; alternative explanations, auxiliary assumptions, sensor issues, other CFD outputs | Author synthesis, consistent with the OpenStax and NIST discussions above | Clearly conditional statements; CFD example is hypothetical, not validation evidence. |

Sources are linked, not reproduced. The plate sketch, numbers, pedagogical prompts and solutions are original; no KTU/KTH/ACE course slides or questions are copied. Source metadata is stored in the atlas source registry. Two new public source records only; no new concepts/slots.

## Verification and limitations

Arithmetic self-check using synthetic dataset: initial difference 60−50 = +10 K; post-swap 59−51 = +8 K; ideal position-only prediction +10 K; offset-only prediction −10 K. In the offset-only alternative, an example uniform 55 °C plate with fixed A +5 K and B −5 K has B reading 50 °C at centre after swap and A 60 °C at edge. Equivalent absolute kelvin differences checked numerically. These are arithmetic checks of invented inputs, not an instrument model, performance specification, experimental study or validated simulation.

- Scientific source-check record and solution reasoning self-check in lesson metadata.
- Mastery rubric: E1 six correct classifications with reasons; E2 plausible distinct alternative plus comparison with differing results and a control; E3 response, changed factor, three controls and conditional testable prediction. Recall and oral challenges support formative assessment. Self-grade only; no independent expert marking.
- Automated schema/graph checks and [F00-01 regression tests](../scripts/test_f00_01.py) cover outcome mapping, source status, counts, synthetic arithmetic and metadata.
- Browser checks cover predict-before-reveal, hints/solutions, recall answers, visible review status, mobile overflow and axe scans. Automated accessibility checks do not certify WCAG or learning effectiveness.

Local acceptance: 9 routes generated; 24/24 Python tests, 30/30 contrast checks, 21/21 Chromium browser tests (including 12 automated accessibility scans). Desktop and mobile screenshots inspected for the worked example and reveal state. Mobile table column heading wraps at narrow widths; contents remain readable.

## Previous G3 hosted status

G3 local check passed. Hosted site run 52502663310 built successfully and passed token contrast, but failed at Playwright dependency installation on the Ubuntu 26.04 runner; browser tests were skipped. The workflow is now pinned to Ubuntu 24.04 to match Playwright 1.56 support. Hosted re-run status must be established separately. Atlas run 52502663162 passed.

## Next gate

G5: first original laboratory (F00-03 dimensional consistency) with stated model, assumptions, units, parameter bounds, accessible alternative and independent analytical/known-case tests. No additional slots. Then complete remaining pilot lessons and progress/retrieval functionality for G6.
