# DSPRA / Scatteredseed

Portrait tees celebrating African and diaspora history. Static site on Netlify, printed and shipped by Inkthreadable, payments by Stripe.

## Quick start
```sh
python3 tools/build.py      # regenerate pages after editing templates or site/js/data.js
npm run serve               # http://localhost:4173
npm install && npx playwright install chromium   # first time only
npm test                    # smoke tests, desktop + mobile
```

## Where things are
| Path | What |
|---|---|
| `site/` | Exactly what's published |
| `site/js/data.js` | Products, prices, lookbook, delivery: edit here |
| `tools/build.py` | Generates the product, checkout, help, privacy and 404 pages from shared templates |
| `tests/` | Playwright smoke tests (Given / When / Then) |
| `.github/workflows/` | CI checks, secret scanning, deploy to Netlify |
| `.claude/skills/` | Role skills: product owner, designer, developer, QA, release manager, systems engineer |
| `CLAUDE.md` | Rules every agent follows |
| `docs/WORKFLOW.md` | How a ticket becomes a release |
| `docs/RELEASE.md` | Staging → production rules |
| `docs/DEPLOYMENT.md` | One-time setup checklist |
| `docs/DOMAINS-AND-EMAIL.md` | Domains, DNS and email |
| `docs/BACKLOG.md` | Starter backlog |
| `SECURITY.md`, `docs/DATA-BREACH.md` | Security and incident handling |

## Environments
| Branch | URL | Deploys |
|---|---|---|
| `staging` | `https://staging--dspra.netlify.app` (not indexed) | Every push |
| `main` | `https://dspra.netlify.app` → your domain | After the owner comments `approved` |
