const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),P=require('./pairs.js');
const page=fs.readFileSync('pairs.html','utf8'),els={};
for(const [,id] of page.matchAll(/id="([^"]+)"/g))els[id]={value:'',textContent:'',innerHTML:'',disabled:false,attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},focus(){this.focused=true}};
const c=vm.createContext({document:{getElementById:id=>els[id]}});for(const [,code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(code,c);
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const click=id=>{assert(!els[id].disabled);els[id].events.click()};
const submit=(s,t)=>{els.start.value=s;els.goal.value=t;els.form.events.submit({preventDefault(){}})};
const names='ABC',letters=s=>s.map(p=>names[p]).join('');
const stackText=s=>[0,1,2].map(p=>names[p]+': '+(s.includes(p)?s.map((x,i)=>p===x?i+1:0).filter(Boolean).join(', ')+' (top first)':'empty')).join(' · ');
const state=(k,n)=>Array.from({length:n},(_,i)=>Math.floor(k/3**(n-1-i))%3);
let frames=0,comparisons=0;
for(let n=1;n<=3;n++)for(let i=0;i<3**n;i++)for(let j=0;j<3**n;j++){
 const s=state(i,n),t=state(j,n),k=P.compare(s,t);submit(letters(s),letters(t));comparisons++;
 eq(els.committed.textContent,letters(s)+' → '+letters(t));eq(Number(els.step.max),k.best);
 eq(els.targetPositions.textContent,stackText(t));eq(els.one.disabled,!k.disc);eq(els.two.disabled,!k.disc);
 for(const way of k.disc?[1,2]:[1]){
  if(k.disc)click(way===1?'one':'two');const path=P.frames(s,t,way);
  eq(Number(els.step.max),path.r.length);eq(Number(els.step.value),0);
  for(let f=0;f<path.f.length;f++){
   els.step.value=f;els.step.events.input();frames++;
   eq(els.positions.textContent,stackText(path.f[f]));eq(els.next.disabled,f===path.r.length);eq(els.prev.disabled,f===0);eq(els.current.textContent,'Frame '+f+' of '+path.r.length);
  }
  if(path.r.length){click('prev');eq(Number(els.step.value),path.r.length-1);click('next');eq(Number(els.step.value),path.r.length);click('restart');eq(Number(els.step.value),0)}
 }
}
click('indirect');eq(els.step.max,5);click('one');eq(els.step.max,7);click('next');submit('ZZ','ABC');eq(els.committed.textContent,'BBA → AAB');eq(els.step.value,1);
click('swap');eq(els.committed.textContent,'AAB → BBA');eq(els.step.max,5);
click('tie');eq(els.step.max,3);click('two');eq(els.step.max,3);click('direct');eq(els.step.max,15);
submit('AAAAAAAAA','CCCCCCCCC');eq(els.step.max,511);els.step.value=511;els.step.events.input();eq(els.positions.textContent,els.targetPositions.textContent);
console.log({checks,comparisons,frames});
