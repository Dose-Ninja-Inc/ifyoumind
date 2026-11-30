// LOCAL PREVIEW ONLY (Firebase emulator, demo- project). A stand-in for the model so the founder-only experience can be
// used end to end without the OpenAI key: it "understands" only the evaluation's synthetic questions, replaying the
// hand-written correct frame for each, through the same envelope check and validator as a real reply. Any other
// question gets a frame the validator refuses, which the person sees as one clarifying question.
// It is loaded only by the emulator path in assist-callable.ts and never by a deployed function.
import { EVAL_SUITE } from '../assist/eval-suite';
import { Inputs, parseFrameResponse } from '../assist/decision-assistant';

/** The examples offered in the local preview: everyday decisions, one pasted-text case, and two that are routed. */
export const PREVIEW_EXAMPLE_IDS = ['b5-per-use-no-usage', 'b1-cancel', 'd04-mow-myself', 'u9-keep-or-sell-car', 'd06-pasted-free', 'b7-add-pack', 'c10-help-me-decide', 'b13-legal'];

// eslint-disable-next-line @typescript-eslint/no-require-imports
const gold = (): Record<string, unknown> => require('../../test/fixtures/assist-gold.cjs');

export function previewExamples() {
  return PREVIEW_EXAMPLE_IDS.map(id => EVAL_SUITE.find(c => c.id === id)!).map(c => ({ id: c.id, ...c.inputs }));
}

const envelope = (text: string) => ({ status: 'completed', error: null, incomplete_details: null, service_tier: 'default', usage: { input_tokens: 1, output_tokens: 1 },
  output: [{ type: 'message', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text }] }] });

export async function simulatedFrame(inputs: Inputs) {
  const same = (a: string, b: string) => a.trim() === b.trim();
  const c = EVAL_SUITE.find(x => same(x.inputs.question, inputs.question) && same(x.inputs.context, inputs.context) && same(x.inputs.pasted, inputs.pasted));
  const frame = c ? gold()[c.id] : undefined;
  return parseFrameResponse(envelope(JSON.stringify(frame ?? { not: 'understood' })), inputs);
}
