# Starter backlog

Source of truth for seeding: `tools/backlog.json` (run `tools/seed-github.sh OWNER/REPO`). Once issues exist in GitHub, GitHub is the source of truth.

## Launch

| # | Ticket | Priority | Size | Area |
|---|---|---|---|---|
| 1 | Create GitHub repo, staging branch and branch rules (needs owner) | P1 | S | infra |
| 2 | Create Netlify site and connect GitHub Actions deploys (needs owner) | P1 | S | infra |
| 3 | Buy dspra.co.uk and connect it to Netlify (needs owner) | P1 | S | infra |
| 4 | Set up email: hello@, orders@, privacy@, security@ with SPF, DKIM and DMARC (needs owner) | P1 | M | infra |
| 5 | Replace placeholder contact details, legal name and emails across the site (needs owner) | P1 | S | content |
| 6 | Check ICO registration (data protection fee) (needs owner) | P1 | S | security |
| 7 | Take real payments with Stripe Checkout (Netlify Function) | P1 | L | checkout |
| 8 | Agree and document the Inkthreadable order process (needs owner) | P1 | M | fulfilment |
| 9 | Add terms of sale page (needs owner) | P1 | M | content |
| 10 | Add a source for every biography fact on the tees | P1 | S | content |
| 11 | Replace AI lookbook photos with real photos of the actual prints (needs owner) | P1 | L | content |

## After launch

| # | Ticket | Priority | Size | Area |
|---|---|---|---|---|
| 1 | Self-host the web fonts | P2 | S | security |
| 2 | Make HTML validation a blocking CI check | P2 | S | infra |
| 3 | SEO basics: sitemap, canonical URLs and product structured data | P2 | M | seo |
| 4 | Accessibility audit to WCAG 2.2 AA | P2 | M | design |
| 5 | Image performance: WebP/AVIF and responsive sizes | P2 | M | product |
| 6 | Privacy-friendly analytics (needs owner) | P3 | S | infra |
| 7 | Connect drop-02 sign-ups to a newsletter tool | P3 | S | content |
| 8 | Automate Inkthreadable orders from Stripe webhooks | P2 | L | fulfilment |
| 9 | Build the Adinkra carvings store using this setup (needs owner) | P2 | L | infra |
