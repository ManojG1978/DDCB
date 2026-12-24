import unittest
from ddcb import ROOT, read
from research import rarity, report


class Research(unittest.TestCase):
    def setUp(self):
        self.inv = read(ROOT / "examples/inventory.json")
        self.trial = read(ROOT / "examples/trial.json")
        self.first, self.second, self.last = self.trial["answers"]

    def score(self):
        return report(self.inv, self.trial)

    def test_uncertainty(self):
        raw, (lo, hi) = rarity(0, 20)
        self.assertEqual(raw, 100)
        self.assertAlmostEqual(lo, 83.89, places=2)
        self.assertAlmostEqual(hi, 100)
        self.assertGreater(rarity(0, 100)[1][0], lo)
        self.assertEqual(rarity(20, 20)[0], 0)

    def test_open(self):
        data = self.score()
        self.assertEqual(data["C_resolved_only"], 50)
        self.assertEqual([r["B"] for r in data["items"]], [100, 20, 40])
        self.assertIsNone(data["indices"]["primary"]["score"])
        lo, hi = data["indices"]["primary"]["bounds"]
        self.assertAlmostEqual(lo, 190/3)
        self.assertAlmostEqual(hi, 70)

    def test_resolution_does_not_change_creativity(self):
        before = self.score()
        self.first["verification"].update(status="refuted", evidence="record", verifier="v")
        data = self.score()
        self.assertEqual(data["B"], before["B"])
        self.assertAlmostEqual(data["indices"]["primary"]["score"], 190/3)
        self.assertAlmostEqual(data["indices"]["equal"]["score"], 560/9)

    def test_unresolved(self):
        for row in self.trial["answers"]:
            row["verification"]["status"] = "inconclusive"
        self.assertIsNone(self.score()["C_resolved_only"])

    def test_independent_verification(self):
        self.second["verification"]["verifier"] = "r1"
        with self.assertRaises(ValueError):
            self.score()

    def test_split_preserves_verification(self):
        self.first["reviews"][0]["support"] = 0
        self.assertIsNone(self.score()["indices"])
        self.assertEqual(self.score()["C_resolved_only"], 50)

    def test_unsupported(self):
        for r in self.second["reviews"]:
            r["support"] = 1
        row = self.score()["items"][1]
        self.assertEqual((row["B"], row["C"]), (0, 100))

    def test_missing(self):
        self.trial["answers"].pop()
        with self.assertRaises(ValueError):
            self.score()

    def test_version(self):
        self.trial["version"] = "another"
        with self.assertRaises(ValueError):
            self.score()

    def test_counts(self):
        for bad in (0, -1, True, 1.3):
            self.inv["cases"][0]["counts"]["practice"] = bad
            with self.assertRaises(ValueError):
                self.score()
