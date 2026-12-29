# G6 — Five-lesson functional pilot (v0.1.0 preview)

2026-12-29. Scope: a personal learning pilot, not a fully reviewed public curriculum. All five pilot lessons are source-checked AI-assisted author drafts with original evidence tasks and self-check solutions; no human independent scientific reviewer. Public hosting of previews is not publication acceptance.

## Frozen curriculum

135 slots, 24 atlas concepts, 31 explained edges, 15 measurable pilot outcomes, one allocated interactive laboratory (F00-03) within ten-lab ceiling. No additions to the remaining 130 lesson outlines. Learner-time estimates remain provisional: 45 + 75 + 90 + 45 + 60 = 315 min first pass, before revision.

## New lesson source/evidence record

| Lesson | Sources consulted | Original additions and limits |
|---|---|---|
| F00-02 | JCGM VIM 2012 entries 1.1, 1.9, 2.3, 2.9, 2.26, 2.35; SI Brochure; OpenStax University Physics §1.2 | Hypothetical temperature/length, compatible conversions, area/volume scaling, expanded uncertainty interval under stated assumptions; no calibration or uncertainty budget. |
| M01-01 | OpenStax College Algebra 2e §1.1; VIM/SI quantity-value conventions | Number classification and operation order, division by zero, exact vs approximate constants, engineering quantities; no formal proofs or floating-point analysis. |
| M01-02 | OpenStax College Algebra 2e §3.1; VIM measurement result; OpenStax Physics scientific methods | Explicit domain/range, rule/table/plot, five original synthetic readings vs linear model, residual sign and extrapolation limitation; no experimental validation or fitted model. |

References are already in the nine-source registry. No copied textbook problems, tables, figures, private KTU/KTH course files or notes. All three new lessons have three exercises, two progressive hints per exercise, one mastery check per exercise, five recall prompts and an oral challenge. G4/G5 prior review records retained. F00-03 prerequisite F00-02 is now authored.

## Personal study workflow

- Five self-marked lesson completion flags, not assessed mastery. Resume last visited lesson as before.
- 25 recall cards with reveal-first, explicit Again/Remembered ratings. First review due next local calendar day. Successful reviews on or after the due day advance 1,3,7,14,30 days (then remain at 30). Early success does not postpone the deadline; Again resets to one day. The schedule is a simple provisional heuristic, not validated optimal spacing.
- Due and new cards on My Study Desk; optional scheduled-card display. Error journal with lesson, date, mistake, correction and per-entry deletion.
- Versioned localStorage, corrupt/blocked storage fallback, no accounts or transmission; export-only JSON backup (no import or synchronization). Data is NOT encrypted and may be cleared by browser settings. No automated testing of learner mastery or actual study time. Paper alternatives remain usable without JavaScript.

## Local verification and release gate

Static build 10 routes; Python 32/32 schema and known-case arithmetic checks, Node 35/35 dimensional and study-state tests, 30/30 contrast token pairs. Hosted [site CI and Pages run 52512539980](https://github.com/Episteme-Commons/episteme-commons.github.io/actions/runs/52512539980) on deployed code commit e9036841314d38b476ff40b1cd2051646010c53f passed 32 Python, 35 Node, 30 contrast and 38/38 Chromium browser tests, then uploaded the verified dist artifact and successfully deployed to https://episteme-commons.github.io/. Hosted browser regression suite includes full five-lesson traversal, progress persistence, scheduling, journal safety, corrupt storage fallback, and new mobile light/dark WCAG-tagged axe scans. [Atlas integrity 52512539958](https://github.com/Episteme-Commons/episteme-commons.github.io/actions/runs/52512539958) passed. Local Chromium unavailable; no local manual screenshot review claimed. Public home and /study/ independently opened in the connected browser: five authored lessons, 0 of 5 marked studied and 25 new recall items, journal form and export button visible. No test data written to the user's study record.

## Exit / next

G6 implementation/deployment gate closed: five authored previews, local study controls, hosted checks and actual public Pages deployment confirmed. Scientific acceptance and learner mastery remain pending. G7 is real learner use and measured authoring/study effort, corrections, then prioritization of the next learning module; not more platform development.
