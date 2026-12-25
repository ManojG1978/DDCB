# Comparing systems across families

A family is one independent situation. Three tellings of a delivery delay are one family. A delivery delay and a clinic queue might also share an underlying event or data source. Check that before counting them twice. Keep controls and variants in separate analyses.

[Prepare people and evidence](human-pilot.md) · [Run one family](organiser.md) · [Open the portal](https://ddcb-pilot.mg42.chatgpt.site)

## Register before collecting answers

1. In **Study workspace** register each screened contribution under its own study code using **Source**. Enter the agreed independent human counts. Read back each frozen prompt. Stop if masking changed a material fact. Use fictional manual prompts for practice only.
2. Open **Cohorts and comparisons** and choose **New comparison**. A human pilot accepts only linked submissions marked unpublished and unassisted. If a family is missing, check submission status, existing cohort membership and prior answers or attempts. Never relabel a practice run.
3. Choose 2–12 untouched families, at least two systems, up to 12 system × trial slots per family and 3 or 5 ratings per answer. Use distinct private labels such as SYS01 and SYS02. Keep the exact version and settings mapping privately. Never put email addresses in codes, labels or the protocol.
4. Enter the protocol and check the roster before **Freeze comparison**. Registration locks the family list, labels, repeats and rating target. It cannot verify model identity or sampling settings. Save a separate dated private registration for audit.
5. Open each family from the report. Fill each assigned slot once in a fresh session. Use the exact stored prompt. Preserve refusals, failures and exclusions in the private log. A failed or overlong answer is no licence to pick a better one. Inspect every mask before allocating a panel. Follow [adjudication and verification](organiser.md#4-resolve-disagreements-without-changing-votes).
6. **Refresh report** after changes. Check collection, reviews, disputes and verification independently. Resolve a reserved request against provider records before retrying. A missing family remains in the denominator. A withdrawn family ends that complete comparison. Never recreate its code to fill the gap.

## Worked fictional report

Two trials per family yield these creativity scores.

| Family | SYS01 trials | SYS02 trials | Family difference |
|---|---|---|---|
| F01 | 80, 60 | 20, 40 | +40 |
| F02 | 20, 40 | 60, 80 | −40 |
| F03 | 60, 60 | 40, 40 | +20 |

SYS01 averages 53.33 and SYS02 averages 46.67. The paired difference is +6.67 points using unrounded values. Omit F01 and it becomes −10. Omit F02 and it becomes +30. Omit F03 and it becomes 0. Report that instability alongside the mean. Six trials per system still represent just three independent families.

- Select Analysis (A), Creativity (B), Discovery (C) or Primary. Each pair is left minus right. Each metric needs all planned trials for both systems. An unresolved test can leave A and B visible with C and the primary point estimate withheld. A refutation counts as zero for C. A pending test never does.
- The [v2 weights](research.md) apply to each answer before aggregation. Primary uses 30/50/20, equal uses thirds and utility uses 30/20/50. Bounds substitute 0 and 100 for open C. They measure unresolved outcomes.
- The paired interval samples whole family differences with replacement 10,000 times using seed 17 and sorted positions 250 and 9,750, counting from one. It describes sensitivity to this sample. It omits uncertainty in human counts and reviewer decisions. Few families, shared sources and multiple pairs make rank claims especially fragile. Preselect one primary pair and treat the rest as exploratory.
- **Save summary JSON** omits the protocol, prompts, answer text, reviewer comments and addresses. It retains labels, codes, counts, timing and score details. Protect it and any printout as private research records. Refresh and replace stale copies after withdrawals. Keep a separate audit trail of exclusions and versions.

Suggested wording for this example

> Across three fictional families SYS01 led on creativity by 6.67 points. The direction changed when one family was removed. Verification remains open, so no overall winner is reported.
