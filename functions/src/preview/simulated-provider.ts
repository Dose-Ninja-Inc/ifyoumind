// LOCAL PREVIEW ONLY (Firebase emulator, demo- project). A stand-in for the model so the founder-only experience can be
// used end to end without the OpenAI key. Its replies are HAND-WRITTEN for a few example questions and pass through the
// same envelope check and integrity rules as a real reply. They show the experience and the safeguards; they say
// nothing about real-model quality. Any other question gets an honest "simulated" reply. Never loaded when deployed.
import { Inputs } from '../assist/decision-assistant';
import { CompanionReply, Turn, parseCompanionResponse } from '../assist/companion';

const gk = (kind: CompanionReply['points'][number]['kind'], title: string, detail: string, forYou: string | null, verify = true) =>
  ({ kind, title, detail, for_you: forYou, basis: 'general_knowledge' as const, quote: null, verify });
const yours = (kind: CompanionReply['points'][number]['kind'], title: string, detail: string, forYou: string | null, quote: string) =>
  ({ kind, title, detail, for_you: forYou, basis: 'your_words' as const, quote, verify: false });
const base = { route: 'answer' as const, question: null, frame: null };

export const PREVIEW_EXAMPLES: { id: string; question: string; context: string; pasted: string; reply: CompanionReply }[] = [
  { id: 'explain-upgrade', question: 'Why should I upgrade my MacBook Air M2 to a more modern version?', context: '', pasted: '', reply: { ...base, intent: 'explain',
    understood: 'You want to know what a newer MacBook Air would actually give you over your M2, and whether that is a good enough reason to upgrade.',
    answer: [
      'Honestly, you may not need to. The M2 Air is still a capable machine for everyday work: browsing, documents, video calls and light photo editing all run comfortably on it.',
      'The reasons people upgrade are usually specific: noticeably faster chips for heavy work such as video editing, larger photo libraries or on-device AI features; more memory for many apps at once; better external display support; or newer features that need recent hardware.',
      'If none of those match how you use it, keeping your M2 is likely the better decision, and you avoid the cost and the hassle of moving. If one of them is a daily frustration, that is your reason.',
    ],
    points: [
      gk('benefit', 'Faster chips', 'Each newer chip generation is generally faster, which you notice most in heavy tasks rather than everyday ones.', 'Matters only if you do demanding work regularly.'),
      gk('benefit', 'Memory and displays', 'Newer models may offer more memory options and better support for external displays.', 'Worth it if you run out of memory or want more than one monitor.'),
      gk('consideration', 'Newer software features', 'Some new features, especially on-device AI, may need recent hardware or more memory.', null),
      gk('drawback', 'Cost and disruption', 'A new laptop is a significant cost, plus the time to move your files and set things up.', 'Your current laptop already works, so this is the price of the improvement.', false),
      gk('consideration', 'Resale and support', 'An M2 still has resale value and years of software support ahead, which lowers the urgency.', null),
    ],
    recommendation: { verdict: 'Keep your M2 unless a specific limitation bothers you regularly; then upgrade to fix that limitation.', depends_on: ['What you use it for most', 'Whether it ever feels slow or runs out of memory', 'Whether you need more external displays'] },
    to_check: ['Current models, chips and memory options on Apple’s site', 'What your M2 would fetch as a trade-in today', 'Whether a feature you want requires newer hardware'],
    follow_ups: ['What would I notice day to day with a newer model?', 'Is it worth waiting for the next generation?', 'How much memory do I actually need?'] } },
  { id: 'add-on-top', question: 'Is SELECT worth adding if I already have FoundersCard Elite?', context: 'I have FoundersCard Elite at a grandfathered rate of $595 a year.', pasted: '', reply: { ...base, intent: 'recommend',
    understood: 'You already have FoundersCard Elite at a grandfathered $595 a year and want to know whether adding SELECT would give you enough extra to justify its cost.',
    answer: [
      'The real question is not which is better, but what SELECT would add on top of what you already get from Elite, and whether you would use those extras enough to pay for a second membership.',
      'Start from overlap: anything SELECT offers that Elite already covers is worth nothing extra to you. What remains, the benefits only SELECT provides, is what you would be paying for.',
      'Your grandfathered rate also matters. It is a reason to keep Elite as your base, since giving it up could mean losing that rate.',
    ],
    points: [
      yours('cost', 'You already pay for Elite', 'Your grandfathered rate is part of the value you have today.', 'If you ever cancel Elite, you may not get this rate back.', 'grandfathered rate of $595 a year'),
      gk('consideration', 'Overlap first', 'Benefits that both programs offer add nothing when you already have one.', 'List the benefits you actually use in Elite before comparing.'),
      gk('benefit', 'Only-SELECT benefits', 'The case for adding rests entirely on benefits SELECT has that Elite does not.', null),
      gk('cost', 'A second fee', 'Adding means paying SELECT’s fee on top of your Elite rate.', 'Check SELECT’s current price; I don’t have it.'),
    ],
    recommendation: { verdict: 'Add SELECT only if its unique benefits are ones you would use often enough to be worth its fee on top of your Elite rate.', depends_on: ['SELECT’s current price', 'Which SELECT benefits Elite doesn’t already give you', 'How often you would use them'] },
    to_check: ['SELECT’s current annual fee', 'The current list of SELECT benefits, compared with Elite’s', 'Whether adding SELECT affects your grandfathered Elite rate'],
    // As seen live (issue #157): the clarification also lands among the follow-ups. The reply checks must sort it out.
    question: 'What Select price were you quoted?',
    follow_ups: ['What Select price were you quoted?', 'Should I switch to SELECT instead of adding it?', 'How do I work out which benefits I actually use?'],
    frame: { kind: 'add_or_switch', unsupported_reason: null, intent: 'add', current: 'elite', current_quote: 'I already have FoundersCard Elite', current_basis: 'owns', claim_quote: null,
      options: [{ id: 'elite', name: 'FoundersCard Elite', quote: 'I already have FoundersCard Elite', source: 'question' }, { id: 'sel', name: 'SELECT', quote: 'Is SELECT worth adding', source: 'question' }],
      personal_facts: [], preferences: [], criteria: [{ id: 'fee', name: 'Annual fee', kind: 'cost', better: 'lower' }], usage: [],
      evidence: [{ option: 'elite', criterion: 'fee', status: 'value', value: 595, unit: 'USD', per: 'year', quote: 'grandfathered rate of $595 a year', source: 'context' }] } } },
  { id: 'replace-or-keep', question: 'Should I replace my current internet service with Starlink or keep both?', context: 'I pay $70 a month for cable internet and work from home.', pasted: '', reply: { ...base, intent: 'recommend',
    understood: 'You pay $70 a month for cable internet, work from home, and are deciding between switching to Starlink and keeping both.',
    answer: [
      'Because you work from home, reliability is the deciding factor, more than speed or price. Keeping both only makes sense as insurance against outages that would actually cost you work.',
      'Satellite service is often slower to respond (higher latency) than cable and can be affected by weather and obstructions, so for video calls it is worth testing before you cancel cable. Its advantage is that it works where wired service is poor or unavailable.',
      'If your cable connection is reliable, keeping just cable is the simple, cheaper choice. If it fails often enough to disrupt your work, a backup connection can be worth paying for.',
    ],
    points: [
      yours('cost', 'What you pay now', 'Your current cost is the baseline to compare against.', 'Keeping both means paying this on top of any new service.', '$70 a month for cable internet'),
      yours('consideration', 'You work from home', 'Downtime directly affects your income or work, so reliability matters most.', null, 'work from home'),
      gk('drawback', 'Latency and weather', 'Satellite internet can have higher latency than cable and can be affected by weather and obstructions.', 'Matters for video calls and real-time work.'),
      gk('benefit', 'Coverage and backup', 'It can work where wired service is weak, and serves well as an independent backup.', null),
    ],
    recommendation: { verdict: 'Keep cable as your main connection; add a backup only if outages have actually disrupted your work.', depends_on: ['How often your cable service goes down', 'Starlink’s current price and performance at your address', 'Whether your work depends on low-latency calls'] },
    to_check: ['Starlink’s current price and plans for your address', 'Your cable provider’s outage history where you live', 'Whether a cheaper backup (such as a mobile hotspot) would cover rare outages'],
    question: 'How often does your current connection go down in a typical month?',
    follow_ups: ['Would a mobile hotspot be a cheaper backup?', 'What speeds do I really need for working from home?'],
    frame: { kind: 'add_or_switch', unsupported_reason: null, intent: 'either', current: 'cable', current_quote: 'I pay $70 a month for cable internet', current_basis: 'owns', claim_quote: null,
      options: [{ id: 'cable', name: 'cable internet', quote: '$70 a month for cable internet', source: 'context' }, { id: 'star', name: 'Starlink', quote: 'Starlink or keep both', source: 'question' }],
      personal_facts: [], preferences: [], criteria: [{ id: 'cost', name: 'Monthly cost', kind: 'cost', better: 'lower' }], usage: [],
      evidence: [{ option: 'cable', criterion: 'cost', status: 'value', value: 70, unit: 'USD', per: 'month', quote: '$70 a month for cable internet', source: 'context' }] } } },
  { id: 'unexpected', question: 'Is it worth learning the piano at 45?', context: '', pasted: '', reply: { ...base, intent: 'think_through',
    understood: 'You are wondering whether starting the piano at 45 is worthwhile.',
    answer: [
      'Yes, for most people it is. Adults learn more slowly in some ways than children, but they bring patience, better practice habits and a clear sense of what they want to play.',
      'What makes it worthwhile is usually enjoyment rather than mastery: being able to play pieces you love within a year or two is realistic with regular short practice.',
      'The main things to think about are time and consistency. Twenty minutes most days tends to do more than a long session once a week.',
    ],
    points: [
      gk('benefit', 'Realistic progress', 'Adults commonly reach a level where they can play music they enjoy within a year or two of regular practice.', null, false),
      gk('consideration', 'Time', 'Consistency matters more than session length.', 'Ask yourself whether you can protect a little time most days.', false),
      gk('cost', 'Instrument and lessons', 'You will need access to a piano or keyboard, and lessons help, especially at the start.', 'Check local lesson and instrument rental options.'),
    ],
    recommendation: { verdict: 'If you want to play for enjoyment, it is worth starting; try a few months of lessons before buying an expensive instrument.', depends_on: ['How much time you can practise', 'What kind of music you want to play'] },
    to_check: ['Lesson options near you or online', 'Whether renting a keyboard first is possible'],
    follow_ups: ['How much should I practise each day?', 'Should I start with lessons or an app?'] } },
];

const envelope = (reply: unknown) => ({ status: 'completed', error: null, incomplete_details: null, service_tier: 'default', usage: { input_tokens: 1, output_tokens: 1 },
  output: [{ type: 'message', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: JSON.stringify(reply) }] }] });

/** Any other question: an honest reply that this is the local preview's simulated model. */
const UNKNOWN: CompanionReply = { ...base, intent: 'other', understood: 'This is the local preview’s simulated model, which only knows the example questions.',
  answer: ['In the local preview I can only answer the example questions. With the real model (founder-only deployment), this question would get a full answer.'],
  points: [], recommendation: { verdict: null, depends_on: [] }, to_check: [], follow_ups: [] };

export function previewExamples() { return PREVIEW_EXAMPLES.map(({ id, question, context, pasted }) => ({ id, question, context, pasted })); }

/** The person's answer to the SELECT price question: the same decision, moved forward, whatever they replied. */
const PRICE_ANSWERED: CompanionReply = { ...base, intent: 'recommend', understood: 'Using your answer about SELECT’s price, for adding it on top of your Elite membership.',
  answer: ['The test is whether the benefits only SELECT gives you are worth that fee to you each year; your Elite rate stays the same either way.'],
  points: [], recommendation: { verdict: 'List the SELECT-only benefits you would use in a year and compare their worth to you with the fee.', depends_on: ['Which SELECT benefits Elite doesn’t already give you'] },
  to_check: [], follow_ups: ['How do I put a value on a benefit I might use?'] };

export async function simulatedAnswer(inputs: Inputs, history: Turn[] = []) {
  if (history.at(-1)?.replying && history.at(-1)?.asked === 'What Select price were you quoted?') return parseCompanionResponse(envelope(PRICE_ANSWERED), inputs, history);
  const same = (a: string, b: string) => a.trim() === b.trim();
  const e = PREVIEW_EXAMPLES.find(x => same(x.question, inputs.question) && same(x.context, inputs.context) && same(x.pasted, inputs.pasted));
  return parseCompanionResponse(envelope(e ? e.reply : UNKNOWN), inputs, history);
}
