import { Turn, answering } from './companion';

/** Narrow explicit operation selection, not a recommendation or evidence of ownership.
 * Negated alternatives cannot select an operation; ambiguous alternatives withhold arithmetic.
 */
export function explicitCostIntent(question: string): 'add' | 'replace' | null {
  const verbs = '(?:add|adding|replace|replacing|switch|switching)';
  const negated = new RegExp('\\b(?:not|never|without|don[’\']t|do not|rather than|instead of)(?:\\s+(?:want|plan|intend))?(?:\\s+to)?\\s+' + verbs + '\\b', 'gi');
  const affirmative = question.replace(negated, ' ');
  // Unhandled negation is uncertainty, never permission to execute the mentioned operation.
  if (/\b(?:no|not|never|without|cannot|maybe|perhaps|might|unsure|undecided|uncertain|whether)\b|\b[a-z]+n[’']t\b/i.test(affirmative)) return null;
  const add = /\b(?:add|adding)\b/i.test(affirmative);
  const replace = /\b(?:replace|replacing|switch|switching)\b/i.test(affirmative);
  return add === replace ? null : add ? 'add' : 'replace';
}

export const COST_INTENT_QUESTION = 'Would you keep both, or would the new option replace the existing one?';
/** A bounded reply to our own operation question; no assistant prose becomes user evidence. */
function clarifiedReply(question: string, asked: string | undefined): 'add' | 'replace' | null {
  if (asked !== COST_INTENT_QUESTION) return null;
  const [answer, estimate] = question.split(/\.\s+(?=For the same stays and terms, my non-overlapping hotel savings\b)/i);
  if (estimate && !/^For the same stays and terms, my non-overlapping hotel savings (?:would be|are) \$\d{1,6}(?:\.\d{1,2})? a year[.!]?$/i.test(estimate)) return null;
  const reply = answer.toLowerCase().replace(/[’']/g, "'").replace(/[.!?]+$/g, '').trim();
  if (["i'd keep both", 'i would keep both', "i'll keep both", 'keep both', 'both'].includes(reply)) return 'add';
  if (['replace it', 'replace the existing one', "i'd replace it", 'i would replace it'].includes(reply)) return 'replace';
  return null;
}
export function resolveCostIntent(question: string, history: Turn[]): 'add' | 'replace' | null {
  const current = explicitCostIntent(question);
  const reply = clarifiedReply(question, answering(history));
  if (reply) return reply;
  // An unresolved answer, alternative, correction or negation cannot inherit an older intent.
  if (answering(history) === COST_INTENT_QUESTION) return current;
  if (current || /\b(?:add|adding|replace|replacing|switch|switching|no|not|never|maybe|perhaps|might|unsure|undecided|uncertain|whether|actually|instead|correction)\b/i.test(question)) return current;
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    const resolved = clarifiedReply(turn.question, history[i - 1]?.asked) ?? explicitCostIntent(turn.question);
    if (resolved) return resolved;
    if (turn.asked === COST_INTENT_QUESTION || /\b(?:add|adding|replace|replacing|switch|switching|no|not|never|maybe|perhaps|might|unsure|undecided|uncertain|whether|actually|instead|correction)\b/i.test(turn.question)) return null;
  }
  return null;
}
