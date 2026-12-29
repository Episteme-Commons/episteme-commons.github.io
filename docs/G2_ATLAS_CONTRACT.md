# G2 — Knowledge atlas and lesson contract

Status: structural gate passed locally; pilot educational content is draft, no independent review or publication. 2026-12-29.

## Scope and evidence

- Canonical registry: [135 slots](../curriculum/lesson-slots.json), 233 lesson prerequisite references.
- [Pilot atlas](../curriculum/atlas/pilot.json): 24 concepts, 31 typed relationships (16 prerequisite edges), 7 public reference records.
- [Pilot lesson outlines](../curriculum/pilot-lessons.json): five unchanged approved IDs/types, 15 observable outcomes with evidence tasks. Time estimates are provisional, not measured. No additional slots, no finished exercises, no simulations or new lesson publication.
- [Atlas schema](../schemas/atlas.schema.json) and [lesson schema](../schemas/lessons.schema.json): JSON Schema Draft 2020-12; authored lessons require content fields beyond the metadata used for planning.
- [Validator](../scripts/check_atlas.py), [mutation tests](../scripts/test_atlas.py): local run passed 20 tests (baseline, rejection cases and allowed non-prerequisite cycle). Tests do not establish factual correctness, learner mastery or independent review.

## Edges

Every edge gives a directed source and target, a type, a reason, conditions/limits and references. Direction is literal from → to.

| Type | Meaning |
|---|---|
| prerequisite_for | Understanding the source should precede the target. Only this type is a conceptual prerequisite; it must not contradict the lesson prerequisite graph. |
| supports | The source provides evidence or reasoning for the target; not a guarantee of truth. |
| relates_to | A meaningful connection, not a dependency; symmetric for duplicate detection. |
| distinguishes_from | A contrast; symmetric for duplicate detection. |
| contains | A broader class includes a narrower one. |
| represented_by | The source may be expressed via the target under stated conditions. |
| constrains | The source limits valid interpretations of the target. |

Only prerequisites must form a directed acyclic graph. Non-prerequisite relations can contain cycles. Stable IDs are not titles; rename titles without reassigning IDs. No placeholder concepts for the other 130 slots. Add nodes alongside the next authored lesson.

### Worked relationship

`dimension.derived → dimension.consistency` (prerequisite_for): dimensions of terms must be known to compare them. Dimensional consistency can rule out incompatible expressions, but passing this check does not establish physical truth. Source: OpenStax University Physics, §1.4.

### Lesson evidence

Use shared rubric levels: recall (identify/classify), explain (meaning and reasoning), apply (solve with assumptions/units where relevant), derive (reconstruct steps), critique (evaluate alternatives/limits). Each outcome has a concrete evidence task; mastery criteria and scoring are refined during lesson implementation. Planned entries have no authored content and must remain draft/unpublished. Public release must not conflate technically verified with independently reviewed.

## How to run

Development-only Python 3.12 with pinned JSON Schema validation; no Python runtime in the website or browser. This choice uses a standard schema validator already available locally; G3 can integrate it into CI without changing the Astro/TypeScript frontend.

```sh
python -m pip install -r requirements-atlas.txt
python scripts/check_atlas.py
python -m unittest discover -s scripts -p 'test_atlas.py' -v
```

The check enforces fixed curriculum allocations, lesson and concept prerequisite DAGs, unique stable IDs, valid reference/edge endpoints, required reason/conditions/source fields, provenance, exactly one introduction per concept, revisited concepts within prerequisite ancestry, outcome coverage and publication-stage constraints. Future authored content and scientific verification need additional tests; the validator checks the existence and consistency of evidence metadata, not correctness of that evidence. The source URLs were located in public records; definitions and relationship statements are newly paraphrased draft summaries. No private Canvas or coaching materials are reproduced, linked or exposed.

## Next gate: G3

Use the approved scientific-editorial visual identity to implement the responsive lesson reader and navigation. Use the atlas schema to display meaningful relationship text. Apply keyboard navigation, light/dark tokens, contrast checks, reduced motion, and accessible text alternatives. Do not expand the pilot or claim the site has deployed until verified.
