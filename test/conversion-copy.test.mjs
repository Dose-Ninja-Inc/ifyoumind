// R2 conversion copy: source-level checks on the templates that sell the $79 Decision Report.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root=new URL('..',import.meta.url);
const read=(file)=>fs.readFileSync(new URL(file,root),'utf8');

const reportHtml=read('src/app/intelligence/market-report.component.html');
const reportTs=read('src/app/intelligence/market-report.component.ts');
const reportScss=read('src/app/intelligence/market-report-offers.component.scss');
const analysisHtml=read('src/app/intelligence/market-analysis.component.html');
const landingHtml=read('src/app/intelligence/public-landing.component.html');
const pricingHtml=read('src/app/intelligence/pricing.component.html');
const registerHtml=read('src/app/auth/register/register.component.html');
const liveBrief=read('functions/src/intelligence/market-intelligence.ts');
const analysisText=read('functions/src/intelligence/market-analysis.ts');

const PILL='Included in the $79 report';

test('report eyebrow: sample is labelled as the report, unpaid stays a brief',()=>{
  assert.match(reportHtml,/<p class="eyebrow">\{\{ reportLabel \}\}<\/p>/);
  assert.doesNotMatch(reportHtml,/<p class="eyebrow">Decision Brief<\/p>/,'eyebrow is no longer hard-coded');
  const getter=reportTs.slice(reportTs.indexOf('get reportLabel()'),reportTs.indexOf('get reportPurchased()'));
  assert.ok(getter.length>0,'reportLabel getter exists');
  const sample=getter.indexOf("if(this.sampleMode)return 'Decision Report · Sample';");
  const paid=getter.indexOf("if(this.reportPurchased)return 'Decision Report';");
  const brief=getter.indexOf("return 'Decision Brief';");
  assert.ok(sample>=0&&paid>sample&&brief>paid,'sample first, then purchased, then the unpaid brief');
});

test('sample marks every paid-only section with the "Included in the $79 report" pill',()=>{
  for(const heading of ['Action plan','Comparison takeaways','What could change the call','Evidence boundaries']){
    assert.ok(
      reportHtml.includes(`<p class="eyebrow">${heading} <span *ngIf="sampleMode" class="paid-pill">${PILL}</span></p>`),
      `${heading} carries the pill in sample mode`,
    );
  }
  assert.match(reportHtml,/<app-market-analysis[^>]*\[includedInReport\]="sampleMode"/);
  assert.ok(analysisHtml.includes(`<span *ngIf="includedInReport" class="paid-pill">${PILL}</span>`));
  // The public-report browser checks verify contrast on the rendered pill.
  assert.match(reportScss,/\.paid-pill\s*\{/);
});

test('unpaid brief shows what the $79 report adds, with the existing pricing CTA',()=>{
  assert.match(reportHtml,/<section \*ngIf="!reportPurchased" class="report-offer report-adds[^"]*"/);
  assert.ok(reportHtml.includes('What the $79 report adds'));
  for(const item of ['up to three other cities','plan-ready market analysis','An action plan','Comparison takeaways','What could change the call','PDF']){
    assert.ok(reportHtml.includes(item),`lists: ${item}`);
  }
  assert.ok(reportHtml.includes(`[routerLink]="['/pricing']" [queryParams]="{offer:'report',projectId:project?.id}">Get the $79 report</a>`));
});

test('sample offers a direct $79 CTA and keeps Start free as the secondary action',()=>{
  const cta='Get this report for your cities · $79';
  assert.equal(reportHtml.split(cta).length-1,1,'one contextual offer after the sample');
  assert.match(reportHtml,/<a [^>]*class="offer-primary">Get this report for your cities · \$79<\/a>\s*<a [^>]*class="offer-secondary">Start free<\/a>/);
});

test('metric cards hide the unit line when the value already shows it',()=>{
  assert.ok(reportHtml.includes('<small *ngIf="showUnit(metric.unit)">{{ metric.unit }}</small>'));
  assert.ok(reportTs.includes("return unit!=='USD'&&unit!=='%';"));
});

test('pricing publishes monthly plans while checkout remains eligibility-gated',()=>{
  const monthly=pricingHtml.indexOf('id="monthly-title"');
  const free=pricingHtml.indexOf('<h3>Free</h3>');
  const oneTime=pricingHtml.indexOf('One-time Decision Report</h3>');
  assert.ok(monthly>=0&&monthly<free&&free<oneTime);
  assert.match(pricingHtml,/<section class="offer-section monthly-offers" \[class\.unavailable\]="!showMonthlyPlans" aria-labelledby="monthly-title"/);
  // Rendered order: monthly plans lead only when this account can enrol; otherwise free and one-time lead.
  assert.match(pricingHtml,/\*ngTemplateOutlet="showMonthlyPlans \? monthlyOffers : payOnceOffers"[\s\S]*\*ngTemplateOutlet="showMonthlyPlans \? payOnceOffers : monthlyOffers"/);
  assert.match(pricingHtml,/Monthly enrollment is currently unavailable/);
  assert.match(pricingHtml,/\*ngIf="!showMonthlyPlans"[^>]*type="button"[^>]*disabled/);
  assert.match(pricingHtml,/\*ngIf="showMonthlyPlans && projectId"/);
  assert.match(pricingHtml,/Legacy Pro/);
  assert.doesNotMatch(pricingHtml,/Get Pro access|request\('pro'\)/);
  assert.match(landingHtml,/<app-site-footer/);
  assert.match(read('src/app/journey-navigation.component.ts'),/label: 'Pricing', href: '\/pricing'/);
  const marketHtml=read('src/app/intelligence/market-intelligence.component.html');
  assert.match(marketHtml,/routerLink="\/pricing" \[queryParams\]="\{projectId:project\?\.id\}">View report pricing/);
});

test('account pricing keeps Free and uses the server prices for report and legacy Pro',()=>{
  assert.ok(pricingHtml.includes('<p class="price">$0</p>'));
  assert.match(pricingHtml,/status\?\.pricing\?\.reportOneTimeUsd/);
  assert.match(pricingHtml,/status\?\.pricing\?\.proMonthlyUsd/);
});

test('population-change wording names the real ACS periods and the margin of error',()=>{
  for(const source of [liveBrief,analysisText]){
    assert.doesNotMatch(source,/2019 and 2024 ACS/);
    assert.match(source,/between the 2015–2019 and 2020–2024 ACS 5-year estimates/);
  }
  assert.doesNotMatch(liveBrief,/stronger 5-year population change/);
  assert.ok(liveBrief.includes('higher estimated 5-year population change (differences may be within the margin of error).'));
});

test('consumer homepage preserves the Business entry point and plan-ready offer',()=>{
  assert.doesNotMatch(landingHtml,/Miami or Tampa/);
  assert.doesNotMatch(landingHtml,/<span>Your own data<\/span>/);
  assert.match(landingHtml,/id="business"/);
  assert.match(landingHtml,/routerLink="\/sample-report"/);
  assert.match(read('src/app/intelligence/home-discovery-examples.ts'),/action: 'View the Full Sample Report'/);
  assert.match(landingHtml,/three comparison cities, a sourced market analysis and an action plan/);
  assert.match(pricingHtml,/up to three cities, sourced analysis and an action plan/);
  assert.match(reportHtml,/evidence boundaries/);
  assert.ok(landingHtml.indexOf('id="try"')<landingHtml.indexOf('id="business"'),'consumer discovery leads; Business remains available');
});

test('support email is visible text, plus the privacy link, in the shared footer on the homepage',()=>{
  assert.match(landingHtml,/<app-site-footer/);
  const footer=read('src/app/site-footer.component.html');
  assert.ok(footer.includes('<span class="mail">support&#64;ifyoumind.com</span>'),'email is visible text, escaped for the Angular template compiler');
  assert.ok(footer.includes('<a href="mailto:support&#64;ifyoumind.com">Contact support</a>'));
  assert.ok(footer.includes('<a href="/privacy-policy">Privacy</a>'));
});

test('register page says what happens next for email and Google sign-ups',()=>{
  assert.ok(registerHtml.includes('Next: verify your email, then start your free brief.'));
  assert.ok(registerHtml.includes('Google sign-ups skip the email check.'));
});

test('the homepage states its free, private promise and its limits, and keeps provenance explicit',()=>{
  const value = 'Free. No account needed. Nothing you type is saved or sent anywhere.';
  assert.ok(landingHtml.includes(value));
  // Truthful about what the non-AI decision page does not do.
  assert.ok(landingHtml.includes('ifYouMind won’t make the decision for you. It doesn’t look things up or give advice, and it doesn’t understand sentences; it asks simple questions instead.'));
  assert.equal((landingHtml.match(/<button type="submit">/g)||[]).length,1);
  assert.match(landingHtml,/\{\{ example\.label \}\}/);
  // The founder-authorized optional report summary is gated, consented and explicitly labeled.
  const optional=reportHtml.match(/<section \*ngIf="!sampleMode && project\?\.reportExplanationAvailable"[\s\S]*?<\/section>/)?.[0];
  assert.ok(optional);
  assert.match(optional,/Agree and explain my findings/);
  assert.match(optional,/AI-selected evidence summary/);
  assert.match(optional,/Local evidence summary/);
  assert.match(optional,/Your question, city names, identity, bills and documents are not sent/);
  for(const html of [reportHtml.replace(optional,''),landingHtml.replace(value,''),pricingHtml,registerHtml,analysisHtml]){
    assert.doesNotMatch(html,/\bAI\b|artificial intelligence|GPT/i);
  }
});
