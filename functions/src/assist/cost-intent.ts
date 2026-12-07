/** Narrow explicit operation selection, not a recommendation or evidence of ownership.
 * Negated alternatives cannot select an operation; ambiguous alternatives withhold arithmetic.
 */
export function explicitCostIntent(question: string): 'add' | 'replace' | null {
  const verbs = '(?:add|adding|replace|replacing|switch|switching)';
  const negated = new RegExp('\\b(?:not|never|without|don[’\']t|do not|rather than|instead of)(?:\\s+(?:want|plan|intend))?(?:\\s+to)?\\s+' + verbs + '\\b', 'gi');
  const affirmative = question.replace(negated, ' ');
  const add = /\b(?:add|adding)\b/i.test(affirmative);
  const replace = /\b(?:replace|replacing|switch|switching)\b/i.test(affirmative);
  return add === replace ? null : add ? 'add' : 'replace';
}
