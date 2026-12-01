# Release process

How a change gets from a branch to the live site. Adapted from the gmdesignstudio release process.

> **Production only receives a specific, reviewed set of changes the owner has explicitly approved.** Merging `staging` into `main` is never "ship whatever is on staging".

## Branches
- `main` = production (dspra live site). Deploys only after the approval gate.
- `staging` = integration and QA. Every push deploys to the staging URL (not indexed by search engines).
- `feat/…`, `fix/…`, `chore/…`, `content/…`, `docs/…` = one ticket each, branched off `staging`, PR into `staging`.
- `hotfix/…` = branched off `main` for urgent production fixes only.

## 1. One path to production
Only two kinds of PR go into `main`: **release PRs** (`staging → main`) and **hotfixes**. Never open a feature PR into `main`.

## 2. Unfinished work stays off production
If something on staging isn't ready, either revert it **on staging**, or hide it from production behind a staging-only flag (a ticket can add that mechanism when we first need it; gmdesignstudio's `.github/staging-only.txt` is the model).

## 3. Releases are scoped and approved
1. Check staging is green and QA has signed it off.
2. Generate the notes: `git log --merges --first-parent origin/main..origin/staging --pretty='- %s'`
3. Open the release PR `staging → main`, titled `Release YYYY-MM-DD`, notes as the description. **Never empty.**
4. The owner reviews each line. Anything not ready is reverted on staging before continuing.
5. Merge with a **merge commit** (not squash or rebase).
6. The deploy workflow opens an issue "Deploy … to production". The owner comments **approved**.
7. After smoke-production passes, tag it:
   `git tag -a release-YYYY-MM-DD <merge-sha> -m "Release YYYY-MM-DD" && git push origin release-YYYY-MM-DD`

## 4. Hotfixes are back-merged the same day
1. `hotfix/<name>` off `main` → PR into `main` → merge → approve the deploy.
2. The same day, open a PR `main → staging` so the next release doesn't undo it.
3. Before every release: `git log origin/staging..origin/main --no-merges` must be empty.

## 5. Never revert on `main` alone
Revert on staging and release, or use the hotfix flow. A revert that exists only on `main` gets silently undone or causes conflicts at the next release.

## 6. Rolling back fast
Netlify keeps every deploy: **Deploys → choose the last good production deploy → Publish deploy**. That's instant. Then fix forward with a hotfix.

## Who does what
| Step | Owner | Agent |
|---|---|---|
| Feature PRs → `staging` | Reviews and merges | Opens them |
| Release notes + release PR | Reviews each line, merges | Generates notes, opens the PR |
| Production deploy gate | Comments `approved` | Never approves |
| Release tag | Pushes, or tells the agent to | Only when told |
| Hotfix + back-merge | Approves both | Opens both, same day |
