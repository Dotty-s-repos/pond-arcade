(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ParkedGate=factory()})(globalThis,function(){
"use strict";
function limits(paths){
 if(!Array.isArray(paths)||paths.length<1||paths.length>3||paths.some(p=>!Array.isArray(p)||p.length<1||p.length>13||p.some(x=>typeof x!=="string"||!/^\.$|^[pg][A-Z]$/.test(x))))throw Error("Invalid scripts");
 return paths.map(p=>p.length-1);
}
function verify(paths,prefix){
 const ends=limits(paths);
 if(!Array.isArray(prefix)||prefix.length!==ends.length||prefix.some((v,i)=>!Number.isInteger(v)||v<0||v>ends[i]))throw Error("Invalid prefix");
 return ends;
}
function frame(paths,prefix,beat){
 verify(paths,prefix);
 if(!Number.isInteger(beat)||beat<0||beat>Math.max(...prefix))throw Error("Invalid beat");
 return paths.map((p,i)=>p[Math.min(prefix[i],beat)]);
}
function failure(paths,prefix){
 verify(paths,prefix);
 for(let t=0;t<=Math.max(...prefix);t++){
  const cells=paths.map((p,i)=>p[Math.min(t,prefix[i])]);
  const held=new Set(cells.filter(x=>x.startsWith("p")).map(x=>x.slice(1)));
  for(let i=0;i<cells.length;i++)if(cells[i][0]==="g"&&!held.has(cells[i].slice(1)))return [t,i,cells[i].slice(1)];
 }
 return null;
}
function analyze(paths){
 const ends=limits(paths),n=ends.length,origin=ends.map(()=>0),key=s=>s.join(",");
 const states=[],map=new Map();
 function fill(prefix,i){if(i===n){const p=prefix.slice(),r={prefix:p,failure:failure(paths,p),fromStart:0n,toFinish:0n};states.push(r);map.set(key(p),r);return}
  for(let k=0;k<=ends[i];k++){prefix[i]=k;fill(prefix,i+1)}
 }
 fill([],0);
 const ordered=states.slice().sort((a,b)=>a.prefix.reduce((x,y)=>x+y,0)-b.prefix.reduce((x,y)=>x+y,0));
 function adjacent(s){const out=[];for(let i=0;i<n;i++)if(s[i]<ends[i]){const p=s.slice();p[i]++;const r=map.get(key(p));if(!r.failure)out.push([i,r])}return out}
 const first=map.get(key(origin)),last=map.get(key(ends));
 if(first.failure||last.failure)throw Error("Initial and final recordings must be legal");
 first.fromStart=1n;
 for(const r of ordered){if(r.failure)continue;for(const [,t] of adjacent(r.prefix))t.fromStart+=r.fromStart}
 last.toFinish=1n;
 for(const r of ordered.slice().reverse()){if(r===last||r.failure)continue;for(const [,t] of adjacent(r.prefix))r.toFinish+=t.toFinish}
 // Forward DP retaining final editor, minimum switch count and one witness.
 const best=new Map([[key(origin),new Map([[-1,{switches:0,witness:[]}]])]]);
 for(const r of ordered){
  const byEditor=best.get(key(r.prefix));if(!byEditor)continue;
  for(const [i,t] of adjacent(r.prefix)){
   const k=key(t.prefix);if(!best.has(k))best.set(k,new Map());
   for(const [last,v] of byEditor){
    const cost=v.switches+(last!==-1&&last!==i?1:0);
    const m=best.get(k);if(!m.has(i)||m.get(i).switches>cost)m.set(i,{switches:cost,witness:[...v.witness,i]});
   }
  }
 }
 const finalists=[...(best.get(key(ends))||new Map()).values()].sort((a,b)=>a.switches-b.switches);
 const factorial=n=>{let r=1n;for(let i=2;i<=n;i++)r*=BigInt(i);return r};
 const all=factorial(ends.reduce((a,b)=>a+b,0))/ends.reduce((p,k)=>p*factorial(k),1n);
 return {ends,allOrders:all,safeOrders:last.fromStart,minSwitches:finalists[0]?.switches??null,witness:finalists[0]?.witness??[],
  validPrefixes:states.filter(r=>!r.failure).length,reachablePrefixes:states.filter(r=>r.fromStart>0n).length,
  deadEnds:states.filter(r=>r.fromStart>0n&&r.toFinish===0n).length,states};
}
return {limits,frame,failure,analyze};
});
