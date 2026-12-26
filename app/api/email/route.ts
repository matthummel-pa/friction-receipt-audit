import { handleEmail } from '../../../lib/email.ts';

export const runtime = 'nodejs';

export function POST(req: Request) {
  return handleEmail(req, process.env.MAILCHIMP_WEBHOOK_URL);
}
