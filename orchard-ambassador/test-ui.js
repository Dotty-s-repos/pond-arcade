const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('./model.js'),oracle=require('./oracle.json');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const ids=[...fs.readFileSync('template.html','utf8').matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
eq(new Set(ids).size,ids.length);
let focus=null;
class Element{
 constructor(id){this.id=id;this.events={};this.attrs={};this.style={};this.disabled=false;this.value='';this.innerHTML='';this.textContent=''}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.events[k]=f}
 focus(){if(this.disabled)throw Error('Focus disabled: '+this.id);focus=this.id}
}
const e=Object.fromEntries(ids.map(id=>[id,new Element(id)]));
vm.runInNewContext(fs.readFileSync('ui.js','utf8'),{Orchard:M,document:{getElementById:id=>{if(!e[id])throw Error(id);return e[id]}}});
function click(id){if(!e[id].disabled){e[id].focus();e[id].events.click()}}
function traits(b){b.forEach((x,i)=>{e['trait'+i].value=String(x);e['trait'+i].events.change()})}
function apply(b){traits(b);click('apply')}
eq(e.overall.textContent,'A Welcome for Everyone · 0/3 nests welcomed');
eq(e.apply.disabled,true);traits([5,5,5]);eq(e.apply.disabled,true);eq(e.budget.textContent,'15/8 trait points — remove 7');
traits([4,2,2]);eq(e.apply.disabled,true);
click('act0');eq(e.points.textContent,'15 / 34 welcome points');eq(e.gain0.textContent,'+6 (repeat)');
click('act0');eq(e.points.textContent,'21 / 34 welcome points');click('undo');eq(e.points.textContent,'15 / 34 welcome points');
click('hint');eq(e.hinttext.hidden,false);eq(e.hinttext.textContent.includes('Best with this build after a retry: 40.'),true);
traits([3,3,2]);eq(e.points.textContent,'15 / 34 welcome points');click('apply');eq(e.points.textContent,'0 / 34 welcome points');eq(focus,'nest0');
for(let card=0;card<3;card++){
 click('card'+card); const b=oracle.wins[card][0];apply(b);
 for(let n=0;n<3;n++){
  click('nest'+n);
  const solution=M.completePaths().find(q=>M.total(b,n,q)>=M.cards[card].targets[n]);
  const prefix=[];
  for(const a of solution){
   for(let i=0;i<3;i++){let v=M.breakdown(b,n,[...prefix,i]).at(-1);eq(e['gain'+i].textContent,'+'+v.earned+(v.repeat?' (repeat)':''))}
   click('act'+a);prefix.push(a);
   eq(e.points.textContent,M.total(b,n,prefix)+' / '+M.cards[card].targets[n]+' welcome points');
  }
  eq(e.act0.disabled,true);eq(focus,'undo');eq(e['nest'+n].innerHTML.includes('Welcomed'),true);
  click('undo');eq(e.act0.disabled,false);click('act'+solution[3]);eq(e.act0.disabled,true);
 }
 eq(e.overall.textContent.includes('3/3 nests welcomed — Orchard ambassador!'),true)
}
for(let i=0;i<3;i++){click('card'+i);eq(e.overall.textContent.includes('3/3 nests welcomed'),true)}
click('fresh');eq(focus,'trait0');eq(e.overall.textContent.includes('0/3 nests welcomed'),true);
click('card0');eq(e.overall.textContent.includes('3/3 nests welcomed'),true);click('nest0');click('retry');eq(focus,'act0');eq(e.overall.textContent.includes('2/3 nests welcomed'),true);
click('card1');eq(e.overall.textContent.includes('3/3 nests welcomed'),true);
// A tour of all trait builds and all short prefixes. Click visible controls only.
click('card2');
for(const b of M.builds){
 apply(b);eq(e.committed.textContent,'Current traveler: Hoot '+b[0]+' · Hop '+b[1]+' · Bow '+b[2]);
 for(let n=0;n<3;n++){
  click('nest'+n);
  for(const q of M.completePaths()){
   click('retry');const p=[];
   for(const a of q){
    for(let i=0;i<3;i++){const t=M.breakdown(b,n,[...p,i]).at(-1);eq(e['gain'+i].textContent,'+'+t.earned+(t.repeat?' (repeat)':''))}
    click('act'+a);p.push(a);eq(e.points.textContent,M.total(b,n,p)+' / '+M.cards[2].targets[n]+' welcome points');
   }
   eq(e.act2.disabled,true);eq(e.undo.disabled,false);eq(e['nest'+n].innerHTML.includes('Welcomed'),M.total(b,n,q)>=M.cards[2].targets[n])
  }
 }
}
console.log(checks+' UI assertions passed (mock controls, not browser)');
