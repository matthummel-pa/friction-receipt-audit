![Customer Friction Receipt Audit: Ten plain questions that give a small business a ranked list of website fixes.](docs/img/banner.png)

# Customer Friction Receipt Audit

Ten plain questions that give a small business a ranked list of website fixes.

**[Try it live](https://friction-receipt-audit.netlify.app/)** · **[Help and support](https://matthummel-pa.github.io/friction-receipt-audit/)** · **[Release notes](https://github.com/matthummel-pa/friction-receipt-audit/releases)**

![License: MIT](https://img.shields.io/badge/license-MIT-1d5fd6) ![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-15803d) ![Free](https://img.shields.io/badge/price-free-0f2a52)

**Who it is for:** Small business owners, and the freelancers and agencies who help them.

## How it works

![Four steps: Open your site on a phone, Answer 10 questions, Get a ranked receipt, Print, save or email it](docs/img/how-it-works.png)

## What you get

| Feature | What it does |
|---|---|
| **Ten questions** | Phone use, quotes and booking, hours, location and trust. |
| **Ranked fixes** | Best payoff for the effort comes first. |
| **Effort and payoff** | Shown on every line. They are judgment calls, not measured data. |
| **Print ready** | Print or save the receipt as a PDF. |
| **Optional email** | Off unless you connect a webhook. |

## Screenshots

![A Friction Receipt listing five fixes with effort and payoff. Sample answers.](docs/img/result.png)

*A Friction Receipt listing five fixes with effort and payoff. Sample answers.*

<details>
<summary><strong>Start screen, desktop and phone</strong></summary>
<br>
<img src="docs/img/home.png" width="600" alt="Customer Friction Receipt Audit start screen on a desktop">
<img src="docs/img/mobile.png" width="200" alt="Customer Friction Receipt Audit start screen on a phone">
</details>

## Run it

Node 22.18 or newer. Email is optional.

```bash
npm install
npm run dev
npm test           # ranking and email endpoint guards
npm run typecheck
npm run build && npm start
```

## Email (optional)

Leave `MAILCHIMP_WEBHOOK_URL` blank and the form does not show. Mailchimp has no plain inbound webhook, so point it at an https relay (n8n, Zapier or Make) and redeploy.

The relay receives this JSON:

```json
{ "email": "", "consent": true, "consentAt": "", "passed": 0, "total": 10, "receipt": "plain text" }
```

The relay adds the contact to Mailchimp and sends `receipt`. Turn on double opt-in there, so nobody can sign up someone else's address.

## Change the questions

Edit `lib/audit.ts`. Effort and payoff are judgment calls, not measured data.

## Known limits

- The rate limit lives in memory and resets when the function restarts.
- Answers are not saved.
- Email delivery has not been tested against a real relay or Mailchimp account.

## Help and feedback

- [Support page](https://matthummel-pa.github.io/friction-receipt-audit/) has steps and common questions.
- [Open an issue](https://github.com/matthummel-pa/friction-receipt-audit/issues/new) for a bug or an idea.

## Built with

Next.js, React, Tailwind CSS v4. Colors and type live in one `tokens.css` file.

## License

[MIT](LICENSE). Made by [Matt Hummel](https://matthummel.com/). More free tools at [labs.matthummel.com](https://labs.matthummel.com/).
