"""Check local agent instructions or explicitly refresh their committed mirrors."""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MIRRORS = ("CLAUDE.md", ".github/copilot-instructions.md")


def sync(root, write=False):
    body = (root / "AGENTS.md").read_text(encoding="utf-8")
    expected = "<!-- Generated from AGENTS.md by sync_agents.py -->\n" + body
    stale = []
    for name in MIRRORS:
        target = root / name
        if target.is_symlink() or target.parent.resolve() != target.parent:
            raise ValueError(f"Refusing redirected path {target}")
        if target.is_file() and target.read_text(encoding="utf-8") == expected:
            continue
        if write:
            target.parent.mkdir(exist_ok=True)
            target.write_text(expected, encoding="utf-8", newline="\n")
        else:
            stale.append(name)
    return stale


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument("--write", action="store_true")
    modes.add_argument("--check", action="store_true")
    stale = sync(ROOT, parser.parse_args().write)
    if stale:
        raise SystemExit(f"Stale mirrors {stale}. Run python sync_agents.py --write")
