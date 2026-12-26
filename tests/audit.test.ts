import assert from 'node:assert/strict';
import test from 'node:test';
import { buildReceipt, isComplete, QUESTIONS, receiptText, type Answers } from '../lib/audit.ts';
import { handleEmail } from '../lib/email.ts';

const all = (a: 'yes' | 'no' | 'unsure'): Answers => Object.fromEntries(QUESTIONS.map((q) => [q.id, a]));

test('ten questions, ranked by payoff for effort', () => {
  assert.equal(QUESTIONS.length, 10);
  const r = buildReceipt(all('no'));
  assert.equal(r.lines.length, 10);
  const scores = r.lines.map((l) => l.payoff / l.effort);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.equal(r.lines.at(-1)!.id, 'proof');
  assert.match(receiptText(buildReceipt(all('yes'))), /10 of 10.*\n\nNothing to fix/);
  assert.match(receiptText(buildReceipt(all('unsure'))), /Check, then:/);
});

test('answers must be complete and valid', () => {
  assert.ok(isComplete(all('yes')));
  for (const bad of [null, {}, { ...all('yes'), extra: 'yes' }, { ...all('yes'), hours: 'maybe' }]) assert.equal(isComplete(bad), false);
});

const URL_ = 'https://relay.example.com/hook';
let ip = 0;
const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://site.example/api/email', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://site.example', host: 'site.example', 'x-forwarded-for': `10.0.0.${++ip}`, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const good = (email = `a${Math.random().toString(36).slice(2)}@example.com`) => ({ email, consent: true, answers: all('no') });

test('email endpoint guards', async () => {
  const sent: string[] = [];
  const send = (async (_u: unknown, init: RequestInit) => { sent.push(String(init.body)); return new Response('ok'); }) as typeof fetch;
  const status = async (r: Request, hook: string | undefined = URL_) => (await handleEmail(r, hook, send)).status;

  assert.equal((await handleEmail(req(good()), undefined, send)).status, 503);
  assert.equal(await status(req(good()), 'http://relay.example.com'), 503);
  assert.equal(await status(req(good(), { origin: 'https://evil.example' })), 403);
  assert.equal(await status(req(good(), { 'content-type': 'text/plain' })), 415);
  assert.equal(await status(req('x'.repeat(5000))), 413);
  assert.equal(await status(req('{')), 400);
  assert.equal(await status(req({ ...good(), email: 'a@b' })), 422);
  assert.equal(await status(req({ ...good(), consent: 'yes' })), 422);
  assert.equal(await status(req({ ...good(), answers: {} })), 422);
  assert.equal(await status(req({ ...good(), website: 'spam' })), 200);
  assert.equal(sent.length, 0);

  assert.equal(await status(req({ ...good(), receipt: 'INJECTED' })), 200);
  assert.match(sent[0], /Friction Receipt/);
  assert.doesNotMatch(sent[0], /INJECTED/);
});

test('rate limit and relay failure', async () => {
  const ok = (async () => new Response('ok')) as typeof fetch;
  const fail = (async () => new Response('no', { status: 500 })) as typeof fetch;
  assert.equal((await handleEmail(req(good()), URL_, fail)).status, 502);
  const codes = [];
  for (let i = 0; i < 4; i++) codes.push((await handleEmail(req(good('same@example.com')), URL_, ok)).status);
  assert.deepEqual(codes, [200, 200, 200, 429]);
});
