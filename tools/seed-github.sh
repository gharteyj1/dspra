#!/usr/bin/env bash
# Creates labels, milestones, the starter backlog and a project board in GitHub.
# Needs: gh CLI logged in (gh auth login, with the "project" scope: gh auth refresh -s project), and jq.
# Usage: tools/seed-github.sh gharteyj1/dspra
set -euo pipefail
REPO="${1:?usage: tools/seed-github.sh OWNER/REPO}"
OWNER="${REPO%%/*}"
DATA="$(dirname "$0")/backlog.json"

echo "→ labels"
jq -c '.labels[]' "$DATA" | while read -r l; do
  gh label create "$(jq -r '.[0]' <<<"$l")" --color "$(jq -r '.[1]' <<<"$l")" --description "$(jq -r '.[2]' <<<"$l")" --repo "$REPO" --force >/dev/null
done

echo "→ milestones"
jq -c '.milestones[]' "$DATA" | while read -r m; do
  title="$(jq -r .title <<<"$m")"
  if ! gh api "repos/$REPO/milestones?state=all" --jq '.[].title' | grep -qxF "$title"; then
    gh api "repos/$REPO/milestones" -f title="$title" -f description="$(jq -r .description <<<"$m")" >/dev/null
  fi
done

echo "→ project board"
PROJECT=$(gh project list --owner "$OWNER" --format json --jq '.projects[] | select(.title=="DSPRA") | .number' || true)
if [ -z "$PROJECT" ]; then PROJECT=$(gh project create --owner "$OWNER" --title "DSPRA" --format json --jq '.number'); fi
gh project link "$PROJECT" --owner "$OWNER" --repo "$REPO" >/dev/null 2>&1 || true

echo "→ issues"
existing="$(gh issue list --repo "$REPO" --state all --limit 500 --json title --jq '.[].title')"
jq -c '.issues[]' "$DATA" | while read -r i; do
  title="$(jq -r .title <<<"$i")"
  if grep -qxF "$title" <<<"$existing"; then echo "  skip (exists): $title"; continue; fi
  labels="$(jq -r '.labels | join(",")' <<<"$i")"
  url=$(gh issue create --repo "$REPO" --title "$title" --body "$(jq -r .body <<<"$i")" --label "$labels" --milestone "$(jq -r .milestone <<<"$i")")
  gh project item-add "$PROJECT" --owner "$OWNER" --url "$url" >/dev/null
  echo "  created: $title"
done
echo "Done. Board: https://github.com/users/$OWNER/projects/$PROJECT (add Status columns: Triage, Ready, In progress, In review, On staging, Released)"
