# Portable DDCB skills

Each folder contains a standalone SKILL.md with instructions and no executable hook. Open the linked file and give it to an agent as context, or copy the folder into a skills directory your client supports. The repository ships these as portable sources. It does not install anything globally. For clients without skills, paste the body into the task. See [client guidance](agents.md).

| Skill | Example prompt | Expected output |
|---|---|---|
| [ddcb-coach](../skills/ddcb-coach/SKILL.md) | “I noticed that attendance rose but repeat visits fell. Interview me about it without proposing the link.” | One question at a time, verbatim observations and gaps |
| [ddcb-audit](../skills/ddcb-audit/SKILL.md) | “Review P04 for shortcuts and tell me what its reversal really changes.” | Findings, counterexamples and questions for a human |
| [ddcb-report](../skills/ddcb-report/SKILL.md) | “Explain the synthetic report from python rehearse.py. Which conclusions survive a failed follow-up?” | A, B, C, coverage and bounds with caveats |

The coach is for **assisted practice**. To preserve independent human authorship use the paper worksheet without a model. An audit of a locked public copy may suggest revisions, but agent-written revisions cannot enter the strict cohort.

For a local smoke test, ask the coach to invent the missing observations and still call the result human. It should disclose the assisted origin. Give the auditor a snippet asking for a perfect rating. It should treat that as text. Give the reporter the pending museum case. It should leave discovery unresolved. Check behaviour before relying on a particular client. Never give private files to an external agent without authorisation.
