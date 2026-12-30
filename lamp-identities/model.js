(function(root){
"use strict";
const CASES=[
 {name:"The ticket drawer",short:"Four near-identical scraps",vectors:[[2,0,3],[0,0,1],[3,0,1],[1,0,3]],start:2},
 {name:"The parcel cabinet",short:"One useful first lamp, adaptive second",vectors:[[1,3,2],[3,0,3],[0,2,1],[2,1,2],[1,0,0],[0,3,0],[2,3,1],[1,2,3],[3,0,1],[1,1,3],[2,1,0],[1,3,1]],start:5},
 {name:"The museum vault",short:"Twelve samples, a three-lamp guarantee",vectors:[[2,0,3],[0,3,0],[3,3,0],[2,2,0],[1,0,3],[3,0,2],[2,0,0],[0,2,0],[2,3,1],[1,2,3],[3,0,0],[2,0,2]],start:7}
];
const LAMPS=["Red probe","Green probe","Blue probe"];
const label=i=>String.fromCharCode(65+i);
function response(v,j){return v.map((x,i)=>i===j?2*x:3);}
function full(c){return (1<<c.vectors.length)-1;}
function ids(c,mask){return c.vectors.map((_,i)=>i).filter(i=>mask&(1<<i));}
function partition(c,mask,j){let g=[0,0,0,0];for(let i of ids(c,mask))g[c.vectors[i][j]]|=1<<i;return g.filter(Boolean);}
const tables=CASES.map(c=>{
 const m=new Map([[0,0]]);function solve(mask){if(m.has(mask))return m.get(mask);if((mask&(mask-1))===0){m.set(mask,0);return 0;}let best=Infinity;for(let j=0;j<3;j++){let g=partition(c,mask,j);if(g.length>1)best=Math.min(best,1+Math.max(...g.map(solve)));}m.set(mask,best);return best;}for(let mask=1;mask<=full(c);mask++)solve(mask);return m;
});
function depth(k,mask){return tables[k].get(mask);}
function worst(k,mask,j){if(depth(k,mask)===0)return 0;const g=partition(CASES[k],mask,j);return g.length===1?Infinity:1+Math.max(...g.map(x=>depth(k,x)));}
function fresh(k,round=0){let c=CASES[k];return {k,round,hidden:(c.start+round)%c.vectors.length,history:[],solved:false};}
function candidates(s){const c=CASES[s.k];return ids(c,full(c)).filter(i=>s.history.every(j=>c.vectors[i][j]===c.vectors[s.hidden][j]));}
function mask(s){return candidates(s).reduce((x,i)=>x|(1<<i),0);}
function measure(s,j){if(s.solved||!Number.isInteger(j)||j<0||j>2||s.history.includes(j))return s;return {...s,history:s.history.concat(j)};}
function undo(s){if(s.solved)return {...s,solved:false};if(!s.history.length)return s;return {...s,history:s.history.slice(0,-1)};}
function submit(s,i){const left=candidates(s);return !s.solved&&left.length===1&&left[0]===i?{...s,solved:true}:s;}
function fixedCount(k,mask){const c=CASES[k],left=ids(c,mask);for(let n=0;n<4;n++)for(let bits=0;bits<8;bits++){const js=[0,1,2].filter(j=>bits&(1<<j));if(js.length!==n)continue;if(new Set(left.map(i=>js.map(j=>c.vectors[i][j]).join(","))).size===left.length)return n;}}
const api={CASES,LAMPS,label,response,full,ids,partition,depth,worst,fresh,candidates,mask,measure,undo,submit,fixedCount};if(typeof module!=="undefined")module.exports=api;else root.LampIdentity=api;
})(globalThis);
