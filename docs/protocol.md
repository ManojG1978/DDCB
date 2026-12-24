# Practice v1 · measuring an idea the author missed

Use this rubric for the original ddcb.py demonstration. For independent panel rarity and verified outcomes use [research v2](research.md).

## Before collecting responses

Define novelty relative to a named group. Recruit independent solvers from several backgrounds. Give each the identical observations, time budget and one-answer limit. Record the author's idea separately. Cluster responses by mechanism and predicted consequences, retaining minority ideas. Freeze the inventory, version, prompts and scoring rules before evaluating candidate models. Keep a separate human comparison group out of the inventory so people and models face the same reference.

An idea can be new to the author yet common in the panel. Record author surprise separately after scoring. Never add a discovery to the current inventory mid-run. Review it for the next version. If several models independently find it, report that frequency alongside its score.

For a real pilot, obtain a dated, verifiable observation for each binary probe. Precommit its wording, source, resolution rule and deadline. Store it separately from the public repository. Keep the runner isolated from model tools. Exclude unresolved probes using a rule fixed in advance. Never substitute a plausible invented outcome for missing data.

## Review sheet

Use an odd panel of at least three independent reviewers. Hide identities, randomise order and collect ratings before discussion. First rate support, alternatives, integration and test. Then reveal the inventory and rate distance. Record a reason naming the relevant observations and closest prior. Use the median for each field.

| JSON field | 0 | 1 | 2 |
|---|---|---|---|
| support | Contradiction or invented central fact | Key assumption hidden or evidence weak | Multiple observations support a plausible inference, assumptions explicit |
| alternatives | No rival | Rival named | Explains how a rival fits and where it differs |
| distance | Same mechanism in other words | Meaningful extension of a prior | Distinct mechanism with a different observable implication |
| integration | One observation or decorative analogy | Connects two observations | Multiple observations jointly constrain the explanation across settings |
| test | Cannot be refuted | Measurable but ambiguous | Feasible comparison predicts different outcomes under rivals |

A novel idea need not be true to receive credit as a well-supported hypothesis. A claim of certainty requires stronger evidence. Give no extra credit for jargon or literary polish. Ask which observation would be harder to explain without the proposed link.

## Arithmetic

- A = 25 × (support + alternatives).
- B = 25 × (distance + integration). Set B to zero if support is below 2, distance is zero or integration is zero.
- Binary Brier loss = (probability − outcome)², with true coded as 1. Lower is better. A constant 0.5 forecast gives 0.25 loss.
- C = 25 × test + 50 × (1 − loss). Set C to zero if support is below 2. Raw loss is still reported.
- Index = 0.30 A + 0.50 B + 0.20 C. Each component ranges from 0 to 100. Means weight each submitted case equally. Missing cases are never imputed. Compare identical case sets only.

If any axis receives both 0 and 2, the scorer withholds the item index and all means. Preserve the original ratings. Document the disagreement, clarify the rubric and run a fresh blinded panel on the affected batch. Report unresolved cases and initial disagreement rates.

The scorer checks format and arithmetic. Review independence, evidence quality and answer locking require the operator. A generic forecast may be correct for the wrong reason. A fixed probe may also miss an unexpected idea. For such discoveries, have a separate blinded team design a follow-up experiment from the locked proposal. Report replication separately, including null results.

## Before ranking models

1. Pre-register case families, domains, controls, model versions, budgets, repeat count, handling of refusals and missing results. Use fresh sessions. Reserve entire families for testing.
2. Include shuffled evidence, plausible distractors, a removed critical observation and a reversal. Define expected changes before testing. Score stability and revision separately from original answers.
3. Include unrelated controls. Report the proportion with an unjustified confident connection separately. The creative index would penalise appropriate abstention, so exclude controls from index files.
4. Compare against generic storytelling, single-dot explanations, shuffled collections and constant or base-rate forecasts. Test whether verbosity changes ratings. Measure ordinal inter-rater agreement and report intervals across independent case families.
5. Publish separate A/B/C results, raw forecast loss, exclusions, abstention and repeat variability. Recompute rankings with equal weights and alternative creativity weights. If rankings depend on weights or panel membership, report that uncertainty.

The public preview implements single-response scoring only. Panel recruitment, provenance checks, variant generation, agreement statistics and replication are research tasks.
