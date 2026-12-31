"""G2 structural checks; no scientific correctness claim."""
import json
from collections import Counter
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
COUNTS = dict(F00=5,M01=8,M02=6,M03=10,M04=8,P02=8,E03=12,E04=14,E05=12,E06=10,E07=10,E08=12,C09=10,R10=10)
PILOT = {"F00-01":"A","F00-02":"B","F00-03":"C","M01-01":"A","M01-02":"B","M01-03":"A","M01-04":"A","M01-05":"B","M01-06":"A","M01-07":"A","M01-08":"A","M02-01":"A","M02-02":"A","M02-04":"A","M02-05":"A","M02-06":"A","M03-01":"A","M03-02":"A","M03-03":"A","M03-04":"A","M03-05":"A","P02-01":"A","P02-02":"A","P02-08":"A","E03-01":"A","E03-02":"A","E03-03":"A","E03-04":"A","E03-06":"A","E03-07":"A","E03-08":"A","E03-10":"A","M03-08":"A","E03-09":"A","E03-11":"A","E03-12":"A","P02-03":"A","P02-04":"A","P02-05":"A","E03-05":"A","E04-01":"A","E04-02":"A","E04-03":"A","E04-04":"A","E04-05":"A","E04-06":"A","E04-07":"A","E04-08":"A","E04-09":"A","E04-10":"A","E04-11":"A","E04-12":"A","E04-13":"A","E04-14":"A","M03-06":"A","M03-07":"A","E05-01":"A","E05-02":"A","E05-03":"A","E05-04":"A","E05-05":"A","E05-06":"A","E05-07":"A","E05-08":"A","E05-09":"A","E05-10":"A","E05-11":"A","E05-12":"A","E06-01":"A","E06-02":"A","E06-03":"A","E06-04":"A","E06-05":"A","E06-06":"A","E06-07":"A","E06-08":"A","E06-09":"A","E06-10":"A","M02-03":"A","M03-09":"A","P02-06":"A","E07-01":"A","E07-02":"A","E07-03":"A","E07-04":"A","E07-05":"A","E07-06":"A","E07-07":"A","E07-08":"A","E07-09":"A","E07-10":"A","E08-01":"A","E08-02":"A","E08-03":"A","E08-04":"A","E08-05":"A","E08-06":"A","E08-07":"A","E08-09":"A","E08-11":"A","M04-01":"A","M04-02":"A","M04-03":"A","M04-04":"A","M04-05":"A","M04-06":"A","M04-07":"A","M04-08":"A","E08-08":"A","E08-10":"A","E08-12":"A","F00-04":"A","C09-01":"A","C09-02":"A","C09-03":"A","C09-04":"A","C09-05":"A","C09-06":"A","C09-07":"A","C09-08":"A","C09-09":"A","C09-10":"A","M03-10":"A","F00-05":"A","P02-07":"A","R10-01":"A","R10-02":"A","R10-03":"A","R10-04":"A","R10-05":"A","R10-06":"A","R10-07":"A","R10-08":"A","R10-09":"A","R10-10":"A"}

def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))

def require(ok, message):
    if not ok:
        raise ValueError(message)

def index(items, label):
    result = {}
    for item in items:
        key = item["id"]
        require(key not in result, f"duplicate {label}: {key}")
        result[key] = item
    return result

def acyclic(graph, label):
    done, active = set(), set()
    def visit(node):
        require(node in graph, f"unknown {label}: {node}")
        require(node not in active, f"cycle in {label}: {node}")
        if node in done:
            return
        active.add(node)
        for neighbor in graph[node]:
            visit(neighbor)
        active.remove(node)
        done.add(node)
    for node in graph:
        visit(node)

def ancestors(graph, node):
    found, pending = set(), list(graph[node])
    while pending:
        other = pending.pop()
        if other not in found:
            found.add(other)
            pending.extend(graph[other])
    return found

def schema_check(data, schema_path):
    schema = read(schema_path)
    Draft202012Validator.check_schema(schema)
    errors = sorted(Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(data), key=lambda e: str(e.path))
    require(not errors, f"{schema_path}: " + "; ".join(f"{list(e.path)}: {e.message}" for e in errors[:5]))

def validate(registry, atlas, manifest):
    schema_check(atlas, "schemas/atlas.schema.json")
    schema_check(manifest, "schemas/lessons.schema.json")
    slots = index(registry["lessons"], "slot")
    require(len(slots) == 135, "core ceiling or count changed")
    require(Counter(x["module"] for x in slots.values()) == COUNTS, "module allocation changed")
    for key, slot in slots.items():
        require(key.startswith(slot["module"] + "-"), f"slot module mismatch {key}")
        require(len(set(slot["prerequisites"])) == len(slot["prerequisites"]), f"duplicate lesson prerequisite {key}")
    prereqs = {k: v["prerequisites"] for k, v in slots.items()}
    acyclic(prereqs, "lesson prerequisites")
    lessons = index(manifest["lessons"], "pilot lesson")
    require(set(lessons) == set(PILOT), "pilot lesson IDs changed")
    require(sum(l["authoring_type"] == "C" for l in lessons.values()) <= 10, "lab cap")
    sources = index(atlas["sources"], "source")
    concepts = index(atlas["concepts"], "concept")
    edges = index(atlas["relationships"], "edge")
    def refs(ids, valid, label):
        require(set(ids) <= valid.keys(), f"unresolved {label}: {set(ids)-valid.keys()}")
    cg = {k: [] for k in concepts}
    edge_keys = set()
    symmetric = {"distinguishes_from", "relates_to"}
    for key, c in concepts.items():
        require(c["lesson_id"] in lessons, f"concept owner not in pilot: {key}")
        refs(c["source_ids"], sources, f"concept source {key}")
    for key,e in edges.items():
        refs([e["from"],e["to"]], concepts, f"edge endpoint {key}")
        require(e["from"] != e["to"], f"self edge {key}")
        endpoints = sorted([e["from"],e["to"]]) if e["type"] in symmetric else [e["from"],e["to"]]
        signature = (e["type"], *endpoints)
        require(signature not in edge_keys, f"duplicate semantic edge {key}")
        edge_keys.add(signature)
        refs(e["source_ids"], sources, f"edge source {key}")
        if e["type"] == "prerequisite_for":
            cg[e["to"]].append(e["from"])
            a,b = (concepts[e[p]]["lesson_id"] for p in ("from","to"))
            require(a == b or a in ancestors(prereqs,b), f"concept prerequisite contradicts lesson order: {key}")
    acyclic(cg, "concept prerequisites")
    introductions, outcome_ids = Counter(), set()
    for key,l in lessons.items():
        require(l["title"] == slots[key]["title"] and l["prerequisites"] == prereqs[key], f"slot mismatch {key}")
        require(l["authoring_type"] == PILOT[key], f"pilot authoring type changed {key}")
        intro,revisit = l["introduced_concepts"],l["revisited_concepts"]
        refs(intro+revisit, concepts, f"lesson concept {key}")
        refs(l["source_ids"],sources,f"lesson source {key}")
        require(not set(intro)&set(revisit), f"introduced and revisited overlap {key}")
        require(all(concepts[c]["lesson_id"] == key for c in intro), f"concept owner mismatch {key}")
        require(all(concepts[c]["lesson_id"] in ancestors(prereqs,key) for c in revisit), f"revisited concept not in prerequisite ancestry {key}")
        introductions.update(intro)
        covered=set()
        for o in l["outcomes"]:
            require(o["id"].startswith(key+"."), f"outcome ID not namespaced {o['id']}")
            require(o["id"] not in outcome_ids, f"duplicate outcome {o['id']}")
            outcome_ids.add(o["id"])
            require(set(o["concept_ids"]) <= set(intro+revisit), f"outcome concept not taught {o['id']}")
            covered.update(o["concept_ids"])
        require(set(intro) <= covered, f"introduced concept lacks outcome {key}: {set(intro)-covered}")
        required_sources = {s for c in intro+revisit for s in concepts[c]["source_ids"]}
        require(required_sources <= set(l["source_ids"]),f"lesson source coverage {key}")
        review=l["review"]
        if review["scientific_status"] in {"technically-verified","independently-reviewed"}:
            require(any(c["kind"] in {"derivation","numerical","solution"} and c["result"]=="pass" for c in review["checks"]), f"technical evidence missing {key}")
        if review["scientific_status"]=="independently-reviewed":
            require(any(c["kind"]=="independent-review" and c["result"]=="pass" for c in review["checks"]),f"independent review evidence missing {key}")
        if l["stage"]=="authored":
            content=l["content"]
            refs(content["connection_ids"],edges,f"lesson connections {key}")
            own_outcomes={o["id"] for o in l["outcomes"]}
            for collection in ("recall","exercises"):
                index(content[collection],collection)
                for item in content[collection]:
                    require(set(item["outcome_ids"]) <= own_outcomes, f"invalid {collection} outcome in {key}")
    require(introductions == Counter({k:1 for k in concepts}), "concept introduced zero or multiple times")
    return {"core_slots":len(slots),"lesson_prerequisites":sum(map(len,prereqs.values())),"pilot_lessons":len(lessons),"concepts":len(concepts),"relationships":len(edges),"concept_prerequisites":sum(map(len,cg.values())),"sources":len(sources),"outcomes":len(outcome_ids)}

def load():
    return read("curriculum/lesson-slots.json"),read("curriculum/atlas/pilot.json"),read("curriculum/pilot-lessons.json")

if __name__ == "__main__":
    print(json.dumps(validate(*load()),indent=2))
    print("PASS: schema and graph integrity only; not scientific verification")
