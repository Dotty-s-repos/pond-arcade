const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const H=require('./model.js'), html=fs.readFileSync('inspect.html','utf8');
const els={};
for(const [,id] of html.matchAll(/id="([^"]+)"/g))els[id]={value:'4',textContent:'',innerHTML:'',disabled:false,attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},focus(){this.focused=true}};
const c=vm.createContext({document:{getElementById:id=>els[id]}});
for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(code,c);
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const click=id=>{assert(!els[id].disabled);els[id].events.click()};
const num=id=>Number(els[id].textContent);
for(let n=2;n<=9;n++){
  els.size.value=String(n);els.size.events.change();
  const par=2**n-1;eq(num('left'),par);eq(num('played'),0);eq(num('extra'),0);
  click('demo');eq(num('played'),1);eq(num('left'),par);eq(num('extra'),1);
  while(!els.hint.disabled){const d=num('left');click('hint');eq(num('left'),d-1);eq(num('extra'),1)}
  eq(num('played'),par+1);eq(num('left'),0);eq(els.actual.textContent,'All discs delivered to C.');
  while(!els.undo.disabled)click('undo');eq(num('played'),0);eq(num('left'),par);eq(num('extra'),0);
  click('demo');click('fresh');eq(num('played'),0);eq(num('left'),par);
}
// Reach each state through direct model setup, then compare what the desk displays.
const oracle=require('./oracle.json');
for(const [s,dist,adj] of oracle.states.filter(x=>x[0].length<=7&&x[0].length>=2)){
  vm.runInContext('n='+s.length+';s='+JSON.stringify(s)+';history=[];render()',c);
  eq(num('left'),dist[2]);eq(num('total'),dist[2]);
  const moves=H.moves(s);
  for(const [a,b] of [[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]]){
    const m=moves.find(x=>x.from===a&&x.to===b),btn=els['m'+a+b];eq(btn.disabled,!m||dist[2]===0);
    if(m&&dist[2]){eq(btn.className,m.left<dist[2]?'good':m.left>dist[2]?'bad':'flat')}
  }
  eq(els.hint.disabled,dist[2]===0);
  eq(els.pegs.attrs['aria-label'].split('; ').length,3);
}
console.log('Mocked DOM checks:',checks);
