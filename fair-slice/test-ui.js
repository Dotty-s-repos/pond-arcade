const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8'),data=JSON.parse(read('reference.json')),html=read('play.html');
class E{constructor(tag='div'){this.tag=tag;this.children=[];this.events={};this.attrs={};this.style={};this.disabled=false;this.textContent='';this.value='';}get childElementCount(){return this.children.length}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}click(){if(!this.disabled)this.events.click?.()}}
const names=['size','rules','goal','counts','inventory','check','reset','hint','result','plates'],els=Object.fromEntries(names.map(n=>[n,new E()]));
const ctx={document:{getElementById:id=>els[id],createElement:x=>new E(x)}};ctx.window=ctx;
vm.createContext(ctx);for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
function table(n){els.size.value=String(n);els.size.events.change()}
function assign(row){els.reset.click();row.counts.forEach((c,i)=>{for(let j=0;j<c;j++)els.counts.children[i].children[4].click()});eq(els.check.disabled,false);eq(els.counts.children.every(c=>c.children[4].disabled),true)}
eq(els.check.disabled,true);eq(els.size.value,'6');eq(els.counts.children.length,3);
for(const r of data){
 table(r.n);els.reset.click();eq(els.check.disabled,true);eq(els.plates.children.length,0);eq(els.goal.textContent.includes(r.best+'.'),true);
 const optimal=r.rows.find(x=>x.valid&&x.cost===r.best),inefficient=r.rows.find(x=>x.valid&&x.cost>r.best),impossible=r.rows.find(x=>!x.valid);
 for(const x of [optimal,inefficient,impossible].filter(Boolean)){assign(x);els.check.click();eq(els.plates.children.length,x.valid?r.n:0);
  eq(els.result.textContent.startsWith(x.valid?(x.cost===r.best?'Optimal!':'Fair and feasible'):'No exact'),true);
  if(x.valid)for(const card of els.plates.children){let bar=card.children[1];eq(Math.abs(bar.children.reduce((s,v)=>s+parseFloat(v.style.width),0)-100)<1e-8,true);eq(card.children[2].textContent.endsWith(' = 1'),true)}
 }
 els.hint.click();eq(els.result.textContent.startsWith('Optimal!'),true);eq(els.plates.children.length,r.n);eq(els.inventory.textContent.includes(r.best+' splits'),true);
 // Each working edit clears its now-stale witness.
 const positive=els.counts.children.find(c=>!c.children[3].disabled);positive.children[3].click();eq(els.plates.children.length,0);eq(els.check.disabled,true);positive.children[4].click();eq(els.check.disabled,false);
}
table(6);els.reset.click();let half=els.counts.children[0].children[4];half.click();half.click();table(12);els.reset.click();table(6);eq(els.counts.children[0].children[1].textContent,'2');eq(els.check.disabled,true);
eq((html.match(/<option/g)||[]).length,11);eq((html.match(/<tr><th scope="row">/g)||[]).length,11);
console.log(checks,'UI mock assertions passed');
