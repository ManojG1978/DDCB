"""Paired family differences. A trial pair uses the same frozen roster."""
import argparse
import json
from random import Random
from statistics import mean, quantiles

from ddcb import read, require
from research import report


def compare(inventory, pairs, seed=17, draws=10000):
    require(pairs, "supply paired trials")
    runs = [[report(inventory, trial) for trial in pair] for pair in pairs]
    require(all(len(pair) == 2 and all(r["indices"] for r in pair) for pair in runs),
            "resolve review splits and pair every trial")
    n = len(inventory["cases"])
    require(n >= 2, "need at least two independent families")
    result = {"families": n, "pairs": len(runs), "direction": "left minus right",
              "seed": seed, "draws": draws,
              "resolved_counts": [[r["resolved"] for r in pair] for pair in runs]}
    for metric in ("A", "B", "C", "primary"):
        diff = []
        for i in range(n):
            rows = [r["items"][i] for pair in runs for r in pair]
            if metric in ("C", "primary") and any(r["C"] is None for r in rows):
                break
            values = [r[metric] if metric != "primary" else
                      (3*r["A"] + 5*r["B"] + 2*r["C"])/10 for r in rows]
            diff.append(mean(x-y for x, y in zip(values[::2], values[1::2])))
        if len(diff) != n:
            result[metric] = None
            continue
        rng = Random(seed)
        cuts = quantiles((mean(rng.choices(diff, k=n)) for _ in range(draws)),
                         n=200, method="inclusive")
        result[metric] = {"delta": mean(diff), "bootstrap95": [cuts[4], cuts[194]],
                          "by_family": dict(zip((r["id"] for r in inventory["cases"]), diff)),
                          "leave_one_out": [(sum(diff)-x)/(n-1) for x in diff]}
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory")
    parser.add_argument("--pair", nargs=2, action="append", required=True)
    parser.add_argument("--seed", type=int, default=17)
    args = parser.parse_args()
    try:
        print(json.dumps(compare(read(args.inventory), [[read(p) for p in pair]
                                                       for pair in args.pair], args.seed), indent=2))
    except (KeyError, ValueError, OSError, TypeError) as exc:
        parser.error(str(exc))
