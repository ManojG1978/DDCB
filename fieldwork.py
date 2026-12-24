"""DDCB family builder and offline provider adapters. No network calls."""
import argparse
import json
import random
from pathlib import Path

from ddcb import ROOT, prompt, read, require, strings

PRACTICE = ROOT / "examples/families.json"
VARIANTS = ("original", "shuffle", "distractor", "remove", "reverse", "control")


def validate(data, private=False):
    require(data["origin"] in ("ai-practice", "human", "assisted"), "declare origin")
    rows = data["families"]
    require(rows and len({r["id"] for r in rows}) == len(rows), "empty or duplicate IDs")
    for r in rows:
        dots = r["dots"]
        require(isinstance(dots, list) and 4 <= len(dots) <= 8, "use 4–8 observations")
        require(strings([r[k] for k in ("id", "domain", "flip", "extra", "idea", "rival", "test")]
                        + dots), "complete the worksheet")
        require(type(r["key"]) is int and 1 <= r["key"] <= len(dots), "bad key index")
        texts = [*dots, r["flip"], r["extra"], r["idea"], r["rival"]]
        require(len({t.strip().casefold() for t in texts}) == len(texts), "duplicate text")
        if private:
            require(data["origin"] == "human" and r["consent"] is True and
                    r["unpublished"] is True and r["assistance"] == "none" and
                    strings([r["source_record"], r["author_code"], r["reviewer_code"]]) and
                    r["author_code"] != r["reviewer_code"], "private human intake incomplete")
            known = {d.casefold().strip() for p in read(PRACTICE)["families"] for d in p["dots"]}
            known.update(d.casefold().strip() for p in read(ROOT / "packs.json") for d in p["dots"])
            require(not any(d.casefold().strip() in known for d in dots), "public example reused")
    return rows


def variants(rows, seed=17):
    slots = {}
    for length in sorted({len(r["dots"]) for r in rows}):
        group = [r["id"] for r in rows if len(r["dots"]) == length]
        random.Random(f"{seed}/{length}").shuffle(group)
        offset = random.Random(f"offset/{seed}/{length}").randrange(length) if len(group) < length else 0
        slots.update({name: (i + offset) % length for i, name in enumerate(group)})
    for i, row in enumerate(rows):
        rng = random.Random(f"{seed}/{row['id']}")
        order = list(range(len(row["dots"])))
        rng.shuffle(order)
        order.remove(row["key"] - 1)
        key = slots[row["id"]]
        order.insert(key, row["key"] - 1)
        base = [row["dots"][j] for j in order]
        items = {"original": base, "shuffle": base[1:] + base[:1],
                 "distractor": base.copy(), "remove": base[:key] + base[key+1:],
                 "reverse": base.copy()}
        items["reverse"][key] = row["flip"]
        items["distractor"].insert(rng.randrange(len(base)+1), row["extra"])
        if len(rows) >= len(base):
            items["control"] = [rows[(i+j) % len(rows)]["dots"][0] for j in range(len(base))]
            rng.shuffle(items["control"])
        for name, dots in items.items():
            yield {"id": row["id"], "variant": name, "prompt": prompt({"dots": dots})}


def request(provider, model, text):
    require(strings([text, model]), "model and prompt required")
    payload = {"model": model, "messages": [{"role": "user", "content": text}]}
    if provider == "anthropic":
        payload["max_tokens"] = 2048
    elif provider != "openai":
        raise ValueError("unknown provider")
    return payload


def extract(provider, obj):
    if provider == "openai":
        require(len(obj["choices"]) == 1, "expected one completion")
        choice = obj["choices"][0]
        require(choice["finish_reason"] == "stop", "incomplete answer")
        text = choice["message"]["content"]
    elif provider == "anthropic":
        require(obj["stop_reason"] == "end_turn", "incomplete answer")
        text = "\n".join(b["text"] for b in obj["content"] if b["type"] == "text")
    else:
        raise ValueError("unknown provider")
    require(strings([text]) and len(text.split()) <= 180, "empty or overlong answer")
    return text


def save(path, data):
    with Path(path).open("x", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("action", choices=["check", "build", "show", "request", "extract"])
    p.add_argument("--file", type=Path)
    p.add_argument("--private", action="store_true")
    p.add_argument("--out", type=Path)
    p.add_argument("--id")
    p.add_argument("--variant", choices=VARIANTS, default="original")
    p.add_argument("--provider", choices=["openai", "anthropic"])
    p.add_argument("--model")
    p.add_argument("--seed", type=int, default=17)
    a = p.parse_args()
    try:
        if a.action == "extract":
            require(a.file and a.provider, "specify response file and provider")
            print(extract(a.provider, read(a.file)))
            return
        data = read(a.file or PRACTICE)
        require(a.private or data["origin"] != "human", "use --private for human intake")
        if a.private:
            require(a.file and not a.file.resolve().is_relative_to(ROOT),
                    "keep private sources outside the repository")
            require(not a.out or not a.out.resolve().is_relative_to(ROOT),
                    "keep private exports outside the repository")
        rows = validate(data, a.private)
        built = list(variants(rows, a.seed))
        if a.action == "check":
            print(data["origin"], len(rows), "families,", len(built), "prompts")
        elif a.action == "build":
            require(a.out, "specify a new --out file")
            save(a.out, {"source_origin": data["origin"], "seed": a.seed,
                         "construction": "scripted variants and mixed controls", "items": built})
        else:
            item = next((r for r in built if r["id"] == a.id and r["variant"] == a.variant), None)
            require(item, "unknown ID or unavailable variant")
            if a.action == "show":
                print(item["prompt"])
            else:
                require(a.out, "specify a new --out file")
                save(a.out, request(a.provider, a.model, item["prompt"]))
    except (ValueError, KeyError, TypeError, OSError, IndexError) as e:
        p.error(str(e))


if __name__ == "__main__":
    main()
