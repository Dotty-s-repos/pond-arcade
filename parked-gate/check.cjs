"use strict";
const assert=require("node:assert/strict"),C=require("./recorder"),cases=require("./cases.json"),reports=require("./reports.json");
let checks=0,states=0,frames=0,bruteOrders=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
for(const card of cases){
 const r=C.analyze(card.paths),f=reports.find(x=>x.id===card.id);
 eq(r.ends,f.ends);eq(String(r.allOrders),f.allOrders);eq(String(r.safeOrders),f.safeOrders);
 for(const k of ["minSwitches","validPrefixes","reachablePrefixes","deadEnds"])eq(r[k],f[k]);
 const fm=new Map(f.states.map(r=>[r.prefix.join(","),r]));
 for(const s of r.states){const t=fm.get(s.prefix.join(","));
  eq(s.failure,t.failure);eq(String(s.fromStart),t.fromStart);eq(String(s.toFinish),t.toFinish);states++;
  for(let b=0;b<=Math.max(...s.prefix);b++){
   // Expand then park each script independently rather than indexing by min.
   const expect=card.paths.map((p,i)=>{const a=p.slice(0,s.prefix[i]+1);while(a.length<=b)a.push(a.at(-1));return a[b]});
   eq(C.frame(card.paths,s.prefix,b),expect);frames++;
  }
 }
 for(const seq of [r.witness,f.witness]){
  let s=r.ends.map(()=>0),last=-1,changes=0;
  for(const i of seq){s[i]++;eq(C.failure(card.paths,s),null);if(last!==-1&&last!==i)changes++;last=i}
  eq(s,r.ends);eq(changes,r.minSwitches);
 }
 // Explicitly enumerate the entire order tree for the small cases, including rejected histories.
 if(card.paths.length===2){
  let total=0,safe=0,min=Infinity;
  function visit(p,last,sw,valid){
   if(p.every((k,i)=>k===r.ends[i])){total++;if(valid){safe++;min=Math.min(sw,min)}return}
   for(let i=0;i<p.length;i++)if(p[i]<r.ends[i]){
    const next=p.slice();next[i]++;
    visit(next,i,sw+(last!==-1&&last!==i?1:0),valid&&!C.failure(card.paths,next));
   }
  }
  visit(r.ends.map(()=>0),-1,0,true);eq(String(total),f.allOrders);eq(String(safe),f.safeOrders);eq(min,f.minSwitches);bruteOrders+=total;
 }
}
for(const p of [[],[[]],[["!"]],Array(4).fill(["."])])assert.throws(()=>C.limits(p));
assert.throws(()=>C.failure([["."]],[1]));assert.throws(()=>C.frame([["."]],[0],1));
console.log({checks,states,frames,bruteOrders,scenarios:cases.length});
