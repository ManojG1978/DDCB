"""Check the standalone demonstration against the authoritative v2 fixture."""
import json
import unittest

from ddcb import ROOT, read
from research import report


class StudyDesk(unittest.TestCase):
    def test_demo_parity(self):
        html = (ROOT / "DDCB.html").read_text(encoding="utf-8")
        demo = json.loads(html.split("const DEMO=", 1)[1].split(";\n</script>", 1)[0])
        self.assertEqual(demo, report(read(ROOT / "examples/inventory.json"),
                                      read(ROOT / "examples/trial.json")))

    def test_report_export(self):
        from tempfile import TemporaryDirectory
        from pathlib import Path
        import subprocess
        import sys
        with TemporaryDirectory() as d:
            out = Path(d) / "report.json"
            cmd = [sys.executable, "research.py", "examples/inventory.json",
                   "examples/trial.json", "--out", str(out)]
            subprocess.run(cmd, cwd=ROOT, check=True, capture_output=True)
            self.assertEqual(read(out)["protocol"], 2)
            self.assertNotEqual(subprocess.run(cmd, cwd=ROOT, capture_output=True).returncode, 0)
