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
