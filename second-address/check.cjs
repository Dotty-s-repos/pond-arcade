"use strict";
const assert=require("node:assert/strict"),C=require("./address"),censuses=require("./census.json"),cards=require("./cards.json");
let checks=0,graphs=0,witnessChecks=0,unique=0,ambiguous=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
function verify(rows,p){return p.length===rows.length&&new Set(p).size===rows.length&&p.every((j,i)=>rows[i].includes(j))}
for(const c of censuses){
 const n=c.size;
 for(let mask=0;mask<c.graphs;mask++){
  const rows=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>mask&(1<<(i*n+j))));
  const a=C.solve(rows);eq(a.length,c.counts[mask]);graphs++;
  const peel=C.peel(rows);
  eq(peel.status==="unique",a.length===1);
  if(a.length===1){unique++;eq(rows.every(r=>r.length>=2),false);eq(peel.steps.length,n)}
  if(rows.every(r=>r.length>=2)){ambiguous++;assert.notEqual(a.length,1)}
  for(const p of a){
   const w=C.cycleWitness(rows,p);eq(Boolean(w),a.length>1);
   if(w){
    eq(verify(rows,w.other),true);eq(w.cycle.length>=2,true);eq(new Set(w.cycle).size,w.cycle.length);
    eq(w.other.some((j,i)=>j!==p[i]),true);eq(a.some(x=>x.every((j,i)=>j===w.other[i])),true);
    for(let k=0;k<w.cycle.length;k++){const i=w.cycle[k],j=w.cycle[(k+1)%w.cycle.length];eq(w.other[i],p[j])}
    witnessChecks++;
   }
  }
 }
}
for(const c of cards){
 const a=C.analyze(c.rows,c.clues);
 eq(a.baseCount,c.beforeClues);eq(a.count,1);eq(C.solve(c.rows,c.clues),[c.solution]);eq(a.options,c.solution.map(j=>[j]));
 for(let i=0;i<c.clues.length;i++)eq(C.solve(c.rows,c.clues.filter((_,k)=>i!==k)).length,c.withoutEachClue[i]);
 for(let mask=0;mask<(1<<c.clues.length);mask++){
  const selected=c.clues.filter((_,i)=>mask&(1<<i)),list=C.solve(c.rows,selected);
  const independent=C.solve(c.rows).filter(p=>selected.every(c=>{
    const x=p[c.a]+1,y=p[c.b]+1;
    if(c.op==="before")return x<y;
    if(c.op==="adjacent")return x===y+1||y===x+1;
    if(c.op==="sameParity")return (x+y)%2===0;
    return (x+y)%2===1;
  }));
  eq(list,independent);
 }
}
for(const rows of [[],[[2]],[[0,0]],[[0.5]],Array(8).fill([])])assert.throws(()=>C.solve(rows));
assert.throws(()=>C.solve([[0]], [{a:0,b:0,op:"before"}]));
assert.throws(()=>C.cycleWitness([[0],[1]],[1,0]));
console.log({graphs,unique,allRowsAmbiguous:ambiguous,witnessChecks,checks,cards:cards.length});
