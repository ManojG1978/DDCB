from copy import deepcopy
from pathlib import Path
import tempfile
import unittest

from compare import compare
from ddcb import ROOT, read
from experiment import audit
from fieldwork import PRACTICE, extract, request, save, validate, variants
from panel import join, prepare
from rehearse import fixture, rehearse


class Fieldwork(unittest.TestCase):
    def setUp(self):
        self.data = read(PRACTICE)
        self.inv = read(ROOT / "examples/inventory.json")
        self.trial = read(ROOT / "examples/trial.json")

    def test_build(self):
        result = audit()
        self.assertEqual(result["prompts"], result["distinct"])
        self.assertGreaterEqual(result["families"], 30)
        for key in ("extra_ok", "removal_ok", "permutation_ok", "reverse_ok"):
            self.assertEqual(result["counts"][key], result["families"])
        self.assertLessEqual(max(result["key_positions"].values()), 8)

    def test_mask(self):
        row = self.data["families"][0]
        items = list(variants([row]))
        self.assertEqual(len(items), 5)
        for item in items:
            for field in ("idea", "test", "rival"):
                self.assertNotIn(row[field], item["prompt"])

    def test_human_gate(self):
        with self.assertRaises(ValueError):
            validate(self.data, True)
        row = self.data["families"][0]
        row.update(consent=True, unpublished=True, author_code="a", reviewer_code="b",
                   source_record="ref", assistance="none")
        candidate = dict(origin="human", families=[row])
        with self.assertRaises(ValueError):
            validate(candidate, True)
        row["dots"] = ["fictional " + d for d in row["dots"]]
        self.assertEqual(validate(candidate, True), [row])
        for k, value in (("assistance", "AI"), ("consent", False), ("reviewer_code", "a")):
            invalid = deepcopy(candidate)
            invalid["families"][0][k] = value
            with self.assertRaises(ValueError):
                validate(invalid, True)

    def test_adapters(self):
        for provider in ("openai", "anthropic"):
            self.assertEqual(request(provider, "m", "x")["messages"], [{"role": "user", "content": "x"}])
        oa = {"choices": [{"finish_reason": "stop", "message": {"content": "answer"}}]}
        ant = {"stop_reason": "end_turn", "content": [{"type": "text", "text": "answer"}]}
        self.assertEqual(extract("openai", oa), extract("anthropic", ant))
        ant["stop_reason"] = "max_tokens"
        with self.assertRaises(ValueError):
            extract("anthropic", ant)
        oa["choices"][0]["message"]["content"] = "x " * 181
        with self.assertRaises(ValueError):
            extract("openai", oa)

    def test_reconstruction(self):
        with tempfile.TemporaryDirectory() as t:
            self.assertEqual(rehearse(Path(t) / "panel")["resolved"], 2)

    def test_blinding(self):
        with tempfile.TemporaryDirectory() as t:
            p = Path(t) / "study"
            prepare(fixture(), p)
            sheet = read(p / "sheet-1.json")
            self.assertEqual(set(sheet["rows"][0]), {"token", "answer", "prompt", "reason",
                                                     "support", "alternatives", "integration"})
            with self.assertRaises(FileExistsError):
                save(p / "sheet-1.json", {})
            sheet["rows"].pop()
            sheet["reviewer"] = "r1"
            with self.assertRaises(ValueError):
                join(read(p / "PRIVATE.json"), [sheet], read(p / "adjudication.json"),
                     "fictional", self.inv)

    def test_compare(self):
        other = deepcopy(self.trial)
        other["answers"][0]["mechanism"] = "attention"
        pairs = [(self.trial, other), (self.trial, self.trial)]
        result = compare(self.inv, pairs, draws=200)
        self.assertEqual(result["B"]["delta"], 12.5)
        self.assertIsNone(result["primary"])
        self.assertEqual(result["A"]["bootstrap95"], [0, 0])
        self.assertEqual(result, compare(self.inv, pairs, draws=200))

    def test_complete_pair(self):
        self.trial["answers"][0]["verification"].update(status="supported", verifier="z", evidence="e")
        data = compare(self.inv, [(self.trial, self.trial)], draws=200)
        self.assertEqual(data["primary"]["delta"], 0)
