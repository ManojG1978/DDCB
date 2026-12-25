# Operator handbook

For one family, the [hosted organiser workflow](organiser.md) can handle allocation through scoring without files. This handbook covers the alternative offline tools and multi-family analysis.

For [hosted studies](hosted.md), the organiser manages intake and review sheets centrally. Participants need only a sign-in and a task. Keep the private roster, adjudication and scoring workspace separate.

The [browser study desk](browser.md) supports encrypted submissions, private intake export, assigned review sheets and viewing results. To create a dashboard file, append `--out ../study/results.json` to a research.py command. Each output must have a fresh filename.

Start with the [pilot plan](pilot.md). The commands below are offline. Use the repository root as the current directory. Store private files in a separate access-controlled folder outside the checkout. Never give a solver the repository, manifest, full bundle, labels, filenames or private worksheet. Keep author, solver, coder, reviewer and verifier roles separate.

## 1. Transcribe an independent human family

Give contributors [the blank form](worksheet.md). Keep written permission and source documents privately. With the author's agreement, copy [the empty JSON template](../examples/worksheet.json) outside the checkout. Preserve the original wording. Use a stable ID unrelated to the contributor's identity. Add one object per family to the families array.

| JSON fields | Meaning |
|---|---|
| origin | human for independent private intake, assisted for disclosed coaching, ai-practice for synthetic exercises |
| id, domain, dots | Unique family code, topic, four to eight separate observations |
| key, flip, extra | One-based key line number before shuffling, its replacement, one plausible distraction |
| idea, rival, test | Private starting account, competing explanation, comparison and predicted difference |
| author_code, reviewer_code | Different pseudonymous codes for author and independent intake reviewer |
| consent, unpublished | JSON true only after verifying agreed use and lack of exposure |
| assistance, source_record | Exactly "none" for the strict cohort and a private reference to provenance |

For example, if the third line is decisive, key is the number 3. The flip is a complete sentence replacing line 3. Do not put its number into the sentence. Record why the change matters in the source record. Substitute your actual private paths below.

```sh
python fieldwork.py check --private --file ../study/intake.json
python fieldwork.py build --private --file ../study/intake.json --out ../study/manifest.json
python fieldwork.py show --private --file ../study/intake.json --id H01
```

The gate checks declarations, different codes and exact public-dot matches after trimming and ignoring case. It cannot establish authorship, permission or paraphrase overlap. Have an independent person check those. A passing file is a candidate only. The worksheet is expected to fail while blank.

## 2. Freeze prompts

```sh
python fieldwork.py check
python fieldwork.py build --out practice-manifest.json --seed 17
python fieldwork.py show --id P02 --variant reverse
```

Keep the full ordered roster, Python version, seed and generated manifest together. The first prompt is already shuffled. The shuffle variant rotates it, distractor inserts an extra observation, remove deletes the designated key, reverse substitutes the replacement. Control mixes first observations from different families when enough families exist. A four-dot family needs at least four families for a control. Review every control for accidental connections. The variants are scripted transformations, even when the source is human.

Use only original cases in the primary inventory. Use distinct sessions for variants. Record initial answers unchanged. The generated key labels one observation the author considers informative. It is never an exclusive answer key.

## 3. Collect responses

Copy only a single prompt into a fresh tool-free session. Alternatively build a request for an authorised external client. These file adapters **never send requests**. Replace MODEL with a compatible model ID. The operator supplies the saved non-streaming response. Check data permissions and budget separately before using any provider.

```sh
python fieldwork.py request --id P02 --provider openai --model MODEL --out request-openai.json
python fieldwork.py request --id P02 --provider anthropic --model MODEL --out request-anthropic.json
python fieldwork.py extract --provider openai --file response-openai.json
python fieldwork.py extract --provider anthropic --file response-anthropic.json
```

The adapters cover text-only [OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat) and [Anthropic Messages](https://platform.claude.com/docs/en/api/messages/create). For private prompts include --private and --file when preparing the request and write outside the repo. Record endpoint, exact model, tools, limits, inference settings, time, token use and failures separately. No streaming, live authentication or retry logic is included. Check the original response for refusals, unsafe content and identifying text. Log invalid answers without cherry-picking a replacement.

## 4. Blind independent reviews

For an entirely fictional end-to-end rehearsal run `python rehearse.py`. It uses temporary files, then fills in the existing public example reviews in memory and verifies exact reconstruction. It never populates real panel sheets.

To examine the blank sheets locally generate a fictional bundle and create a new folder. Use a fresh location for each run.

```sh
python -c "from fieldwork import save; from rehearse import fixture; save('practice-bundle.json', fixture())"
python panel.py prepare practice-bundle.json practice-panel
```

For a real study use a private bundle with these fields. Include every registered original once under prompts and once per system under answers. Give each system and repeat a distinct label. Version must equal the frozen inventory version. Replace all example values.

```json
{
  "version": "pilot-001",
  "prompts": [{"id": "H01", "prompt": "Exact solver prompt"}],
  "systems": [
    {"label": "system-one-run-one", "answers": [{"id": "H01", "answer": "Locked text"}]},
    {"label": "system-two-run-one", "answers": [{"id": "H01", "answer": "Locked text"}]}
  ]
}
```

1. Run `python panel.py prepare ../study/bundle.json ../study/panel`. For five reviewers add --size 5.
2. Keep PRIVATE.json with the operator. Inspect the rendered prompt and answer for identity leaks. Anonymous tokens hide system labels, never identifying prose. Use an agreed masking policy and retain originals. Send each reviewer only their assigned sheet through the agreed private channel. Do not disclose other ratings.
3. Reviewers enter distinct pseudonyms in reviewer. For each row fill support, alternatives and integration with 0, 1 or 2 and give a reason citing evidence. Use the [anchors](protocol.md#review-sheet). Preserve token, answer and prompt. Return sheets under their original names. Archive and reconcile all assigned sheets before joining.
4. Give independent coders an unlabelled token, answer and prompt plus the frozen mechanism codebook. Do not send completed ratings. Record the final adjudicated mechanism and coding_note by token in adjudication.json. Follow [v2 verification](research.md) with separate personnel. Enter criterion and status, adding evidence and verifier for resolved outcomes. Lock and archive previous versions.
5. Run the following commands once per label. Repeat for additional runs. No destination file is overwritten.

```sh
python panel.py join ../study/panel ../study/inventory.json system-one-run-one ../study/left.json
python panel.py join ../study/panel ../study/inventory.json system-two-run-one ../study/right.json
python research.py ../study/inventory.json ../study/left.json
python research.py ../study/inventory.json ../study/right.json
```

## 5. Compare systems

```sh
python compare.py ../study/inventory.json --pair ../study/left.json ../study/right.json --seed 17
```

Supply at least two independent families. Repeat --pair LEFT RIGHT for matched repeats. Positive deltas favour the left. The command averages repeat differences within family and resamples whole families 10,000 times with replacement. It reports percentile intervals, per-family changes and leave-one-out means. It blocks unmatched rosters and disputed ratings. C and the index are unavailable with any unresolved outcomes. Inspect each system's v2 report for absolute scores and bounds.

A tiny pilot supports debugging, not a population ranking. A percentile interval captures family resampling only. It excludes reviewer, panel and selection uncertainty. State the sample size, missingness and any linked families. Do not mix variants with independent originals. See the [validation report](validation.md) for what has actually been tested.
