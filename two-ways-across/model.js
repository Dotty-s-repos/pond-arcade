'use strict';
const Bridge = (() => {
 const N=5,all=Array.from({length:25},(_,i)=>i),dirs=[[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0]];
 const name=i=>'ABCDE'[i%5]+(Math.floor(i/5)+1);
 const neighbors=i=>{const r=Math.floor(i/5),c=i%5;return dirs.flatMap(([a,b])=>r+a>=0&&r+a<N&&c+b>=0&&c+b<N?[(r+a)*N+c+b]:[]);};
 const empty=b=>all.filter(i=>b[i]==='.');
 function put(b,i,t){if(!Number.isInteger(i)||b[i]!=='.'||!['A','B'].includes(t))throw Error('Illegal placement');return b.slice(0,i)+t+b.slice(i+1);}
 function path(b,t){
   const axis=i=>t==='B'?Math.floor(i/N):i%N;
   const queue=all.filter(i=>axis(i)===0&&b[i]===t),parents=new Map(queue.map(i=>[i,-1]));
   for(let k=0;k<queue.length;k++){
     let i=queue[k];if(axis(i)===N-1){const route=[];for(;i!==-1;i=parents.get(i))route.push(i);return route.reverse();}
     for(const j of neighbors(i))if(b[j]===t&&!parents.has(j)){parents.set(j,i);queue.push(j);}
   }return [];
 }
 function inspect(b,p){
   const placed=put(b,p,'B');if(path(placed,'B').length)return {kind:'now',replies:{}};
   const replies={};for(const q of empty(placed)){
     const reply=put(placed,q,'A'),amberWins=path(reply,'A').length>0;
     const finishes=amberWins?[]:empty(reply).filter(z=>path(put(reply,z,'B'),'B').length);
     replies[q]={amberWins,finishes};
   }
   return {kind:Object.keys(replies).length&&Object.values(replies).every(x=>x.finishes.length)?'forced':'refuted',replies};
 }
 function solution(b){return Object.fromEntries(empty(b).map(p=>[p,inspect(b,p)]));}
 function check(marked,results){const good=Object.keys(results).filter(p=>results[p].kind!=='refuted').map(Number).sort((a,b)=>a-b);return good.length===marked.size&&good.every(p=>marked.has(p));}
 return {N,all,name,neighbors,empty,put,path,inspect,solution,check};
})();
if(typeof module!=='undefined')module.exports=Bridge;
