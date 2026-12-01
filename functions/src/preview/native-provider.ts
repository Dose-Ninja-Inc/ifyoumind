/** Handwritten local protocol fixtures, not model reasoning or evidence of intelligent selection.
 * The actual driver executes tool calls and validates all output. No key or network transport exists here.
 */
import { Inputs } from '../assist/decision-assistant';
import { NativeProvider, NativeTurn, cleanNativeHistory, runNativeCompanion } from '../assist/native-companion';

export const NATIVE_EXAMPLES = [
  { id: 'native-memberships', question: 'Is SELECT worth adding if I already have FoundersCard Elite?', context: 'I have FoundersCard Elite at a grandfathered rate of $595 a year.', pasted: '' },
  { id: 'native-macbook', question: 'Should I upgrade my MacBook Air M2?', context: 'I use it for email and writing. It still feels fast.', pasted: '' },
  { id: 'native-cost', question: 'Compare Cable at $70 a month versus Fiber at $90 a month.', context: '', pasted: '' },
  { id: 'native-everyday', question: 'How can I make evenings feel less rushed?', context: 'I get home tired and keep trying to do everything.', pasted: '' },
];
const envelope = (output: unknown[]) => ({ status: 'completed', error: null, incomplete_details: null,
  usage: { input_tokens: 100, output_tokens: 100 }, output });
const message = (understood: string, answer: string[], question: string | null = null) => envelope([{ type: 'message', role: 'assistant', status: 'completed',
  content: [{ type: 'output_text', text: JSON.stringify({ route: 'answer', understood, answer, question }) }] }]);

/** Pattern matching is intentionally labelled simulated. It does not substitute for a later authorized model eval. */
export const nativePreviewProvider: NativeProvider = async body => {
  const items = body.input as { role?: string; content?: string; type?: string; output?: string }[];
  const state = JSON.parse(items[0].content!) as { QUESTION: string; CONTEXT: string; EARLIER: NativeTurn[] };
  const q = state.QUESTION, earlier = state.EARLIER.map(t => t.question).join(' ');
  const tool = items.find(i => i.type === 'function_call_output');
  if (tool) {
    const result = JSON.parse(tool.output!);
    return result.error ? message('A cost is missing or unsupported.', ['I cannot use those figures as stated.'], 'What are the two quoted recurring costs?')
      : message('Comparing the recurring costs you supplied.', ['{{cost:0}}', 'That is a cost comparison, not proof that the cheaper option is better. Reliability and the features you actually use could justify paying more.']);
  }
  if (/Cable.*\$70.*month/i.test(q) && /Fiber.*\$90.*month/i.test(q)
    || /Actually Fiber is \$80 a month/i.test(q) && /Cable.*\$70/i.test(earlier)) {
    const corrected = q.startsWith('Actually');
    const args = { mode: 'compare', baseline: { name: 'Cable', amount: 70, per: 'month', quote: 'Cable at $70 a month', source: 'question' },
      candidate: { name: 'Fiber', amount: corrected ? 80 : 90, per: 'month', quote: corrected ? 'Fiber is $80 a month' : 'Fiber at $90 a month', source: 'question' } };
    return envelope([{ type: 'function_call', call_id: 'local_cost', name: 'compare_stated_costs', arguments: JSON.stringify(args), status: 'completed' }]);
  }
  if (/SELECT|FoundersCard/i.test(q + earlier)) return message('You are weighing SELECT on top of the Elite membership you already have.',
    ['I would keep Elite as your baseline and avoid adding another membership until you can name a benefit you would actually use that Elite does not already cover. Overlapping benefits are not incremental value.',
      'I have not researched the current benefits or terms of either program. Your grandfathered rate matters, but it does not by itself prove that keeping Elite is worthwhile. Compare actual use, restrictions and the quoted additional fee.'], 'Which benefit would you use that your current membership does not cover?');
  if (/MacBook|video editing/i.test(q + earlier)) return /video editing/i.test(q)
    ? message('Your workload has changed from email and writing to video editing.', ['That changes my view: investigate an upgrade if editing delays are now a regular bottleneck. Test your actual projects and memory pressure first; a newer machine is useful only if it fixes the limitation.', 'I have not verified current models or specifications.'], 'What is slowing you down most: playback, exports, or running several apps?')
    : message('Your M2 still feels fast for email and writing.', ['I would keep it. A faster chip will probably do little for the work you described, while replacing a working laptop creates cost and disruption.', 'Reconsider when a specific limitation affects you regularly, such as memory pressure, battery life or display needs. I have not checked current models or specifications.']);
  if (/evening|rushed/i.test(q + earlier)) return message('You want evenings that feel manageable after a tiring day.',
    ['I would choose one essential task for tonight and deliberately let one optional task wait. Trying to fit everything in may be the thing making the evening feel unsuccessful.', 'Try a brief transition when you get home, then decide what genuinely needs doing. A calmer evening is a useful outcome, even if you finish less.']);
  return message('This is the local native-tool preview.', ['This simulated provider supports the milestone examples only. It demonstrates protocol and safeguards, not real-model reasoning.']);
};
export const simulatedNativeAnswer = (inputs: Inputs, history: unknown) => runNativeCompanion(inputs, cleanNativeHistory(history), nativePreviewProvider);
