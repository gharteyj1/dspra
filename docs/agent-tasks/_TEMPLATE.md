# <TASK TITLE> (#<issue>)

> Copy to `briefs/<issue>-<short-name>.md`, fill in, and paste into a Claude Code session on this repo.
> Every brief inherits `CLAUDE.md` (guardrails) — don't repeat them here.

```
TASK: <one-line title>
REPO: gharteyj1/dspra
BRANCH: create `<type>/<issue>-<short-name>` off staging
ISSUE: #<issue>
ROLE: <developer | designer | qa | systems-engineer> (load the matching skill)

CONTEXT:
<1–3 sentences: what this is and why. Link the issue and any design artboard.>

FILES IN SCOPE:
- <path>
- investigate to confirm exact paths before editing

DO:
1. <concrete step>
2. <concrete step>

ACCEPTANCE CRITERIA (all must pass; each gets a Playwright test):
- [ ] Given … When … Then …
- [ ] Given … When … Then …

NOTES / DON'T TOUCH:
- <task-specific edge cases>

WHEN DONE:
- Run `python3 tools/build.py` and `npm test`.
- Push the branch, open a PR into `staging` titled "<title> (#<issue>)" with "Closes #<issue>",
  and say how each acceptance criterion was met. Do not merge.
```
