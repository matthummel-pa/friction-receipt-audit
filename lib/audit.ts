/** The ten questions and how answers become a ranked receipt. */
export type Answer = 'yes' | 'unsure' | 'no';
export type Level = 1 | 2 | 3;
export type Question = { id: string; area: string; ask: string; fix: string; why: string; effort: Level; payoff: Level };

export const LEVEL: Record<Level, string> = { 1: 'low', 2: 'medium', 3: 'high' };

// Effort and payoff are editorial judgment calls, not measured data.
export const QUESTIONS: Question[] = [
  { id: 'tap-call', area: 'Phone use', ask: 'On your phone, can you call the business with one tap?', fix: 'Make the phone number a tap-to-call link near the top.', why: 'A number that cannot be tapped has to be copied by hand.', effort: 1, payoff: 3 },
  { id: 'tap-size', area: 'Phone use', ask: 'Are buttons and menu links easy to tap with your thumb, without hitting the wrong one?', fix: 'Make buttons and links bigger and add space between them.', why: 'Missed taps send people to the wrong page.', effort: 2, payoff: 2 },
  { id: 'text-size', area: 'Phone use', ask: 'Can you read your pages on a phone without pinching to zoom?', fix: 'Raise body text to at least 16px and fit pages to the screen.', why: 'Small text makes people give up.', effort: 2, payoff: 2 },
  { id: 'find-cta', area: 'Quote or booking', ask: 'Can a new visitor see how to book or ask for a quote without scrolling?', fix: 'Put one clear book or quote button at the top of each page.', why: 'People should not have to hunt for the next step.', effort: 1, payoff: 3 },
  { id: 'few-steps', area: 'Quote or booking', ask: 'Can someone send a quote or booking request in three steps or fewer, with only the fields you need?', fix: 'Cut extra steps and fields from the form.', why: 'Every extra field is a chance to quit.', effort: 2, payoff: 3 },
  { id: 'confirm', area: 'Quote or booking', ask: 'After sending a request, do people see what happens next and when?', fix: 'Add a confirmation message that says when you will reply.', why: 'Silence makes people call someone else.', effort: 1, payoff: 2 },
  { id: 'hours', area: 'Hours and location', ask: 'Are your current hours, including holidays, easy to find?', fix: 'Show up-to-date hours on the home and contact pages.', why: 'Wrong hours waste a trip.', effort: 1, payoff: 2 },
  { id: 'location', area: 'Hours and location', ask: 'Is your address or service area clear, with directions that open in a map app?', fix: 'State your address or service area and link it to a map.', why: 'People need to know you can serve them.', effort: 1, payoff: 2 },
  { id: 'reviews', area: 'Trust', ask: 'Are real, recent customer reviews visible near where people decide?', fix: 'Add a few real reviews you have permission to use, near the book or quote button.', why: 'Proof matters most at the moment of choice.', effort: 2, payoff: 3 },
  { id: 'proof', area: 'Trust', ask: 'Can visitors see real photos and who they would be dealing with?', fix: 'Swap stock photos for real ones of your work, place or team.', why: 'Real photos show there are real people here.', effort: 3, payoff: 2 },
];

export type Line = Question & { answer: 'unsure' | 'no' };
export type Receipt = { passed: number; total: number; lines: Line[] };

export type Answers = Record<string, Answer>;

/** True only when every question has a valid answer and there is nothing extra. */
export function isComplete(input: unknown): input is Answers {
  if (!input || typeof input !== 'object') return false;
  const a = input as Record<string, unknown>;
  return Object.keys(a).length === QUESTIONS.length && QUESTIONS.every((q) => ['yes', 'unsure', 'no'].includes(a[q.id] as string));
}

/** Best payoff for the effort comes first. Ties: bigger payoff, then a sure "no". */
export function buildReceipt(answers: Answers): Receipt {
  const lines = QUESTIONS.filter((q) => answers[q.id] !== 'yes')
    .map((q) => ({ ...q, answer: answers[q.id] as Line['answer'] }))
    .sort((a, b) => b.payoff / b.effort - a.payoff / a.effort || b.payoff - a.payoff || Number(a.answer === 'unsure') - Number(b.answer === 'unsure'));
  return { passed: QUESTIONS.length - lines.length, total: QUESTIONS.length, lines };
}

export const receiptText = (r: Receipt): string =>
  [`Friction Receipt: ${r.passed} of ${r.total} checks passed`, '',
    ...r.lines.map((l, i) => `${i + 1}. ${l.answer === 'unsure' ? 'Check, then: ' : ''}${l.fix} (effort ${LEVEL[l.effort]}, payoff ${LEVEL[l.payoff]})`),
    ...(r.lines.length ? [] : ['Nothing to fix from these ten questions.']),
  ].join('\n');
