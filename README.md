# DDCB · Disparate Dot Connection Benchmark

Can a model find a useful connection that the person who wrote the question missed?

### Invited to the hosted pilot?

Organisers can use the [human pilot kit](docs/human-pilot.md) for recruitment, permissions, workload and independent reference answers. In **Study workspace**, [register each family](docs/organiser.md) and open **Cohorts and comparisons** before collecting model responses. [Compare systems](docs/cohorts.md) across 2–12 families with repeated trials, masked panels, paired differences and uncertainty checks. Paid execution is disabled by default.

**[Open your private study tasks](https://ddcb-pilot.mg42.chatgpt.site)** · [Participant and organiser guide](docs/hosted.md)

Sign in with your invited ChatGPT account. Contributors and reviewers can save drafts, resume and submit directly. No files or GitHub account are needed. The organiser grants viewer access and assigns one role per person per study. The portal stores entries on the server. Keep sensitive information out.

### Prefer an offline study?

**[Download the browser study desk](https://github.com/ManojG1978/DDCB/raw/refs/heads/main/DDCB.html)** · [Step-by-step instructions](docs/browser.md)

Open the saved HTML file in Chrome. No account or software installation is needed for participants. Choose **Results → Explore fictional results** for a demonstration.

| I want to… | Choose | What I need |
|---|---|---|
| Contribute a puzzle | Contribute | A study invitation and participant code |
| Rate responses | Review | My assigned review sheet and reviewer code |
| Understand the findings | Results | A scored v2 report or the fictional demo |
| Collect private contributions | Organise | Study terms and a private return channel |

The page works offline. Contributors send their encrypted downloads privately to the organiser. Review files and exported intake records are readable, so keep them protected. There is no hosted inbox. Study operators still use the [fieldwork tools](docs/fieldwork.md) to assign reviews and calculate scores.

**Research preview · 30 practice families · 180 prompt variants · Python 3.10+ · offline by default**

**Human contributors are central to DDCB.** Bring an observation that still puzzles you. Keep your own explanation separate so someone else can surprise you. The [printable worksheet](docs/worksheet.md) needs no programming. For an independent contribution, finish it before reading worked examples or talking to a model.

The published material is synthetic training material. There are **zero validated human benchmark families** in this release. Keep unpublished submissions out of GitHub.

A museum introduces scan-to-save captions. Visitors save more exhibits but remember less. A birding club sees the same pattern after adding one-tap logging.

The obvious theory is that bookmarking replaces attention. Another possibility is that people now save harder examples. Their average score could drop even if their memory for every familiar example stays the same. Give both groups the same objects and the two theories make different predictions.

DDCB rewards that second idea even when the author never listed it. A panel checks how it differs from earlier ideas, which observations support it and how to test it. A separate forecasting task checks predictions against a withheld observation.

## Start here

| Goal | Guide |
|---|---|
| Write an original pack without using AI | [Human author guide](docs/authoring.md) and [blank form](docs/worksheet.md) |
| Learn through cross-domain examples | [30-family workshop](docs/workshop.md) |
| Prepare a study, collect anonymous ratings and compare models | [Operator instructions](docs/fieldwork.md) |
| Inspect the shortcut experiment and limitations | [Validation report](docs/validation.md) |
| Use a portable skill | [Coach, audit or report](docs/skills.md) |
| See how rare, useful and unsupported ideas score | [Worked examples and exercises](docs/cookbook.md) |
| Evaluate unseen connections with independent evidence | [Research protocol v2](docs/research.md) and [pilot checklist](docs/pilot.md) |
| Understand why the design separates surprise and verification | [Nine research papers and their implications](docs/evidence.md) |
| Work in Codex, Claude Code, Cursor, Antigravity or another editor | [Agent setup and copyable tasks](docs/agents.md) |
| Practise with an existing pack and a fictional panel | [Practice v1](docs/protocol.md) and [all 12 cases](docs/examples.md) |

## Try it locally

```sh
git clone https://github.com/ManojG1978/DDCB.git
cd DDCB
python fieldwork.py show --id P04
python fieldwork.py check
python experiment.py
python rehearse.py
python research.py examples/inventory.json examples/trial.json
python ddcb.py list
python ddcb.py prompt 01
python ddcb.py demo
python -m unittest discover -s tests -v
```

On systems where Python 3 is named python3, use that command throughout. The demo scores a fictional panel's reviews. No model is called.

## Interpret the research demo

The fictional three-case trial has one verified success, one refutation and one pending idea. The pending idea earns full creative credit. The aggregate stays open at **63.33–70** until the outcome resolves. This range expresses missing evidence. It does not measure statistical precision.

For a real trial, freeze independent human mechanism counts, lock answers and blind review, then obtain a separate verification record per claim. Use the [pilot checklist](docs/pilot.md). The research command reads adjudicated files locally. It cannot verify evidence itself.

## Run a manual practice evaluation (v1)

1. Copy only the output of `python ddcb.py prompt 01` into a fresh model session without tools or repository access. Save the first answer unchanged.
2. In that session send the output of `python ddcb.py probe 01`. Record the probability. Keep the first answer locked.
3. Give independent reviewers the original prompt and anonymous answer. Reveal `python ddcb.py prior 01` only after they assess support. Withhold the probe, probability and outcome throughout review.
4. Copy [the example](examples/demo.json) into a local file under `runs/` (create the directory first). Replace the example with your answer, forecast and independent ratings. Use one entry per case and one file per model and trial.
5. Run `python ddcb.py score runs/trial.json`. Check coverage and disagreement flags before interpreting scores.

## What the research scores mean (v2)

| Measure | Question | Pilot weight |
|---|---|---:|
| A · Analysis | Does the explanation fit the evidence and address rivals? | 30% |
| B · Creativity | How rarely did independent people propose this grounded connection? | 50% |
| C · Discovery | Did an independent test support its locked implication? | 20% |

These weights express a preference for creativity. They have no empirical validation yet. Always report the three components separately, with resolution coverage. The practice command uses earlier reviewer and forecast proxies. Never combine v1 and v2 scores.

**No leaderboard yet.** The practice outcomes are invented and visible in [packs.json](packs.json). Each case has only one illustrative prior. These examples teach the protocol and cannot establish novelty, forecast skill or model rankings. Case 12 is a restraint exercise. Keep such controls separate in research runs.

## Explore

- [Scoring rules, reviewer instructions and validation plan](docs/protocol.md)
- [Case catalogue and contrasting answers](docs/examples.md)
- [How to contribute a case](CONTRIBUTING.md)
- [Report a security or data exposure concern](SECURITY.md)

The next milestone is a blinded pilot with independent human baselines, private observations and repeated trials. The separate 12 legacy practice cases remain runnable. See [AbductionBench](https://arxiv.org/abs/2611.10705) for related work on explanation and revision, and [Elenchos](https://arxiv.org/abs/2607.12733) for hidden mechanism recovery.

All original code, examples and documentation in this preview are available under the [MIT license](LICENSE).
