import { Audit } from '../components/Audit';

export default function Page() {
  // Only a yes/no reaches the browser. The URL itself stays on the server.
  const emailEnabled = Boolean(process.env.MAILCHIMP_WEBHOOK_URL?.startsWith('https://'));
  return (
    <>
      <header className="no-print border-b border-line bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <a href="https://matthummel.com/" className="headline py-2 font-display text-sm font-black uppercase tracking-[0.06em]">Matt Hummel</a>
          <a href="https://labs.matthummel.com/" className="py-2 font-display text-sm font-bold underline underline-offset-4">Dev hub</a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <div className="no-print">
          <p className="eyebrow">Free tool</p>
          <h1 className="headline mt-4 pb-1 text-[clamp(2.1rem,7vw,3.5rem)] font-black leading-[1.04] tracking-[-0.035em]">What is slowing your customers down</h1>
          <p className="mt-4 text-lg text-muted">Pull up your website on your phone. Answer ten questions. Get a receipt of fixes, easiest wins first.</p>
        </div>
        <Audit emailEnabled={emailEnabled} />
      </main>
    </>
  );
}
