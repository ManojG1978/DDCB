# Offline validation · December 2026

This exercise tests the instruments using synthetic examples. No people or frontier models were evaluated.

## Shortcut experiment

Run `python experiment.py`. For each practice family the authoring record marks one observation to remove. Compare always choosing the last, longest or shortest observation with that index. Length means Unicode code points without the list number. Ties choose the earliest observation. Each family has four observations, so random choice would average 7.5 hits over 30.

| Rule | First draft, original | Published original | Published shuffle |
|---|---:|---:|---:|
| Last | 5/30 | 7/30 | 8/30 |
| Longest | 18/30 | 5/30 | 5/30 |
| Shortest | Unmeasured | 9/30 | 9/30 |

The first draft placed the key in the third position 14 times. We shortened some key sentences and balanced their positions within equal-length groups. Published positions occur 8, 8, 7 and 7 times. The first draft figures are development observations, not independently reproducible from the revised collection. The published audit is reproducible. We tuned examples on these checks, so the result cannot establish generalisation. Audit fresh human batches before admission. Report the full distribution of length ranks and other wording shortcuts when scaling up.

All 30 public families generated six prompts apiece, 180 distinct prompt strings. The permutation, deletion, insertion and reversal checks each matched the intended text in 30 of 30 cases. This does not establish that each reversal changes a causal conclusion or that every mixed control lacks a connection. The family schema is intentionally regular and many mechanisms are easy. Private submissions must receive a semantic review.

## Rehearsal and statistics

Run `python rehearse.py` to randomise tokens and sheet order and recover the supplied synthetic trial. The original three records must match exactly. The primary bounds remain 63.33–70, with two outcomes resolved. The comparison tests exercise identical systems, an intentionally recoded example, unresolved results and matched repeats. An artificial recoding checks arithmetic and has no substantive interpretation.

Run `python -m unittest discover -s tests -v` to check intake declarations, public reuse, prompt isolation, adapter parsing, review reassembly, weighting and comparisons. Provider checks use locally constructed response objects. No live calls, costs, human reliability estimates, independent discoveries or agent-client compatibility results are claimed.

## Next experiment

Freeze a new, permissioned human roster. Follow the [pilot plan](pilot.md) with independently authored cases and separate human comparison participants. Run the same shortcut checks before looking at model scores. Record actual disagreement, abstentions, failed requests, control behaviour and follow-up coverage. Release aggregate results only when consent and comparison conditions permit.
