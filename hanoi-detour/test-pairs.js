'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),P=require('./pairs.js');
let checks=0,rows=0,routes=0,steps=0,examples={},total=[0,0,0];
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
function state(k,n){return Array.from({length:n},(_,i)=>Math.floor(k/3**(n-1-i))%3)}
for(let n=1;n<=6;n++){
  const count=3**n,dist=fs.readFileSync('pairs-'+n+'.bin'),cc=[0,0,0];
  for(let i=0;i<count;i++)for(let j=0;j<count;j++){
    const s=state(i,n),t=state(j,n),k=P.compare(s,t),d=dist[i*count+j];
    eq(k.best,d);rows++;
    if(k.disc){
      const kind=k.one<k.two?0:k.two<k.one?1:2;
      cc[kind]++;if(!examples[kind])examples[kind]={s,t,k};
    }
    if(n<=4||(i*count+j)%97===0){
      const f=P.frames(s,t,1);eq(f.r.length,k.one);routes++;steps+=f.r.length;
      if(k.disc){const g=P.frames(s,t,2);eq(g.r.length,k.two);routes++;steps+=g.r.length}
      eq(P.route(s,t).length,d);
    }
  }
  cc.forEach((x,i)=>total[i]+=x);
  console.log({n,pairs:count**2,oneWins:cc[0],twoWins:cc[1],ties:cc[2]});
}
console.log({rows,checks,routes,steps,total,examples});
