# Agent tasks

Briefs for handing a ticket to a Claude Code agent and getting a reviewed PR back. See `docs/WORKFLOW.md` for the full loop.

1. Copy `_TEMPLATE.md` to `briefs/<issue>-<short-name>.md` and fill it in (or ask Claude to draft it from the issue).
2. Start a Claude Code session on the repo and paste the brief.
3. The agent branches off `staging`, opens a PR into `staging`, and stops.
4. Review and merge. Move the brief to `done/`.
