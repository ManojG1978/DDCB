# Running a family in the hosted pilot

[Open the portal](https://ddcb-pilot.mg42.chatgpt.site) as the organiser. Select **Study workspace**. Contributors and reviewers use [their ordinary task list](hosted.md). The workspace is restricted to the configured owner. Adding a task never sends an invitation or grants site access.

## 1. Register the comparison

The pilot uses **one original family per study code** and up to 12 labelled responses. Each response is one system and trial. Use the contributor's exact study code so the server excludes existing participants. Use a new code for unrelated practice exercises.

1. Check consent and prior exposure, and have another person confirm the intake. Choose the submitted **Source** for a human pilot. Manual sources are suitable for practice. Keep a private linkage register for withdrawals.
2. Check the **Reference prompt** for identifying details, missing facts and clues. The shuffled order stays fixed. Use this exact text with the [independent human respondents](human-pilot.md) before registration. Do not include the human codebook.
3. Enter the frozen counts from independent solvers, one code and positive integer per line. Codes are uppercased. Use consistent mechanism definitions. Keep the original codebook privately.
4. Enter reviewer terms with contact and retention instructions. Freeze the family. Check the stored prompt before collecting responses. Correction requires a new registration. Never silently edit a live study.

## 2. Collect locked responses

For multiple families, [freeze the comparison](cohorts.md) before entering any answers or attempting a run. Select the assigned system and trial in each family. The cohort report recomputes paired results as reviews and verification arrive.

Use **Enter a locked response** for an existing answer. Give every answer a distinct private model and trial label. Preserve the exact first response. Disclose missing, overlong or failed answers separately. Do not select a more flattering retry.

**Paid execution is disabled by default.** The portal works without a provider key. When separately authorised and configured, choose **Run one model**, select the provider, enter the exact model ID, confirm provider-specific permission and approve one billable request. The operator must review the frozen prompt for private data. Only that prompt and model settings go to the provider. Model responses, usage where available, provider and run labels are retained privately. No model is invoked for masking, rating or analytics.

A reservation prevents a second concurrent run on the same study version. An interrupted call could still be billed. Check the provider record and wait two minutes before marking an outstanding attempt unknown. There is no automatic retry. Failed and incomplete attempts remain in the activity record. This is a single-request pilot with a 2,048 output-token limit, a 45-second request timeout and no tool or streaming support.

## 3. Check masked copies and allocate a panel

Check every preview against its original. The automatic pass removes common provider words, the response label, apparent email addresses, URLs and long phone-like numbers. This may miss names, reveal writing style or remove important numbers. Restore legitimate evidence where possible. Reject material that cannot be safely reviewed. A final pass also masks registered system labels. A short label such as a common word can corrupt an answer. Use distinctive labels.

Provide three or five ratings per answer. Type one pseudonym and sign-in email per line. A study can have at most 16 reviewers and no more reviewers than rating slots. Check identities, conflicts and aliases manually. The server excludes the owner, existing assignments in that study, duplicate emails and duplicate codes. It shuffles the pool and answers, allocates cyclically, then shuffles each person's sheet. Loads differ by at most one answer. Each person sees any one answer at most once. Different systems' answers to the same family can appear on the same sheet.

After confirming, grant each assigned person viewer access privately. They see only the screened prompt, masked text and review questions. The system does not send email. Keep the task roster and original labels away from participants.

## 4. Resolve disagreements without changing votes

Select **Refresh** after participants submit. An answer needs its full panel. A 0–2 split on an axis blocks A, B and the index. An available C can still be displayed. When all remaining reviewers finish and there is a split, missing sheet or withdrawal, record a reason and use **Assign fresh panel**. Up to three fresh panels can be assigned to the unchanged material. Keep the original panel for audit. Do not reuse its participants or delete prior records to release conflicts. The server excludes existing study assignments, not aliases or deleted records.

The organiser records the outcome of human adjudication. Have two independent coders compare mechanisms without seeing model labels, ratings or outcomes. Use a third for unresolved differences. Enter the agreed code, reasoning and test criterion. Confirm a previously unseen mechanism explicitly. Never use a spelling mismatch to award novelty. Lock this decision before follow-up. The portal records decisions, it does not recruit coders or confirm independence.

## 5. Verify and interpret

Use a separate verifier outside the assigned study panel. Enter a pseudonym, evidence reference and outcome. Inconclusive and untestable remain open. Supported and refuted are final. The history records both open and resolved decisions. Never use a fictional outcome in a real study.

The table shows A, B and C for each system and trial. The detail view reports matching human counts, rarity with a Wilson interval and three weighting profiles. A dash means unavailable. Index bounds reflect open outcomes. They are not confidence intervals. The [v2 protocol](research.md) defines the arithmetic. These are within-family comparisons. Use the [paired analysis](fieldwork.md#5-compare-systems) for a registered multi-family comparison before making broader claims.

## 6. Close out

A reviewer withdrawal removes their ratings and changes coverage. Withdrawing a linked contribution removes its live family and automatic panels including prior panels. The cohort keeps a removed slot. **Delete family and panel** also removes the family and automatic panels but leaves the original contribution. Reconcile manual assignments, site access, copied prompts, provider records and exports separately. No automatic retention timer runs.

## Practice arithmetic without provider calls

For a distinctly labelled fictional study, freeze PRACTICE 5 and OTHER 15 on separate lines. Enter a synthetic response. Three fictional reviewers in the local rehearsal each rated all axes 2. Coding PRACTICE gives 5 matches out of 20 and B = 75. A = 100. The primary index ranges from 67.5 to 87.5 pending verification. A supported test raises the final index to 87.5. The browser rehearsal uses isolated local identities. Never fabricate reviews on another person's behalf.
