"""Lesson/atlas contract checks; dimensional algebra is independently tested in Node."""
import unittest
from check_atlas import load, ROOT, read, validate

class F0003Tests(unittest.TestCase):
    def setUp(self):
        self.registry,self.atlas,self.manifest=load()
        self.lesson=next(l for l in self.manifest["lessons"] if l["id"]=="F00-03")
    def test_existing_lab_slot_only(self):
        totals=validate(self.registry,self.atlas,self.manifest)
        self.assertEqual((totals["core_slots"],totals["concepts"],totals["relationships"],totals["outcomes"]),(135,320,490,249))
        self.assertEqual([x["id"] for x in self.manifest["lessons"] if x["authoring_type"]=="C"],["F00-03"])
        self.assertEqual(self.lesson["stage"],"authored")
        self.assertEqual(self.lesson["review"]["scientific_status"],"source-checked")
        self.assertEqual(self.lesson["review"]["publication_status"],"preview")
        self.assertIsNone(self.lesson["review"]["independent_reviewer"])
        self.assertTrue((ROOT/self.lesson["content"]["explanation_ref"]).is_file())
    def test_outcome_assessments(self):
        c=self.lesson["content"]
        outcomes={x["id"] for x in self.lesson["outcomes"]}
        for group,count in (("exercises",3),("recall",5)):
            self.assertEqual(len(c[group]),count)
            self.assertEqual({i for task in c[group] for i in task["outcome_ids"]},outcomes)
        self.assertTrue(all(len(e["hints"])==2 and e["solution"] for e in c["exercises"]))
    def test_declared_lab_scope(self):
        d=read("curriculum/labs/f00-03.json")
        self.assertEqual(d["id"],self.lesson["id"])
        self.assertEqual(d["basis"],["M","L","T","Θ"])
        self.assertEqual(len(d["cases"]),6)
        self.assertTrue(all(len(c["options"])==3 for c in d["cases"]))
