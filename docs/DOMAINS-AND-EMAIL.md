# Domains and email

## Domains (checked 1 December 2026)

| Site | Recommended | Also free | Taken |
|---|---|---|---|
| DSPRA | **dspra.co.uk** | dspra.uk, dspra.shop, dspra.store, dspraclothing.com, weardspra.com, scatteredseed.co.uk | dspra.com, scatteredseed.com |
| Adinkra carvings | **adinkracarvings.com** (sells worldwide in £, $ and GH₵) | adinkracarvings.co.uk, adinkracarved.com, adinkracarvings.shop | — |

**Why these:** DSPRA is a UK brand and dspra.com is gone, so dspra.co.uk is the cleanest match. The Adinkra store ships from Ghana to anywhere, so a .com suits it better.

**Free option:** each Netlify site gets a free address like `dspra.netlify.app`. That's fine for staging and testing, but customers trust a real domain more, and your email needs one.

**Where to buy:** Cloudflare Registrar sells at cost with no markup and free DNS. If it doesn't offer a particular ending (for example .co.uk), buy it at Namecheap (which gmdesignstudio uses) and point its nameservers to Cloudflare. Turn on auto-renew and registrar lock. Use your own name and address as registrant; UK registrations hide them from public WHOIS by default.

## Connecting a domain to Netlify
1. Netlify → the site → **Domain management → Add a domain** → `dspra.co.uk`.
2. In Cloudflare DNS: `CNAME` `www` → `<site>.netlify.app` and a `CNAME` (flattened) at the root `@` → `<site>.netlify.app`. Set both to **DNS only** (grey cloud), so Netlify can issue the HTTPS certificate.
3. Netlify → **HTTPS → Verify DNS → Provision certificate**. Make `dspra.co.uk` primary; `www` redirects to it.
4. Set the GitHub variable `PROD_URL` to `https://dspra.co.uk`.

## Email

### Recommended: free inbox + free forwarding
| Need | Service | Cost |
|---|---|---|
| Receive `hello@`, `orders@`, `privacy@`, `security@` | **Cloudflare Email Routing**: forwards to your Gmail | Free |
| Send as `hello@dspra.co.uk` | **Zoho Mail Forever Free** (up to 5 users, 1 domain, web and app) or Gmail "Send mail as" through Zoho's SMTP | Free |
| Order and shipping emails to customers | Stripe receipts (built in), Inkthreadable/Royal Mail tracking emails | Free |
| Newsletter ("drop 02") | Export from Netlify Forms into a newsletter tool when you have a list (Buttondown, MailerLite free tiers) | Free to start |

If you'd rather pay for one simple setup: Google Workspace or Microsoft 365 Business Basic (about £5–7 per user per month).

### DNS records every sending domain needs
| Record | Purpose | Value |
|---|---|---|
| MX | Where mail is delivered | From your provider (Cloudflare Email Routing adds these for you) |
| SPF (TXT on `@`) | Who may send as you | `v=spf1 include:zoho.eu ~all` (use your provider's include; only one SPF record per domain) |
| DKIM (TXT) | Signs your mail | From your provider's admin panel |
| DMARC (TXT on `_dmarc`) | What to do with fakes, and reports | Start with `v=DMARC1; p=none; rua=mailto:dmarc@dspra.co.uk`; move to `p=quarantine` after a month of clean reports |

### Addresses to create
- `hello@` (public contact, on the site)
- `orders@` (Stripe and Inkthreadable notifications)
- `privacy@` (data requests; in the privacy policy)
- `security@` (security reports; in `security.txt`)

All four can forward to one inbox to start.

## After setup, update the site
Replace these placeholders, then release:
- `site/help/index.html` → contact email (via `tools/build.py`)
- `site/privacy/` → legal name, address, privacy email, email provider
- `site/.well-known/security.txt` → security email
- `SECURITY.md` → security email
