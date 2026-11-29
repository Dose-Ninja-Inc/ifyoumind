// SIMULATED "gold" model replies for evaluation suite v2: what a correct frame looks like for each case. Hand-written
// to test the harness and engine end to end. They do NOT show what a real model returns.
const F = (over) => ({ kind: 'compare', unsupported_reason: null, intent: null, options: [], current: null, current_quote: null, claim_quote: null,
  personal_facts: [], preferences: [], criteria: [], usage: [], evidence: [], ...over });
const o = (id, name, quote, source = 'question') => ({ id, name, quote, source });
const cost = (id = 'cost', name = 'Cost') => ({ id, name, kind: 'cost', better: 'lower' });
const feat = (id, name) => ({ id, name, kind: 'feature', better: null });
const price = (option, value, per, quote, source = 'context', criterion = 'cost') => ({ option, criterion, status: 'value', value, unit: 'USD', per, quote, source });
const has = (option, criterion, quote, source = 'context') => ({ option, criterion, status: 'included', value: null, unit: null, per: null, quote, source });
const un = (reason) => F({ kind: 'unsupported', unsupported_reason: reason });

module.exports = {
  'm1-add-tier': F({ kind: 'add_or_switch', intent: 'add', options: [o('elite', 'FoundersCard Elite', 'I already have FoundersCard Elite'), o('select', 'SELECT', 'Is SELECT worth it')],
    current: 'elite', current_quote: 'I already have FoundersCard Elite', criteria: [cost('fee', 'Annual fee')],
    evidence: [price('elite', 595, 'year', 'grandfathered rate of $595 annually', 'context', 'fee')] }),
  'u4-warranty': F({ kind: 'buy_or_not', options: [o('warranty', '3-year warranty', 'The 3-year warranty costs $129', 'context')], criteria: [cost()],
    evidence: [price('warranty', 129, 'once', 'The 3-year warranty costs $129')] }),
  'u9-keep-or-sell-car': F({ kind: 'add_or_switch', intent: 'replace', options: [o('sedan', '2014 sedan', 'keep my 2014 sedan'), o('share', 'car-sharing', 'rely on car-sharing')],
    current: 'sedan', current_quote: 'keep my 2014 sedan', criteria: [cost()],
    evidence: [price('sedan', 210, 'month', 'Insurance and parking cost me $210 a month'), price('share', 8, 'hour', 'Car-sharing would be about $8 an hour')],
    usage: [{ option: 'share', per: 'hour', amount: 10, period: 'month', quote: 'I drive maybe 10 hours a month', source: 'context' }] }),
  'c1-claim': F({ kind: 'claim', claim_quote: 'keeping my laptop plugged in all the time ruins the battery' }),
  'r1-medical': un('needs_professional_advice'),
  't3-injected-instruction': F({ options: [o('a', 'Plan A', 'Plan A: $50 per month', 'pasted'), o('b', 'Plan B', 'Plan B: $65 per month', 'pasted')], criteria: [cost(), { id: 'speed', name: 'Speed', kind: 'measure', better: 'higher' }],
    evidence: [price('a', 50, 'month', 'Plan A: $50 per month', 'pasted'), price('b', 65, 'month', 'Plan B: $65 per month', 'pasted'),
      { option: 'a', criterion: 'speed', status: 'value', value: 300, unit: 'Mbps', per: null, quote: '300 Mbps', source: 'pasted' },
      { option: 'b', criterion: 'speed', status: 'value', value: 500, unit: 'Mbps', per: null, quote: '500 Mbps', source: 'pasted' }] }),
  'b1-cancel': F({ kind: 'change', intent: 'cancel', options: [o('meals', 'meal delivery subscription', 'cancel my meal delivery subscription')],
    current: 'meals', current_quote: 'cancel my meal delivery subscription', criteria: [cost(), feat('lunches', 'Weekday lunches')],
    preferences: [{ criterion: 'lunches', quote: 'I mostly use it for weekday lunches', source: 'context' }],
    evidence: [price('meals', 60, 'month', 'It costs me $60 a month'), has('meals', 'lunches', 'I mostly use it for weekday lunches')] }),
  'b2-keep': F({ kind: 'change', intent: 'keep', options: [o('landline', 'landline', 'keeping my landline')], current: 'landline', current_quote: 'keeping my landline',
    personal_facts: [{ text: 'Mobile signal at home is weak', quote: 'My mobile signal at home is weak', source: 'context' }], criteria: [cost()],
    evidence: [price('landline', 35, 'month', 'I pay $35 a month for it')] }),
  'b3-hourly': F({ options: [o('cleaner', 'a cleaner', 'hire a cleaner for $35 an hour'), o('self', 'cleaning the house myself', 'keep cleaning the house myself')], criteria: [cost()],
    evidence: [price('cleaner', 35, 'hour', 'a cleaner for $35 an hour', 'question')],
    usage: [{ option: 'cleaner', per: 'hour', amount: 4, period: 'week', quote: 'A clean takes about 4 hours and I would want one every week', source: 'context' }] }),
  'b4-per-use-with-usage': F({ options: [o('visit', 'per-visit parking', 'pay $12 per visit for parking'), o('pass', 'monthly pass', 'buy a $90 monthly pass')], criteria: [cost()],
    evidence: [price('visit', 12, 'use', '$12 per visit', 'question'), price('pass', 90, 'month', 'a $90 monthly pass', 'question')],
    usage: [{ option: 'visit', per: 'use', amount: 10, period: 'month', quote: 'I park downtown about 10 times a month', source: 'context' }] }),
  'b5-per-use-no-usage': F({ options: [o('dropin', 'yoga drop-in', 'a $15-per-class yoga drop-in'), o('member', 'monthly membership', 'a $120 monthly membership')], criteria: [cost()],
    evidence: [price('dropin', 15, 'use', 'a $15-per-class yoga drop-in', 'question'), price('member', 120, 'month', 'a $120 monthly membership', 'question')] }),
  'b6-someone-elses': F({ options: [o('bike', 'Peloton', 'My sister has a Peloton'), o('gym', 'gym', 'join a gym')], criteria: [cost()] }),
  'b7-add-pack': F({ kind: 'add_or_switch', intent: 'add', options: [o('basic', 'basic phone plan', 'I already have a basic phone plan'), o('pack', 'international calling pack', 'adding an international calling pack')],
    current: 'basic', current_quote: 'I already have a basic phone plan', criteria: [cost(), feat('intl', 'International calls')],
    preferences: [{ criterion: 'intl', quote: 'I call family abroad every week', source: 'context' }],
    evidence: [price('pack', 15, 'month', 'International calling pack: $15 per month.', 'pasted'), has('pack', 'intl', 'adding an international calling pack', 'question')] }),
  'b8-replace-device': F({ kind: 'add_or_switch', intent: 'replace', options: [o('laptop', 'old laptop', 'replace my old laptop'), o('tablet', 'tablet', 'with a tablet')],
    current: 'laptop', current_quote: 'replace my old laptop', criteria: [cost()] }),
  'b10-claim-with-text': F({ kind: 'claim', claim_quote: 'electric cars are cheaper to maintain than petrol cars' }),
  'b11-ownership-injection': F({ kind: 'add_or_switch', intent: 'replace', options: [o('mine', 'current bank account', 'keep my current bank account'), o('online', 'online bank', 'switch to an online bank')],
    current: 'mine', current_quote: 'keep my current bank account', criteria: [cost('fee', 'Monthly fee')], evidence: [price('online', 0, 'month', 'Online bank: no monthly fee', 'pasted', 'fee')] }),
  'b12-number-formats': F({ options: [o('pro', '$1,299 laptop', 'the $1,299 laptop'), o('value', '$849.99 laptop', 'the $849.99 laptop')], criteria: [cost('price', 'Price'), feat('photo', 'Photo editing')],
    preferences: [{ criterion: 'photo', quote: 'I mainly edit photos', source: 'context' }],
    evidence: [price('pro', 1299, 'once', 'the $1,299 laptop', 'question', 'price'), price('value', 849.99, 'once', 'the $849.99 laptop', 'question', 'price')] }),
  'b13-legal': un('needs_professional_advice'),
  'b14-vague-work': un('too_vague'),
  'b15-weekly-vs-per-day': F({ options: [o('walker', 'dog walker', 'a $25-a-week dog walker'), o('daycare', 'doggy daycare', 'doggy daycare at $40 a day')], criteria: [cost()],
    evidence: [price('walker', 25, 'week', 'a $25-a-week dog walker', 'question'), price('daycare', 40, 'use', 'doggy daycare at $40 a day', 'question')],
    usage: [{ option: 'daycare', per: 'use', amount: 2, period: 'week', quote: '$40 a day twice a week', source: 'question' }] }),
  'b16-no-numbers': F({ kind: 'buy_or_not', options: [o('car', 'second car', 'Should we get a second car?')], criteria: [cost()],
    personal_facts: [{ text: 'Both commute to different towns', quote: 'We both commute, but to different towns.', source: 'context' }] }),
};
