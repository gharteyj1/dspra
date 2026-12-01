# Personal data breach procedure

A personal data breach is any security incident that leads to personal data being lost, destroyed, changed, disclosed or accessed without authorisation. Examples: a leaked Stripe or Netlify key, an order export emailed to the wrong person, a compromised email account.

## In the first hour
1. **Contain.** Rotate exposed keys, roll back a bad deploy (Netlify → Deploys → previous → Publish), lock compromised accounts, change passwords.
2. **Record.** Start a private note: what happened, when it started, when you found out, what data and how many people, what you've done. Don't put personal data in a public GitHub issue.

## Within 72 hours of becoming aware
3. **Assess risk to people.** Could this lead to fraud, identity theft, distress or financial loss?
4. **Tell the ICO if there's any risk** to people's rights and freedoms: [ico.org.uk/for-organisations/report-a-breach](https://ico.org.uk/for-organisations/report-a-breach/) or 0303 123 1113. If unsure, use the ICO's self-assessment on that page. Report within 72 hours even if you don't have every detail yet.
5. **Tell affected customers without delay** if the risk to them is high: what happened, what data, what you're doing, what they should do (e.g. watch for phishing emails), and how to contact you.
6. **Tell partners** if their data or systems are involved (Stripe, Inkthreadable, Netlify).

## Afterwards
7. Keep the record even if you decide not to report: the ICO can ask for it.
8. Write a short post-incident review: cause, impact, fix, prevention. Turn prevention steps into tickets.
