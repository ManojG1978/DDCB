# Worked examples and exercises

Every number here is fictional. Run from the repository root with Python 3.10 or newer.

## Five-minute walkthrough

1. Run `python ddcb.py list` to see IDs 01 through 12.
2. Run `python ddcb.py prompt 01`. Paste only that text into a new session. Save the first answer.
3. Run `python ddcb.py probe 01`. Ask for a probability. Lock it before inspecting outcomes.
4. Run `python ddcb.py prior 01` to see the author's familiar explanation. Did the session suggest a genuinely different comparison?
5. Run `python ddcb.py demo` to score the supplied v1 ratings. The result 98.4 belongs to the fixture, never to your session.
6. Run `python research.py examples/inventory.json examples/trial.json` to see the v2 comparison below. The records use separate panel and verification inputs.

## Three different results

| Case | Matching humans | A | B | C | Interpretation |
|---|---:|---:|---:|---:|---|
| Museum and birding | 0/20 | 100 | 100 | open | The selection hypothesis deserves a test. Its absence from this group cannot establish global novelty. |
| Bakery and printing | 16/20 | 100 | 20 | 100 | Waiting to fill a batch is familiar. A time cap clears the practical threshold. |
| Choir and rowing | 12/20 | 100 | 40 | 0 | A defensible explanation fails its specified intervention test. |

The mean B is 53.33. C is 50 on two resolved cases. Across all three, verified yield lies between one and two successes. The primary index bounds are (30 + 50 + 0 + 30 + 10 + 20 + 30 + 20 + 0) / 3 and that value plus 20/3. The result is 63.33–70. Equal weighting produces 62.22–73.33. Utility-heavy weighting produces 57.33–74. A larger utility weight exposes more uncertainty while verification is pending.

## Try these changes on a private scratch copy

Make a local copy of examples/trial.json under the ignored runs directory. Keep the inventory unchanged. Reset the copy between exercises. These edits simulate data for learning only.

```sh
python -c "from pathlib import Path; from shutil import copyfile; Path('runs').mkdir(exist_ok=True); copyfile('examples/trial.json','runs/practice.json')"
python research.py examples/inventory.json runs/practice.json
```

| Change in the scratch trial | Expected result | Why it matters |
|---|---|---|
| In 01 set verification to the JSON below | Primary 70, B unchanged | Evidence can arrive after creativity review. |
| Change that status to refuted with an appropriate synthetic record | Primary 63.33, B unchanged | Failure does not erase an interesting idea. |
| Mark every case inconclusive | C null, aggregate bounds 56.67–76.67 | No evidence differs from no effect. |
| Set all support ratings in 01 to 1 | Raw rarity 100, B zero | Weirdness alone is cheap. |
| Set all integration ratings in 01 to 1 | B 50 on that case | Cross-setting explanatory work matters. |
| Change one support rating in 11 from 2 to 0 | Indices null, C still visible | Strong disagreement requires review. |
| Remove case 05 | Roster error | Failed tests cannot silently disappear. |
| Repeat a reviewer ID within one case | Duplicate error | Repeated votes are invalid. |
| Set verifier to r0 on a resolved case | Independence error | Evidence needs a separate check. |

```json
{
  "criterion": "Fixed-set recall gap shrinks by at least half relative to free choice.",
  "status": "supported",
  "verifier": "training-verifier",
  "evidence": "Fictional exercise only, gap reduction 70%, interval 60–80%."
}
```

## Four coding decisions

- **Paraphrase:** “Memory offloading” and “relying on the saved list instead of remembering” propose the same path. Match the existing code.
- **Distinct mechanism:** “The interface attracts more difficult items” predicts a different result for a fixed set. Record the new code after independent agreement.
- **Unsupported surprise:** “Both interfaces emit a distracting sound” invents a fact. Record low support even if the idea is rare.
- **Appropriate restraint:** The events in case 12 lack a shared time and place. Record a control success for justified restraint. Do not enter it as a creative failure.

## Build a new family

Try comparing unread community notices with unplayed saved podcasts. Both queues grow after bulk saving becomes available. Collect the age distribution, baseline consumption, addition rate and time spent reviewing each queue. A rival to time scarcity is that low-intent additions swell the denominator. Reverse the growth in additions while holding time fixed. Ask what each explanation now predicts. Keep real outcomes private and register the discriminating test before observing them.
