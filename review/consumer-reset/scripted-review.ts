import type { AssistResult, CompanionView, Inputs, PreviewExample, Turn, ResearchReply } from '../../src/app/assist/assist.service';

interface Scenario { id: string; question: string; verdict: string; explanation: string; limit: string; clarification: string; reply: string; follow: string; followLimit?: string }

export const scenarios: Scenario[] = [
  { id:'coworking', question:'What is the best coworking company?', verdict:'Start with the type of coworking you need, not a universal winner.',
    explanation:'WeWork, Regus / Spaces, and Industrious are plausible starting points. Compare how often you will use a desk, whether you travel, and whether you need a private office.',
    limit:'I have not verified current locations, membership terms or prices.', clarification:'Do you mainly need one city, or access while traveling?', reply:'I travel frequently.',
    follow:'For frequent travel, prioritize the membership network and guest access. Compare the locations you actually visit before committing.', followLimit:'Network coverage and access rules still need verification.' },
  { id:'internet', question:'Should I replace Spectrum with Starlink or keep both?', verdict:'If uninterrupted work matters, test Starlink as backup before replacing Spectrum.',
    explanation:'Keeping both costs more, but a separate connection can help when one service fails. Replacement saves one fee but removes that redundancy.',
    limit:'Your local service quality, equipment fees and monthly prices are not verified.', clarification:'Is lower cost or reliable backup more important?', reply:'Reliable backup for work.',
    follow:'Keep Spectrum while testing Starlink during the times you work. Decide whether the backup is worth the extra recurring cost after observing actual outages.' },
  { id:'membership', question:'Is SELECT worth adding if I already have FoundersCard Elite at $595 annually?', verdict:'Keep your existing Elite rate in the comparison; add SELECT only if its incremental benefits justify its extra fee.',
    explanation:'The $595 is what you already pay, not a new cost of adding SELECT. Compare benefits you would actually use rather than advertised totals.',
    limit:'Current SELECT fees, eligibility, benefits and overlap are not verified.', clarification:'Which benefits would you realistically use most?', reply:'Travel and dining.',
    follow:'Focus on travel and dining benefits not already available through Elite. Without verified fees and applicable terms, I would not assume those benefits pay for a second membership.' },
  { id:'laptop', question:'Should I upgrade my MacBook Air M2?', verdict:'Keep your M2 unless it is holding you back in a concrete way.',
    explanation:'An upgrade is useful when it solves a real memory, build-time, battery or compatibility limitation; otherwise it creates an expense without much practical improvement.',
    limit:'Current product prices and performance benchmarks are not verified.', clarification:'What is slowing you down now?', reply:'Actually, builds take a long time.',
    follow:'Measure build times and memory pressure in your normal workload. If they are consistently limiting your work, an upgrade may be worthwhile; compare a relevant benchmark before buying.' },
  { id:'housing', question:'Should I rent or buy a home?', verdict:'Renting can make sense if you need flexibility; buying merits consideration when you can comfortably carry the full long-term cost.',
    explanation:'Compare rent against all ownership costs, not just a mortgage payment, and factor in how long you intend to stay.',
    limit:'No local prices, financing terms or personalized affordability assessment are verified.', clarification:'How long do you expect to live there?', reply:'About two years.',
    follow:'With a short expected stay, renting is worth prioritizing because moving and transaction costs may make ownership less attractive. Compare actual quotes and your circumstances before deciding.' },
  { id:'city', question:'Which city is more affordable to live in?', verdict:'Start with your largest recurring expenses rather than a generic cost-of-living rank.',
    explanation:'Housing, transportation, taxes and utilities often matter differently depending on where you live and work.',
    limit:'No city-specific costs, tax rates or current availability are verified.', clarification:'Which two cities are you considering?', reply:'Birmingham and Los Angeles.',
    follow:'Compare housing for the neighborhoods you would actually live in, then transportation and taxes on the same income. I cannot give a reliable dollar difference without comparable current data.' },
  { id:'unseen', question:'Should I take a ceramics class or spend the evenings at home?', verdict:'Try a single class if it fits your energy and you can change your mind easily.',
    explanation:'A regular class offers structure and a creative outlet; staying home gives you flexibility and rest.',
    limit:'Class fees, cancellation terms and your available time are not established.', clarification:'Do you want more social time or more rest?', reply:'More rest right now.',
    follow:'Protect your evenings for now. If you still want to explore ceramics later, a one-off class is a lower-commitment experiment.' },
  { id:'calculator', question:'Cable is $70/month and fiber is $90/month. What is the annual difference?', verdict:'Fiber costs $240 more per year at those stated prices.',
    explanation:'This is a comparison of the two recurring prices you gave; it excludes equipment and other charges.',
    limit:'Only your supplied prices are used; current offers are not verified.', clarification:'Do these monthly prices include equipment?', reply:'Actually, fiber is $80/month.',
    follow:'With fiber corrected to $80/month, the annual difference is $120. Cable stays at $70/month.' },
];
function reply(s: Scenario, next = false): CompanionView {
  const verdict = next ? s.follow : s.verdict;
  const limit = next ? s.followLimit ?? s.limit : s.limit;
  const view: CompanionView = {
    route:'answer', intent:'recommend', understood: next ? 'Your follow-up' : s.question, answer:next ? [] : [s.explanation],
    points:[], recommendation:{verdict, depends_on:[]}, to_check:[limit], question:next ? null : s.clarification, follow_ups:[], removed:0,
  };
  if (s.id === 'membership') {
    view.points = [{kind:'cost',title:'Your existing rate',detail:'Keep the personal rate separate from any public offer.',for_you:null,basis:'your_words',quote:'$595 annually',verify:false}];
  }
  // Exact historical calculator smoke values; not a live-model or new calculator result.
  if (s.id === 'calculator') {
    const other = next ? 80 : 90;
    view.comparison = {
      options:[{id:'a',name:'Cable',quote:'Cable is $70/month',source:'question'},{id:'b',name:'Fiber',quote:next?'fiber is $80/month':'fiber is $90/month',source:'question'}],
      current:'a',table:[{criterion:{id:'cost',name:'Cost',kind:'cost',better:'lower'},cells:{
        a:{status:'value',value:70,unit:'USD',per:'month',origin:'yours'}, b:{status:'value',value:other,unit:'USD',per:'month',origin:'yours'},
      }}], conclusion:[],
    };
  }
  return view;
}
const normalize = (text:string) => text.trim().toLowerCase();
const unsupported = (): AssistResult => ({ state:'ok', preview:'simulated', answer:{
  route:'not_a_question', intent:'clarify', understood:'Question outside this review',
  answer:[], points:[], recommendation:{verdict:null,depends_on:[]},to_check:[],question:null,follow_ups:[],removed:0,
  refusal:'This local review has scripted conversations only. No AI or research was called. Try a listed example or an exact acceptance question.',
}});
export class ScriptedReviewService {
  readonly researchEnabled = false;
  async examples(): Promise<PreviewExample[]> { return scenarios.map(s=>({ id:s.id, question:s.question, context:'', pasted:'' })); }
  async start(inputs:Inputs): Promise<AssistResult> {
    const s = scenarios.find(s=>normalize(s.question)===normalize(inputs.question));
    return s ? {state:'ok',preview:'simulated',answer:reply(s)} : unsupported();
  }
  async followUp(inputs:Inputs, history:Turn[]): Promise<AssistResult> {
    const s = scenarios.find(s=>normalize(s.question)===normalize(history[0]?.question ?? ''));
    if (!s || !history.at(-1)?.replying || history.at(-1)?.asked !== s.clarification) return unsupported();
    if (normalize(inputs.question)===normalize(s.reply)) return {state:'ok',preview:'simulated',answer:reply(s,true)};
    if (normalize(inputs.question)==='i don’t know.') return {state:'ok',preview:'simulated',answer:{...reply(s,true),recommendation:{verdict:'That is okay. Keep this as an open question, and compare the options using what you already know.',depends_on:[]}}};
    return unsupported();
  }
  async research(): Promise<ResearchReply> { throw new Error('Research is disabled in the review'); }
}
