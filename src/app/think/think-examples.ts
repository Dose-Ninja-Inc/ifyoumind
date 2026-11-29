// Three illustrative starting points. They are only pre-filled answers: the same general engine and
// conversation handle them, and every figure is made up for illustration.
import type { Decision } from './think-engine';

export interface ThinkExample { id: string; label: string; decision: Decision; }

export const THINK_EXAMPLES: ThinkExample[] = [
  { id: 'storage', label: 'Keep my storage unit or sell what’s in it?', decision: {
    question: 'Should I keep paying for my storage unit or sell what’s in it?',
    options: [{ id: 'o1', name: 'Keep the unit' }, { id: 'o2', name: 'Sell the contents' }],
    criteria: [
      { id: 'c1', name: 'Rent', kind: 'money', frequency: 'month', better: 'lower' },
      { id: 'c2', name: 'Money from selling', kind: 'money', frequency: 'once', better: 'higher' },
      { id: 'c3', name: 'Keeping things that matter to me', kind: 'judgment', better: 'higher' },
    ],
    evidence: {
      c1: { o1: { type: 'value', value: 145, source: 'My bill' }, o2: { type: 'value', value: 0 } },
      c2: { o1: { type: 'value', value: 0 }, o2: { type: 'conflict', a: { value: 1800, source: 'Consignment shop offer' }, b: { value: 3500, source: 'Valuation app' }, chosen: null } },
    },
    horizonMonths: 24, judgments: {},
  } },
  { id: 'car', label: 'Lease or buy my next car?', decision: {
    question: 'Should I lease or buy my next car?',
    options: [{ id: 'o1', name: 'Lease' }, { id: 'o2', name: 'Buy with a loan' }],
    criteria: [
      { id: 'c1', name: 'Upfront payment', kind: 'money', frequency: 'once', better: 'lower' },
      { id: 'c2', name: 'Monthly payment', kind: 'money', frequency: 'month', better: 'lower' },
      { id: 'c3', name: 'Extra-mile charges', kind: 'money', frequency: 'once', better: 'lower' },
      { id: 'c4', name: 'What I’d own at the end', kind: 'money', frequency: 'once', better: 'higher' },
      { id: 'c5', name: 'Driving a newer car often', kind: 'judgment', better: 'higher' },
    ],
    evidence: {
      c1: { o1: { type: 'value', value: 2000, source: 'Dealer quote' }, o2: { type: 'value', value: 3000, source: 'Lender quote' } },
      c2: { o1: { type: 'value', value: 389, source: 'Dealer quote' }, o2: { type: 'value', value: 612, source: 'Lender quote' } },
      c3: { o1: { type: 'range', low: 0, high: 2250, source: 'My estimate' }, o2: { type: 'value', value: 0 } },
      c4: { o1: { type: 'value', value: 0 }, o2: { type: 'range', low: 5100, high: 8100, source: 'Listings minus loan payoff' } },
    },
    horizonMonths: 36, judgments: {},
  } },
  { id: 'daycare', label: 'Which daycare should we choose?', decision: {
    question: 'Which daycare should we choose for our baby?',
    options: [{ id: 'o1', name: 'Little Oaks' }, { id: 'o2', name: 'Brightside' }],
    criteria: [
      { id: 'c1', name: 'Monthly fee', kind: 'money', frequency: 'month', better: 'lower' },
      { id: 'c2', name: 'Distance from home', kind: 'number', unit: 'miles', better: 'lower' },
      { id: 'c3', name: 'Infants per adult', kind: 'number', unit: 'infants', better: 'lower' },
      { id: 'c4', name: 'How the staff felt', kind: 'judgment', better: 'higher' },
    ],
    evidence: {
      c1: { o1: { type: 'conflict', a: { value: 1450, source: 'Website, March' }, b: { value: 1620, source: 'Tour, November' }, chosen: null }, o2: { type: 'value', value: 1580, source: 'Tour' } },
      c2: { o1: { type: 'value', value: 1.2, source: 'Map' }, o2: { type: 'value', value: 4.8, source: 'Map' } },
      c3: { o1: { type: 'value', value: 4, source: 'State license' }, o2: { type: 'unknown', howToFind: 'ask at the tour or check the state licensing site' } },
    },
    horizonMonths: 12, judgments: {},
  } },
];
