const exercises=[
  {p:[1,3,1,4], samples:[['2/7','Add tops and bottoms'],['3/7','Same shortcut + slip'],['2/5','Unclear answer'],['7/12','Correct answer']]},
  {p:[1,4,1,2], samples:[['2/4','Ambiguous shortcut'],['3/4','Correct answer'],['4/17','Unclear answer']]},
  {p:[1,2,2,3], samples:[['3/6','Skip resizing'],['5/6','Ambiguous shortcut'],['7/6','Correct answer']]},
  {p:[2,5,3,4], samples:[['17/20','Resize only the second'],['5/9','Add tops and bottoms'],['23/20','Correct answer']]}
];
const get=id=>document.getElementById(id);
const frac=(a,b)=>`<span class="fraction" aria-hidden="true"><span>${a}</span><span>${b}</span></span>`;
let index=0, chosenDen=null;
function render(i,focus=false){
  index=(i+exercises.length)%exercises.length;
  const {p:[a,b,c,d],samples}=exercises[index];
  get('level-name').textContent=`PRACTICE / ${String(index+1).padStart(2,'0')}`;
  get('steps').innerHTML=exercises.map((_,j)=>`<button type="button" aria-label="Problem ${j+1}"${j===index?' aria-current="true"':''}>${j+1}</button>`).join('');
  get('steps').querySelectorAll('button').forEach((el,j)=>el.addEventListener('click',()=>render(j,true)));
  get('question').innerHTML=`${frac(a,b)}<span aria-hidden="true">+</span>${frac(c,d)}<span aria-hidden="true">=</span><span aria-hidden="true" class="question-mark">?</span>`;
  get('question').setAttribute('role','img');get('question').setAttribute('aria-label',`${a} over ${b} plus ${c} over ${d} equals what?`);
  get('bars').innerHTML=`<div class="strips">${[[a,b],[c,d]].map(([n,den])=>`<div class="strip" role="img" aria-label="${n} of ${den} equal pieces filled"><strong aria-hidden="true">${n}/${den}</strong><div class="squares" aria-hidden="true">${Array.from({length:den},(_,j)=>`<span class="${j<n?'fill':''}"></span>`).join('')}</div></div>`).join('')}</div>`;
  get('samples').innerHTML=samples.map(([r,title])=>`<button type="button" data-value="${r}" title="${title}" aria-label="Try ${r}">${r}</button>`).join('');
  get('samples').querySelectorAll('button').forEach(el=>el.addEventListener('click',()=>{get('answer').value=el.dataset.value; check();get('answer').focus({preventScroll:true});if(!isVisible(get('feedback')))get('feedback').scrollIntoView({block:'nearest'});}));
  get('answer').value='';get('answer').removeAttribute('aria-invalid');
  get('worked').hidden=true;get('worked').textContent='';get('show-work').textContent='Show a worked solution';get('show-work').setAttribute('aria-expanded','false');
  ready();
  chosenDen=null; get('den-step').open=false; get('denominator').value=''; clearDen();
  if(focus)get('answer').focus({preventScroll:true});
}
function ready(){
  get('answer').removeAttribute('aria-invalid');
  const feedback=get('feedback');
  if(feedback.dataset.kind==='ready') return;
  feedback.dataset.kind='ready';
  feedback.innerHTML='<p class="eyebrow">READY WHEN YOU ARE</p><p>What do you get when you add the two fractions?</p>';
}
function clearDen(){
  chosenDen=null;
  get('denominator').removeAttribute('aria-invalid');
  const note=get('den-feedback'), text='Look for a positive multiple of both denominators.';
  if(note.textContent!==text) note.textContent=text;
}
get('answer').addEventListener('input',ready);
get('denominator').addEventListener('input',clearDen);
get('den-form').addEventListener('submit',ev=>{
  ev.preventDefault();
  const [,b,,d]=exercises[index].p, field=get('denominator');
  const {kind}=commonDenominator(field.value,b,d);
  const notes={invalid:'Enter a positive whole number of up to four digits.', 'not-common':`That number is not a multiple of both ${b} and ${d}.`, least:'That is the smallest common denominator. Rename each fraction before adding.', common:'That works. It is a common denominator, even though there is a smaller one.'};
  if(kind==='invalid') field.setAttribute('aria-invalid','true'); else field.removeAttribute('aria-invalid');
  chosenDen=(kind==='least'||kind==='common')?Number(field.value):null;
  // a hint shown at the old denominator is stale once the denominator changes
  if(kind==='least'||kind==='common') ready();
  get('den-feedback').textContent=notes[kind];
});
function isVisible(el){const r=el.getBoundingClientRect();return r.bottom<=innerHeight && r.top>=0}
function check(){
  const field=get('answer'),feedback=get('feedback');const r=parse(field.value);
  if(!r){field.setAttribute('aria-invalid','true');feedback.dataset.kind='invalid';feedback.innerHTML='<p class="eyebrow">CHECK YOUR FORMAT</p><p>Enter a whole number or a fraction such as 3/8. The denominator must be greater than zero.</p>';return;}
  field.removeAttribute('aria-invalid');
  const result=diagnose(exercises[index].p,r,globalThis.FRACTION_MODEL,chosenDen);feedback.dataset.kind=result.kind;
  if(result.kind==='correct') feedback.innerHTML='<p class="eyebrow">EXACT ARITHMETIC</p><h3>Correct.</h3><p>Your answer has the same value as the sum. You can go to the next problem.</p>';
  if(result.kind==='hint') feedback.innerHTML=`<p class="eyebrow">MODEL HINT · LIKELY PATTERN</p><h3>${result.pattern.name}</h3><p>${result.pattern.hint}</p>`;
  if(result.kind==='uncertain') feedback.innerHTML=`<p class="eyebrow">MODEL HELD BACK</p><h3>No clear single mistake</h3><p>${result.reason} Try rewriting both fractions using a common denominator.</p>`;
}
get('answer-form').addEventListener('submit',ev=>{ev.preventDefault();check()});
get('next').addEventListener('click',()=>render(index+1,true));
get('show-work').addEventListener('click',()=>{
  const p=exercises[index].p,[a,b,c,d]=p,{x,y,common}=equations(p),[n,den]=simplify([x+y,common]);
  const button=get('show-work'), panel=get('worked'), open=panel.hidden;
  panel.hidden=!open;button.setAttribute('aria-expanded',String(open));button.textContent=open?'Hide worked solution':'Show a worked solution';
  if(open){panel.innerHTML=`<p><strong>1. Find a shared denominator:</strong> ${common} is a multiple of ${b} and ${d}.</p><p><strong>2. Rename each fraction:</strong> ${a}/${b} = ${x}/${common}, and ${c}/${d} = ${y}/${common}.</p><p><strong>3. Add the counts:</strong> (${x} + ${y})/${common} = ${x+y}/${common}${den!==common?` = ${den===1?n:`${n}/${den}`}`:''}.</p>`; if(!isVisible(panel))panel.scrollIntoView({block:'nearest'});}
});
render(0);
