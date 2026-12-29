# G1 — Curriculum inventory and source policy

Status: planning baseline; not a lesson or assessment release. 2026-12-29.

## Acceptance

- 135 named core slots across the 14 modules in [master specification](MASTER_SPECIFICATION.md).
- Canonical machine-readable registry: [lesson-slots.json](../curriculum/lesson-slots.json).
- 233 prerequisite references; all resolve; no duplicates in IDs or prerequisite edges; directed graph acyclic.
- E04-01–14 preserve the approved E04 v0.3 titles and high-level dependencies (the control-volume mass primer stays inside E04-06, no E05 cycle). E04-15 is not a core slot. Lab allocations remain subject to the 10-lab cap.
- Pilot IDs unchanged: F00-01, F00-02, F00-03, M01-01, M01-02.
- This is a title/dependency planning check, not scientific review, coverage validation or a promise to author all lessons at once.

## Source selection

Use publicly accessible authoritative references for public lessons. University and coaching notes obtained for individual study may be consulted privately; no course exports, private links, assessments, screenshots or third-party assets are included in this repository. Cite the applicable edition/section and review rights before reuse. An accessible file is not proof of permission to redistribute. Original exercises and figures are the default.

| Module | Primary reference family (candidate) | Supplement or application | Gap to check |
|---|---|---|---|
| F00 | Open measurement guidance (JCGM/NIST); scientific-method readings | Research methods; original observation exercise | Meaning of model, evidence, uncertainty and falsification |
| M01 | Open introductory algebra texts | Guided visual mathematics | Arithmetic, units and functions diagnosed first |
| M02 | Open trigonometry and vector texts | Visual vectors and geometry | Coordinate transformations |
| M03 | Open calculus and ODE texts | Visual calculus; numerical exercises | Derivation and approximation from scratch |
| M04 | Open linear algebra and statistics texts | Visual linear algebra; research data | Conditional probability and inference |
| P02 | Open university physics texts | Mechanics and thermodynamic intuition | Physics before specialised formulas |
| E03 | Engineering mechanics and mechanics of materials textbooks | Exam-style original problems | Failure, fatigue, microstructure |
| E04 | Engineering thermodynamics textbook, edition pending | Energy-system cases; two planned labs | Property data, licensing and benchmarks |
| E05 | Fluid mechanics textbook | Pipe flow, machinery, compressible flow | Conservation basis and regime assumptions |
| E06 | Heat and mass transfer textbook | Thermal systems, numerical conduction | Correlations, validity ranges and phase change |
| E07 | Machine design and dynamics textbooks | Mechanism and vibration examples | Design and failure versus kinematics |
| E08 | Manufacturing and industrial engineering texts | Metrology, quality, planning | Operations research and reliability |
| C09 | Control systems textbook and open lectures | Thermal plant/PID, frequency-control examples | Dedicated foundations: stability, Laplace, PID, state-space |
| R10 | Open numerical methods and research methodology texts | Thermal computation, experimental evidence | Independent verification vs validation |

Candidate public learning collections: MIT OpenCourseWare, NPTEL, 3Blue1Brown, OpenStax, PhET and relevant official documentation. Selection of specific lectures, edition, sections and licensing is a lesson-level task, not a blanket endorsement or verified coverage claim.

## No scope expansion

- No new core slots; introductory chemistry/electrical concepts only as needed within existing lessons.
- Combustion requires the existing conditional trigger and ceiling rule.
- Exam relevance is a prioritisation overlay only; no inferred official weights.
- Actual authored outcomes, evidence tasks and rubric are elaborated just before implementation.

## Next gate

G2: introduce concept and lesson schemas, typed relationship edges with reasons, conditions and sources; add automated graph-integrity validation. Build pilot concept nodes first; study can begin concurrently. 
