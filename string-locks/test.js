'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),m=require('./model');let mc=0,uc=0;
const eq=(a,b,ui=false)=>{assert.equal(JSON.stringify(a),JSON.stringify(b));ui?uc++:mc++}
const fixtures=JSON.parse(fs.readFileSync('fixtures.json'));const independent=new Map(fixtures.map(([p,q,r])=>[p.join(',')+':'+q,r]));
for(let [p,q,r] of fixtures){
 eq(m.spectrum(p,q),r);
 eq(m.spectrum(p.map(v=>24-v),24-q),r);
 for(let h=1;h<=24;h++)eq(m.spectrum(p,q).includes(h),r.includes(h))
}
const counts=m.cards.map(c=>{
 let match=[];for(let [p,q,r]of fixtures)if(p.length===c.k&&p.every(v=>c.pins.includes(v))&&c.plucks.includes(q)&&r.join(',')===c.target.join(','))match.push({pins:p,pluck:q});
 const rows=m.solve(c).get(m.key(c.target))||[];let sort=a=>a.map(v=>v.pins.join(',')+':'+v.pluck).sort();
 eq(sort(rows),sort(match));return rows.length
});
eq(counts,[1,1,4,20,0]);
class E{
 constructor(){this.children=[];this.attrs={};this.events={};this.value='';this.textContent='';this.disabled=false;this.hidden=false}
 append(...x){this.children.push(...x)}
 replaceChildren(...x){this.children=x}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,f){this.events[k]=f}
 fire(k){if(!this.disabled)this.events[k]()}
}
const html=fs.readFileSync('play.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(a=>a[1]),els=Object.fromEntries(ids.map(id=>[id,new E()]));
let ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new E(),createElementNS:()=>new E()}});
for(let [,script]of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
for(let i=0;i<m.cards.length;i++){
 const c=m.cards[i];els.card.value=String(i);els.card.fire('change');eq(els.check.disabled,true,true);eq(els.answers.hidden,true,true);
 let n=0;
 for(let p of m.choose(c.pins,c.k))for(let q of c.plucks){
  els.reset.fire('click');
  for(let v of p)els.touches.children[c.pins.indexOf(v)].fire('click');
  els.plucks.children[c.plucks.indexOf(q)].fire('click');
  let expected=independent.get(p.join(',')+':'+q);eq(els.check.disabled,false,true);
  eq(els.markers.children.length,c.k+1,true);
  for(let h=1;h<=24;h++){
   const active=expected.includes(h),goal=c.target.includes(h);
   eq(els.actual.children[h-1].children[1].textContent,active?'✓':'–',true);
   eq(els.target.children[h-1].children[1].textContent,goal?'✓':'–',true);
   eq(els.actual.children[h-1].className,'bin'+(active?(goal?' on':' extra'):(goal?' missing':'')),true)
  }
  els.check.fire('click');let correct=expected.join(',')===c.target.join(',');if(correct)n++;
  eq(els.feedback.textContent.startsWith('Receipt matched!'),correct,true);
  // Selected touch can always be deselected, at which point prediction is incomplete.
  els.touches.children[c.pins.indexOf(p[0])].fire('click');eq(els.check.disabled,true,true);
  eq(els.actual.children[0].children[1].textContent,'?',true)
 }
 eq(n,counts[i],true);
 els.impossible.fire('click');eq(els.feedback.textContent.startsWith('Correct.'),!counts[i],true);
 els.reveal.fire('click');eq(els.answers.hidden,false,true);eq(els.solutions.children.length,counts[i],true);
}
const r={fixtures:fixtures.length,partialDecisions:fixtures.length*24,counts,modelChecks:mc,uiChecks:uc};fs.writeFileSync('check.json',JSON.stringify(r,null,2)+'\n');console.log(r)
