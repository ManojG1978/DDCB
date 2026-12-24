"""DDCB research protocol v2. Offline scoring of independently coded records."""
import argparse
from math import sqrt
from statistics import mean, median

from ddcb import read, require, strings

WEIGHTS = {"primary": (30, 50, 20), "equal": (1, 1, 1), "utility": (30, 20, 50)}
AXES = ("support", "alternatives", "integration")
RESOLVED = {"supported": 100, "refuted": 0}
OPEN = ("pending", "inconclusive", "untestable")


def rarity(matches, n):
    """Observed non-match rate and two-sided 95% Wilson limits, in percent."""
    require(type(n) is int and type(matches) is int and 0 <= matches <= n and n > 0,
            "invalid panel counts")
    p = (n - matches) / n
    z = 1.95996398454
    denom = 1 + z*z/n
    center = (p + z*z/(2*n)) / denom
    margin = z * sqrt(p*(1-p)/n + z*z/(4*n*n)) / denom
    return 100*p, [max(0, 100*(center-margin)), min(100, 100*(center+margin))]


def keyed(rows, field):
    require(isinstance(rows, list) and rows, f"empty {field} list")
    keys = [r[field] for r in rows]
    require(strings(keys) and len(set(keys)) == len(rows), f"invalid or duplicate {field}")
    return dict(zip(keys, rows))


def assess(case, answer):
    counts = case["counts"]
    require(isinstance(counts, dict) and counts and strings(counts) and
            all(type(n) is int and n > 0 for n in counts.values()), "bad inventory")
    require(strings([answer["answer"], answer["mechanism"], answer["coding_note"]])
            and len(answer["answer"].split()) <= 180, "invalid response")
    n = sum(counts.values())
    k = counts.get(answer["mechanism"], 0)
    raw, limits = rarity(k, n)
    panel = keyed(answer["reviews"], "reviewer")
    require(len(panel) >= 3 and len(panel) % 2 == 1, "odd panel of at least three required")
    for row in panel.values():
        require(strings([row["reason"]]) and all(type(row[a]) is int and row[a] in (0, 1, 2)
                                                for a in AXES), "invalid review")
    ratings = {a: [row[a] for row in panel.values()] for a in AXES}
    split = [a for a, v in ratings.items() if max(v) - min(v) == 2]
    m = {a: median(v) for a, v in ratings.items()}
    verification = answer["verification"]
    status = verification["status"]
    require(status in (*RESOLVED, *OPEN) and strings([verification["criterion"]]),
            "missing criterion or invalid verification")
    if status in RESOLVED:
        require(strings([verification["evidence"], verification["verifier"]])
                and verification["verifier"] not in panel, "independent evidence required")
    a = 25 * (m["support"] + m["alternatives"])
    b = raw * m["integration"] / 2 if m["support"] == 2 else 0
    return {"id": case["id"], "matches": k, "n": n, "rarity": raw, "wilson95": limits,
            "absent": k == 0, "review_required": split, "status": status,
            "A": None if split else a, "B": None if split else b, "C": RESOLVED.get(status)}


def aggregate(items, weights):
    """Bounds over unresolved outcomes, holding ratings and panel fixed."""
    def bound(value):
        return mean((wa*r["A"] + wb*r["B"] + wc*(value if r["C"] is None else r["C"]))
                    / sum(weights) for r in items)
    wa, wb, wc = weights
    lo, hi = bound(0), bound(100)
    return {"score": lo if lo == hi else None, "bounds": [lo, hi]}


def report(inventory, trial):
    require(inventory["version"] == trial["version"] and strings([trial["version"]]),
            "inventory version mismatch")
    cases = keyed(inventory["cases"], "id")
    answers = keyed(trial["answers"], "id")
    require(cases.keys() == answers.keys(), "submit every registered case exactly once")
    require(all(c.get("control", False) is False for c in cases.values()), "separate controls")
    items = [assess(c, answers[key]) for key, c in cases.items()]
    resolved = [r["C"] for r in items if r["C"] is not None]
    result = {"protocol": 2, "inventory": trial["version"], "cases": len(items),
              "resolved": len(resolved), "C_resolved_only": mean(resolved) if resolved else None,
              "items": items, "indices": None}
    if not any(r["review_required"] for r in items):
        result.update(A=mean(r["A"] for r in items), B=mean(r["B"] for r in items),
                      indices={name: aggregate(items, w) for name, w in WEIGHTS.items()})
    return result


def main():
    import json
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory")
    parser.add_argument("trial")
    parser.add_argument("--out", help="Create a new UTF-8 results file for the browser dashboard")
    args = parser.parse_args()
    try:
        payload = json.dumps(report(read(args.inventory), read(args.trial)), indent=2)
        if args.out:
            with open(args.out, "x", encoding="utf-8") as dest:
                dest.write(payload + "\n")
        else:
            print(payload)
    except (KeyError, TypeError, ValueError, OSError, AttributeError) as exc:
        parser.error(f"Invalid research record: {exc}")


if __name__ == "__main__":
    main()
