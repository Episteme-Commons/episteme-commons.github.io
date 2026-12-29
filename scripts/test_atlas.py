"""Mutation tests for the G2 contract."""
import unittest
from check_atlas import load, validate

class AtlasTests(unittest.TestCase):
    def setUp(self):
        self.r,self.a,self.l=load()
    def check(self):
        return validate(self.r,self.a,self.l)
    def reject(self, mutate):
        mutate()
        with self.assertRaises(ValueError):
            self.check()
    def test_baseline(self):
        self.assertEqual(self.check()["core_slots"],135)
    def test_unknown_lesson_prerequisite(self):
        self.reject(lambda:self.r["lessons"][0]["prerequisites"].append("X99-99"))
    def test_lesson_cycle(self):
        self.reject(lambda:self.r["lessons"][0]["prerequisites"].append("F00-02"))
    def test_duplicate_slot(self):
        self.reject(lambda:self.r["lessons"].append(self.r["lessons"][0]))
    def test_missing_reason(self):
        self.reject(lambda:self.a["relationships"][0].pop("reason"))
    def test_unknown_source(self):
        self.reject(lambda:self.a["concepts"][0]["source_ids"].append("missing-source"))
    def test_unknown_edge_endpoint(self):
        self.reject(lambda:self.a["relationships"][0].update(to="missing.concept"))
    def test_duplicate_semantic_edge(self):
        def mutate():
            e=dict(self.a["relationships"][0],id="edge.999")
            self.a["relationships"].append(e)
        self.reject(mutate)
    def test_cycle_concept(self):
        def mutate():
            e=next(e for e in self.a["relationships"] if e["type"]=="prerequisite_for")
            self.a["relationships"].append(dict(e,id="edge.999",from_=e["to"]))
            self.a["relationships"][-1].pop("from_")
            self.a["relationships"][-1]["from"]=e["to"]
            self.a["relationships"][-1]["to"]=e["from"]
        self.reject(mutate)
    def test_cross_lesson_prerequisite(self):
        def mutate():
            e=self.a["relationships"][0]
            self.a["relationships"].append(dict(e,id="edge.999",type="prerequisite_for",to="science.observation"))
            self.a["relationships"][-1]["from"]="function.mapping"
        self.reject(mutate)
    def test_non_prerequisite_cycle_allowed(self):
        e=self.a["relationships"][0]
        self.a["relationships"].append(dict(e,id="edge.999",to=e["from"]))
        self.a["relationships"][-1]["from"]=e["to"]
        self.assertEqual(self.check()["relationships"],32)
    def test_duplicate_concept(self):
        self.reject(lambda:self.a["concepts"].append(dict(self.a["concepts"][0],title="Other")))
    def test_invalid_outcome_concept(self):
        self.reject(lambda:self.l["lessons"][0]["outcomes"][0]["concept_ids"].append("function.mapping"))
    def test_unknown_outcome_level(self):
        self.reject(lambda:self.l["lessons"][0]["outcomes"][0].update(level="memorise"))
    def test_missing_lesson_source(self):
        self.reject(lambda:self.l["lessons"][1]["source_ids"].remove("vim-2012"))
    def test_title_drift(self):
        self.reject(lambda:self.l["lessons"][0].update(title="Renamed"))
    def test_unverified_publication(self):
        self.reject(lambda:self.l["lessons"][0]["review"].update(publication_status="published"))
    def test_authored_without_content(self):
        self.reject(lambda:self.l["lessons"][0].update(stage="authored"))
    def test_missing_introduction(self):
        self.reject(lambda:self.l["lessons"][0]["introduced_concepts"].pop())
    def test_unapproved_revisit(self):
        self.reject(lambda:self.l["lessons"][0]["revisited_concepts"].append("function.mapping"))

if __name__=="__main__":
    unittest.main()
