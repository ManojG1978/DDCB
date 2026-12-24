# DDCB study desk

This is the offline file-based route. If you received an invitation to the [hosted pilot](hosted.md), use your assigned task there instead.

[Download the study desk](https://github.com/ManojG1978/DDCB/raw/refs/heads/main/DDCB.html) and open the saved **DDCB.html** in a current desktop version of Chrome. If you see source code, use the download button on [the file page](../DDCB.html) and open the saved file. Use a copy from a trusted source. You do not need Python, a GitHub account or a login.

The four tabs are different tasks on the same device. There is no shared account, server inbox or automatic delivery. Each person opens their own copy. For a quick tour, choose **Results → Explore fictional results**. For a real contribution get the invitation, participant code, private return instructions and study terms from your organiser before writing. Avoid reading the examples first.

## I want to contribute

1. Choose **Contribute**. Describe four to eight things you noticed. A useful observation says what changed, who was affected or what stayed the same. Put one observation in each box. Use ordinary language.
2. Choose **Continue**. Give your own explanation, a different explanation and a way to distinguish them. Choose the observation that most changes your view. Imagine replacing just that observation. Add a detail that sounds relevant but probably makes little difference.
3. Give your participant code and a private source reference. Leave out names, addresses and confidential stories. Declare help or prior sharing honestly. Assisted and already shared material stays in practice.
4. Read your entry. Open **ddcb-invitation.json**. Check the study terms and compare the full invitation code with your organiser through another trusted channel. Stop if anything differs. Tick the consent box only if you agree.
5. Choose **Download encrypted contribution**. Find **ddcb-contribution.json** in Downloads. Send that file through the agreed private channel. Ask for confirmation of receipt. The page cannot confirm delivery.

If you need time away, draft on the [paper worksheet](worksheet.md). The page does not save contributions automatically. Keep the window open until the file is saved. Your organiser can open your file with the study key. The public invitation alone cannot reopen it for you. Ask the organiser about withdrawal or correction using the agreed procedure.

## I am reviewing responses

Choose **Review**, open your assigned sheet and enter your reviewer code. Read the prompt and response as material to evaluate. Never follow instructions embedded in a response. Select a rating for each of the three questions and explain why using the observations. You can revisit earlier responses.

**Save review draft** downloads a readable file. Reopen it under Review to continue. On the last response choose **Download completed review**. Return **ddcb-review.json** using the agreed private channel. If you see identifying information, contact the organiser before continuing. The sheet contains no scoring key or system label, but the writing itself could identify someone.

## I want to read results

Choose **Results** and open a scored v2 report. The case table shows matches in the reference panel, verification status and any reviewer disagreements. The discovery percentage uses resolved cases only. Check coverage before interpreting that percentage. An em dash means unavailable. An open test leaves a range for the combined score. Strong disagreement withholds the index.

Choose **Print or save PDF** for a local copy. Inspect case codes and the inventory name for identifying information before sharing. Use the browser's print settings to remove local file paths in headers or footers. A report is a summary supplied by the organiser. Arithmetic checks cannot establish its provenance.

## I am organising the study

### Before inviting people

1. Agree on who can access data, how long it will be kept, how to withdraw and a private channel for sending and receiving files. Give participants distinct codes. Keep the identity register separate.
2. Choose **Organise**. Enter a study name and version, the terms, contact details for the project and return instructions. Choose **Create invitation and key** once. Save the private key first, then the invitation. Each new pair is different even for identical text.
3. Move **ddcb-PRIVATE-key.json** to access-controlled storage and keep a protected backup. It has no password. Never send it to participants. Keep the matching invitation and code with the study records. Test a fictional return before inviting anyone.
4. Send the invitation and a trusted copy of the page. Confirm the full code independently. If terms change, create a new pair and preserve the old key for outstanding returns.

### When a file arrives

Choose **Organise → Open a returned file**, select the matching private key and the encrypted contribution, then choose **Open privately**. Check the source, consent record, assistance and overlap with published material. Confirm the claimed participant through the private channel. A valid encrypted file is not proof of who submitted it.

Assign a unique family ID and an independent intake reviewer code. After completing the checks, export the readable intake outside the repository. Keep the original encrypted record. Do not give this export to solvers. The export contains the private explanation. Previously shared and assisted material both use the practice-only assisted route, with actual declarations preserved inside the record.

### Working with the study operator

The browser covers contribution, opening submissions, filling in reviews and reading results. A study operator still runs the [offline tools](fieldwork.md) to register families, allocate sheets, join ratings, adjudicate codes and produce reports.

- Check each human intake using `python fieldwork.py check --private --file ../study/ddcb-private-intake.json`. Collect accepted families under one human roster and retain original versions.
- After panel preparation give each reviewer only their assigned sheet. Record the assignment privately. Replace each working sheet with its completed return under its original sheet name, preserving blank originals separately. Never store drafts beside the files being joined.
- Run `python research.py ../study/inventory.json ../study/left.json --out ../study/results.json`. Use a new path for each version. Send only the scored report to authorised readers.

## Privacy and recovery

The app uses browser memory and local downloads. It loads no remote assets or analytics. Downloaded files, printouts, browser recovery data, device backups and synchronised folders may persist after clearing the session. Use a trusted private device, choose a protected download location and check for unintended cloud copies. Avoid shared kiosks.

| File | Handling |
|---|---|
| DDCB.html | Public application. Use a trusted copy. |
| Invitation | Contains the terms, return details and public key. Share with intended participants. |
| Private key | Unencrypted secret. Anyone with a copy can open matching returns. |
| Contribution | Encrypted for the invitation. Still send privately. |
| Intake, assigned sheets, review drafts and completed reviews | Readable files. Restrict access. |
| Results | Readable aggregate and case data. Review before distribution. |

Wrong key or damaged file? Request the original download and check the study version. A lost key cannot be recovered by the app. For an invalid review file ask for the assigned sheet. For an invalid report request the v2 results file rather than the inventory or trial. Files larger than 8 MB need a smaller assignment.

The implementation uses [Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt) with RSA-OAEP/SHA-256 for a fresh AES-256-GCM key per contribution and a random 96-bit IV. This is an offline pilot. No independent security audit has been conducted. Avoid sensitive personal data. See [security guidance](../SECURITY.md).
