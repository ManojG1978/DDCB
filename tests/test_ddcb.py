import unittest
import ddcb


class Pilot(unittest.TestCase):
    def setUp(self):
        self.packs = ddcb.load()
        self.e = ddcb.read(ddcb.ROOT / "examples/demo.json")[0]

    def case(self):
        return ddcb.report(self.packs, [self.e])["items"][0]

    def test_release(self):
        for p in self.packs.values():
            self.assertNotIn(p["probe"], ddcb.prompt(p))
            for prior in p["prior"]:
                self.assertNotIn(prior, ddcb.prompt(p))

    def test_demo(self):
        self.assertEqual(self.case()["index"], 98.4)
        self.assertEqual(self.case()["brier"], 0.16)

    def test_ungrounded(self):
        for r in self.e["reviews"]:
            r["support"] = 1
        self.assertEqual(self.case()["B"], 0)
        self.assertEqual(self.case()["C"], 0)

    def test_paraphrase(self):
        for r in self.e["reviews"]:
            r["distance"] = 0
        self.assertEqual(self.case()["B"], 0)

    def test_disagreement(self):
        self.e["reviews"][0]["test"] = 0
        self.assertIsNone(self.case()["index"])
        self.assertNotIn("means", ddcb.report(self.packs, [self.e]))

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            ddcb.report(self.packs, [self.e, self.e])
        self.e["reviews"][1]["reviewer"] = "r0"
        with self.assertRaises(ValueError):
            self.case()

    def test_invalid_probability(self):
        for x in (-1, 1.01, True, float("nan")):
            self.e["probability"] = x
            with self.assertRaises(ValueError):
                self.case()

    def test_neutral(self):
        self.e.update(id="02", probability=0.5)
        self.assertEqual(self.case()["brier"], 0.25)

    def test_control(self):
        self.e["id"] = "12"
        with self.assertRaises(ValueError):
            self.case()
