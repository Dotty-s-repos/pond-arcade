'use strict';
const names=['Candle','Gate','Flag'];
const terms=[['Out','Lit'],['Shut','Open'],['Lowered','Raised']];
function stateText(s){return names.map((x,i)=>x+': '+terms[i][(s>>i)&1]).join(' · ')}
function count(round,draft,source='both'){
 if(!Array.isArray(draft)||draft.length!==round.n||draft.some(v=>![-1,0,1,2].includes(v)))throw Error('Invalid draft');
 const clues=round.clues.filter(x=>source==='both'||source===x[3]);
 let prev=Array(8).fill(0);prev[round.start]=1;
 for(let t=1;t<=round.n;t++){
  const next=Array(8).fill(0);
  for(let s=0;s<8;s++)if(prev[s])for(let b=0;b<3;b++)if(draft[t-1]<0||draft[t-1]===b){
    const k=s^(1<<b);
    if(clues.every(([time,bit,v])=>time!==t||((k>>bit)&1)===v))next[k]+=prev[s];
  }
  prev=next;
 }
 return prev[round.end];
}
function trace(round,draft){
 let s=round.start;const h=[s];
 for(const b of draft){s=s===null||b<0?null:s^(1<<b);h.push(s)}
 return h;
}
if(typeof module!=='undefined')module.exports={count,trace,stateText};
