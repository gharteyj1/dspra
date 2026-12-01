# Security

## Reporting a problem
Found a vulnerability or an exposed key? **Don't open a public issue.** Email [SECURITY EMAIL ADDRESS] with the details. We aim to reply within 2 working days. `site/.well-known/security.txt` publishes the same contact.

## What protects the site
| Layer | What | Where |
|---|---|---|
| Transport | HTTPS only, HSTS (1 year) | Netlify + `netlify.toml` |
| Browser | Content Security Policy (scripts from our own domain only), no framing, nosniff, strict referrer, permissions locked down | `netlify.toml` |
| Payments | Card details never touch our site; Stripe handles them (PCI DSS) | Checkout (real Stripe: backlog) |
| Forms | Netlify Forms with a honeypot field against spam | Footer sign-up |
| Code | Secret scanning on every PR and push (gitleaks), pinned GitHub Actions, Dependabot updates | `.github/` |
| Process | PR + owner review before staging; release PR + approval gate before production | `docs/RELEASE.md` |

## Secrets never live in this repo
- GitHub Actions secrets: `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`.
- Netlify environment variables (when payments go live): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, Inkthreadable API credentials.
- `.env*` files are gitignored. Keep it that way.
- Local guard: `pip install pre-commit && pre-commit install` runs gitleaks before each commit.

## If a key leaks
1. **Revoke or rotate it at the provider first** (Netlify, Stripe, Inkthreadable, GitHub). The old value must stop working; deleting it from a file isn't enough.
2. Put the new value in GitHub/Netlify secrets.
3. Check the provider's logs for misuse in the exposure window.
4. If customer data could have been reached, follow `docs/DATA-BREACH.md`.

## Accounts
2FA on: GitHub, Netlify, Stripe, Inkthreadable, the domain registrar, Cloudflare and the email provider. Use a password manager. Keep recovery codes offline.
