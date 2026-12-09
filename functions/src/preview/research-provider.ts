/** Invented public-document fixtures and scripted language, NOT real research or measured intelligence. */
import { PUBLIC_SUBJECTS } from '../assist/research-contract';
import { ResearchProvider, ResearchSynthesis, ResearchRetrieval } from '../assist/research-provider';
export type ResearchFixture = 'complete' | 'conflicting' | 'missing' | 'not_found' | 'failure';
const documents: Record<string, { price?: string; benefits: [string, string][] }> = {
  'founderscard-elite': { price: '995.00', benefits: [['dining', 'includes participating restaurant discounts'], ['hotel', 'includes participating hotel preferred rates'], ['air', 'includes selected airline offers']] },
  'select-membership': { price: '300.00', benefits: [['dining', 'includes participating restaurant discounts'], ['hotel', 'includes participating hotel preferred rates'], ['events', 'includes selected local events']] },
  'macbook-air-m2': { benefits: [['portable', 'is designed for portable everyday computing']] },
  'starlink-residential': { price: '1200.00', benefits: [['coverage', 'requires an eligible service location']] },
  'spectrum-internet': { price: '960.00', benefits: [['coverage', 'requires an eligible service location']] },
};
export function mockedResearchProvider(now: () => number, scenario: ResearchFixture = 'complete'): ResearchProvider {
  return { mode: 'mock', async retrieve(request, signal) {
    if (signal.aborted || scenario === 'failure') throw new Error('mock unavailable');
    const sources: ResearchRetrieval['sources'] = [], claims: ResearchRetrieval['claims'] = [];
    for (const q of scenario === 'not_found' ? [] : request.queries) {
      const subject = PUBLIC_SUBJECTS.find(s => s.id === q.subjectId)!;
      const doc = documents[q.subjectId];
      if (!doc) continue;
      const id = 'fixture-' + subject.id;
      const add = (key: string, kind: 'annual_price' | 'benefit', excerpt: string, value?: string) => claims.push({ id: id + '-' + key, sourceId: id,
        subjectId: subject.id, taxYear: null, key, kind, excerpt: 'SIMULATED: ' + subject.label + ' ' + excerpt,
        quantity: value ? { value, unit: 'USD', period: 'year', scope: 'before taxes' } : null });
      if (doc.price && scenario !== 'missing') add('annual_price', 'annual_price', `annual fee USD ${doc.price} before taxes.`, doc.price);
      // With conflicts, retain the eight-claim bound by replacing one qualitative claim.
      for (const [key, text] of doc.benefits.slice(0, scenario === 'conflicting' ? 2 : 3)) add(key, 'benefit', text + '.');
      sources.push({ id, url: 'https://' + subject.domains[0] + '/controlled-fixture', title: 'SIMULATED ' + subject.label,
        publisher: 'Controlled fixture', text: claims.filter(c => c.sourceId === id).map(c => c.excerpt).join('\n'),
        retrievedAt: new Date(now()).toISOString(), effectiveYear: null, publishedOn: null, effectiveFrom: null, effectiveUntil: null, content: 'document' });
      if (scenario === 'conflicting' && doc.price) {
        const otherId = id + '-other', excerpt = `SIMULATED: ${subject.label} annual fee USD 350.00 before taxes.`;
        sources.push({ ...sources[sources.length - 1], id: otherId, url: 'https://' + subject.domains[0] + '/controlled-fixture-other', text: excerpt });
        claims.push({ id: otherId, sourceId: otherId, subjectId: subject.id, taxYear: null, kind: 'annual_price', key: 'annual_price', excerpt,
          quantity: { value: '350.00', unit: 'USD', period: 'year', scope: 'before taxes' } });
      }
    }
    return { mode: 'mock', sources, claims, usage: { inputTokens: 700, outputTokens: 300, searchCalls: request.queries.length } };
  }, async synthesize(request: ResearchSynthesis, signal) {
    if (signal.aborted) throw new Error('aborted');
    const benefits = request.findings.filter(f => f.kind === 'benefit' && f.status === 'fixture_validated');
    const overlap = [...new Set(benefits.filter(f => benefits.some(g => g.subjectId !== f.subjectId && g.key === f.key)).map(f => f.key))];
    const incremental = benefits.filter(f => !overlap.includes(f.key));
    const personalized = /rarely|little travel|do not travel|don't travel/i.test([request.inputs.context, ...request.history.map(t => t.question), request.inputs.question].join(' '));
    const changed = /actually|correction|instead|now/i.test(request.inputs.question);
    const topics = [...new Set(request.citations.map(c => PUBLIC_SUBJECTS.find(s => s.id === c.subjectId)!.topic))];
    const memberships = topics.every(t => t === 'membership');
    return { mode: 'mock', reply: { route: 'answer', understood: changed ? 'You have changed an assumption, so the earlier cost conclusion needs a fresh check.' : 'You want to know what this adds to what you already have.',
      answer: [!memberships ? (topics.includes('specifications') ? 'I would keep a device that still meets your actual workload; research specifications only when a limitation affects what you do.' : 'I would change service only if its coverage and reliability fit your needs; a lower advertised price alone is not enough.') : personalized ? 'I would keep your existing membership for now and avoid paying again for benefits you rarely use.'
        : 'I would add another membership only if its distinct benefits fit plans you already intend to use.',
      overlap.length ? `The controlled documents list overlapping ${overlap.join(' and ')} benefits. Overlap alone does not establish extra value or identical venues and exclusions.` : 'These fixtures do not establish that the benefits overlap.',
      incremental.length ? `The separately listed ${[...new Set(incremental.map(f => f.key))].join(' and ')} benefits need an applicability check. Missing from the other document does not prove exclusivity.` : 'No supported distinct benefit is established here.'],
      question: memberships ? 'Which specific benefit would you use beyond what your existing membership gives you?' : 'What limitation in your current setup would you most like to resolve?', evidenceRefs: request.citations.map(c => c.id),
      assumptions: [memberships ? 'Your existing membership remains available on the terms you described.' : 'Your current setup is still available on its existing terms.'],
      uncertainties: [memberships ? 'Actual venues, exclusions, renewal and cancellation terms remain unverified.' : 'Actual availability, applicability and terms remain unverified.', 'Simulated source facts do not establish a live offer or realized savings.'] },
    usage: { inputTokens: 800, outputTokens: 250, searchCalls: 0 } };
  } };
}
