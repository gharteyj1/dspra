# How work flows (draft — to walk through and agree)

> This is a starting point modelled on the gmdesignstudio process. Change it once we've walked through it together.

```mermaid
flowchart LR
  A[Idea / request / bug] --> B[GitHub issue<br/>status: triage]
  B -->|PO: story + Given/When/Then + priority + size| C[status: ready]
  C -->|visual change?| D[Designer: canvas artboards<br/>owner approves]
  C -->|no| E
  D --> E[Developer: branch off staging<br/>PR into staging]
  E --> F[CI: build check · smoke tests · links · gitleaks]
  F --> G[QA: criteria + exploratory<br/>approve PR]
  G --> H[Owner merges → staging deploy<br/>+ live smoke tests]
  H --> I[Release manager: release PR<br/>staging → main]
  I -->|owner approves each line + 'approved' on gate| J[Production deploy<br/>+ live smoke tests + tag]
  J --> K[Issue closed]
```

## Board columns (GitHub Project "DSPRA")
| Column | Means | Who moves it |
|---|---|---|
| Triage | New, not yet understood | PO |
| Ready | Story, criteria, priority, size, design if needed | PO |
| In progress | Branch exists | Developer |
| In review | PR open, CI running / QA testing | QA |
| On staging | Merged to `staging`, live on the staging URL | Owner |
| Released | Merged to `main`, live in production | Release manager |

## Labels
- **Type:** `type: feature`, `type: bug`, `type: task`
- **Priority:** `P1` (before launch / can't buy / legal-security), `P2`, `P3`
- **Size:** `size: S`, `size: M`, `size: L` (L means split it)
- **Area:** `area: home`, `area: product`, `area: checkout`, `area: fulfilment`, `area: content`, `area: design`, `area: seo`, `area: security`, `area: infra`
- **Status:** `status: triage`, `status: blocked`, `needs: owner` (decision or sign-off needed)

## Handing work to an agent
1. Pick a `Ready` ticket. Copy `docs/agent-tasks/_TEMPLATE.md` into `docs/agent-tasks/briefs/<issue>-<name>.md` and fill it in (or ask Claude to draft it from the ticket).
2. Start a Claude Code session on the repo and paste the brief. It loads `CLAUDE.md` and the role skills automatically.
3. The agent branches off `staging`, opens a PR into `staging` and stops. It never merges or approves deploys.
4. You review, merge, and check staging. Move the brief to `docs/agent-tasks/done/`.

## Who decides
| Decision | Owner (Joseph) | Agent |
|---|---|---|
| What's in the backlog, priorities | Decides | Drafts tickets |
| Designs | Approves | Proposes |
| Merging PRs | Merges | Opens |
| Prices, delivery, legal copy, privacy | Decides | Never changes without sign-off |
| Production deploy | Comments `approved` | Never |
| Spending money (domains, plans) | Decides | Never |

## Open questions for the walkthrough
- One repo per site (DSPRA, Adinkra) or one shared "studio" repo with a folder per site?
- Personal GitHub account (`gharteyj1`) or an organisation for your sites?
- Who else reviews (Gerald?) and should they be a required reviewer?
- How often do we release: weekly, or whenever staging is signed off?
