'use strict';
const names=['Reed','Plum','Gold'];
const blank=[0,0];
function merge(a,b){
  const [i,x]=a,[j,y]=b;
  if(!x)return b.slice();if(!y)return a.slice();
  if(i===j)return [i,x+y];
  return x===y?blank.slice():x>y?[i,x-y]:[j,y-x];
}
const key=v=>v.join(',');
const label=v=>v[1]?names[v[0]]+' '+v[1]:'Blank 0';
function outcomes(q){
  if(!Array.isArray(q)||!q.length||q.length>10)throw Error('Queue must contain 1–10 stacks');
  const memo=new Map();
  function solve(lo,hi){
    const k=lo+':'+hi;
    if(memo.has(k))return memo.get(k);
    const result=new Map();
    if(hi-lo===1)result.set(key(q[lo]),1);
    else for(let split=lo+1;split<hi;split++){
      for(const [a,n] of solve(lo,split))for(const [b,m] of solve(split,hi)){
        const out=key(merge(a.split(',').map(Number),b.split(',').map(Number)));
        result.set(out,(result.get(out)||0)+n*m);
      }
    }
    memo.set(k,result);return result;
  }
  return solve(0,q.length);
}
const cards=[
{name:'Three stamps',q:[[0,1],[1,1],[2,1]],goal:[0,1]},
{name:'The quiet counter',q:[[0,3],[1,2],[2,2],[0,1]],goal:[0,2]},
{name:'Reed at closing',q:[[2,3],[0,2],[1,3],[2,1],[0,2]],goal:[0,1]},
{name:'No ink left',q:[[0,1],[1,3],[2,2],[0,2],[1,1],[2,1]],goal:[0,0]},
{name:'One more envelope',q:[[2,2],[1,1],[0,3],[2,1],[1,2],[0,1],[2,2]],goal:[0,2]},
{name:'Impossible invoice',q:[[2,2],[1,1],[0,3],[2,1],[1,2],[0,1],[2,2]],goal:[1,6]},
];
if(typeof module!=='undefined')module.exports={merge,key,label,outcomes,cards};
