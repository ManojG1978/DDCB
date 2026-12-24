"""Prepare anonymous worksheets and join locked reviews with separate coding."""
import argparse
from pathlib import Path
from random import SystemRandom

from ddcb import read, require, strings
from fieldwork import save
from research import AXES, keyed, report


def prepare(bundle, dest, size=3):
    require(size >= 3 and size % 2, "use an odd panel of three or more")
    require(strings([bundle["version"]]), "missing version")
    prompts = keyed(bundle["prompts"], "id")
    systems = keyed(bundle["systems"], "label")
    rng = SystemRandom()
    master = []
    for label, system in systems.items():
        answers = keyed(system["answers"], "id")
        require(answers.keys() == prompts.keys(), "incomplete roster")
        for key, row in answers.items():
            text = row["answer"]
            require(strings([text, prompts[key]["prompt"]]) and len(text.split()) <= 180,
                    "invalid answer or prompt")
            master.append(dict(token=rng.randbytes(16).hex(), label=label, id=key,
                               prompt=prompts[key]["prompt"], answer=text))
    dest.mkdir()
    save(dest / "PRIVATE.json", {"version": bundle["version"], "size": size, "rows": master})
    for i in range(size):
        sheet = [{**{k: row[k] for k in ("token", "prompt", "answer")},
                  **dict.fromkeys(AXES), "reason": ""} for row in master]
        rng.shuffle(sheet)
        save(dest / f"sheet-{i+1}.json", {"reviewer": "", "rows": sheet})
    coding = [dict(token=r["token"], mechanism="", coding_note="",
                   verification=dict(status="pending", criterion="")) for r in master]
    save(dest / "adjudication.json", coding)


def join(master, sheets, codes, label, inventory):
    records = keyed(master["rows"], "token")
    coding = keyed(codes, "token")
    require(records.keys() == coding.keys(), "coding roster mismatch")
    panel = keyed(sheets, "reviewer")
    require(len(panel) == master["size"], "missing or unexpected reviewer sheet")
    indexed = {who: keyed(sheet["rows"], "token") for who, sheet in panel.items()}
    require(all(m.keys() == records.keys() for m in indexed.values()), "review roster mismatch")
    answers = []
    for token, r in records.items():
        if r["label"] != label:
            continue
        reviews = []
        for who, sheet in indexed.items():
            row = sheet[token]
            require(all(row[k] == r[k] for k in ("prompt", "answer")), "review text changed")
            reviews.append(dict(reviewer=who, **{k: row[k] for k in (*AXES, "reason")}))
        answers.append(dict(id=r["id"], answer=r["answer"], reviews=reviews,
                            **{k: coding[token][k] for k in ("mechanism", "coding_note", "verification")}))
    trial = {"version": master["version"], "answers": answers}
    report(inventory, trial)
    return trial


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="action", required=True)
    prep = sub.add_parser("prepare")
    prep.add_argument("bundle")
    prep.add_argument("directory", type=Path)
    prep.add_argument("--size", type=int, default=3)
    merge = sub.add_parser("join")
    for field in ("directory", "inventory", "label", "output"):
        merge.add_argument(field, type=Path if field == "directory" else str)
    try:
        a = p.parse_args()
        if a.action == "prepare":
            prepare(read(a.bundle), a.directory, a.size)
        else:
            folder = a.directory
            sheets = [read(f) for f in sorted(folder.glob("sheet-*.json"))]
            save(a.output, join(read(folder / "PRIVATE.json"), sheets,
                                read(folder / "adjudication.json"), a.label, read(a.inventory)))
    except (TypeError, ValueError, KeyError, OSError) as e:
        p.error(str(e))


if __name__ == "__main__":
    main()
