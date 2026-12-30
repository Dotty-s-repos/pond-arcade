/* Exact finite slice allocator: assemble plates from individual pieces. */
(function(glob){
'use strict';
const divisors=n=>Array.from({length:n-1},(_,i)=>i+2).filter(k=>n%k===0);
function pack(n,counts){
 const cuts=divisors(n);
 if(!Number.isInteger(n)||n<2||n>12||counts.length!==cuts.length||counts.some(k=>!Number.isInteger(k)||k<0)||counts.reduce((a,b)=>a+b,0)!==n-1)throw Error('Select exactly the other pastries.');
 const sizes=cuts.map(k=>n/k),remaining=counts.map((c,i)=>c*cuts[i]),plates=[],failed=new Set();
 // Assemble one plate at a time, consuming indexed piece counts in canonical order.
 // Unlike the independent reference, this never builds a list of whole plate recipes.
 function start(){
  if(!remaining.some(Boolean))return true;
  const key=remaining.join(',');
  if(failed.has(key))return false;
  const first=remaining.findIndex(Boolean),plate=[sizes[first]];
  remaining[first]--;
  if(fill(n-1-sizes[first],first,plate))return true;
  remaining[first]++;failed.add(key);return false;
 }
 function fill(open,at,plate){
  if(open===0){plates.push(plate.slice());if(start())return true;plates.pop();return false;}
  for(let j=at;j<sizes.length;j++){
   if(!remaining[j]||sizes[j]>open)continue;
   remaining[j]--;plate.push(sizes[j]);
   if(fill(open-sizes[j],j,plate))return true;
   plate.pop();remaining[j]++;
  }
  return false;
 }
 const good=start();
 return {valid:good,plates:good?plates:null,cost:n-1+counts.reduce((sum,c,i)=>sum+c*(cuts[i]-1),0),states:failed.size};
}
function* inventories(n,len,prefix=[]){if(len===1){yield [...prefix,n];return}for(let i=0;i<=n;i++)yield* inventories(n-i,len-1,[...prefix,i]);}
function optimize(n){
 const cuts=divisors(n),possible=[...inventories(n-1,cuts.length)].map(c=>({c,cost:n-1+c.reduce((s,k,i)=>s+k*(cuts[i]-1),0)})).sort((a,b)=>a.cost-b.cost);
 let best=null,winners=[],checked=0;for(const x of possible){if(best!==null&&x.cost>best)break;const r=pack(n,x.c);checked++;if(r.valid){best=x.cost;winners.push(x.c);}}
 return {best,winners,checked,possible:possible.length};
}
const api={divisors,pack,inventories,optimize};if(typeof module==='object')module.exports=api;else glob.Slices=api;
})(typeof window==='object'?window:globalThis);
