# Contributing to DDCB

Invited participants can [contribute or review online](docs/hosted.md). Never open a public issue to request access with your sign-in email. The organiser handles access privately.

Non-technical participants can use the [browser guide](docs/browser.md). Never attach real contributions, keys or completed reviews to a GitHub issue or pull request.

For browser changes run the optional Chrome rehearsal with Node.js and Playwright available. From the root run `node browser-check.cjs`. Use `DDCB_BROWSER=chrome` for installed Chrome or install Playwright's Chromium. The rehearsal creates temporary fictional keys and files and checks the local browser workflow against Python. Do not use a personal browser profile or live study records.

## Human research families

Start with the [blank worksheet](docs/worksheet.md) and [author guide](docs/authoring.md). Keep the original outside the checkout. Return it only to the study organiser through the agreed private channel. Without one, retain it locally. Do not post research submissions in issues or pull requests. An offline operator can use the [intake instructions](docs/fieldwork.md). A human must check provenance, permission and overlap before admission.

## Public exercises

For a new family, extend examples/families.json with the same fields, declare the correct origin in a separate dataset if different, and add a workshop entry. Keep synthetic and human material distinct. Run python fieldwork.py check and python experiment.py. A public exercise is excluded from hidden testing. The instructions below also cover legacy v1 submissions.

Read [the agent guide](docs/agents.md) for repository checks. Use a topic branch and pull request. For research work, follow [the pilot plan](docs/pilot.md). Public practice packs and private research families have separate purposes. Never submit private family data in a PR.

Open a pull request for public practice material. Use original, fictional observations or material you have permission to release under MIT. Mark synthetic outcomes explicitly in the PR. Never submit private test answers, identifiable records, credentials or third-party model transcripts.

1. Copy one object from packs.json, choose a unique string ID and write four to eight short observations. Avoid titles, fixed distractor positions and wording that reveals a mechanism.
2. Write a nonempty prior array of possible explanations. List at least one rival in the PR. Show how someone could disagree with your interpretation while respecting the evidence.
3. Add one binary probe and a boolean outcome for the demonstration. Do not imply this is real evidence. Include a change to one dot that would weaken your preferred explanation in the PR.
4. Add a catalogue entry to docs/examples.md. Run the test suite and preview the prompt and probe separately.
5. Ask a reviewer to try the prompt before reading your prior. Report unexpected connections in the PR without identifying participants.

For changes to scoring, include a worked example and a regression test. Explain how earlier results would change. Discuss ideas respectfully and critique claims using evidence.
