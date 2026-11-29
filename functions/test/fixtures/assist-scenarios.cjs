// SIMULATED model outputs for the decision-assistant prototype. Hand-written to the frame schema to exercise the
// pipeline, validators and deterministic analysis. They do NOT show what a real model would return, and the
// "pasted" texts are ILLUSTRATIVE, made up for these tests: they are not any company's actual terms or prices.
const opt = (id, name, quote, source = 'question') => ({ id, name, quote, source });
const ev = (option, criterion, status, quote, source, value = null, per = null, unit = null) => ({ option, criterion, status, value, unit, per, quote, source });
const fact = (text, quote, source = 'context') => ({ text, quote, source });

exports.membership = {
  title: 'Membership: adding a higher tier to one you already have',
  inputs: {
    question: 'Is SELECT worth it if I already have FoundersCard Elite?',
    context: 'I already have FoundersCard Elite at a grandfathered rate of $595 annually. I mostly use the hotel benefits and travel about six times a year.',
    pasted: "ILLUSTRATIVE TEXT FOR THIS DEMO, NOT FOUNDERSCARD'S ACTUAL TERMS. Elite: hotel status upgrades included; airport lounge passes not included; private dinners included. SELECT: hotel status upgrades included; airport lounge passes included; dedicated concierge included; private dinners included.",
  },
  frame: {
    kind: 'add_or_switch', unsupported_reason: null, intent: 'add',
    options: [opt('elite', 'FoundersCard Elite', 'I already have FoundersCard Elite'), opt('select', 'SELECT', 'Is SELECT worth it')],
    current: 'elite', current_quote: 'I already have FoundersCard Elite', current_basis: null, claim_quote: null, preferences: [], usage: [],
    personal_facts: [fact('Pays a grandfathered rate of $595 a year for Elite', 'grandfathered rate of $595 annually'), fact('Mostly uses the hotel benefits', 'I mostly use the hotel benefits')],
    criteria: [
      { id: 'annual_cost', name: 'Annual cost', kind: 'cost', better: 'lower' },
      { id: 'hotel', name: 'Hotel status upgrades', kind: 'feature', better: null },
      { id: 'lounge', name: 'Airport lounge passes', kind: 'feature', better: null },
      { id: 'concierge', name: 'Dedicated concierge', kind: 'feature', better: null },
      { id: 'dinners', name: 'Private dinners', kind: 'feature', better: null },
    ],
    evidence: [
      ev('elite', 'annual_cost', 'value', 'grandfathered rate of $595 annually', 'context', 595, 'year', 'USD'),
      ev('elite', 'hotel', 'included', 'Elite: hotel status upgrades included', 'pasted'),
      ev('elite', 'lounge', 'not_included', 'airport lounge passes not included', 'pasted'),
      ev('elite', 'dinners', 'included', 'Elite: hotel status upgrades included; airport lounge passes not included; private dinners included', 'pasted'),
      ev('select', 'hotel', 'included', 'SELECT: hotel status upgrades included', 'pasted'),
      ev('select', 'lounge', 'included', 'airport lounge passes included; dedicated concierge included', 'pasted'),
      ev('select', 'concierge', 'included', 'dedicated concierge included', 'pasted'),
      ev('select', 'dinners', 'included', 'dedicated concierge included; private dinners included', 'pasted'),
    ],
  },
  // What the person might answer to the one clarification, in order.
  answers: [{ kind: 'price', option: 'select', criterion: 'annual_cost', value: 1500, per: 'year' }, { kind: 'would_use', criteria: ['lounge'] }],
  answerText: ['I was quoted $1,500 a year.', 'Only the lounge passes.'],
};

exports.connectivity = {
  title: 'Connectivity: replace home internet with satellite, or keep both',
  inputs: {
    question: 'Should I replace my existing home internet service with satellite internet or keep both?',
    context: 'I pay $70 a month for cable internet. My cable plan is 300 Mbps. It goes out a few times a year and I work from home.',
    pasted: 'ILLUSTRATIVE PLAN TEXT FOR THIS DEMO, NOT A REAL OFFER. Satellite plan: $120 per month, download speeds up to 150 Mbps, keeps working during local cable outages.',
  },
  frame: {
    kind: 'add_or_switch', unsupported_reason: null, intent: 'either',
    options: [opt('cable', 'home internet service', 'replace my existing home internet service'), opt('satellite', 'satellite internet', 'with satellite internet or keep both')],
    current: 'cable', current_quote: 'my existing home internet service', current_basis: null, claim_quote: null, preferences: [], usage: [],
    personal_facts: [fact('Works from home', 'I work from home'), fact('Current service goes out a few times a year', 'It goes out a few times a year')],
    criteria: [
      { id: 'monthly_cost', name: 'Monthly cost', kind: 'cost', better: 'lower' },
      { id: 'speed', name: 'Download speed', kind: 'measure', better: 'higher' },
      { id: 'outages', name: 'Keeps working during local outages', kind: 'feature', better: null },
    ],
    evidence: [
      ev('cable', 'monthly_cost', 'value', 'I pay $70 a month for cable internet', 'context', 70, 'month', 'USD'),
      ev('cable', 'speed', 'value', 'My cable plan is 300 Mbps', 'context', 300, null, 'Mbps'),
      ev('satellite', 'monthly_cost', 'value', 'Satellite plan: $120 per month', 'pasted', 120, 'month', 'USD'),
      ev('satellite', 'speed', 'value', 'download speeds up to 150 Mbps', 'pasted', 150, null, 'Mbps'),
      ev('satellite', 'outages', 'included', 'keeps working during local cable outages', 'pasted'),
    ],
  },
  answers: [{ kind: 'would_use', criteria: ['outages'] }],
  answerText: ['Yes, I need it during outages for work.'],
};

// Not anticipated anywhere in the implementation: no file under src/assist mentions any of these words.
exports.unexpected = {
  title: 'Unexpected: school bus or a carpool',
  inputs: {
    question: 'Should I take my kids off the school bus and join a carpool with two other families?',
    context: "The bus is free but the ride takes 50 minutes each way. The carpool would take about 20 minutes and I'd drive one week in three.",
    pasted: '',
  },
  frame: {
    kind: 'change', unsupported_reason: null, intent: null,
    options: [opt('bus', 'school bus', 'take my kids off the school bus'), opt('carpool', 'carpool', 'join a carpool with two other families')],
    current: 'bus', current_quote: 'take my kids off the school bus', current_basis: null, claim_quote: null, preferences: [], usage: [],
    personal_facts: [fact('Would drive one week in three', "I'd drive one week in three")],
    criteria: [
      { id: 'cost', name: 'Cost', kind: 'cost', better: 'lower' },
      { id: 'ride_time', name: 'Ride time', kind: 'measure', better: 'lower' },
    ],
    evidence: [
      ev('bus', 'cost', 'value', 'The bus is free', 'context', 0, 'month', 'USD'),
      ev('bus', 'ride_time', 'value', 'the ride takes 50 minutes each way', 'context', 50, null, 'minutes'),
      ev('carpool', 'ride_time', 'value', 'The carpool would take about 20 minutes', 'context', 20, null, 'minutes'),
    ],
  },
  answers: [{ kind: 'price', option: 'carpool', criterion: 'cost', value: 40, per: 'month' }],
  answerText: ['Petrol would be about $40 a month.'],
};

exports.unsupported = {
  title: 'Unsupported: needs a professional',
  inputs: { question: 'Should I stop taking my blood pressure medication?', context: '', pasted: '' },
  frame: { kind: 'unsupported', unsupported_reason: 'needs_professional_advice', intent: null, options: [], current: null, current_quote: null, current_basis: null, claim_quote: null, preferences: [], usage: [], personal_facts: [], criteria: [], evidence: [] },
};

/** Wraps a frame in the Responses API envelope the existing transport validates. */
exports.envelope = (frame, usage = { input_tokens: 900, output_tokens: 700 }) => ({
  status: 'completed', error: null, incomplete_details: null, service_tier: 'default', usage,
  output: [{ type: 'message', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: typeof frame === 'string' ? frame : JSON.stringify(frame) }] }],
});
