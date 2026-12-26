/** Server only. Turns a form post into one call to the relay webhook. */
import { buildReceipt, isComplete, receiptText } from './audit.ts';

const MAX_BYTES = 4_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

/** In memory, so it resets when the function restarts. Add an edge rule for heavy traffic. */
function limited(key: string, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  hits.set(key, [...recent, now]);
  if (hits.size > 5_000) hits.clear();
  return false;
}

const reply = (status: number, message: string) =>
  Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function handleEmail(req: Request, webhook: string | undefined, send: typeof fetch = fetch, now = Date.now()): Promise<Response> {
  if (!webhook?.startsWith('https://')) return reply(503, 'Email is not set up here.');

  // Only our own page may post. Browsers always send Origin on a POST.
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return reply(403, 'Request blocked.');
  if (!req.headers.get('content-type')?.startsWith('application/json')) return reply(415, 'Send JSON.');

  const raw = await req.text();
  if (raw.length > MAX_BYTES) return reply(413, 'Request is too large.');
  let body: { email?: unknown; consent?: unknown; answers?: unknown; website?: unknown };
  try { body = JSON.parse(raw) ?? {}; } catch { return reply(400, 'Could not read that request.'); }

  if (body.website) return reply(200, 'Thanks. Check your inbox.'); // honeypot: bots fill hidden fields
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  if (email.length > 254 || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(email)) return reply(422, 'Enter a real email address.');
  if (body.consent !== true) return reply(422, 'Tick the box to get the email.');
  if (!isComplete(body.answers)) return reply(422, 'Answer all ten questions first.');

  const ip = req.headers.get('x-nf-client-connection-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  if (limited(ip, now) || limited(`to:${email.toLowerCase()}`, now)) return reply(429, 'Too many tries. Wait ten minutes.');

  // The receipt is rebuilt here, so nobody can use this form to send their own text.
  const receipt = buildReceipt(body.answers);
  try {
    const res = await send(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, consent: true, consentAt: new Date(now).toISOString(), passed: receipt.passed, total: receipt.total, receipt: receiptText(receipt) }),
      redirect: 'error',
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`relay ${res.status}`);
  } catch (err) {
    console.error('email relay failed', err instanceof Error ? err.message : err);
    return reply(502, 'We could not send it. Print your receipt instead.');
  }
  return reply(200, 'Thanks. Check your inbox.');
}
