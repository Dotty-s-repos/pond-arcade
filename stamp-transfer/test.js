const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const R=require('./model'),cards=require('./cards.json'),oracle=require('./oracle.json');
let checks=0,uiChecks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const uiEq=(a,b)=>{assert.deepEqual(a,b);uiChecks++};
const mask=s=>s.used.reduce((m,i)=>m|1<<i,0);
const unpack=(station,m)=>({station,used:Array.from({length:16},(_,i)=>i).filter(i=>(m>>i)&1)});
cards.forEach((c,k)=>{
 const o=oracle[k],p=R.planner(c),n=R.initial(c);
 eq(p.min(n),o.shortest);eq(p.memo.size,o.states);
 const paths=new Map();
 function count(s){
  const key=R.key(s);if(paths.has(key))return paths.get(key);
  const d=p.min(s);
  const n=d===0?1:d===Infinity?0:R.legal(c,s).reduce((a,i)=>{const t=R.action(c,s,i);return a+(p.min(t)===d-1?count(t):0)},0);
  paths.set(key,n);return n
 }
 eq(count(n),o.count);
 let dead=0;
 for(const [station,used,d,succ]of o.oracle){
  const s=unpack(station,used);
  eq(p.min(s),d<0?Infinity:d);
  if(d<0)dead++;
  for(let i=0;i<16;i++){
   const t=R.action(c,s,i);
   eq(t?[i,t.station,mask(t)]:null,succ.find(a=>a[0]===i)||null);
  }
  eq(R.legal(c,s),succ.map(a=>a[0]));
 }
 eq(dead,o.dead);eq(R.action(c,n,-1),null);eq(R.action(c,n,16),null);
});
class E{
 constructor(){this.children=[];this.events={};this.attrs={};this._text='';this.value='';this.tabIndex=-1}
 set textContent(t){this._text=t;this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 append(x){this.children.push(x)}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}
 focus(){document.activeElement=this;this.events.focus?.({})}
 click(){if(!this.disabled)this.events.click?.({})}
}
const ids=['card','counters','message','board','undo','reset','probe','probe-result','journey'];
const els=Object.fromEntries(ids.map(i=>[i,new E()]));
const document={createElement:()=>new E(),getElementById:i=>els[i]};
const source=fs.readFileSync('play.html','utf8');
const context=vm.createContext({document});
for(const [,script]of source.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,context);
const buttons=()=>els.board.children.flatMap(r=>r.children.slice(1));
function card(k){els.card.value=String(k);els.card.events.change()}
function inspect(c,s,steps){
 const b=buttons(),legal=R.legal(c,s);
 uiEq(b.length,16);
 uiEq(b.filter(x=>x.tabIndex===0).length,1);
 uiEq(b.map(x=>x.attrs['aria-disabled']==='false'),b.map((_,i)=>legal.includes(i)));
 uiEq(b.map(x=>x.className.includes('spent')),b.map((_,i)=>R.has(s,i)));
 uiEq(els.undo.disabled,!steps);
 uiEq(els.counters.children[1].textContent,(c.stamps-R.remaining(c,s).length)+' / '+c.stamps+' stamps');
 uiEq(els.counters.children[2].textContent,steps+' / '+c.shortest+' target');
 uiEq(els.board.children.filter(x=>x.className.includes('active')).length,1);
}
for(let k=0;k<cards.length;k++){
 card(k);
 const c=cards[k],o=oracle[k],plan=R.planner(c);
 let s=R.initial(c);inspect(c,s,0);
 buttons()[4].click();uiEq(els.message.textContent,'That ticket cannot be punched here.');inspect(c,s,0);
 let path=[];
 for(const i of o.route){
  path.push(s);buttons()[i].click();s=R.action(c,s,i);inspect(c,s,path.length);
  uiEq(document.activeElement,buttons()[R.legal(c,s)[0]??s.station*4]);
  els.probe.click();uiEq(els['probe-result'].textContent,plan.min(s)===0?'Pouch delivered.':plan.min(s)+' more departure'+(plan.min(s)===1?'':'s')+' at minimum; route is still possible.');
 }
 uiEq(els.message.textContent.startsWith('Perfect dispatch!'),true);
 els.undo.click();s=path.pop();inspect(c,s,path.length);
 uiEq(document.activeElement,buttons()[o.route.at(-1)]);
 buttons()[o.route.at(-1)].click();
 els.reset.click();inspect(c,R.initial(c),0);
 uiEq(els.counters.children[3].textContent,'Best: '+o.shortest);
 // Find a reachable trap; replay its actual path and check the probe/undo.
 const q=[[R.initial(c),[]]],seen=new Set();let trap;
 for(let j=0;j<q.length;j++){
  const [state,moves]=q[j],key=R.key(state);if(seen.has(key))continue;seen.add(key);
  if(plan.min(state)===Infinity){trap={state,moves};break}
  for(const i of R.legal(c,state))q.push([R.action(c,state,i),[...moves,i]]);
 }
 assert(trap);
 for(const i of trap.moves)buttons()[i].click();
 inspect(c,trap.state,trap.moves.length);
 els.probe.click();uiEq(els['probe-result'].textContent.startsWith('No route remains'),true);
 els.undo.click();els.probe.click();uiEq(els['probe-result'].textContent.includes('route is still possible'),true);
 els.reset.click();
}
card(0);buttons()[oracle[0].route[0]].click();card(1);inspect(cards[1],R.initial(cards[1]),0);card(0);inspect(cards[0],R.action(cards[0],R.initial(cards[0]),oracle[0].route[0]),1);
let prevent=false;buttons()[0].events.keydown({key:'ArrowRight',preventDefault(){prevent=true}});uiEq(prevent,true);uiEq(document.activeElement,buttons()[1]);
console.log(checks+' model checks, '+uiChecks+' DOM-mock checks; '+oracle.map(o=>o.states+' states / '+o.count+' optimum routes / '+o.dead+' dead states').join('; '));
