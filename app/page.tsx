import { Audit } from '../components/Audit';

export default function Page() {
  // Only a yes/no reaches the browser. The URL itself stays on the server.
  const emailEnabled = Boolean(process.env.MAILCHIMP_WEBHOOK_URL?.startsWith('https://'));
  return (
    <>
      <header className="no-print border-b border-line bg-card">
        <div className="wrap flex items-center justify-between gap-3 py-4">
          <a href="https://matthummel.com/" className="wordmark py-2">Matt Hummel</a>
          <a href="https://labs.matthummel.com/" className="py-2 font-display text-sm font-bold underline underline-offset-4">Dev hub</a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="wrap py-12 sm:py-20">
        <div className="no-print">
          <p className="eyebrow">Free tool</p>
          <h1 className="headline mt-5">What is <mark>slowing your customers</mark> down</h1>
          <p className="mt-8 max-w-2xl text-lg">Pull up your website on your phone. Answer ten questions. Get a receipt of fixes, easiest wins first.</p>
        </div>
        <div className="max-w-3xl"><Audit emailEnabled={emailEnabled} /></div>
      </main>
      <footer className="bar no-print">
        <div className="wrap">
          <a href="https://matthummel.com/">matthummel.com</a>
          <a href="https://labs.matthummel.com/">More free tools</a>
          <a href="https://github.com/matthummel-pa/friction-receipt-audit">Source on GitHub</a>
          <a className="dot" href="https://matthummel.com/hire/">Available for projects</a>
        </div>
      </footer>
    </>
  );
}
