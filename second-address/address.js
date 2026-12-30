(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.SecondAddress=factory()})(globalThis,function(){
"use strict";
function valid(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>7)throw Error("Need 1–7 envelopes");
 const n=rows.length;
 if(rows.some(r=>!Array.isArray(r)||r.some(j=>!Number.isInteger(j)||j<0||j>=n)||new Set(r).size!==r.length))throw Error("Invalid candidates");
 return n;
}
function holds(p,c){
 const a=p[c.a],b=p[c.b];
 switch(c.op){case "before":return a<b;case "adjacent":return Math.abs(a-b)===1;case "sameParity":return a%2===b%2;case "differentParity":return a%2!==b%2;default:throw Error("Invalid relation")}
}
function validateClues(n,clues){
 if(!Array.isArray(clues)||clues.some(c=>!c||!Number.isInteger(c.a)||!Number.isInteger(c.b)||c.a<0||c.a>=n||c.b<0||c.b>=n||c.a===c.b||!["before","adjacent","sameParity","differentParity"].includes(c.op)))throw Error("Invalid clue");
}
function solve(rows,clues=[]){
 const n=valid(rows);validateClues(n,clues);const ans=[],p=Array(n).fill(-1);
 function visit(i,used){
  if(i===n){if(clues.every(c=>holds(p,c)))ans.push(p.slice());return}
  for(const j of rows[i])if(!(used&(1<<j))){p[i]=j;visit(i+1,used|1<<j)}
 }
 visit(0,0);return ans;
}
function cycleWitness(rows,matching){
 const n=valid(rows);
 if(!Array.isArray(matching)||matching.length!==n||new Set(matching).size!==n||matching.some((j,i)=>!rows[i].includes(j)))throw Error("Not a perfect matching");
 const owner=new Map(matching.map((j,i)=>[j,i])),edges=rows.map((r,i)=>r.filter(j=>j!==matching[i]).map(j=>owner.get(j)));
 const color=Array(n).fill(0),path=[];
 function dfs(i){
  color[i]=1;path.push(i);
  for(const j of edges[i]){
   if(color[j]===1)return path.slice(path.indexOf(j));
   if(!color[j]){const found=dfs(j);if(found)return found}
  }
  path.pop();color[i]=2;return null;
 }
 for(let i=0;i<n;i++)if(!color[i]){
  const cycle=dfs(i);
  if(cycle){const other=matching.slice();for(let k=0;k<cycle.length;k++)other[cycle[k]]=matching[cycle[(k+1)%cycle.length]];return {cycle,other}}
 }
 return null;
}
function peel(rows){
 const n=valid(rows),remaining=new Set(Array.from({length:n},(_,i)=>i)),desks=new Set(remaining),steps=[];
 while(remaining.size){
  let chosen=-1,next=-1;
  for(const i of remaining){
   const choices=rows[i].filter(j=>desks.has(j));
   if(choices.length===0)return {status:"impossible",steps,remaining:[...remaining]};
   if(choices.length===1&&chosen===-1){chosen=i;next=choices[0]}
  }
  if(chosen===-1)return {status:"stuck",steps,remaining:[...remaining]};
  steps.push([chosen,next]);remaining.delete(chosen);desks.delete(next);
 }
 return {status:"unique",steps,remaining:[]};
}
function analyze(rows,clues=[]){
 const all=solve(rows),filtered=solve(rows,clues);
 return {baseCount:all.length,count:filtered.length,options:rows.map((_,i)=>[...new Set(filtered.map(p=>p[i]))].sort((a,b)=>a-b)),cycle:all.length?cycleWitness(rows,all[0]):null,peel:peel(rows)};
}
return {solve,holds,cycleWitness,peel,analyze};
});
