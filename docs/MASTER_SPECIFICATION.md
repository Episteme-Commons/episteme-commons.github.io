# Episteme Commons — Master specification v1.0
Status: proposed baseline, 2026-12-29. Changes require explicit rationale and approval before scope expansion.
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
## Curriculum
F00 scientific reasoning: observation/inference, measurement, units, dimensions, uncertainty, causality, models, evidence, induction, falsifiability, paradigms, scientific ethics.
M01 mathematics: arithmetic, algebra, functions, geometry, trigonometry, vectors, linear algebra, differential/integral and multivariable calculus, ODE/PDE foundations, transforms, probability/statistics, numerical methods.
P02 physics: kinematics, Newton laws, momentum, work, energy, angular momentum, oscillations, waves.
E03 engineering mechanics and solids: statics, dynamics, free-body diagrams, stress/strain, elasticity, beams, torsion, buckling, failure, fatigue, materials.
E04 thermodynamics: properties, first/second laws, entropy, exergy, cycles, mixtures, refrigeration.
E05 fluids: continuum, hydrostatics, conservation, Bernoulli, viscous flow, boundary layers, turbulence, compressibility, turbomachinery.
E06 heat/mass transfer: conduction, convection, radiation, transient transport, heat exchangers, diffusion.
E07 machine design and theory of machines: mechanisms, gears, bearings, shafts, joints, vibrations.
E08 manufacturing and industrial engineering: casting, forming, machining, joining, metrology, production planning, operations research, quality.
C09 control: feedback, dynamic models, Laplace, transfer functions, first/second order, PID, stability, frequency response, tuning, saturation, state space, sampling, MPC introduction.
R10 research and computation: numerical error, verification/validation, CFD foundations, experimental design, uncertainty, sensitivity, identifiability, optimisation, Bayesian inference, signal processing, reproducibility.
A11 assessment: conceptual, numerical, derivation, synthesis, timed CBT practice and oral research defence. Map exam topics against official sources separately; no assumed official weighting.
## Architecture
Astro + TypeScript + MDX, static GitHub Pages; KaTeX; SVG first, lightweight client islands, Plotly/D3/Three only where justified, optional Manim pre-rendered assets. Local storage/IndexedDB versioned progress, JSON export/import. No backend, login, paid infrastructure or AI dependency for v1.0. GitHub Actions build/test/deploy subject to available permissions.
## Release gates
v0.1 usable deployed reader, navigation, first complete scientific reasoning and measurement lessons, one verified lab, exercises and local progress.
v0.2 foundations mathematics/physics and scientific reasoning, prerequisite map.
v0.3 mechanics, solids, materials.
v0.4 thermodynamics, fluids, heat transfer.
v0.5 control, vibrations, numerical methods.
v0.6 manufacturing, machine design, industrial engineering.
v0.7 integrated atlas, reusable labs and search.
v0.8 assessment engine, timed practice, revision and error journal.
v0.9 research methods and oral defence, curriculum gap audit.
v1.0 all baseline modules reviewed, prerequisites resolve, builds/tests pass, deployment verified, accessibility and mobile checks, source/licence audit, progress export/import tested, no critical known defects. No new disciplines required for release.
## Scheduling
Study from v0.1 immediately. Initial target CBT March 13–14 2027 (verify official schedule before display); prioritise exam-relevant lessons and control in parallel. Nominal 4h/day, flexible 2–6h; development must not consume study time. Release sequence is dependency guidance, not a reason to postpone urgent lessons. Private study targets remain local.
## Governance
Each task identifies milestone, learning outcome, acceptance criteria, evidence and explicit exclusions. Freeze v1.0 scope; new ideas go to post-v1 backlog unless necessary for a documented release gate. Prefer complete lessons over empty placeholders. Do not claim validation, deployment or completeness without evidence. Separate content CC BY 4.0 and code MIT, third-party terms respected; licence files to be implemented. No endless polishing: close milestones when gates pass.
