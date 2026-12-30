const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm'),{solve}=require('./core');
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++};
function valid(w,h,frames,result,expected){
 eq(result.counts,expected);
 for(let n of expected){
  let witness=result.witnesses[n];eq(witness.frames.length,frames.length);eq(witness.moves.length,frames.length-1);
  witness.frames.forEach((occupants,i)=>{
   eq(occupants.length,n);eq(new Set(occupants).size,n);
   eq(occupants.every(x=>Number.isInteger(x)&&x>=0&&x<w*h),true);
   eq(frames[i].seen.every(x=>occupants.includes(x)),true);
   eq(occupants.every(x=>frames[i].seen.includes(x)||frames[i].hidden.includes(x)),true)
  });
  witness.moves.forEach((pairs,i)=>{
   eq(pairs.map(x=>x[0]).sort((a,b)=>a-b),witness.frames[i]);eq(pairs.map(x=>x[1]).sort((a,b)=>a-b),witness.frames[i+1]);
   eq(pairs.every(([a,b])=>Math.abs(a%w-b%w)+Math.abs((a/w|0)-(b/w|0))<=1),true)
  })
 }
}
const cases=JSON.parse(fs.readFileSync('fixtures.json','utf8')),rounds=require('./rounds.json');
for(let [w,h,f,c] of cases)valid(w,h,f,solve(w,h,f),c);
for(let r of rounds)valid(r.w,r.h,r.frames,solve(r.w,r.h,r.frames),r.reference.counts);
console.log(count,'model and witness assertions');
let focus=null;
class E{constructor(){this.children=[];this.attrs={};this.handlers={};this.style={setProperty:(k,v)=>this.style[k]=v};this.value='';this.hidden=false;this._t=''}set textContent(t){this._t=String(t);this.children=[]}get textContent(){return this._t+this.children.map(x=>x.textContent).join('')}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x;this._t=''}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}click(){this.handlers.click()}focus(){focus=this}}
const e={};for(let id of ['rounds','title','photos','bound','lo','hi','check','clear','result','reveal','answers','counts','witnessControls','witness','movement'])e[id]=new E;
const html=fs.readFileSync('play.html','utf8');
vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1],{document:{getElementById:id=>e[id],createElement:()=>new E}});
const before=count,enter=(k,v)=>{e[k].value=String(v);e[k].handlers.input()};
for(let i=0;i<3;i++){
 e.rounds.children[i].click();let r=rounds[i],c=r.reference.counts;
 eq(e.title.textContent,r.name);eq(e.photos.children.length,3);eq(e.answers.hidden,true);
 eq(e.rounds.children.filter(b=>b.attrs['aria-pressed']==='true').length,1);
 for(let j=0;j<3;j++){
  let cells=e.photos.children[j].children[1].children;eq(cells.length,r.w*r.h);
  eq(cells.filter(x=>x.textContent==='●').length,r.frames[j].seen.length);
  eq(cells.filter(x=>x.textContent==='?').length,r.frames[j].hidden.length);
  eq(cells.every(x=>x.attrs['aria-hidden']==='true'),true)
 }
 e.check.click();eq(e.result.textContent.startsWith('Enter'),true);
 enter('lo',c[0]-1);enter('hi',c.at(-1));e.check.click();eq(e.result.textContent.startsWith('Not quite'),true);
 enter('lo',c[0]);e.check.click();eq(e.result.textContent.startsWith('Correct'),true);
 e.reveal.click();eq(e.answers.hidden,false);eq(e.witnessControls.children.length,c.length);
 for(let j=0;j<c.length;j++){
  e.witnessControls.children[j].click();eq(focus,e.witnessControls.children[j]);eq(e.witness.children.length,3);eq(e.witnessControls.children[j].attrs['aria-pressed'],'true');
  for(let photo of e.witness.children){eq(photo.children[1].children.filter(x=>x.textContent==='●').length,c[j])}
 }
}
e.rounds.children[0].click();eq(e.result.textContent.startsWith('Correct'),true);eq(e.answers.hidden,false);eq(e.lo.value,'2');
e.clear.click();eq(e.result.textContent,'');eq(e.answers.hidden,true);eq(focus,e.lo);eq(e.lo.value,'');
e.rounds.children[1].click();eq(e.result.textContent.startsWith('Correct'),true);eq(e.answers.hidden,false);
console.log(count-before,'inline UI assertions')
