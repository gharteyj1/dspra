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
PROJECT=""
if [ "${SKIP_PROJECT:-}" != "1" ]; then
  PROJECT=$(gh project list --owner "$OWNER" --format json --jq '.projects[] | select(.title=="DSPRA") | .number' 2>/dev/null || true)
  if [ -z "$PROJECT" ]; then PROJECT=$(gh project create --owner "$OWNER" --title "DSPRA" --format json --jq '.number' 2>/dev/null || true); fi
  if [ -n "$PROJECT" ]; then gh project link "$PROJECT" --owner "$OWNER" --repo "$REPO" >/dev/null 2>&1 || true
  else echo "  couldn't create the board (needs: gh auth refresh -s project). Issues will still be created."; fi
fi

echo "→ issues"
# REST API only (works with fine-grained tokens and GitHub App tokens).
existing="$(gh api "repos/$REPO/issues?state=all&per_page=100" --paginate --jq '.[].title')"
jq -c '.issues[]' "$DATA" | while read -r i; do
  title="$(jq -r .title <<<"$i")"
  if grep -qxF "$title" <<<"$existing"; then echo "  skip (exists): $title"; continue; fi
  ms_title="$(jq -r .milestone <<<"$i")"
  ms_num="$(gh api "repos/$REPO/milestones?state=all" --jq ".[] | select(.title==\"$ms_title\") | .number")"
  payload="$(jq --argjson m "${ms_num:-null}" '{title, body, labels, milestone: $m}' <<<"$i")"
  url="$(gh api "repos/$REPO/issues" --method POST --input - --jq .html_url <<<"$payload")"
  if [ -n "$PROJECT" ]; then gh project item-add "$PROJECT" --owner "$OWNER" --url "$url" >/dev/null || true; fi
  echo "  created: $title"
done
if [ -n "$PROJECT" ]; then echo "Done. Board: https://github.com/users/$OWNER/projects/$PROJECT (add Status columns: Triage, Ready, In progress, In review, On staging, Released)"; else echo "Done (no board)."; fi
