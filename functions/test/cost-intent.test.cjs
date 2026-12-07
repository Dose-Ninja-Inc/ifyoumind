const test=require('node:test'),assert=require('node:assert/strict');
const {explicitCostIntent:mode}=require('../lib/assist/cost-intent');
for(const [question,expected] of [
 ['Add SELECT, not replace FoundersCard Elite?','add'],
 ['Add Fiber as backup without replacing Cable?','add'],
 ['Replace my electricity plan rather than adding another bill?','replace'],
 ['Do not add another service; switch providers instead.','replace'],
 ['Compare property tax changes.',null],
 ['Should I add a second home or replace my current home in another city?',null],
 ['Do not replace my plan.',null],
 ["I don’t want to replace Cable; should I add Fiber?",'add'],
 ['Should I replace my plan?','replace'],
]) test(question,()=>assert.equal(mode(question),expected));
test('unhandled natural negation never authorizes replacement',()=>assert.equal(mode('I have no intention of replacing my existing membership.'),null));
const {resolveCostIntent:resolve,COST_INTENT_QUESTION:asked}=require('../lib/assist/cost-intent');
const prior=[{question:'Should I add a backup or replace my service?',understood:'Options',asked,replying:true}];
test('short clarification is bound to the question being answered',()=>{
 assert.equal(resolve("I'd keep both.",prior),'add');
 assert.equal(resolve("I'd keep both.",[]),null);
 assert.equal(resolve("I'd keep both.",[{...prior[0],replying:false}]),null);
 assert.equal(resolve('I am undecided.',prior),null);
 assert.equal(resolve('Maybe replace it.',prior),null);
 assert.equal(resolve("I wouldn’t replace it.",prior),null);
 assert.equal(resolve('I have no intention of replacing it.',prior),null);
});
test('clarified intent continues but later ambiguity supersedes it',()=>{
 const h=[{...prior[0],replying:false},{question:"I'd keep both.",understood:'Keep both'}];
 assert.equal(resolve('What about ongoing costs?',h),'add');
 assert.equal(resolve('Actually, should I add or replace?',h),null);
 assert.equal(resolve('I have no intention of replacing it.',h),null);
 assert.equal(resolve('Replace the existing one.',h),'replace');
});
