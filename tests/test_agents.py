import tempfile
import unittest
from pathlib import Path
from sync_agents import MIRRORS, sync


class Mirrors(unittest.TestCase):
    def test_sync(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            (root / "AGENTS.md").write_text("instructions", encoding="utf-8")
            self.assertEqual(sync(root), list(MIRRORS))
            sync(root, write=True)
            self.assertEqual(sync(root), [])
            (root / MIRRORS[0]).write_text("drift", encoding="utf-8")
            self.assertEqual(sync(root), [MIRRORS[0]])
            sync(root, write=True)
            self.assertEqual(sync(root), [])
