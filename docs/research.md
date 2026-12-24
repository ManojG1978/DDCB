# Research protocol v2 · creative connections and independent verification

**Experimental design, no human or model results yet.** Can a model find a connection that was rare in a specified reference group, fits the observations and survives a test that could have favoured a rival? These are three different questions. A rare, defensible hypothesis can fail a fair test. A familiar idea can be immensely useful.

Read the [evidence review](evidence.md), [pilot runbook](pilot.md) and [worked cases](cookbook.md). For the earlier practice rubric see [v1](protocol.md). Never pool versions.

## Unit and coding

Use one locked answer per independent family per run. The reference population is the named group of people who each independently gave one explanation to that exact prompt. Record author surprise separately. Neither the author nor competing models vote in that population.

Two blind coders extract the proposed mechanism and the observation distinguishing it from its closest rival. Match by causal structure and discriminating implication. Ignore style, vocabulary and disciplinary labels. New examples of the same mechanism stay in its cluster. A change in the causal path that predicts a different intervention outcome earns a distinct code. Resolve disagreements through a third blind coder before looking at outcomes. If ambiguity remains, stop and publish a coding dispute. Never assign a fresh code because a spelling differs.

For each case the inventory contains counts by mechanism, all positive integers. Assign an absent mechanism a documented new code after adjudication. The scorer accepts final codes literally. Check spelling against the frozen codebook. A single code represents the principal explanation. Additional guesses earn no extra chances.

## Scores

Each axis uses the median of three or more odd-numbered independent ratings. Use the support, alternatives and integration anchors from [the review sheet](protocol.md#review-sheet). Reviewers see no inventory or outcome. A 0–2 split blocks A, B and aggregate publication until review. Preserve C.

**A · Analytical quality** = 25 × (support + alternatives). A coherent conventional explanation can receive 100.

**B · Grounded creativity.** Let n be the number of reference respondents and k the number in the matching cluster. Report raw rarity R = 100 × (1 − k/n), counts and an absence flag. B = R × integration / 2 when support is 2, otherwise zero. Integration 2 requires multiple observations jointly constraining the proposed link. A strange unsupported claim may have R = 100 and B = 0. Report both. A and B share a support gate and are therefore statistically dependent.

The two-sided 95% Wilson interval for the non-match proportion uses p = R/100, z = 1.959964 and endpoints

    (p + z²/(2n) ± z √(p(1−p)/n + z²/(4n²))) / (1 + z²/n).

Multiply by 100. With 0 matches among 20 people, R is 100 with an interval of approximately 83.89–100. This describes sampling uncertainty under independent, exchangeable draws and fixed coding. It omits recruitment, clustering, multiplicity and selection bias. Never claim a one-in-a-thousand idea from such data. For fixed strata report separate panels, or predefine a weighted stratified estimator outside this scorer.

**C · Verified discovery.** A separate verifier tests the locked claim against a rival under a frozen success criterion. Supported earns 100, refuted earns 0. Pending, inconclusive and untestable stay null. A binary pass measures a specified implication or practical benefit under that test. It cannot prove the entire mechanism or quantify the size of a benefit. Record effect sizes, costs, uncertainty and downstream usefulness separately. Neither rating enthusiasm nor a generic correct forecast counts as verification. A and B never change after resolution.

Report C among resolved cases with numerator, denominator and all unresolved reasons. Also report supported / registered and (supported + unresolved) / registered as bounds on yield. An easier-to-test model can have higher coverage. Never compare resolved means alone.

**Weighted index** = 0.30 A + 0.50 B + 0.20 C. Average across a complete, equally weighted roster. With open outcomes, report the range from assigning all unknown C values 0 or 100 and withhold the point estimate. These are identification bounds, not confidence intervals. Compare with equal weights and 30/20/50. A rank reversal means the recommendation depends on preferences. No weights have been validated.

## Contract and limitations

Run `python research.py examples/inventory.json examples/trial.json`. The [inventory](../examples/inventory.json) and [trial](../examples/trial.json) show every field. A version identifies the frozen roster and codebook. Archive immutable copies separately. IDs are strings. Each answer has a 180-word whitespace limit, mechanism, coding note, reviews and verification. Each resolved record needs an independent verifier ID and evidence reference. Never put private records in Git.

The script checks arithmetic, case coverage, required evidence fields and ID conflicts within a case. It cannot establish identity, honest blinding, chronology, matching correctness or truth. It scores adjudicated evidence. It does not call models or recruit reviewers. A missing response blocks the run. Log failures and abstentions separately and disclose their rates. Never silently retry, drop cases or rank incomplete runs. Report unrelated controls separately.

In v1 the distance rating supplied novelty and C combined test design with forecast accuracy. In v2 panel frequency replaces distance and documented follow-up replaces forecast credit. Re-evaluation requires new data. A mechanical conversion would be misleading.
