# G5 — F00-03 Dimensions and dimensional consistency

Status: authored lesson preview; source-checked, AI-assisted author self-check, no independent reviewer. Date: 2026-12-29. The bounded dimensional-algebra checker passed exact known-case computational checks; this does not establish full scientific verification or learner mastery.

## Scope and acceptance

- One original Type C lab in the existing F00-03 slot (one of the ten-lab ceiling). No changes to the 135 slots, 24 atlas concepts, 31 edges, 15 pilot outcomes, or nine-source registry.
- [Lesson](../src/lessons/f00-03.mdx), [case registry](../curriculum/labs/f00-03.json), [pure dimensional engine](../src/lib/dimensions.mjs), [lab component](../src/components/DimensionLab.astro) and [practice metadata](../curriculum/pilot-lessons.json).
- Six scenarios, three selectable right-hand candidates per scenario: constant-mass force, heat rate, pressure terms, proportional gain, kinetic energy, nondimensional time. Predict before checking. Signed exponent ledger shows each additive term and highlights differing exponents without relying on colour alone. Reset clears results and prediction. A paper alternative uses native disclosures and needs no JavaScript.
- One worked derivation plus three original exercises (two hints and mastery check each), five retrieval prompts and an oral interview challenge. Learner-time estimate 90 minutes remains provisional: 20 min reading/derivations, 25 min lab, 30 min exercises, 15 min recall and oral practice. F00-02 remains a prerequisite outline: no mastery claim.
- No new dependencies, backend, accounts, or simulation. Local browser assets for the lab script are approximately 3.26 kB gzipped (build output). No claim that this is a validated general engineering calculator.

## Model, assumptions and bounds

The engine encodes dimensions as ordered vectors (M,L,T,Θ), with I,N,J zero in the curated cases. For a product of quantity factors x_i raised to integer powers p_i, its vector is the exact sum of p_i times each factor's vector. Quotients have negative powers. A sum is homogeneous only when all terms match each other; the equation passes only when each term matches the target's vector. A dimension-one coefficient contributes zero.

Allowed: one to four additive terms, up to eight factors per term, integer powers −3…+3, base vector components −12…+12. Empty product represents a dimension-one scalar. Browser presents fixed choices, not arbitrary parsing or arbitrary variable input. No actual numerical values, unit scale, transcendental functions, roots, quantity-kind semantics, domains, controller stability or coefficient fitting are evaluated. The square-root exercise is paper-only. Scientific laws and applicability require independent evidence.

## Source and claim record

| Claim | Public source consulted | Treatment |
|---|---|---|
| Dimensions and units; seven base dimensions, derived powers, dimension-one quantities | [BIPM SI Brochure v4.01 (2026), §2.3.3–2.3.4](https://www.bipm.org/en/publications/si-brochure) | Original paraphrase and simplified four-dimension example set. |
| Products, quotients, addition, equality and dimension-one function arguments; dimensional consistency as necessary not sufficient | [OpenStax University Physics, §1.4](https://openstax.org/books/university-physics-volume-1/pages/1-4-dimensional-analysis) | Original derivations, examples, exercises; no copied questions or tables. |
| Force, pressure, heat rate, kinetic energy and proportional gain units | Hand derivations from coherent SI units and explicit law/assumption statements | Reference exponents below; pedagogical examples, not validation of physical laws. |

The SI dimensional framework is checked, not the complete thermodynamics, fluid mechanics or control curriculum. The heat-rate expression assumes steady single-phase flow, constant specific heat, negligible kinetic/potential-energy changes and no shaft work; the proportional example is an unsaturated normalised command with no bias; the pressure candidates are deliberately not asserted as a universal flow equation.

## Exact reference verification

The Node test uses hand-entered reference vectors, not a second invocation of the model to generate expected outputs. No floating-point tolerance is needed because vectors and powers are bounded integers.

| Target | Independent base-unit reduction | Vector M,L,T,Θ |
|---|---|---|
| Force | kg·m·s⁻² | (1,1,−2,0) |
| Heat rate | kg·m²·s⁻³ | (1,2,−3,0) |
| Pressure | kg·m⁻¹·s⁻² | (1,−1,−2,0) |
| Normalised command | 1 | (0,0,0,0) |
| Kinetic energy | kg·m²·s⁻² | (1,2,−2,0) |
| Time ratio | s/s | (0,0,0,0) |

Every one of 18 candidates has an explicit independent expected vector for every RHS term and expected status. Checked negative power, cancellation, zero powers, dimension-one product, equal terms with wrong target, incompatible sums, invalid quantities and invalid bounds. Both ½mv² and mv² pass by design; only one gives classical kinetic energy. Tests verify all 18 cases and all displayed quantity vectors, not physical accuracy or an independently reviewed derivation.

## Local and hosted verification

- Local: static build 9 routes, 27/27 Python schema/contract tests, 24/24 Node known-case and bounds tests, 30/30 contrast token pairs. G4's two hosted workflows were confirmed successful on commit a84e772.
- Browser tests: 26 tests defined, including pre-existing regression coverage plus G5 input gating, reset, invalid addition, dimension-one result, correct/incorrect predictions, no-JS fallback, light/dark mobile revealed accessibility. Local Chromium wrapper points to a missing executable in the new runtime; no local browser results or screenshot review claimed. First hosted site run 52508419552 passed build, contrast and exact Node tests, then passed 23/26 browser tests. The no-JS test selected three hidden/visible disclosures rather than the opened one; the two mobile axe checks identified a horizontally scrollable equation requiring keyboard focus. The follow-up fixes the test selector, shortens the equation and makes display-math overflow keyboard accessible. Hosted recheck [52508790167](https://github.com/Episteme-Commons/episteme-commons.github.io/actions/runs/52508790167) on code commit 65809da8c9df073b326a1d6f59293d74940598ab passed all 26/26 browser tests, build, contrasts and Node tests. [Atlas integrity 52508419722](https://github.com/Episteme-Commons/episteme-commons.github.io/actions/runs/52508419722) passed on the first G5 commit; the follow-up changes did not touch atlas or contract data. No manual screenshot review was possible in the local runtime.
- Source checked and author self-checked only. Independent review, measured learner time and publication acceptance remain pending.

## Next gate

G6: finish F00-02, M01-01 and M01-02; add basic local progress, retrieval schedule and error journal; test the complete five-lesson learning path, deploy the pilot via GitHub Pages only after the required checks pass. No course expansion or further labs before the pilot.
