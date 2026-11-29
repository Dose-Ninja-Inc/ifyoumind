// Runs the decision-assistant prototype end to end on the fixture scenarios with a SIMULATED provider reply.
// Usage: npm run build && node scripts/assist-demo.cjs [out.json]. Makes no network request.
const fs = require('node:fs');
const A = require('../lib/assist/decision-assistant');
const S = require('../test/fixtures/assist-scenarios.cjs');

(async () => {
  const runs = [];
  for (const key of ['membership', 'connectivity', 'unexpected', 'unsupported']) {
    const s = S[key];
    const simulated = async () => Response.json(S.envelope(s.frame));   // stands in for the OpenAI Responses API
    const first = await A.requestFrame(s.inputs, 'simulated', simulated);
    const steps = [{ analysis: A.analyze(first) }];
    const answers = [];
    for (const [i, answer] of (s.answers || []).entries()) {
      answers.push(answer);
      steps.push({ answerText: s.answerText[i], analysis: A.analyze(first, answers) });
    }
    runs.push({ key, title: s.title, inputs: s.inputs, frame: first.frame, dropped: first.dropped, usage: first.usage, steps });
  }
  const out = process.argv[2];
  if (out) fs.writeFileSync(out, JSON.stringify(runs, null, 1));
  for (const r of runs) {
    console.log(`\n=== ${r.title}\nQ: ${r.inputs.question}${r.inputs.context ? `\nContext: ${r.inputs.context}` : ''}`);
    console.log(`Understood (simulated model): ${r.frame.kind}${r.frame.current ? `, already has "${r.frame.options.find(o => o.id === r.frame.current).name}"` : ''}`);
    for (const st of r.steps) {
      if (st.answerText) console.log(`  You: ${st.answerText}`);
      const a = st.analysis;
      if (a.unsupported) { console.log(`  ifYouMind: ${a.unsupported}`); continue; }
      if (a.clarification) console.log(`  ifYouMind asks: ${a.clarification.question} (${a.clarification.why})`);
      for (const c of a.conclusion) console.log(`  • ${c}`);
      for (const u of a.uncertain) console.log(`  ? ${u}`);
    }
  }
})();
