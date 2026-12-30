const assert=require('node:assert/strict'),M=require('./model'),oracle=require('./oracle.json');
let checks=0;function eq(a,b){assert.deepEqual(a,b);checks++}
for(const [b,n,p,v,best] of oracle.records){
 eq(M.total(b,n,p),v);eq(M.best(b,n,p),best);
}
M.cards.forEach((_,i)=>eq(M.builds.filter(b=>M.canUnite(b,i)),oracle.wins[i]));
for(const [b,n,p,v] of oracle.records){
 let s=M.newState();s=M.reduce(s,{type:'build',build:b});s=M.reduce(s,{type:'nest',nest:n});
 for(const action of p)s=M.reduce(s,{type:'move',action});
 eq(M.status(s).score,v);eq(M.status(s).turns,p.length);
 eq(M.status(s).allied,p.length===4&&v>=M.cards[0].targets[n]);
 let original=JSON.stringify(s);eq(M.reduce(s,{type:'build',build:b}),s);
 eq(JSON.stringify(s),original);
 if(p.length===4)eq(M.reduce(s,{type:'move',action:1}),s);
 if(p.length){
 let undo=M.reduce(s,{type:'undo'});eq(undo.plans[0].paths[n],p.slice(0,-1));eq(JSON.stringify(s),original);
 let retry=M.reduce(s,{type:'retry'});eq(retry.plans[0].paths[n],[]);eq(retry.plans[0].build,b);
 }
 let other=M.reduce(s,{type:'card',card:1});eq(other.plans[0],s.plans[0]);
 eq(M.reduce(other,{type:'card',card:0}).plans[0],s.plans[0]);
}
let s=M.newState();for(const t of [{type:'build',build:[0,3,5]},{type:'move',action:3},{type:'card',card:9},{type:'nest',nest:'1'},null,{}])eq(M.reduce(s,t),s);
console.log(checks+' model checks passed');
