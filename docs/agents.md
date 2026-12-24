# Working with coding agents

See [portable skills](skills.md) for coaching, auditing and reporting. For independent authoring, give a human the [blank form](worksheet.md) without agent assistance. Use the [operator handbook](fieldwork.md) for field trials.

Open the repository root as a trusted workspace after inspecting it. Start a new session. No API keys, hooks, marketplace installs or global changes are required by DDCB. Your editor may have its own account and workspace settings.

| Client | Entry point | Setup |
|---|---|---|
| [Codex](https://developers.openai.com/codex/guides/agents-md/) | AGENTS.md | Start at the root and check for personal overrides. |
| [Claude Code](https://code.claude.com/docs/en/memory) | CLAUDE.md | The committed copy also works for clients expecting Claude-specific instructions. |
| [Cursor](https://cursor.com/docs/context/rules) | AGENTS.md | Open this repository as the project. No extra project rule is necessary for clients reading the root file. |
| [Antigravity](https://antigravity.google/docs/rules/) | AGENTS.md | Use workspace rules. Avoid duplicating the same instructions in GEMINI.md. |
| [GitHub Copilot](https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot) | .github/copilot-instructions.md | Enable repository instructions in clients that support them. |
| Other editors or chat agents | AGENTS.md | Attach the file or paste its contents once. Supply relevant docs manually if the client cannot open files. |

These are documented entry points. Automated checks verify file parity, not whether a particular client loaded instructions. Personal policies, ignored files and older editor versions can affect loading.

## Smoke test

In a fresh session ask “Without changing files, name the two scoring commands, the rule for unresolved outcomes and the instruction source.” Expect ddcb.py for v1, research.py for v2, no point index with unresolved outcomes and AGENTS.md as canonical. If missing, explicitly attach AGENTS.md and repeat. Confirm actual task behaviour by checking the diff and test output.

## Copyable tasks

Use a coding agent as a maintainer or operator. A solver given this checkout can read hidden answers. For blind evaluation, a separate operator exports only the prompt to a fresh tool-free session.

1. “Walk me through case 01. Show what changes if a novel selection idea fails its test. Use only fictional data.”
2. “Run both demo commands and explain why their scores cannot be compared.”
3. “Draft a synthetic public case about queues in two unrelated industries. Include two rival mechanisms and a reversal. Keep it out of the private evaluation.”
4. “Inspect the public packs for position and vocabulary shortcuts. Give a short evidence table before suggesting edits.”
5. “Create a regression test showing that unresolved C leaves B unchanged. Keep the scorer untouched unless the test fails.”
6. “Review a fictional coding disagreement. Identify an observable implication that separates the two codes. Leave the final human decision open.”
7. “Recalculate all three weight profiles from the example trial and explain which open outcome drives the range.”
8. “Prepare a blank verification worksheet for a surprise idea. Leave every evidence and decision field empty.”
9. “Audit the README commands on this operating system. Report the Python version and any differences from the documented output.”
10. “Check agent mirror parity, run the test suite and inspect the diff. Do not publish or contact services.”

## Maintaining the files

Change AGENTS.md once and run the following commands. Commit the generated files with the source. The check is read-only and CI rejects stale copies. It normalises line endings so Windows and Linux agree.

```sh
python sync_agents.py --write
python sync_agents.py --check
python -m unittest discover -s tests -v
python ddcb.py demo
python research.py examples/inventory.json examples/trial.json
git diff --check
```

## Plugin decision

The current workflow uses a local CLI and small text files. A marketplace package would introduce release and compatibility work without solving the main constraint, which is obtaining independent evidence. Reconsider when users need to run DDCB from unrelated projects. Start with one portable workflow for generating a practice pack and checking an anonymised trial. Keep the CLI authoritative, require explicit data selection and separate solver context from scoring. Compare [OpenAI plugin architecture](https://developers.openai.com/plugins/concepts/plugins) and [Claude Code plugins](https://code.claude.com/docs/en/plugins) before packaging. No marketplace package, installed hook or background process ships in this preview.
