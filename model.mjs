export const patterns = [
  {key:'stack', name:'Adding the denominators', hint:'The denominator names the size of one piece. Adding two amounts does not add their piece sizes. Rename both fractions with the same denominator first.'},
  {key:'neither', name:'Renaming without resizing the counts', hint:'When a denominator changes, multiply its numerator by the same factor. Try renaming both fractions before you add the counts.'},
  {key:'left', name:'Resizing only the first numerator', hint:'Check the second fraction. If you changed its denominator, did you scale its numerator by the same factor?'},
  {key:'right', name:'Resizing only the second numerator', hint:'Check the first fraction. If you changed its denominator, did you scale its numerator by the same factor?'},
  {key:'other',name:'No clear single pattern',hint:'Start with one common denominator. Rewrite each fraction separately, then add only the numerators.'}
];
export function gcd(a,b){return b ? gcd(b,a%b) : Math.abs(a)}
export const simplify = ([a,b]) => [a/gcd(a,b),b/gcd(a,b)];
const eq = (q,r) => !!q && !!r && q[0]*r[1]===q[1]*r[0];
const delta = (q,r) => !q || !r ? 1 : Math.abs(q[0]*r[1]-q[1]*r[0])/(q[1]*r[1]);
export function parse(raw){
  const m = raw.trim().match(/^(\d{1,4})\s*(?:\/\s*(\d{1,4}))?$/);
  if(!m) return null;
  const a = +m[1], b = +(m[2]??'1');
  return b ? [a,b] : null;
}
export function commonDenominator(raw,b,d){
  const trimmed=raw.trim();
  if(!/^\d{1,4}$/.test(trimmed)||Number(trimmed)===0) return {kind:'invalid'};
  const n=Number(trimmed), least=b*d/gcd(b,d);
  if(n%b!==0 || n%d!==0) return {kind:'not-common'};
  return {kind:n===least?'least':'common'};
}
export function equations([a,b,c,d], denominator){
  const least = b*d/gcd(b,d);
  // a learner may choose any common multiple; grade their mistake at the denominator they used
  const common = Number.isInteger(denominator) && denominator > 0 && denominator % b === 0 && denominator % d === 0 ? denominator : least;
  const x=a*(common/b), y=c*(common/d);
  // When the denominator is one fraction's own denominator, rescaling only that fraction is the
  // correct procedure, so its "mistake" candidate does not exist at that denominator.
  const leftOnly = common===b ? null : [x+c,common];
  const rightOnly = common===d ? null : [a+y,common];
  return {common,x,y,correct:[x+y,common], candidates:[[a+c,b+d],[a+c,common],leftOnly,rightOnly]};
}
export function features(p,r,denominator){
  const {candidates,common}=equations(p,denominator);
  return [1,...candidates.flatMap(q=>q?[Number(eq(r,q)),Math.exp(-common*delta(r,q)),Number(r[1]===q[1])]:[0,0,0])];
}
export function scores(weights, input){
  const raw=weights.map(row=>row.reduce((n,w,i)=>n+w*input[i],0)), top=Math.max(...raw);
  const exps=raw.map(x=>Math.exp(x-top)), z=exps.reduce((a,b)=>a+b,0);
  return exps.map(x=>x/z);
}
export function baseline(p,r){
  const {correct,candidates}=equations(p);
  if(eq(correct,r)) return -2;
  const same=candidates.map((q,i)=>eq(q,r)?i:-1).filter(i=>i>=0);
  return same.length===1 ? same[0] : -1;
}
export function nearest(p,r){
  const known=baseline(p,r);
  if(known!==-1)return known;
  const {candidates}=equations(p);
  if(candidates.filter(q=>eq(q,r)).length>1)return -1;
  const match=candidates.map((q,i)=>q[1]===r[1]&&Math.abs(q[0]-r[0])===1?i:-1).filter(i=>i>=0);
  return match.length===1?match[0]:-1;
}
export function diagnose(p,r,model,denominator){
  const [a,b,c,d]=p;
  const {correct,candidates}=equations(p,denominator);
  if(eq(correct,r)) return {kind:'correct'};
  const exact=candidates.map((q,i)=>eq(q,r)?i:-1).filter(i=>i>=0);
  if(exact.length>1) return {kind:'uncertain',reason:'Your answer fits more than one shortcut. Check both fraction rewrites.'};
  // repeating one of the starting fractions is not evidence of a scaling mistake
  if(eq(r,[a,b])||eq(r,[c,d])) return {kind:'uncertain',reason:'That is one of the fractions you started with. Add the two fractions before you check.'};
  // one exact candidate match decides it; the model is only needed when nothing matches exactly
  if(exact.length===1) return {kind:'hint',pattern:patterns[exact[0]],label:exact[0]};
  const score=scores(model.weights,features(p,r,denominator));
  const ranked=score.map((s,i)=>({s,i})).sort((a,b)=>b.s-a.s); const [first,next] = ranked;
  const pick=candidates[first.i];
  const supported=pick&&(eq(pick,r)||(r[1]===pick[1]&&Math.abs(r[0]-pick[0])===1));
  if(!supported || first.s<model.threshold || first.s-next.s<0.24) return {kind:'uncertain',reason:'There is not enough evidence to name one likely mistake.'};
  return {kind:'hint',pattern:patterns[first.i],label:first.i};
}
