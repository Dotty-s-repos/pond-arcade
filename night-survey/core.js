'use strict';
const validFrame=(w,h,f)=>f&&Array.isArray(f.seen)&&Array.isArray(f.hidden)&&[...f.seen,...f.hidden].every(x=>Number.isInteger(x)&&x>=0&&x<w*h)&&new Set([...f.seen,...f.hidden]).size===f.seen.length+f.hidden.length&&f.hidden.length<=12;
function possibilities(f){
 let masks=[];
 for(let m=0;m<2**f.hidden.length;m++)masks.push(f.seen.concat(f.hidden.filter((_,j)=>m&(1<<j))).sort((a,b)=>a-b));
 return masks;
}
function adjacent(w,a,b){return Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))<=1}
function matching(w,a,b){
 if(a.length!==b.length)return null;
 let owners=Array(b.length).fill(-1);
 function augment(i,seen){
  for(let j=0;j<b.length;j++){
   if(seen.has(j)||!adjacent(w,a[i],b[j]))continue;
   seen.add(j);if(owners[j]<0||augment(owners[j],seen)){owners[j]=i;return true}
  }return false
 }
 for(let i=0;i<a.length;i++)if(!augment(i,new Set))return null;
 return owners.map((i,j)=>[a[i],b[j]]);
}
function solve(w,h,frames){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||w>5||h<1||h>5||!Array.isArray(frames)||frames.length<1||frames.length>5||!frames.every(f=>validFrame(w,h,f)))throw Error('Invalid survey');
 let paths=possibilities(frames[0]).map(s=>({last:s,frames:[s],moves:[]}));
 for(let f of frames.slice(1)){
  let next=[];
  for(let b of possibilities(f)){
   for(let a of paths){let match=matching(w,a.last,b);if(match!==null){next.push({last:b,frames:[...a.frames,b],moves:[...a.moves,match]});break}}
  }
  paths=next;
 }
 let witnesses={};
 paths.forEach(p=>{let n=p.last.length;if(!(n in witnesses))witnesses[n]={frames:p.frames,moves:p.moves}});
 let counts=Object.keys(witnesses).map(Number).sort((a,b)=>a-b);
 return{counts,witnesses}
}
if(typeof module==='object')module.exports={solve,matching,adjacent,possibilities};
