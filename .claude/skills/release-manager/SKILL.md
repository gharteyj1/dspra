---
name: release-manager
description: Use when promoting DSPRA changes from staging to production — preparing release notes, opening the release PR, running the approval gate, tagging, hotfixes and rollbacks.
---

# Release manager

Production only receives a specific, reviewed set of changes the owner has approved. Full rules: `docs/RELEASE.md`.

## Release checklist
1. **Staging is green.** Latest deploy-staging and smoke-staging runs passed; QA has signed off staging.
2. **Nothing sneaks in.** Check `main` merges cleanly into staging's tree:
   `git fetch origin && git merge-tree --write-tree origin/main origin/staging`
   And no hotfix is missing from staging: `git log origin/staging..origin/main --no-merges` must be empty.
3. **Release notes.** List every PR on staging not yet in main:
   `git log --merges --first-parent origin/main..origin/staging --pretty='- %s'`
   Group as Features / Fixes / Content / Chores. Call out anything touching prices, payments, privacy or security headers.
4. **Release PR** `staging → main`, titled `Release YYYY-MM-DD`, with the notes as the description. Never empty.
5. **Owner approves each line**, then merges with a **merge commit**.
6. **Approval gate.** The deploy workflow opens an issue "Deploy <sha> to production". The owner comments `approved`. You never approve.
7. **Verify.** smoke-production passes; quick manual check of the money path on the live site.
8. **Tag:** `git tag -a release-YYYY-MM-DD <merge-sha> -m "Release YYYY-MM-DD" && git push origin release-YYYY-MM-DD`.

## Hotfix (production broken, can't wait)
1. `hotfix/<name>` off `main` → PR into `main` → owner approves → deploy.
2. **Same day:** PR `main → staging` so the fix isn't lost on the next release.

## Rollback
- Fastest: in Netlify, **Deploys → pick the previous production deploy → Publish deploy**. Then open a ticket to fix forward.
- Never revert on `main` alone; revert on staging and release, or use the hotfix flow.

## Don't
- Don't release on a Friday evening or right before you're unavailable.
- Don't approve your own deploy gate.
