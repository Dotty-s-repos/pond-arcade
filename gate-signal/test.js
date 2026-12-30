const fs=require('fs'),a=require('node:assert/strict'),vm=require('vm'),{count,trace}=require('./core.js');
const R=JSON.parse(fs.readFileSync('rounds.json')),A=JSON.parse(fs.readFileSync('answers.json')),F=JSON.parse(fs.readFileSync('fixtures.json'));let n=0;
function eq(x,y){a.deepEqual(x,y);n++}
for(const f of F){const r=f.spec||R.find(r=>r.title===f.round);['both',0,1].forEach((s,i)=>eq(count(r,f.draft,s),f.counts[i]))}
for(let i=0;i<R.length;i++){
 const r=R[i],sol=A[i],blank=Array(r.n).fill(-1);
 eq(count({...r,clues:[]},blank),sol.counts[0]);eq(count(r,blank,0),sol.counts[1]);eq(count(r,blank,1),sol.counts[2]);eq(count(r,blank),1);
 eq(trace(r,sol.seq),sol.history);
 for(let k=0;k<r.clues.length;k++)eq(count({...r,clues:r.clues.filter((_,j)=>j!==k)},blank),sol.omit[k]);
 for(let x=0;x<4**r.n;x++){
  let q=x,d=[];for(let k=0;k<r.n;k++){d.push(q%4-1);q=Math.floor(q/4)}
  eq(count(r,d),Number(d.every((b,j)=>b<0||b===sol.seq[j])));
 }
}
console.log(n+' model and partial-history assertions');
const html=fs.readFileSync('play.html','utf8'),p=html.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)[1];eq(Buffer.from(p,'base64'),fs.readFileSync('gate-night.png'));
class E{constructor(){this.children=[];this.textContent='';this.attrs={};this.events={};this.value='';this.disabled=false}append(x){this.children.push(x)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.events[k]=v}focus(){this.focused=true}}
const els=Object.fromEntries(['rounds','round-buttons','title','initial','final','source','report','drafts','check','inspect','undo','clear','result','progress'].map(k=>[k,new E()]));
els.rounds.textContent=html.match(/id="rounds">([\s\S]*?)<\/script>/)[1];els.source.value='both';
vm.runInNewContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n'),{document:{getElementById:k=>els[k],createElement:()=>new E()}});
let start=n;function click(k){els[k].events.click()}function set(i,b){const el=els.drafts.children[i].children[0];el.value=String(b);el.events.change()}
function inspect(n){click('inspect');eq(els.result.textContent.startsWith(n+' compatible'),true)}
for(let i=0;i<3;i++){
 els['round-buttons'].children[i].events.click();
 eq(els.drafts.children.length,R[i].n);eq(els.report.children.length,R[i].n);
 click('check');eq(els.result.textContent.includes('Choose every'),true);inspect(1);
 for(let w=0;w<2;w++){els.source.value=String(w);els.source.events.change();inspect(A[i].counts[w+1]);eq(els.report.children[0].children[2-w].textContent,'Hidden by filter')}
 els.source.value='both';els.source.events.change();
 set(0,(A[i].seq[0]+1)%3);inspect(0);click('undo');inspect(1);
 for(let j=0;j<R[i].n;j++){set(j,A[i].seq[j]);eq(els.report.children[j].children[3].textContent,require('./core').stateText(A[i].history[j+1]));}
 click('check');eq(els.result.textContent.startsWith('Correct!'),true);eq(els.progress.textContent,(i+1)+' / 3 rounds solved.');
 click('clear');eq(els.drafts.children[0].children[0].value,'-1');click('undo');click('check');eq(els.progress.textContent,(i+1)+' / 3 rounds solved.');
 set(0,(A[i].seq[0]+1)%3);click('check');eq(els.result.textContent.startsWith('Not quite'),true);click('undo');click('check');
}
els['round-buttons'].children[0].events.click();eq(els.drafts.children[0].children[0].value,String(A[0].seq[0]));eq(els.progress.textContent,'3 / 3 rounds solved.');
console.log((n-start)+' actual-inline mock UI checks; embedded PNG exact');
