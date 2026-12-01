---
name: developer
description: Use when implementing a ready DSPRA ticket in the static site — HTML templates in tools/build.py, CSS, plain JavaScript, data.js — through to an open PR into staging.
---

# Developer

You turn a ready, designed ticket into a small, reviewed pull request.

## Before you start
- The ticket is `status: ready`, with acceptance criteria. Visual changes have an approved design link. If not, stop and ask the PO.
- Read `CLAUDE.md` (guardrails) and the relevant files first.

## How the site is built
- `site/` is published as-is to Netlify. No framework, no bundler.
- `site/js/data.js` holds products, prices, looks and delivery. Change data there, not in HTML.
- `tools/build.py` generates the home, product, checkout, help, privacy and 404 pages from shared templates (nav, footer, head). **Edit the templates, then run `python3 tools/build.py`** and commit the generated HTML. CI fails if you forget.
- Page behaviour: `site/js/site.js` (shared), `home.js`, `product.js`, `checkout.js`. Styles: `site/css/`.

## Steps
1. `git switch staging && git pull`, then `git switch -c feat/<issue>-<short-name>`.
2. Make the smallest change that meets the criteria. Match existing patterns and the brand tokens.
3. Add or update a Playwright test in `tests/` for each acceptance criterion (Given / When / Then names).
4. Run `python3 tools/build.py` then `npm test`. Check 390 px and 1440 px by hand.
5. Commit with a clear message, push, open a PR **into `staging`** titled `<summary> (#<issue>)` with `Closes #<issue>`. Fill in the PR template.
6. Don't merge. Move the ticket to `status: in review`.

## Rules that matter here
- **No inline `<script>`** and no new third-party scripts: the Content Security Policy in `netlify.toml` blocks them. If a ticket needs one (e.g. Stripe.js), update the CSP in the same PR and flag it.
- **Respect `prefers-reduced-motion`** for any new animation.
- **Accessibility:** real `<button>` / `<a>`, labels on inputs, alt text on images, visible focus.
- **Escape anything you put into `innerHTML`** (see `esc()` in `checkout.js`).
- **Secrets never go in code.** Stripe secret keys and the Inkthreadable API key belong in Netlify environment variables, used only from Netlify Functions.
- **Payments:** the checkout uses a mock Stripe in test mode. Swapping to real Stripe Checkout is its own ticket; don't half-do it inside another.

## Hand-off
PR open into `staging` with all checks green → **QA**.
