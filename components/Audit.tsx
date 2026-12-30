'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { buildReceipt, isComplete, LEVEL, QUESTIONS, type Answer, type Answers } from '../lib/audit';

const CHOICES: [Answer, string][] = [['yes', 'Yes'], ['unsure', 'Not sure'], ['no', 'No']];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Analytics hook for GTM. Event names only, never answers or email. */
const track = (event: string) => ((window as unknown as { dataLayer?: object[] }).dataLayer ||= []).push({ event });

export function Audit({ emailEnabled }: { emailEnabled: boolean }) {
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const done = Object.keys(answers).length;
  const receipt = show && isComplete(answers) ? buildReceipt(answers) : null;

  useEffect(() => { if (show) heading.current?.focus(); }, [show]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const missing = QUESTIONS.findIndex((q) => !answers[q.id]);
    if (missing >= 0) {
      setError(`Question ${missing + 1} still needs an answer.`);
      document.getElementById(`${QUESTIONS[missing].id}-yes`)?.focus();
      return;
    }
    setError('');
    setShow(true);
    heading.current?.focus();
    track('audit_completed');
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="no-print mt-12">
        {QUESTIONS.map((q, i) => (
          <fieldset key={q.id} className="card">
            <legend className="sr-only">Question {i + 1}: {q.ask}</legend>
            <p className="eyebrow">{i + 1} of {QUESTIONS.length}: {q.area}</p>
            <p className="mt-2 font-display text-xl font-bold" aria-hidden="true">{q.ask}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {CHOICES.map(([value, label]) => (
                <label key={value} className="choice">
                  <input id={`${q.id}-${value}`} type="radio" className="size-5" name={q.id} value={value} checked={answers[q.id] === value}
                    onChange={() => { setAnswers({ ...answers, [q.id]: value }); setError(''); }} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <p role="alert" className="font-bold text-bad">{error}</p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn">Show my receipt</button>
          <span className="text-muted">{done} of {QUESTIONS.length} answered</span>
        </div>
      </form>

      {receipt && (
        <section aria-labelledby="receipt-h" className="mt-10 print:mt-0">
          <div className="card-key">
            <h2 id="receipt-h" ref={heading} tabIndex={-1} className="text-center text-4xl font-extrabold tracking-tighter">Friction Receipt</h2>
            <p className="mt-1 text-center font-mono text-sm">{receipt.passed} of {receipt.total} checks passed</p>
            {receipt.lines.length ? (
              <ol className="mt-4 border-t-2 border-dashed border-field">
                {receipt.lines.map((l, i) => (
                  <li key={l.id} className="flex gap-3 border-b-2 border-dashed border-line py-3">
                    <span className="w-8 shrink-0 font-mono" aria-hidden="true">{i + 1}.</span>
                    <div>
                      <p className="font-bold">{l.answer === 'unsure' && 'Check this, then: '}{l.fix}</p>
                      <p className="text-muted">{l.why}</p>
                      <p className="mt-1 font-mono text-sm">Effort: {LEVEL[l.effort]} · Payoff: {LEVEL[l.payoff]}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-center">Nothing to fix from these ten questions. Ask a friend to try booking and watch where they pause.</p>
            )}
            <p className="mt-4 text-sm text-muted">Effort and payoff are our best judgment, not measured results for your site.</p>
          </div>
          <div className="no-print mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-outline" onClick={() => { track('receipt_printed'); window.print(); }}>Print or save as PDF</button>
            <button type="button" className="btn btn-outline" onClick={() => { setAnswers({}); setShow(false); window.scrollTo(0, 0); }}>Start over</button>
          </div>
          {emailEnabled && <EmailForm answers={answers as Answers} />}
          <aside className="card no-print mt-8">
            <h2 className="text-xl font-extrabold">Want a hand with the fixes?</h2>
            <p className="mt-1 text-muted">I build and repair sites for small businesses and agencies. The receipt is yours either way.</p>
            <a className="mt-2 inline-block py-2 font-bold underline underline-offset-4" href="https://matthummel.com/" onClick={() => track('cta_click')}>See my work at matthummel.com</a>
          </aside>
        </section>
      )}
    </>
  );
}

function EmailForm({ answers }: { answers: Answers }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setStatus('Sending…');
    try {
      const res = await fetch(`${BASE}/api/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.get('email'), consent: data.get('consent') === 'on', website: data.get('website'), answers }),
      });
      setStatus((await res.json()).message);
      if (res.ok) track('email_requested');
    } catch {
      setStatus('We could not send it. Print your receipt instead.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={send} noValidate className="card no-print mt-6">
      <h2 className="text-xl font-extrabold">Email me this receipt</h2>
      <label htmlFor="email" className="mt-3 block font-bold">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required className="field mt-1" />
      <label className="hp" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="mt-3 flex min-h-12 items-start gap-3">
        <input type="checkbox" name="consent" className="mt-1 size-5 shrink-0" />
        <span>Send my receipt to this address. I agree to have my email and results stored in Matt Hummel&apos;s email tool.</span>
      </label>
      <button type="submit" disabled={busy} className="btn btn-outline mt-3">Send it</button>
      <p role="status" className="mt-2">{status}</p>
    </form>
  );
}
