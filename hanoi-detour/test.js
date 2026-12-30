'use strict';
const assert=require('node:assert/strict'), H=require('./model.js'), oracle=require('./oracle.json');
let states=0, checks=0, transitions=0, flat=0, routeMismatches=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
const key=(s,i)=>s.join('')+':'+i;
for(const [s,dist,adj] of oracle.states){
  states++;
  for(let t=0;t<3;t++){
    eq(H.distance(s,t),dist[t]);
    const ms=H.moves(s,t), sorted=x=>x.map(([z,i])=>key(z,i)).sort();
    eq(sorted(ms.map(m=>[m.next,m.disc])),sorted(adj));
    eq(ms.filter(m=>m.left===dist[t]-1).length,dist[t]>0?1:0);
    eq(H.hint(s,t)?.left??null,dist[t]>0?dist[t]-1:null);
    for(const m of ms){eq(Math.abs(m.left-dist[t])<=1,true);transitions++;flat+=m.left===dist[t]}
  }
}
for(let n=1;n<=9;n++)for(let a=0;a<3;a++)for(let t=0;t<3;t++)if(a!==t){
  const p=H.path(H.corner(n,a),t);
  eq(p.length,2**n-1); p.forEach((m,i)=>eq(m.disc,H.ruler(n,i+1)));
}
let s=H.corner(4); const first=H.moves(s).find(m=>m.to===2);eq(first.disc,1);eq(first.left,15);
const next=H.hint(first.next);eq([next.from,next.to,next.disc,next.left],[2,1,1,14]);eq(H.ruler(4,2),2);
eq(H.path(next.next).length,14);
console.log({states,checks,transitions,flat,stats:oracle.stats,detour:[first.left,next.left]});
