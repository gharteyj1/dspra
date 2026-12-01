# One-time setup

Do these once, in order. Items marked **(you)** need your logins or payment; the agent can do the rest once access exists.

## 1. GitHub
- [ ] **(you)** Create an empty **private** repo: `gharteyj1/dspra` (no README, no licence; this repo already has them).
- [ ] Push this repo, then create the `staging` branch from `main`: `git push origin main && git push origin main:staging`.
- [ ] **(you)** Settings → General → Default branch: **staging** (so PRs target it by default).
- [ ] **(you)** Settings → Rules → Rulesets → New branch ruleset "protect-main-and-staging", targeting `main` and `staging`:
  - Require a pull request before merging
  - Require status checks: *Generated pages are up to date*, *Smoke tests*, *HTML validation + broken links*, *scan* (gitleaks)
  - Block force pushes; restrict deletions
  - (Rulesets on private repos need GitHub Pro, about $4/month. On the free plan these rules are enforced by process and `CLAUDE.md`, the same as gmdesignstudio.)
- [ ] Settings → Code security: turn on **Dependabot alerts** and **Dependabot security updates**.
- [ ] Create the labels, milestones, starter issues and project board: `tools/seed-github.sh` (needs the `gh` CLI, logged in).
- [ ] **(you)** 2FA on your GitHub account.

## 2. Netlify
- [ ] **(you)** Netlify → Add new site → **Deploy manually**, drag `site/` once to create the site. Rename it (Site configuration → Change site name) to `dspra`, giving `dspra.netlify.app`.
- [ ] **(you)** Site configuration → Build & deploy → **Stop builds** (GitHub Actions is the only deploy path).
- [ ] **(you)** User settings → Applications → **New access token** ("GitHub Actions DSPRA").
- [ ] **(you)** In GitHub → Settings → Secrets and variables → Actions:
  - Secrets: `NETLIFY_AUTH_TOKEN` (the token), `NETLIFY_SITE_ID` (Site configuration → Site details → Site ID)
  - Variables: `STAGING_URL` = `https://staging--dspra.netlify.app`, `PROD_URL` = `https://dspra.netlify.app` (change to the real domain later)
- [ ] **(you)** Netlify → Forms → enable form detection (for the "drop-02" sign-up) and add an email notification to yourself.
- [ ] **(you)** 2FA on Netlify.

## 3. First deploys
- [ ] Push to `staging` → watch **Actions → Deploy to Netlify** → check the staging URL.
- [ ] Open the first release PR `staging → main` (`docs/RELEASE.md`), merge, comment `approved` on the deploy issue → production.

## 4. Domain and email
Follow `docs/DOMAINS-AND-EMAIL.md`, then update `PROD_URL` and replace the placeholder emails.

## 5. Before taking real money
These are backlog tickets, all P1:
- Real Stripe Checkout through a Netlify Function, test mode first, then live.
- Terms of sale (consumer rights, cancellation, delivery, returns).
- Fill in the privacy policy placeholders; register with the ICO (data protection fee) if required.
- Inkthreadable account, products set up, and the order process agreed.
- Replace AI lookbook images with real photos of the actual prints.
