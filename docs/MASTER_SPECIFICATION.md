# Episteme Commons — Master specification v1.1
Status: approved planning baseline, 2026-12-29. Changes require explicit rationale and approval before scope expansion.
## Mission
Understand. Connect. Question. Open first-principles mathematics, science, engineering and scientific reasoning. Develop independent intuition, derivation, application, synthesis and criticism. BARC is an initial deadline, not the public identity.
## Pedagogy
Every substantial concept addresses meaning, motivation, mechanism, context, conditions, origin where relevant, interpretation of terms, relationships and why they hold, distinctions, measurement, evidence, counterfactuals, limitations and uncertainty. Integrate philosophy of science throughout. Learning cycle: question, visualise, formalise, derive, apply, experiment, critique, explain. Predict before simulation; attempt before revealing solutions. Distinguish definitions, laws, models, correlations, hypotheses and observations. Cite sources; distinguish official exam facts from estimates. No invented exam weights.
## Design
Scientific Editorial: Ciechanowski (interactive engineering articles), Distill (scientific editorial structure), 3Blue1Brown (visual mathematical intuition), Seeing Theory (parameter exploration), PhET (experiments), Brilliant (progressive practice). Inspiration, not copying assets or branding. References: https://ciechanow.ski/ https://distill.pub/ https://www.3blue1brown.com/ https://seeing-theory.brown.edu/ https://phet.colorado.edu/ https://brilliant.org/
Light paper #F6F5F0, graphite #202C33, teal #176B65, cobalt #3267A8, copper #B56B35, violet #7562A8. Dark obsidian #111820, slate #1C2832, silver #DCE4E8; adapt accents for contrast. Source Serif 4 headings, Inter body/UI, IBM Plex Mono technical data, KaTeX math. 17–19px body, 65–75 character reading measure. Responsive article-first layout, restrained borders, whitespace, meaningful colour with redundant labels. WCAG 2.2 AA target, keyboard controls, reduced motion, captions/transcripts, accessible alternatives to plots. No decorative animation or gamification clutter.
## Information architecture
Home/continue; curriculum; lesson reader; labs; practice; knowledge atlas; progress; references. Desktop curriculum sidebar and article outline; mobile collapsible navigation. Search, prerequisites, previous/next, glossary. No account required. Browser-local progress with export/import; no personal exam or identity information in public repository.
## Lesson contract
Stable ID, title, objectives, prerequisites, estimated duration, source references, review status, motivating question, explanation, visual model, equations with units and assumptions, worked example, independent exercises with progressive hints, connections with reasons, limitations, recall and oral challenge. Not every lesson requires a simulation or video; use only when educationally useful. Curated external videos with attribution and fallback links, no unlicensed copies. Labs include model equations, initial/boundary conditions, units, parameter bounds, reset, accessible explanation, verification against analytical or benchmark cases.
## Curriculum and scope
Primary audience: mechanical engineering graduates rebuilding conceptual foundations and independent problem-solving. Secondary: undergraduates and early-career researchers. Public identity is not exam-specific. Three independent tracks: immediate study, incremental platform, long-term public commons. Never block study on authoring.
Fixed ceiling: 135 core lessons, at most 10 original interactive labs. Assessment is cross-cutting.
| Module | Scope | Slots |
|---|---|---:|
| F00 | Scientific reasoning and measurement | 5 |
| M01 | Arithmetic, algebra, functions | 8 |
| M02 | Geometry, trigonometry, vectors | 6 |
| M03 | Calculus and differential equations | 10 |
| M04 | Linear algebra, probability, statistics | 8 |
| P02 | Fundamental physics | 8 |
| E03 | Engineering and solid mechanics, materials | 12 |
| E04 | Thermodynamics | 14 |
| E05 | Fluid mechanics | 12 |
| E06 | Heat and mass transfer | 10 |
| E07 | Machine design and theory of machines | 10 |
| E08 | Manufacturing and industrial engineering | 12 |
| C09 | Control and system dynamics | 10 |
| R10 | Computational and experimental research | 10 |
E04 v0.3 is the accepted planning template, not verified content. Combustion E04-15 is conditional on a verified requirement or relevant diagnostic gap; activation requires replacement within ceiling or explicit scope amendment. Standalone chemistry/electrical engineering, accounts, AI tutors, social features, native apps, industrial simulation and accreditation are excluded.
Progressive elaboration: inventory titles and high-level prerequisites for all slots; specify outcomes and evidence only for the upcoming module; implement and verify current lessons; measure actual learning. Shared rubrics by outcome type. Each outcome has stable ID, observable action, level and evidence task. Atlas data precedes lesson implementation: stable concept IDs, definitions, typed edges with reasons, conditions and sources; validate references and prerequisite cycles. Retrieval practice, error journal and fixed 1/3/7/14/30-day review intervals start in pilot.
## Architecture
Astro + TypeScript + MDX, static GitHub Pages; KaTeX; SVG first, lightweight client islands, Plotly/D3/Three only where justified, optional Manim pre-rendered assets. Local storage/IndexedDB versioned progress, JSON export/import. No backend, login, paid infrastructure or AI dependency for v1.0. GitHub Actions build/test/deploy subject to available permissions.
## Release gates
| Gate | Acceptance evidence |
|---|---|
| G0 | Approved v1.1 specification and E04 baseline |
| G1 | 135 named slots, module counts and high-level dependencies |
| G2 | Concept and lesson schemas, typed relationships, automated integrity tests |
| G3 | Responsive reader, keyboard navigation, light/dark tokens and contrast checks |
| G4 | One complete lesson with sources, outcomes, exercises and recall |
| G5 | One interactive lab with independent numerical reference checks |
| G6 / v0.1 | Five lessons, one verified lab, 25 recall questions, 15 exercises, local progress, basic error journal and review schedule, verified deployment |
| G7 | Record actual authoring and learner effort, assessment results and revise estimates once |
| G8 | Progressive curriculum production: 20, 50, 80, 135 lessons; no more than ten labs |
| G9 | Assessment coverage, search, licensing, corrections, accessibility, numerical and browser regression audits |
| G10 / v1.0 | All 135 core lessons technically verified, outcomes/evidence mapped, module assessments and solutions checked, prerequisites resolve, progress export/import tested, deployment verified, no critical known defects; independent review status disclosed |
Pilot: F00-01 observation and inference (A), F00-02 measurement and units (B), F00-03 dimensions (C), M01-01 numbers and quantities (A), M01-02 functions and graphs (B).
## Effort and calibration
Type A guided 2–4 h (planning midpoint 3); B original 6–12 h (9); C lab 15–40 h (25). Estimates include content checks but exclude external reviewer availability. E04: 3 A, 9 B, 2 C, 146 h; 45–71 h provisional learner effort, not measured. Project scenarios (A/B/C): 100/25/10 = 775 h; 75/50/10 = 925 h; 40/85/10 = 1135 h. Add 220 h infrastructure/audits and 25% contingency: 1244, 1432, 1694 h rounded up. E04 extrapolation approximately 2035 h including overhead and contingency, stress test only. No fixed delivery date. Pilot estimate 49–114 h; measure before reforecasting. Specification consolidation time-box 2–4 h; inventory/schema 4–8 h. 
## Review and publication
Independent fields: scientific status draft/source-checked/technically verified/independently reviewed; publication unpublished/preview/published/archived. AI-assisted drafting allowed, no unverified automatic publication. Record sources and editions, derivation and independent calculation checks, checker identity, date, limitations, correction history. No confirmed human reviewer; AI agreement is not expert review. Public release must disclose absent independent review. Original problems and figures; link rather than copy third-party materials. IAPWS and textbook reproduction terms unresolved; affected material cannot be published without clearance. GitHub Issues for corrections, contribution and licensing rules before public baseline.
Scientific tests: analytical benchmarks, independent reference points, units, limiting cases, conservation, absolute and relative tolerances fixed before tests. Browser tests are separate. Numerical agreement is not physical validation. E04 implementation amendments: quasi-equilibrium boundary work; isolated system-plus-surroundings composite; Carnot equality permitted within tolerance; distinguish property implementation error from formulation uncertainty; absolute tolerances near zero; equivalent retake difficulty. Publication acceptance is separate from learner mastery.
## Scheduling
Study from v0.1 immediately. Initial target CBT March 13–14 2027 (verify official schedule before display); prioritise exam-relevant lessons and control in parallel. Nominal 4h/day, flexible 2–6h; development must not consume study time. Release sequence is dependency guidance, not a reason to postpone urgent lessons. Private study targets remain local.
## Governance
Each task identifies milestone, learning outcome, acceptance criteria, evidence and explicit exclusions. Freeze v1.0 scope; new ideas go to post-v1 backlog unless necessary for a documented release gate. Prefer complete lessons over empty placeholders. Do not claim validation, deployment or completeness without evidence. Separate content CC BY 4.0 and code MIT, third-party terms respected; licence files to be implemented. No endless polishing: close milestones when gates pass.

## Design and tooling clarifications
Interface tokens govern UI; curriculum colours classify navigation; variable colours govern figures and equations, with redundant labels. Copper is graphical accent only unless accessible text variant verified. Normal text contrast >=4.5:1; test both themes. SVG/native controls first; optional Plotly/D3/Three only per justified lesson; Manim external optional, never required for build. Vitest numerical regression and Playwright browser tests. Repository Markdown is authoritative; Word exports are generated snapshots identified by commit, never independently edited.
