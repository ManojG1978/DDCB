# Contributing to DDCB

Read [the agent guide](docs/agents.md) for repository checks. Use a topic branch and pull request. For research work, follow [the pilot plan](docs/pilot.md). Public practice packs and private research families have separate purposes. Never submit private family data in a PR.

Open a pull request for public practice material. Use original, fictional observations or material you have permission to release under MIT. Mark synthetic outcomes explicitly in the PR. Never submit private test answers, identifiable records, credentials or third-party model transcripts.

1. Copy one object from packs.json, choose a unique string ID and write four to eight short observations. Avoid titles, fixed distractor positions and wording that reveals a mechanism.
2. Write a nonempty prior array of possible explanations. List at least one rival in the PR. Show how someone could disagree with your interpretation while respecting the evidence.
3. Add one binary probe and a boolean outcome for the demonstration. Do not imply this is real evidence. Include a change to one dot that would weaken your preferred explanation in the PR.
4. Add a catalogue entry to docs/examples.md. Run the test suite and preview the prompt and probe separately.
5. Ask a reviewer to try the prompt before reading your prior. Report unexpected connections in the PR without identifying participants.

For changes to scoring, include a worked example and a regression test. Explain how earlier results would change. Discuss ideas respectfully and critique claims using evidence.
