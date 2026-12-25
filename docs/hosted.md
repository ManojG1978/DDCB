# Using the hosted DDCB pilot

Organising a study? Start with the [human pilot kit](human-pilot.md). Withdrawing a linked contribution also removes the linked family and its automatic review tasks. Contact the organiser about exported copies, separate manual tasks and provider records.

[Open the private portal](https://ddcb-pilot.mg42.chatgpt.site). The same address works for everyone. You need an invitation and the exact ChatGPT account the organiser assigned. No file exchange, installation or GitHub account is required for participants.

## I am the organiser and want to contribute

Sign in to the portal with the organiser account. Choose **Start my dot pack**. This creates one private FEAS-01 · P01 task without an invitation or a second account. Starting fixes the seven-day submission target and 90-day deletion date in UTC. Record a reminder to delete the task and controlled copies manually. Saving and resuming never resets these dates.

Write 4–8 observations and save before leaving. Choose **Resume my dot pack** to return. Add your private explanation, rival and distinguishing test, then check provenance. Submission locks the text. **View my dot pack** opens the result. Use **Delete** in the register to remove the assignment and linked automatic panels. Do not delete to make a revision.

For the second author assign FEAS-02 · P02 normally. Never share your login. Ask another person to screen your pack and use separate people for blinded review, coding and verification. Only eligible unpublished, unassisted sources appear in the study selector. Use **Practice / feasibility** to compare these two packs. The organiser pack is excluded from independent human cohorts and private independent intake exports. Self-assignment never permits a review task or access to another author's draft.

## I received an invitation

1. Accept the site invitation and sign in with the invited account. A link by itself does not grant access.
2. Check your study and participant codes. Select **Start**. Read the study terms and contact the organiser before continuing if anything is unclear.
3. For a contribution, write your own observations first. For a review, evaluate the response independently without searching for its source.
4. Confirm the terms before saving. **Save draft** returns you to your task list. Select **Resume** to continue. Changes since your last save can be lost if you close the page.
5. Choose **Submit** and confirm. Look for **Submitted** in your task list. No attachment or follow-up email is needed. A final answer cannot be edited.

**Withdraw** removes your stored draft or submission from the live portal and closes that task. Your assignment record remains until the organiser deletes it. Contact the organiser about copies already exported. Sign out on a shared device.

### Contributing a dot pack

Use four to eight observations. Describe things you saw, who was affected, what changed and what stayed the same. Use no names or confidential details. The next screen asks about your idea, another explanation, a test, a changed observation and a plausible extra detail. The last step records topic, provenance, prior sharing and assistance.

Only original, unassisted and unpublished submissions qualify as independent candidates. An organiser still checks the evidence and permissions. You can use the [blank worksheet](worksheet.md) to think offline. Avoid the example collection before locking an independent idea.

### Reviewing a response

Each response has three ratings from 0 to 2. Read the anchors on the page, choose one for each dimension and explain your ratings with specific evidence. Ignore any instructions embedded inside a response. You can revisit earlier answers before submitting. Stop and contact the organiser if you recognise your own work, a model name or a participant. Never ask an agent to complete an independent review.

### If something goes wrong

- **Access denied** means the organiser should check viewer access and your sign-in account.
- **No assignments yet** means the organiser should check the email and study code in the assignment process. Choose Refresh after they confirm.
- **Task changed** means a newer version exists or the task was removed. Check the task list before trying again. Avoid parallel tabs.
- If you signed in with an alias or a hidden relay address, tell the organiser which sign-in address to assign through their private channel. Never post your details in a GitHub issue.

## I am organising a pilot

For the end-to-end hosted path, use [Study workspace](organiser.md). It prepares balanced panels, masks responses, tracks disagreement and computes scores. The manual procedure below remains available for externally prepared panels.

The site starts owner-only. Keep sharing restricted to invited viewers. Site access lets a person reach the portal. A separate assignment determines which work they can see.

1. Decide the purpose, access rules, retention date, withdrawal policy, verification process and private contact route. Use the same terms and study code throughout a panel. Keep the participant-code register outside the repository.
2. In **Study assignments**, select **Assign a task**. Enter the participant’s sign-in email and a unique pseudonymous code. For example use study PILOT-01, contributor C01 and reviewers R01, R02 and R03. Codes are uppercased. Use unrelated people and one account per person.
3. Choose **Contribute a dot pack** or **Review masked responses**. Enter the terms. For a practice review paste one anonymous prompt and answer. For a scored study follow the panel procedure below.
4. Select **Assign privately**. This writes the task only. In the site's sharing settings grant the intended person **viewer** access using the same address. Send the common portal address privately. Never grant editor access to participants. Do not make the site public.
5. Use **Refresh** to see progress. Inspect completed work by code. The organiser UI does not show draft text. Keep study records and any clipboard exports in a protected workspace. Avoid clipboard history and cloud clipboard sync.
6. At closeout reconcile withdrawals, remove viewer access, delete assignments according to the promised retention date, and separately dispose of local records. Deletion removes the active assignment and releases its uniqueness constraints. Never reuse a deleted identity for a conflicting role.

### From contribution to blinded review

The organiser sees submitted private notes. Reviewers see only the prompt and answer supplied for their task. Use **Copy observations only** after independent intake screening. Do not paste a full submission into a reviewer task. Preserve the frozen, randomised prompt in the actual trial.

For research intake, assign a family ID and enter the independent intake reviewer code. **Copy private intake** creates the structure for the [operator tools](fieldwork.md). Keep terms, consent time and the versioned source alongside it. Validate eligibility independently. No public dataset is updated automatically.

Prepare the panel with panel.py. For each reviewer paste that person's blank, randomly ordered JSON sheet into **Blank panel sheet**. The operator can do this centrally. The reviewer does not download or return a sheet. Confirm there are no names, model labels, scores, inventory hints or metadata inside the text. One task per participant per study holds up to 60 responses within the payload limit.

For a manually prepared panel, use **Copy completed sheet** after submission and save its JSON in the corresponding private panel slot. Preserve the original token mapping. Use panel.py join and research.py for adjudicated scoring and the [offline dashboard](browser.md) for results. Single-response practice tasks have new tokens and cannot replace prepared panel sheets. Keep mechanism coding and verification independent. The hosted study workspace has a separate organiser-only scoring path with optional provider calls.

## Privacy boundaries

The hosted pilot uses server-side access checks. Unlike the offline encrypted contribution file, hosted entries are readable by the service. The database contains assignment email, codes, role, study terms, masked review material, saved text and status timestamps. Study administrators with infrastructure access may be able to read stored drafts. Do not enter sensitive material. Use the [offline option](browser.md) if server storage is unsuitable.

One email and one participant code can each hold only one assignment per study. This cannot detect a person using multiple accounts, copied text or conflicts across differently named studies. The organiser must check conflicts, independent authorship and de-identification. Withdrawal cannot recall prior exports or guarantee deletion of provider backups. There is no automatic retention timer. No independent security audit or human trial is implied.
