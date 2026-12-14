// Synthetic scripted journeys; not real-model answers or current public offers.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{executeCostTool}=require('../../functions/lib/assist/native-companion');
const base=(answer,question=null)=>({route:'answer',intent:'recommend',understood:'Thinking through your question.',answer,question,points:[],recommendation:{verdict:null,depends_on:[]},to_check:[],follow_ups:[],removed:0});
export const examples=[
 {id:'electricity',label:'Why did my power bill go up?',question:'My electricity bill went up. What should I check?',context:'',pasted:''},
 {id:'internet',label:'Am I paying too much for internet?',question:'Compare Cable at $70 a month versus Fiber at $90 a month.',context:'',pasted:''},
 {id:'membership',label:'Is another membership worth it?',question:'I have FoundersCard Elite at $595 a year. Should I add SELECT or replace my membership?',context:'',pasted:''}
];
const comparison=amount=>executeCostTool({mode:'compare',baseline:{name:'Cable',amount:70,per:'month',quote:'Cable at $70 a month',source:'question'},candidate:{name:'Fiber',amount,per:'month',quote:`Fiber at $${amount} a month`,source:'question'}},{question:`Compare Cable at $70 a month versus Fiber at $${amount} a month.`,context:'',pasted:''}).comparison;
export const replies={
 electricity:base(['Check how much electricity you used before assuming your rate went up. Compare the usage and billing days on both bills; the total alone cannot explain the increase.'],'Did the amount of electricity you used increase?'),
 electricityUnsure:base(['Start with the usage and billing days on the two bills. If you can find the kWh line on each one, that will help separate higher usage from higher charges.']),
 electricityReply:base(['If usage stayed the same, compare the unit rate, fixed charges and billing days next. I would check those bill lines before changing plans.'],'Do the bills cover the same number of days?'),
 internet:{...base(['I would keep Cable unless Fiber solves a problem that matters to you. The price difference alone does not tell us whether its reliability or speed is worth it.'],'What would Fiber improve for you?'),comparison:comparison(90)},
 internetReply:{...base(['That lower Fiber quote narrows the cost difference. I would still compare the service you actually need before switching.'],'What would Fiber improve for you?'),comparison:comparison(80)},
 membership:base(['Adding a membership and replacing one have different costs and trade-offs. I would clarify that first so we do not count replacement savings for something you plan to keep.'],'Would you keep both, or replace FoundersCard?'),
 membershipReply:{...base(['Keeping both means SELECT’s entire fee would be additional. I would hold off until benefits you would actually use justify that extra cost.'],'Which benefit would you use beyond your existing membership?'),to_check:['Your stated locked rate is retained. SELECT pricing, benefit overlap and personal eligibility have not been researched.']}
};
