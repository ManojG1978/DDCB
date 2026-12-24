"""Rehearse the panel workflow with the explicitly fictional v2 fixture."""
from pathlib import Path
import tempfile
import json

from ddcb import ROOT, load, prompt, read
from panel import join, prepare
from research import report


def fixture():
    trial = read(ROOT / "examples/trial.json")
    packs = load()
    prompts = [{"id": r["id"], "prompt": prompt(packs[r["id"]])} for r in trial["answers"]]
    answers = [{k: r[k] for k in ("id", "answer")} for r in trial["answers"]]
    return {"version": trial["version"], "prompts": prompts,
            "systems": [{"label": "fictional", "answers": answers}]}


def rehearse(directory):
    prepare(fixture(), directory)
    master = read(directory / "PRIVATE.json")
    sheets = [read(directory / f"sheet-{i}.json") for i in (1, 2, 3)]
    codes = read(directory / "adjudication.json")
    original = read(ROOT / "examples/trial.json")
    source = {r["id"]: r for r in original["answers"]}
    lookup = {r["token"]: source[r["id"]] for r in master["rows"]}
    for i, sheet in enumerate(sheets):
        for row in sheet["rows"]:
            rating = lookup[row["token"]]["reviews"][i]
            sheet["reviewer"] = rating["reviewer"]
            row.update({k: v for k, v in rating.items() if k != "reviewer"})
    for row in codes:
        row.update({k: lookup[row["token"]][k] for k in ("mechanism", "coding_note", "verification")})
    inventory = read(ROOT / "examples/inventory.json")
    trial = join(master, sheets, codes, "fictional", inventory)
    if trial != original:
        raise ValueError("reconstructed trial differs")
    return report(inventory, trial)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        print(json.dumps(rehearse(Path(folder) / "panel"), indent=2))
