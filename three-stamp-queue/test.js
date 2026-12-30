const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const m=require('./model.js');let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const catalan=[1,1,2,5,14,42,132,429,1430,4862];
for(let n=1;n<=10;n++)eq([...m.outcomes(Array(n).fill([0,1])).values()].reduce((a,b)=>a+b),catalan[n-1]);
const counts=[1,1,2,19,4,0];
for(let i=0;i<m.cards.length;i++)eq(m.outcomes(m.cards[i].q).get(m.key(m.cards[i].goal))||0,counts[i]);
for(let c of m.cards){
 const visit=q=>{
   const result=m.outcomes(q);
   for(let i=0;i<q.length-1;i++){
     let next=q.slice(0,i).concat([m.merge(q[i],q[i+1])],q.slice(i+2));
     for(let k of m.outcomes(next).keys()){eq(result.has(k),true)}
     visit(next);
   }
 };visit(c.q);
}
let model=checks;
let focus=null;
class E{constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.attributes={};this.hidden=false;this.textContent='';this.className='';this.disabled=false}
setAttribute(k,v){this.attributes[k]=v}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}addEventListener(k,f){this.handlers[k]=f}click(){if(!this.disabled)this.handlers.click?.()}querySelectorAll(s){return this.children.filter(x=>x.tag===s)}focus(){focus=this}}
let ids='cases objective queue status undo reset check impossible hint history mapBtn map total outcomes'.split(' '),els=Object.fromEntries(ids.map(k=>[k,new E()]));
const document={getElementById:id=>{assert.ok(els[id],id);return els[id]},createElement:t=>new E(t)};
const html=fs.readFileSync(__dirname+'/play.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);eq(scripts.length,2);
vm.runInNewContext(scripts.join('\n'),{document,console});
function mergeButtons(){return els.queue.querySelectorAll('button')}
for(let i=0;i<m.cards.length;i++){
 els.cases.children[i].click();els.reset.click();
 eq(els.objective.textContent,'Deliver: '+m.label(m.cards[i].goal));eq(mergeButtons().length,m.cards[i].q.length-1);
 els.impossible.click();eq(els.hint.textContent.startsWith('Correct'),counts[i]===0);
 els.check.click();eq(els.hint.textContent.startsWith('Yes'),counts[i]>0);
 els.mapBtn.click();eq(els.map.hidden,false);eq(els.outcomes.children.length,m.outcomes(m.cards[i].q).size);
 els.mapBtn.click();eq(els.map.hidden,true);
 let q=m.cards[i].q.slice();
 while(q.length>1){
    let j=0;if(counts[i])j=q.slice(0,-1).findIndex((_,k)=>m.outcomes(q.slice(0,k).concat([m.merge(q[k],q[k+1])],q.slice(k+2))).has(m.key(m.cards[i].goal)));
    assert.ok(j>=0);let bs=mergeButtons(),next=q.slice(0,j).concat([m.merge(q[j],q[j+1])],q.slice(j+2));
    eq(bs[j].textContent,'Merge → '+m.label(next[j]));bs[j].click();q=next;
    eq(mergeButtons().length,q.length-1);eq(focus,q.length>1?mergeButtons()[Math.min(j,q.length-2)]:els.undo);
 }
 eq(els.status.textContent.startsWith('Delivered'),counts[i]>0);
 for(let j=1;j<m.cards[i].q.length;j++)els.undo.click();
 eq(mergeButtons().length,m.cards[i].q.length-1);eq(els.undo.disabled,true);eq(els.history.children.length,0);
}
els.cases.children[0].click();mergeButtons()[0].click();els.cases.children[1].click();els.cases.children[0].click();eq(mergeButtons().length,1);els.reset.click();eq(mergeButtons().length,2);
console.log({model,ui:checks-model,total:checks});
