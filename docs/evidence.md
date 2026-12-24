# Evidence review and design decisions

## Scope and method

Targeted structured review, 24 December 2026. The question was how to distinguish an unexpected explanation from a useful discovery. Search routes included web-indexed arXiv, OpenReview, PubMed and ACL Anthology records. Representative queries included “LLM hypothesis generation benchmark held out observations”, “originality scoring divergent thinking sample size”, “LLM creativity novelty usefulness experts”, “LLM judge bias verbosity position” and “benchmark contrast sets”. We included primary studies or benchmark descriptions with an operational measure or a directly relevant validity threat. We excluded commentary, duplicate editions and product rankings.

The nine selected records below are an evidence map based on abstracts and public method descriptions. This is not an exhaustive systematic review or meta-analysis. Search ranking, language, preprint revisions and single-reviewer selection limit coverage. For a systematic update, preregister databases, date range, exact queries and exclusions, archive all hits, deduplicate by DOI and title, double-screen full texts and publish the selection log and disagreements. Revisit the weights only on a new version.

| Evidence | Finding or design | DDCB decision and unresolved issue |
|---|---|---|
| [Response propensity precision](https://pubmed.ncbi.nlm.nih.gov/31660586/) | Frequency scores are particularly imprecise for rare responses. | Show n, matches and intervals. Test stability with more respondents. |
| [Divergent creativity](https://arxiv.org/abs/2405.13012) | Semantic divergence enables broad human comparisons. | Use semantic retrieval for candidate matches only. Conceptual distance need not imply a useful link. |
| [Expert ideation study](https://arxiv.org/abs/2409.04109) | Blind expert reviews distinguished perceived novelty from feasibility. | Blind sources and judge both stages separately. NLP expertise may not transfer across domains. |
| [Ideation–execution gap](https://arxiv.org/abs/2506.20803) | The perceived novelty advantage narrowed after execution. | Lock B before execution. Measure C afterward. Execution resources can confound C. |
| [HypoBench](https://arxiv.org/abs/2504.11524) | Combines real and synthetic hypothesis evaluation, including recovery under known structure. | Use synthetic fixtures for regression and private observations for verification. Recovery alone misses alternatives. |
| [AbductionBench](https://arxiv.org/abs/2611.10705) | Separates explanation, selection, revision and information gathering. | Test evidence revision separately. Selecting from options differs from generating a new connection. |
| [Elenchos](https://arxiv.org/abs/2607.12733) | Detecting changes and attributing mechanisms can diverge. | Require a rival and discriminating implication. Formal mutation tasks differ from everyday observations. |
| [MT-Bench judging](https://arxiv.org/abs/2306.05685) | Model graders show position, verbosity and self-preference biases. | Randomise, mask, run style controls and calibrate against humans. Never infer accuracy from agreement alone. |
| [Contrast sets](https://aclanthology.org/2020.findings-emnlp.117/) | Small, purposeful input edits expose local decision boundaries. | Include invariance and reversal pairs. Audit whether an edit changes several facts. |

None of these studies validates the DDCB formula. The pilot should test whether high B predicts independent surprise beyond writing style, whether C is reproducible, and whether B contributes information beyond A. Failure on any of these questions warrants revision before a leaderboard.
