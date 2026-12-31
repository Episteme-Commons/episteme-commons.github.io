"""Contract coverage and independent arithmetic for the three new lessons."""
import unittest
from check_atlas import load, ROOT, read, validate

class PilotTests(unittest.TestCase):
    def setUp(self):
        self.registry,self.atlas,self.manifest=load()
        self.lessons=self.manifest["lessons"]
    def test_complete_pilot_frozen(self):
        totals=validate(self.registry,self.atlas,self.manifest)
        self.assertEqual((totals["core_slots"],totals["concepts"],totals["relationships"],totals["outcomes"]),(135,497,744,360))
        self.assertEqual([x["id"] for x in self.lessons if x["authoring_type"]=="C"],["F00-03"])
        self.assertEqual(len(self.lessons),120)
        for l in self.lessons:
            self.assertEqual(l["stage"],"authored")
            self.assertEqual(l["review"]["scientific_status"],"source-checked")
            self.assertEqual(l["review"]["publication_status"],"preview")
            self.assertIsNone(l["review"]["independent_reviewer"])
            self.assertTrue((ROOT/l["content"]["explanation_ref"]).is_file())
    def test_home_page_questions_follow_lesson_order(self):
        # The home page pairs questions and lessons by position. Six early lessons use a shorter wording there.
        page=(ROOT/'src/pages/index.astro').read_text()
        listed=[l.strip().rstrip(',').strip("'") for l in page.split('const questions=[')[1].split('];')[0].strip().splitlines()]
        reworded={'F00-01','F00-02','F00-03','M01-01','M01-02','M01-06'}
        self.assertEqual(len(listed),len(self.lessons))
        for lesson,question in zip(self.lessons,listed):
            if lesson['id'] not in reworded:self.assertEqual(question,lesson['content']['motivating_question'],lesson['id'])
    def test_all_assessments_map(self):
        for l in self.lessons:
            c=l["content"]
            outcomes={o["id"] for o in l["outcomes"]}
            for group,count in (("exercises",3),("recall",5)):
                self.assertEqual(len(c[group]),count)
                self.assertEqual({i for task in c[group] for i in task["outcome_ids"]},outcomes)
            self.assertTrue(all(len(e["hints"])==2 and e["solution"] for e in c["exercises"]))
    def test_measurement_arithmetic(self):
        self.assertEqual(2.4*1000,2400)
        self.assertEqual(.025*10000,250)
        self.assertEqual(54*1000/3600,15)
        self.assertAlmostEqual(50.1-.2,49.9)
        self.assertAlmostEqual(50.1+.2,50.3)
        self.assertEqual(.2/2,.1)
    def test_numbers_arithmetic(self):
        self.assertEqual(7+3*4,19)
        self.assertEqual((7+3)*4,40)
        self.assertEqual(24/4*2,12)
        self.assertEqual(.075*1000,75)
    def test_function_data(self):
        d=read("curriculum/examples/m01-02-function.json")
        self.assertEqual(d["data_status"],"synthetic-teaching-example")
        self.assertEqual(d["domain"],[0,4])
        self.assertEqual([p["t"] for p in d["points"]],[0,1,2,3,4])
        self.assertEqual([d["intercept"]+d["slope"]*p["t"] for p in d["points"]],[20,23,26,29,32])
        self.assertAlmostEqual(d["points"][2]["observed"]-26,-.3)
        self.assertEqual([4-x for x in range(4)],[4,3,2,1])
        self.assertEqual([round(a-b,1) for a,b in zip([1.1,2.8,5.2],[1,3,5])],[.1,-.2,.2])
