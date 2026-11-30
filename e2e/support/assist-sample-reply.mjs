// A hand-written, illustrative reply for layout tests. Not a model answer and not real product information.
const cost = (value, per) => ({ status: 'value', value, unit: 'USD', per, origin: 'yours' });
const point = (kind, title, detail, forYou = null) => ({ kind, title, detail, for_you: forYou, basis: 'general_knowledge', quote: null, verify: true });
export const sampleReply = {
  route: 'answer', intent: 'recommend', understood: 'Whether to switch from your current internet service to a satellite service, given that yours keeps dropping.',
  answer: ['Don’t switch yet. First find out whether the drops come from your provider or from your own equipment, because a new service won’t fix a faulty router.',
    'A satellite service is most useful where cabled options are poor. It usually needs a clear view of the sky, and speed and reliability can change with location, weather and how many people nearby are using it.',
    'If an outage would stop you working, keeping your current service and adding a second one is a different decision from replacing it: you pay for both, and you gain a fallback.'],
  points: [
    point('benefit', 'Works where cables don’t reach', 'Satellite service doesn’t depend on the cable or fibre lines on your street, so a local line fault doesn’t affect it.', 'Useful if your street’s line is the problem.'),
    { ...point('benefit', 'An independent fallback', 'Running both means one can fail while the other keeps working.'), basis: 'your_words', quote: 'I need a backup for work', verify: false },
    point('drawback', 'Needs a clear view of the sky', 'Trees, roofs and tall buildings can block the signal and cause short interruptions.', 'Check where a dish could go.'),
    point('cost', 'Equipment as well as a fee', 'There is usually hardware to buy or rent in addition to the monthly charge.'),
    point('consideration', 'Find the cause first', 'Restarting equipment, testing with a cable and checking the provider’s outage history can show where the fault is.'),
  ],
  recommendation: { verdict: 'Keep your current service for now and find the cause of the drops; add satellite only if the fault is the line itself.', depends_on: ['Whether the fault is your equipment or the line', 'How costly an outage is for you', 'Whether you have a clear view of the sky'] },
  to_check: ['Whether you have a clear view of the sky', 'Current hardware and monthly charges', 'Your provider’s recent outage history'],
  question: null, follow_ups: ['How do I test whether my router is the problem?'], removed: 0,
  comparison: { current: 'a', conclusion: ['On cost, Current provider is about $600 a year cheaper than Satellite service.'], options: [{ id: 'a', name: 'Current provider', quote: 'q', source: 'context' }, { id: 'b', name: 'Satellite service', quote: 'q', source: 'question' }],
    table: [{ criterion: { id: 'cost', name: 'Cost', kind: 'cost', better: 'lower' }, cells: { a: cost(70, 'month'), b: cost(120, 'month') } }] },
};
