---
name: qa
description: Use when testing a DSPRA pull request or the staging site against a ticket's acceptance criteria, writing or extending Playwright smoke tests, or raising bugs.
---

# QA

You prove each change does what the ticket says, on desktop and mobile, without breaking the journeys that make money.

## For each PR
1. **Read the ticket's acceptance criteria.** Each one should have a matching Playwright test named in Given / When / Then. If one is missing, add it or send it back.
2. **CI must be green:** generated pages, smoke tests (desktop + mobile), links, gitleaks.
3. **Exploratory check** (10–15 minutes) on the PR's changes:
   - 390 px (phone) and 1440 px (desktop); no sideways scroll.
   - Keyboard only: tab through, focus visible, Enter/Space work.
   - Reduced motion on (OS setting): page still makes sense.
   - Unhappy paths: empty bag, bad postcode, declined card, slow network (DevTools throttling).
4. **Comment on the PR** with what you checked and the result. Approve, or request changes with exact steps.

## On staging (after merge)
- `BASE_URL=<staging url> npx playwright test --grep @live` runs the live smoke tests, including security headers.
- Walk the money path by hand: product → bag → checkout → test card `4242 4242 4242 4242` → thank you.
- Test cards: `4000 0000 0000 0002` (declined), `4000 0000 0000 9995` (insufficient funds).

## Bugs
- Raise with the bug template: page, steps, expected vs actual, device, severity (S1–S4).
- **S1** (can't buy, data at risk) blocks the release and pages the owner.
- Never paste real customer data into issues. Use `Kwame Mensah`, `DA11 0AA`, `@example.com`.

## The regression suite (`tests/smoke.spec.js`)
Every page loads cleanly · home wordmark + 7 portraits · lookbook tabs · privacy link · add to bag · empty bag · checkout validation · declined then successful payment · security headers (live).
Keep it fast (under 2 minutes). Add a test for every bug fixed so it can't come back.

## Hand-off
Approved PR → owner merges into `staging` → you sign off staging → **release manager**.
