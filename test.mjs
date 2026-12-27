import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './weights.js';
import {gcd, simplify, parse, equations, features, scores, diagnose, baseline} from './model.mjs';
const model=globalThis.FRACTION_MODEL;
for(const [value,parsed] of [['7/12',[7,12]], [' 14 / 24 ',[14,24]], ['3',[3,1]], ['0/1',[0,1]], ['1/0',null], ['5.5',null], ['a/b',null], ['-3/5',null], ['<b>1/2',null], ['12345/2',null]]) assert.deepEqual(parse(value),parsed);
const problem=[1,3,1,4];
[ [[2,7],'hint',0], [[3,7],'hint',0], [[2,5],'uncertain',undefined], [[14,24],'correct',undefined], [[2,12],'hint',1],[[5,12],'hint',2],
  // 4/12 equals 1/3, the first addend: the same value is both the left-only shortcut and a copied addend,
  // so the evidence is genuinely ambiguous and the app abstains
  [[4,12],'uncertain',undefined] ].forEach(([answer,kind,label])=>{
  const d=diagnose(problem,answer,model);assert.equal(d.kind,kind);assert.equal(d.label,label);
});
assert.equal(baseline(problem,[3,7]),-1);
assert.match(diagnose([1,4,1,2],[2,4],model).reason,/started with|more than one/);
assert.match(diagnose([1,2,1,3],[1,2],model).reason,/started with/);
assert.equal(diagnose([1,2,1,3],[1,2],model).kind,'uncertain');
assert.equal(diagnose([1,2,1,3],[2,12],model,12).kind,'hint');
assert.equal(diagnose([1,2,1,3],[2,12],model,12).label,1);
assert.equal(diagnose([1,2,1,3],[2,12],model).kind,'uncertain');
assert.equal(diagnose([1,2,1,3],[6,12],model,12).kind,'uncertain');
let eqCount=0;
for(let b=2;b<=15;b++)for(let d=2;d<=15;d++)for(let a=1;a<b;a++)for(let c=1;c<d;c++){
 const p=[a,b,c,d], e=equations(p), [n,v]=simplify(e.correct);
 assert.equal(gcd(n,v),1);
 assert.equal(e.common%b,0);
 assert.equal(e.common%d,0);
 assert.equal(n*b*d,v*(a*d+c*b));
 assert.equal(diagnose(p,[n*2,v*2],model).kind,'correct');
 assert.ok(Math.abs(scores(model.weights,features(p,[n,v])).reduce((a,b)=>a+b,0)-1)<1e-12);
 eqCount++;
}
const metric=JSON.parse(readFileSync(new URL('./metrics.json',import.meta.url)));
assert.equal(metric.test.all.n,1944);assert.equal(metric.test.all.correct,1415);assert.equal(metric.test.all.wrong,6);assert.equal(metric.test.all.abstained,523);
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
assert.ok(html.includes('1,415 correct targeted hints'));
assert.ok(!/<(script|link)\b[^>]*(src|href)=/i.test(html));
console.log(`Passed ${eqCount.toLocaleString('en-US')} exact-fraction cases, parser and diagnosis regressions, score normalization, and report checks.`);
const {commonDenominator}=await import('./model.mjs');
for(const [raw,kind] of [['12','least'],['24','common'],['00012','invalid'],['6','not-common'],['0','invalid'],['-12','invalid'],['2.4','invalid'],['1/2','invalid'],[' 012 ','least'],['9996','common']]){
  assert.equal(commonDenominator(raw,3,4).kind,kind,raw);
}
console.log('Passed 10 common-denominator boundary cases.');
for (const p of [[1,3,1,4],[1,4,1,2],[1,2,2,3],[2,5,3,4]]) {
  const {correct}=equations(p);
  assert.deepEqual(parse(correct.join('/')),correct);
  assert.equal(diagnose(p,correct,null).kind,'correct');
}
// one exact candidate match is named without asking the model, unless it is also an addend
assert.equal(diagnose([1,3,1,4],[5,12],model,12).kind,'hint');
assert.equal(diagnose([1,3,1,4],[5,12],model,12).label,2);
assert.equal(diagnose([1,3,1,4],[5,12],model,12).pattern.name,'Resizing only the first numerator');
// when the denominator is one fraction's own denominator, that fraction needs no rescaling,
// so its "mistake" candidate does not exist and cannot be named
// 1/4 already has denominator 4, so only the right-hand "rescale" mistake disappears
assert.equal(equations([1,2,1,4],4).candidates[3],null);
assert.equal(equations([1,2,1,4],4).candidates[2]!==null,true);
// and mirrored: 1/4 is the first fraction here, so the left-hand one disappears
assert.equal(equations([1,4,1,2],4).candidates[2],null);
assert.equal(equations([1,4,1,2],4).candidates[3]!==null,true);
assert.equal(equations([1,2,1,4],8).candidates[2]!==null,true);
// a zero denominator never reaches the arithmetic
assert.equal(parse('0/0'),null);
assert.equal(parse('1/0000'),null);
console.log('Passed: exact-match precedence, denominator-specific candidates and zero-denominator rejection.');
