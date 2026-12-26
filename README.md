# Customer Friction Receipt Audit

- **Project ID:** `free-04`
- **Thesis:** Ten plain questions that produce a ranked list of fixes a small business can act on.
- **Stack:** Next.js, Tailwind CSS v4, optional Mailchimp webhook
- **Status:** [~] Built, awaiting review

## Run it

```bash
npm install
npm run dev
npm test           # ranking and email endpoint guards
npm run typecheck
npm run build && npm start
```

Deploy to Netlify from the repo root.

## Email (optional)

Leave `MAILCHIMP_WEBHOOK_URL` blank and the form does not show. Mailchimp has no plain
inbound webhook, so point it at an https relay (n8n, Zapier or Make) and redeploy.

The relay receives this JSON:

```json
{ "email": "", "consent": true, "consentAt": "", "passed": 0, "total": 10, "receipt": "plain text" }
```

The relay adds the contact to Mailchimp and sends `receipt`. Turn on double opt-in there, so
nobody can sign up someone else's address.

## Change the questions

Edit `lib/audit.ts`. Effort and payoff are judgment calls, not measured data.

## Known limits

- The rate limit lives in memory and resets when the function restarts.
- Answers are not saved. Reloading the page clears them.
- Email delivery has not been tested against a real relay or Mailchimp account.

## Design

Colors, type and shape live in `app/tokens.css`, copied from the brand tokens. Light only.
