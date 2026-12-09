/** Conservative reviewed Luna/Responses policy, checked 2026-12-03; not a price-config endpoint.
 * Search context 'low' is NOT a token cap. One built-in call allows at most two model passes.
 * Reserve two full published input windows at the higher cache-write rate plus all output and synthesis.
 * Any newly supported tool, model, tier or context policy requires requalification, not an optimistic estimate.
 */
export const LIVE_RESEARCH_COST = { model: 'gpt-6-luna', reviewedOn: '2026-12-03', maxToolCalls: 1,
  inputWindow: 922_000, inputMicroUsdPerMillion: 125_000, outputMicroUsdPerMillion: 500_000,
  searchMicroUsd: 10_000, retrievalOutputTokens: 2_000, synthesisInputTokens: 8_000, synthesisOutputTokens: 3_000,
  reservationMicroUsd: 250_000, maximumMicroUsd: 244_000 } as const;
export function researchCharge(inputTokens: number, outputTokens: number, searchCalls: number) {
  return Math.ceil(inputTokens / 8 + outputTokens / 2) + searchCalls * LIVE_RESEARCH_COST.searchMicroUsd;
}
