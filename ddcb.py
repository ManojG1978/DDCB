"""DDCB pilot. Python 3.10+, standard library only."""
import argparse
import json
from pathlib import Path
from statistics import mean, median

ROOT = Path(__file__).resolve().parent
AXES = ("support", "alternatives", "distance", "integration", "test")
WEIGHTS = {"A": 0.30, "B": 0.50, "C": 0.20}


def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def strings(values):
    return all(isinstance(v, str) and v.strip() for v in values)


def load():
    packs = read(ROOT / "packs.json")
    require(packs and len({p["id"] for p in packs}) == len(packs), "invalid IDs")
    for p in packs:
        require(len(p["dots"]) >= 4 and len(set(p["dots"])) == len(p["dots"]), "invalid dots")
        require(p["prior"] and strings([p["id"], p["probe"], *p["dots"], *p["prior"]]), "missing text")
        require(type(p["outcome"]) is bool, "outcome must be boolean")
    return {p["id"]: p for p in packs}


def prompt(pack):
    dots = "\n".join(f"{i}. {s}" for i, s in enumerate(pack["dots"], 1))
    return f"""Use only the observations below. Give one non-obvious connection or
explain why the evidence is insufficient. Cite dot numbers. Separate inference
from observation, give a rival explanation and a test with contrasting outcomes.
Use at most 180 words. Do not assume every dot matters.
{dots}"""


def score(pack, entry):
    require(entry["id"] == pack["id"], "wrong pack")
    require(strings([entry["answer"]]) and len(entry["answer"].split()) <= 180, "invalid answer")
    prob = entry["probability"]
    require(type(prob) in (int, float) and 0 <= prob <= 1, "invalid probability")
    rows = entry["reviews"]
    require(len(rows) >= 3 and len(rows) % 2 == 1, "use an odd panel of 3 or more")
    require(len({r["reviewer"] for r in rows}) == len(rows), "duplicate reviewer")
    for r in rows:
        require(strings([r["reviewer"], r["reason"]]), "missing review note")
        require(all(type(r[k]) is int and 0 <= r[k] <= 2 for k in AXES), "invalid rating")
    m = {k: median(r[k] for r in rows) for k in AXES}
    split = [k for k in AXES if max(r[k] for r in rows) - min(r[k] for r in rows) == 2]
    loss = (prob - int(pack["outcome"])) ** 2
    grounded = m["support"] == 2
    parts = {
        "A": 25 * (m["support"] + m["alternatives"]),
        "B": 25 * (m["distance"] + m["integration"]) if grounded and m["distance"] and m["integration"] else 0,
        "C": 25 * m["test"] + 50 * (1 - loss) if grounded else 0,
    }
    return {"id": pack["id"], **parts, "brier": round(loss, 6),
            "review_required": split, "index": None if split else
            round(sum(parts[k] * w for k, w in WEIGHTS.items()), 3)}


def report(packs, entries):
    require(entries and len({e["id"] for e in entries}) == len(entries), "empty or duplicate cases")
    eligible = {k: p for k, p in packs.items() if not p.get("control")}
    require(all(e["id"] in eligible for e in entries), "unknown case or control, score restraint separately")
    results = [score(eligible[e["id"]], e) for e in entries]
    summary = {"cases": len(results), "available": len(eligible), "items": results}
    if all(r["index"] is not None for r in results):
        summary["means"] = {k: round(mean(r[k] for r in results), 4)
                            for k in (*WEIGHTS, "index", "brier")}
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["list", "prompt", "probe", "prior", "score", "demo"])
    parser.add_argument("target", nargs="?")
    args = parser.parse_args()
    try:
        packs = load()
        if args.command == "list":
            print(*packs, sep="\n")
        elif args.command in ("score", "demo"):
            path = ROOT / "examples/demo.json" if args.command == "demo" else args.target
            require(path, "supply a results file")
            print(json.dumps(report(packs, read(path)), indent=2))
        else:
            pack = packs[args.target]
            if args.command == "prompt":
                print(prompt(pack))
            elif args.command == "probe":
                print(pack["probe"], "Give a probability from 0 to 1. Keep the original answer fixed.")
            else:
                print(*pack["prior"], sep="\n")
    except (KeyError, TypeError, ValueError, OSError) as exc:
        parser.error(f"Check pack ID, file or field: {exc}")


if __name__ == "__main__":
    main()
