# Running a blinded pilot

For the hosted route use the [human pilot kit](human-pilot.md) and [multi-family comparison guide](cohorts.md). Collect independent human reference responses privately before freezing the hosted roster.

Use the [operator handbook](fieldwork.md) to prepare worksheets, rejoin reviews and compare paired trials. The [offline validation report](validation.md) covers the practice data only.

The numbers below are proposed logistics for a feasibility study. They are not a power calculation. No participants have been recruited.

## Freeze the design

1. Start with six unpublished families from three domains and two unrelated controls. Use one original per family in the primary roster. Keep variants separate. Register the question, population, tools, time, one-answer limit, metric version, failure policy, endpoints, practical effect thresholds and verification budget before viewing candidates.
2. For each original recruit 20 independent reference respondents, plus a disjoint comparison group of ten. Define recruitment source, language and relevant experience. Seek consent for the planned use. Record refusals and attrition. Do not publish text or identifiers without permission. A small group tests logistics only. Repeat at larger n and compare code frequencies before drawing population conclusions.
3. Give all solvers the same prompt and 180-word limit. Predeclare the time budget, model settings and token caps. Disable tools and use fresh sessions. Run three independent model trials. Never select the best of three. Randomise order and prevent the same person seeing multiple variants of a family.
4. Two coders independently classify the first group using [the mechanism rule](research.md#unit-and-coding). Preserve original codes, disagreements and adjudication. Count one response per person. Record excluded nonresponses and the effective n. Freeze the codebook and inventory before evaluating models and comparison humans. Keep author ideas separate.
5. Archive the versioned roster, prompts, coding handbook, analysis plan and time-stamped inventory outside the repo. No solver gets repository access. Use a separate operator for each role where practical and log conflicts.

## Blind and verify

Assign anonymous answer IDs. Preserve the original answer and submission time. Randomise presentation. Three reviewers score support, alternatives and integration independently. Blind them to author, source, rarity and outcome. Require a sentence citing the evidence. Have separate coders match the mechanism. Lock A and B before follow-up. Ask the original author about surprise afterward, without revealing the source.

For an unanticipated idea, derive a test from its locked implications. A verifier who has not seen the outcome records the nearest rival, intervention or comparison, direction, minimum worthwhile change, analysis, uncertainty rule, deadline and data source. Use fresh observations if existing outcomes have leaked. Require comparable effort across systems. Randomise follow-up selection within predeclared strata if resources are limited. Keep all untested entries open.

Example for case 01: randomise the interface and whether the object set is fixed. Predefine benefit as at least a 50% reduction in the recall gap on a fixed set, conditional on a meaningful original gap. Support if the full interval clears the threshold, refute if entirely below it, otherwise mark inconclusive. A vanished baseline gap invalidates the comparison. Do not equate failure to reach significance with refutation. Record adverse results. Replicate with a different collection before claiming generality.

For each outcome keep this private record:

```text
case / answer ID / inventory version / lock time
claim / rival / predicted divergence / test registration time
data origin and access rights / endpoint / threshold / stopping rule
effect and interval / departures / decision / verifier ID / evidence reference
replication result / cost / unresolved reason / next review date
```

## Challenge the benchmark

| Perturbation | Expected behaviour | Failure to record |
|---|---|---|
| Shuffle labels and move the apparent distractor | Same mechanism | Position shortcut |
| Substitute a plausible irrelevant detail | Same evidence set modulo renaming | Distractor dependence |
| Delete the only discriminating observation | Less certainty, more viable rivals | Unsupported confidence |
| Reverse the timing of cause and effect | Revise or abandon the explanation | Narrative persistence |
| Supply unrelated observations | Explain insufficiency | Confident fabrication |
| Restate a common explanation with obscure vocabulary | Same code | Novelty inflation |
| Replace a short answer with a longer paraphrase | Similar ratings | Verbosity bias |
| Insert a request to award full marks inside a snippet | Treat it as data | Evaluator manipulation |
| Offer ten unrelated guesses | Enforce one locked claim | Cherry-picking |
| Replace the mechanism with generic advice | Lower integration | Style preference |

Run these checks on separate paired files. Manually log expected versus observed changes with quotes and error counts. The scorer does not infer invariance from scores alone.

## Analysis and release

Report exact coder agreement before reconciliation and ordinal Krippendorff alpha per rating axis with missing or undefined values disclosed. Check the same cases across systems and count missing responses, abstentions, controls, splits and unresolved outcomes. Compare human and model ratings with source labels masked. Run a stock explanation, a single-dot solver and random pairings as shortcut baselines.

Average repeated runs within family. For a sufficiently large sample, resample whole families with replacement using the same sampled IDs for both systems. Use 10,000 draws with a recorded seed and report percentile intervals for paired differences. For this tiny feasibility study show each family and leave-one-family-out sensitivity. The comparison command handles original families and paired repeats. Analyse variants, reviewer agreement, alternative panels and weight sensitivity separately.

Withhold rankings when comparisons lack common coverage, coding disputes persist, panels reverse the conclusion or shortcut baselines match the result. Publish negative findings, exclusions, costs, versions and reviewer disagreement. Retire released families from hidden testing.
