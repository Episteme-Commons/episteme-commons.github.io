"""F00-01 synthetic arithmetic / authored contract regression, not a physical test."""
import unittest
from check_atlas import load, ROOT, read, validate

class F0001Tests(unittest.TestCase):
    def setUp(self):
        self.registry,self.atlas,self.manifest=load()
        self.lesson=next(l for l in self.manifest["lessons"] if l["id"]=="F00-01")
        self.data=read("curriculum/examples/f00-01-sensor-swap.json")
    def test_authored_preview(self):
        validate(self.registry,self.atlas,self.manifest)
        self.assertEqual(self.lesson["stage"],"authored")
        self.assertEqual(self.lesson["review"]["scientific_status"],"source-checked")
        self.assertEqual(self.lesson["review"]["publication_status"],"preview")
        self.assertIsNone(self.lesson["review"]["independent_reviewer"])
        self.assertEqual(sum(l["stage"]=="authored" for l in self.manifest["lessons"]),1)
        self.assertTrue((ROOT/self.lesson["content"]["explanation_ref"]).is_file())
    def test_assessment_coverage(self):
        content=self.lesson["content"]
        outcomes={o["id"] for o in self.lesson["outcomes"]}
        self.assertEqual(len(content["exercises"]),3)
        self.assertEqual(len(content["recall"]),5)
        for group in ("recall","exercises"):
            self.assertEqual({i for task in content[group] for i in task["outcome_ids"]},outcomes)
        self.assertTrue(all(len(e["hints"])==2 and e["solution"] for e in content["exercises"]))
    def test_synthetic_readings(self):
        self.assertEqual(self.data["data_status"],"synthetic-teaching-example")
        self.assertEqual(self.data["reading_unit"],"°C")
        self.assertEqual(self.data["difference_unit"],"K")
        a,b=self.data["trials"]
        self.assertEqual(a["centre"]["sensor"],b["edge"]["sensor"])
        self.assertEqual(a["edge"]["sensor"],b["centre"]["sensor"])
        self.assertEqual(a["centre"]["reading"]-a["edge"]["reading"],10)
        self.assertEqual(b["centre"]["reading"]-b["edge"]["reading"],8)
        self.assertEqual([x["expected_difference"] for x in (a,b)],[10,8])
        # In a difference of Celsius temperatures the offset 273.15 cancels.
        self.assertAlmostEqual((59+273.15)-(51+273.15),8,places=10)
    def test_ideal_predictions(self):
        # Independent arithmetic from hypothetical uniform 55 °C plate with
        # A at +5 K bias and B at -5 K bias, versus unbiased sensors on 60/50 °C plate.
        sensor_only_after=(55-5)-(55+5)
        position_only_after=60-50
        self.assertEqual(self.data["ideal_predictions"]["sensor_offset_only"],sensor_only_after)
        self.assertEqual(self.data["ideal_predictions"]["position_only"],position_only_after)
        self.assertGreater(self.data["trials"][1]["expected_difference"],0)
        self.assertLess(sensor_only_after,0)

if __name__=="__main__":
    unittest.main()
