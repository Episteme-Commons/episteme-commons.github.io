# E04 Thermodynamics: learning outcomes (draft v0.3)

Status: accepted as planning template under Master Specification v1.1; all lessons remain Draft. This version replaces v0.2. The master specification's implementation amendments, review-status separation, ceiling, and scope rules take precedence over this historical baseline; the numerical tolerances below are provisional, not validated.

## What changed from v0.2

Nine amendments from the ChatGPT review, all checked and accepted, two of them errors I introduced in v0.2:

1. **E04-04 prerequisite restored.** v0.1 listed integration as a prerequisite and v0.2 dropped it. E04-04 integrates p dV, so it now lists M03 (integration) again.
2. **E04-04 path-dependence evidence corrected.** v0.2 said "one cycle where net work differs by path", which is wrong. The test is now two different processes between the same two end states, with the boundary work computed for each.
3. **E04-06 control-volume bridge added.** A new outcome states mass conservation for a control volume and a second derives the steady-flow energy equation, with flow work and enthalpy, from the closed-system balance. An in-lesson mass-conservation primer replaces the dependence on E05.
4. **E04-08 entropy-principle conditions stated.** What cannot be negative is entropy generation, not the entropy of a non-isolated system. The lesson now has an outcome and an evidence task for exactly this.
5. **E04-12 modifications moved to Brayton.** Intercooling, reheating and regeneration now attach to the Brayton cycle. Otto and Diesel keep only their own parameters (compression ratio, cutoff ratio).
6. **Diesel closed-form check added** to E04-12 and to the verification rules.
7. **E04-14 count fixed.** The lesson listed four process families and asked for three problems. It now asks for four, one per family.
8. **Numerical tolerances specified** for every benchmark (see "Tolerances"). They are proposed defaults, not validated values.
9. **Learner mastery separated from publication acceptance** (see the two sections below).

Other changes:

- **Combustion** is now an optional separate lesson, E04-15 (Type A), not folded into E04-12. It is built only if a diagnostic or a checked syllabus shows a gap.
- A **budget note** records that E04's cost per lesson does not match the per-lesson rate behind the project budget.

## Effort

**Core: 3 A × 3 h + 7 B × 9 h + 2 B × 12 h + 2 C × 25 h = 146 h** (14 lessons, about 10.4 h per lesson). This is unchanged from v0.2 and is a planning figure, not a measurement.

- E04-15, if triggered: +3 h (Type A), so 149 h.
- Risk: E04-12 now carries the Diesel closed form and the Brayton modifications. It may need 28 h instead of 25 h. Timing the first lab will tell.
- The E04-06 primer is meant to fit inside the existing 12 h.

## Key
Level: R recall, D explain, A apply, X derive, S synthesise or critique. Prereq: lesson IDs or other modules.

## Lessons

### E04-01 Systems, states and properties (A)
Prereq: P02 energy basics. Concepts: thermo.system, thermo.state, thermo.property.
1. Classify a device as closed, open or isolated and draw its boundary (A). Evidence: 6 cases, boundaries drawn and justified.
2. Separate intensive from extensive properties and state quantities from path quantities (D). Evidence: sort 12 quantities with one-line reasons.
3. Check a thermodynamic equation for dimensional and unit consistency (A). Evidence: find the error in 3 planted-error equations.

### E04-02 Temperature, zeroth law, ideal-gas model (A)
Prereq: E04-01. Concepts: thermo.temperature, thermo.ideal-gas.
1. State the zeroth law and why it makes temperature measurable (D). Evidence: 5-sentence explanation judged against a rubric.
2. Apply pV = mRT with absolute temperature and pressure (A). Evidence: 4 numerical problems, 2 with deliberate unit traps.
3. Name two conditions where the model fails and estimate the error with the compressibility factor Z (S). Evidence: one problem comparing ideal-gas and Z-corrected results from a published chart.

### E04-03 Pure substances and phase change (B)
Prereq: E04-02. Concepts: thermo.saturation, thermo.quality, thermo.property-table.
1. Place a state on T-v and P-v diagrams and name its region (A). Evidence: 6 states plotted by hand.
2. Compute quality and a mixture property from saturation data (A). Evidence: 3 problems with answers from published tables.
3. Read property tables with interpolation for water and one refrigerant (A). Evidence: 5 lookups with the table edition cited.
4. Explain why saturation temperature depends on pressure (D). Evidence: written explanation judged against a rubric.

### E04-04 Work and heat (A)
Prereq: E04-01, M03 integration. Concepts: thermo.work, thermo.heat, thermo.path-function.
1. Compute boundary work for isobaric, isothermal and polytropic processes by integrating p dV (X). Evidence: three derivations from scratch.
2. Show that work and heat depend on the path and state the sign convention used (D). Evidence: choose two states of a gas on a p-V diagram and compute the boundary work for two different paths between them, for example isobaric-then-isochoric and isochoric-then-isobaric. The works differ, and the area between the paths equals the net work of the cycle they form. State the sign convention.
3. Separate heat, temperature and internal energy (D). Evidence: 4 true/false items with reasons.

### E04-05 First law, closed systems (B)
Prereq: E04-03, E04-04. Concepts: thermo.first-law, thermo.internal-energy.
1. Write and apply the closed-system energy balance, including kinetic and potential terms when they matter (A). Evidence: 4 problems.
2. Compute internal-energy change from tables and from constant specific heats and state when each is valid (A). Evidence: same problem solved both ways with the discrepancy explained.
3. Track states in a table for a two-stage process (A). Evidence: heating then expansion problem with a state table.

### E04-06 First law, control volumes (B, 12 h)
Prereq: E04-05. Mass conservation is taught in a short primer inside this lesson (one page, no transport theorem). E05 treats it in full and is a pointer, not a prerequisite. Concepts: thermo.mass-balance, thermo.enthalpy, thermo.steady-flow, thermo.flow-work.
1. Write the mass balance for a control volume and compute mass flow rate from density, area and velocity for uniform flow (A). Evidence: 2 problems, one with two inlets and one outlet.
2. Derive the steady-flow energy equation from the closed-system balance by following a fixed mass through the control volume, and show where flow work enters and why h = u + pv appears (X). Evidence: written derivation including the flow-work term.
3. Apply it to a nozzle, diffuser, turbine, compressor, pump, throttle and heat exchanger with the correct simplifications (A). Evidence: one problem per device, assumptions listed.
4. Analyse a mixing chamber and a multi-device system (A). Evidence: 2 problems.
5. Set up a transient filling or emptying problem (A). Evidence: governing equations written with assumptions; solving is optional.

### E04-07 Second law and Carnot (B)
Prereq: E04-06. Concepts: thermo.second-law, thermo.reversibility, thermo.carnot.
1. State Kelvin–Planck and Clausius and show they are equivalent (X). Evidence: written proof.
2. Give a physical example of three sources of irreversibility (D). Evidence: three examples.
3. Derive Carnot efficiency and show it is an upper bound for any engine between the same two reservoirs (X). Evidence: derivation with the reservoir temperatures T_H and T_L defined as the actual source and sink temperatures.
4. Define the thermodynamic temperature scale (D). Evidence: short explanation.

### E04-08 Entropy (B, 12 h)
Prereq: E04-07, M03 integration. Concepts: thermo.entropy, thermo.entropy-generation.
1. Use the Clausius inequality to define entropy as a property (X). Evidence: derivation.
2. State the entropy principle with its conditions: entropy generation S_gen is never negative and is zero only for a reversible process; for an isolated system, or a system together with its surroundings, entropy therefore cannot decrease; the entropy of a non-isolated system can decrease when it rejects heat (D). Evidence: one worked example in which a cooled system's entropy falls while the total generation is positive.
3. Derive the Tds relations (X). Evidence: derivation.
4. Compute entropy change for ideal gases (constant and variable specific heats), incompressible substances and table data (A). Evidence: 4 problems, one per case.
5. Write an entropy balance for a closed system and for a control volume and compute entropy generation (A). Evidence: 2 problems; one must be shown impossible by negative generation.
6. Explain what entropy generation says about a process without equations (D). Evidence: 3-minute oral explanation.

### E04-09 Isentropic processes and device efficiency (B)
Prereq: E04-08. Concepts: thermo.isentropic, thermo.isentropic-efficiency.
1. Derive the T–p and T–v relations for an isentropic ideal-gas process **assuming constant specific heats and constant k = c_p/c_v** (X). Evidence: derivation with assumptions stated; one problem showing the error when c_p varies, using s° tables.
2. Compute isentropic efficiency for turbine, compressor, pump and nozzle and find the real exit state (A). Evidence: one problem per device.

### E04-10 Exergy (B)
Prereq: E04-08. Concepts: thermo.exergy, thermo.dead-state.
1. Define the dead state and compute exergy of heat, of a closed system and of a flowing stream (A). Evidence: 3 problems.
2. Show X_dest = T0 · S_gen and compute exergy destruction (X). Evidence: derivation plus 1 problem.
3. Compute second-law efficiency and distinguish it from first-law efficiency (A, S). Evidence: one device where the first-law efficiency is high but the second-law efficiency is low.

### E04-11 Vapour power cycles (C, lab)
Prereq: E04-09. Concepts: thermo.rankine, thermo.regeneration.
1. Draw the ideal Rankine cycle on T-s and label each process (A). Evidence: diagram.
2. Compute net work, heat input and efficiency from tables (A). Evidence: textbook example reproduced with published answers.
3. Explain and quantify the effect of boiler pressure, condenser pressure, superheat, reheat and regeneration (A, S). Evidence: lab parameter study with predictions written first.
4. Include real turbine and pump irreversibility (A). Evidence: one problem with isentropic efficiencies.

### E04-12 Gas power cycles (C, lab)
Prereq: E04-09. Concepts: thermo.otto, thermo.diesel, thermo.brayton.
1. State the air-standard assumptions and their effect on accuracy (D). Evidence: list with one consequence each.
2. Derive the ideal efficiencies under constant specific heats (X). Evidence: three derivations:
   - Otto: η = 1 − r^(1−k)
   - Diesel: η = 1 − r^(1−k) · (r_c^k − 1) / (k (r_c − 1)), with r_c the cutoff ratio
   - Brayton: η = 1 − r_p^(−(k−1)/k)
3. Compute Otto, Diesel and Brayton performance for given compression ratio, cutoff ratio or pressure ratio and temperature limits (A). Evidence: lab runs plus 1 hand problem per cycle.
4. Apply intercooling, reheating and regeneration to the Brayton cycle and quantify each, including regenerator effectiveness (A, S). Evidence: lab parameter study with predictions written first, plus 1 hand problem. Stretch, not required: show that for two-stage compression with intercooling to the inlet temperature the minimum work occurs at p_x = √(p_1 p_2).

### E04-13 Refrigeration and heat pumps (B)
Prereq: E04-09. Concepts: thermo.cop, thermo.vapour-compression.
1. Define COP for refrigeration and heat pumps and derive the reversible limits **COP_R,max = T_L/(T_H − T_L) and COP_HP,max = T_H/(T_H − T_L)**; show COP_HP = COP_R + 1 for the same cycle (X). Evidence: derivation.
2. Analyse ideal and actual vapour-compression cycles with a refrigerant table or p-h chart (A). Evidence: 2 problems.
3. Describe gas refrigeration and absorption cycles and where each is used (D). Evidence: short comparison.
4. Explain the trade-off between evaporator and condenser temperatures and COP (S). Evidence: sensitivity question with a numeric answer.

### E04-14 Mixtures and psychrometrics (B)
Prereq: E04-02, E04-05. Concepts: thermo.mixture, thermo.humidity.
1. Apply Dalton's and Amagat's laws and compute mixture properties (A). Evidence: 2 problems.
2. Define humidity ratio, relative humidity and dew point and read a psychrometric chart (A). Evidence: 4 chart readings checked against a published chart.
3. Analyse the four process families: heating, cooling with dehumidification, humidification and adiabatic mixing of two streams (A). Evidence: 4 problems, one per family.

### E04-15 Introductory combustion (A, optional, conditional)
Built only if the diagnostic or a checked syllabus shows that it is needed. Prereq: E04-06, E04-14, and stoichiometry (mole balance) from chemistry. Concepts: thermo.combustion, thermo.flame-temperature.
This is the only lesson that touches chemical thermodynamics, and only at the level of a first-law energy balance for a reacting system.
1. Balance a complete-combustion reaction for a hydrocarbon and compute air-fuel ratio, including excess air (A). Evidence: 3 problems.
2. Use enthalpy of formation to compute the heat of reaction and compare it with a published lower and higher heating value (A). Evidence: 1 problem with the published value cited.
3. Estimate adiabatic flame temperature by a first-law balance, first with a constant-specific-heat estimate and then by iterating with tables (A). Evidence: 1 problem solved both ways, with the difference explained and the neglected dissociation named.

## Twelve unseen problem types (module assessment)

The learner solves one unseen problem of each type without hints. The problem bank holds at least two variants of each type (24 problems), so a retake is possible. Pass mark is set after a pilot.
1. Fix a state from two independent properties, including quality.
2. Closed-system energy balance with boundary work.
3. Steady-flow single device (including a transient setup question).
4. Multi-stream steady flow: mixing chamber or heat exchanger.
5. Feasibility of an engine, refrigerator or heat pump using the second law.
6. Entropy change and entropy generation for a process.
7. Isentropic efficiency and real exit state.
8. Exergy destruction and second-law efficiency of a device.
9. Rankine cycle with reheat or regeneration.
10. Air-standard cycle: Otto, Diesel or Brayton (a Brayton variant may include intercooling, reheating or regeneration).
11. Vapour-compression refrigeration or heat-pump COP.
12. Psychrometric process analysis (gas mixtures are tested only inside this type).

If E04-15 is built, a thirteenth type (combustion air-fuel ratio and flame temperature) is added, with the same rules.

## Verification rules

- **Property data:** compare against published reference points, such as the IAPWS-IF97 verification values and textbook tables, copied from the source with edition and page cited, not generated by the library under test.
- **Device energy balance:** a zero residual only shows internal consistency. Also compare device exit states and energy transfers against textbook problems with published answers and against hand-computed cases.
- **Carnot bound (labs):** define reservoir temperatures T_H (source) and T_L (sink) as at least the maximum and at most the minimum cycle temperatures. Cycle efficiency must not exceed 1 − T_L/T_H; test it with the stated assumptions.
- **Closed-form checks:** Otto, Diesel and Brayton lab results must match the formulas in E04-12 for the ideal air-standard case (constant c_p, k). Limiting cases are tested too: r_c → 1 in the Diesel formula must recover the Otto efficiency.
- **Regression tests:** unit tests for units, conservation, limiting cases (r → 1, r_c → 1, saturation limits) and numerical tolerance. Browser tests do not count as physics verification.

## Tolerances (proposed defaults, not validated)

These are my proposals. They have not been tested against any source. Revise each one at its first source-check, and record the revision in the lesson's correction history.

| Check | Compared against | Proposed tolerance |
|---|---|---|
| Property function vs IAPWS-IF97 verification values | The published verification table, with the digits it gives | Relative error ≤ 1e-6 per quantity, or as many digits as the table gives. If the library uses another formulation, name it and take the tolerance from that formulation's published uncertainty |
| Property function vs a textbook table | The cited edition and page | The larger of the table's printed rounding and 0.5% relative, since editions differ |
| Textbook worked example reproduced | The published answers | Within the textbook's own rounding, or 1% relative where the book shows few digits |
| Device energy-balance residual (algebraic code) | Zero | ≤ 1e-9 relative to the largest energy transfer. This shows consistency only |
| Otto, Diesel, Brayton closed form | The formulas in E04-12 | ≤ 1e-6 relative for algebraic evaluation; ≤ 0.1% for numerically integrated processes |
| Carnot bound | 1 − T_L/T_H | Efficiency strictly below the bound, with a floating-point margin of 1e-9. A violation is a test failure, not rounding |
| Limiting cases | Known limits (r → 1, r_c → 1, x = 0 or 1) | ≤ 1e-6 |
| Learner numerical answer, table-based problem | Model solution | ±2% with units and signs correct |
| Learner numerical answer, closed-form ideal-gas problem | Model solution | ±1% with units and signs correct |
| Psychrometric chart reading | The published chart | ±1 smallest division on the chart |

The two learner tolerances are grading rules for mastery, not publication checks. Pass marks come from the pilot.

## Two separate questions

The module answers two different questions, and the platform must not mix them.

### A. Publication acceptance: is this module fit to publish?

A property of the content. It does not depend on any learner.

1. Every lesson has the outcomes above, each with an evidence task, at least 6 graded exercises and 5 oral questions.
2. Each lesson has a review record and has reached at least **Technically verified** on the status ladder. Draft → Source-checked → Technically verified → Independently reviewed → Published.
3. Both labs (E04-11, E04-12) pass the verification rules and the tolerances, and the evidence is committed.
4. Every equation and table value has a cited source with edition and page.
5. The 12 problem types have written model solutions checked by someone other than the author. Otherwise the module is labelled "not independently reviewed" and shows that label to the learner.
6. A licensing note exists for each source of tables and values (see Open decisions).

### B. Learner mastery: has this person learned it?

A property of one learner's record. It does not change the lesson's review status.

1. Per outcome: the evidence task is passed against its rubric at the stated level (R, D, A, X or S).
2. Per lesson: all outcomes passed, the exercises done, and the oral questions answered.
3. Per module: all lessons passed and the 12 unseen problems solved at the pass mark set by the pilot.
4. A learner may study a lesson at any review status, and the interface shows the status next to the lesson. A learner passing an evidence task never counts as review of the lesson.

## Review record per lesson
Reference textbook and edition; derivations checked by whom; exercises independently solved by whom; simulation tests; known limitations; reviewer identity and date or "none"; correction history. The checker's identity is always recorded.

## Exclusions (backlog)
Maxwell relations and general property relations; statistical and non-equilibrium thermodynamics; real-gas equations of state beyond Z. Chemical thermodynamics is excluded except for the first-law reacting-system balance in E04-15, if built. Chemical equilibrium, the Gibbs function and dissociation calculations stay out.

## Budget note

- E04's core cost is 146 h for 14 lessons, about 10.4 h per lesson.
- The roadmap's 775 h content budget over 135 lessons implies about 5.7 h per lesson.
- At E04's rate, 135 lessons would cost about 1,400 h of content work. Adding the 220 h of platform, atlas and audit work from the same table gives about 1,600 h, before any contingency.
- Either most other modules must be much lighter than E04 (mostly Type A) or the budget must rise. Nothing yet shows E04 is heavier than the average module, because no other module is specified. Settle this after two more modules are specified and timed, not before.
- The roadmap's 34 h study-time figure is not measured. For scale: 14 lessons × 6 exercises = 84 exercises, and at my assumed 15 minutes each that is 21 h before reading and oral practice. A learner who has recently studied thermodynamics may go faster. Measure with one real learner before using the figure.

## Open decisions
- **Combustion:** E04-15 is built only if a diagnostic or a checked syllabus shows a gap. Whether BARC's test covers it is unverified.
- **Reference textbook and edition.** ChatGPT proposes Çengel, Boles and Kanoğlu as primary, with Moran, Shapiro, Boettner and Bailey and Callen as supplements. Not yet chosen.
- **Refrigerant library or tables only.** Check licences if a library is used.
- **Licensing of reference data.** Check the terms for reproducing IAPWS verification values and textbook tables before publishing. Write original problems, cite the textbook for answers, and do not copy its problem text or tables.
- **Mass-conservation primer:** default is the in-lesson primer in E04-06. Revisit if E05 is built first.
- **Who the independent reviewer is.** None is secured. Two AI reviews agreeing is not expert review.
