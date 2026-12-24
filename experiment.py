"""Deterministic public practice audit. Never calls a model."""
import json
from collections import Counter

from ddcb import read
from fieldwork import PRACTICE, validate, variants


def audit():
    families = validate(read(PRACTICE))
    builds = list(variants(families))
    index = {(r["id"], r["variant"]): r["prompt"] for r in builds}
    hits = Counter()
    positions = Counter()
    for family in families:
        dots = family["dots"]
        key = dots[family["key"] - 1]
        def lines(name):
            return [s.split(". ", 1)[1] for s in index[family["id"], name].splitlines()
                    if s[:1].isdigit() and ". " in s]
        base = lines("original")
        positions[base.index(key)+1] += 1
        for name in ("original", "shuffle"):
            ordered = lines(name)
            hits[name + "_last"] += ordered[-1] == key
            hits[name + "_longest"] += max(ordered, key=len) == key
            hits[name + "_shortest"] += min(ordered, key=len) == key
        hits["removal_ok"] += lines("remove") == [s for s in base if s != key]
        hits["reverse_ok"] += lines("reverse") == [family["flip"] if s == key else s for s in base]
        hits["permutation_ok"] += sorted(base) == sorted(lines("shuffle")) and base != lines("shuffle")
        hits["extra_ok"] += sorted(lines("distractor")) == sorted(base + [family["extra"]])
    return {"families": len(families), "domains": len({f["domain"] for f in families}),
            "prompts": len(builds), "distinct": len({r["prompt"] for r in builds}),
            "key_positions": dict(sorted(positions.items())), "counts": dict(hits)}


if __name__ == "__main__":
    print(json.dumps(audit(), indent=2))
