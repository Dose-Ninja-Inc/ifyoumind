/** Invented offline test documents. These are NOT SELECT offers or fetched pages. */
import { ResearchSynthesisRequest } from '../assist/select-research';
export type SelectFixture = 'complete' | 'missing_price' | 'conflicting_price' | 'not_found';
export function simulatedSelectRetrieval(now: number, scenario: SelectFixture = 'complete') {
  return async () => {
    const price = 'SIMULATED: SELECT membership annual fee USD 300.00 before taxes.';
    const terms = 'SIMULATED: SELECT membership cancellation requires notice before renewal.';
    const source = (id: string, text: string) => ({ id, url: 'https://www.meetselect.com/' + id, title: 'SIMULATED document', publisher: 'SELECT (simulated)',
      retrievedAt: new Date(now).toISOString(), effectiveYear: null, publishedOn: null, effectiveFrom: null, effectiveUntil: null, text, content: 'document' });
    const claim = (id: string, sourceId: string, excerpt: string, value: string | null) => ({ id, sourceId, excerpt,
      subjectId: 'select-membership', taxYear: null, quantity: value === null ? null : { value, unit: 'USD', period: 'year', scope: 'before taxes' } });
    const sources = scenario === 'not_found' ? [] : [source('fixture', scenario === 'missing_price' ? terms : price + '\n' + terms)];
    const claims = scenario === 'not_found' ? [] : [claim('terms', 'fixture', terms, null)];
    if (scenario !== 'missing_price' && scenario !== 'not_found') claims.push(claim('price', 'fixture', price, '300.00'));
    if (scenario === 'conflicting_price') {
      const other = price.replace('300.00', '350.00');
      sources.push(source('fixture-other', other)); claims.push(claim('price-other', 'fixture-other', other, '350.00'));
    }
    return { mode: 'simulated', sources, proposed: { claims }, usage: { inputTokens: 500, outputTokens: 200, searchCalls: 1 } };
  };
}
/** Simulated language, not an evaluated model response. No strict report template is imposed on production. */
export async function simulatedSelectSynthesis(request: ResearchSynthesisRequest) {
  const uncertain = request.findings.some(f => f.status === 'unknown' || f.status === 'conflicting');
  return { mode: 'simulated', reply: { route: 'answer', understood: 'You want to know whether SELECT adds enough value.',
    answer: ['I would hold off on adding SELECT until you can name benefits you would actually use beyond your existing membership.',
      uncertain ? 'The simulated evidence leaves pricing missing or conflicting. Confirm the applicable fee and renewal terms before deciding.'
        : 'These simulated terms do not establish a current offer. Confirm the applicable fee, exclusions and renewal terms before deciding.'],
    question: 'Which benefits would change what you already do?', evidenceRefs: request.evidence.map(c => c.id) },
  usage: { inputTokens: 600, outputTokens: 150, searchCalls: 0 } };
}
