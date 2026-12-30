(function(root){
"use strict";
const N=4;
function grid(mask){return Array.from({length:4},(_,r)=>Array.from({length:4},(_,c)=>(mask>>(r*4+c))&1))}
function run(line,bit,wrap){
 let best=0,current=0,start=0,which=0;const n=line.length;
 if(wrap&&line.every(x=>x===bit))return {length:Infinity,start:0};
 for(let t=0;t<(wrap?2*n:n);t++){if(line[t%n]===bit){if(!current)start=t;current++;if(current>best){best=current;which=start%n}}else current=0;}
 return {length:best,start:which};
}
function metrics(mask){
 const g=grid(mask);let finite=0,repeat=0,witness=null,total=0;
 for(const r of g)for(const x of r)total+=x;
 for(let i=0;i<4;i++)for(const [direction,line,bit] of [["weft",g[i],0],["warp",g.map(r=>r[i]),1]]){
  const f=run(line,bit,false),p=run(line,bit,true);finite=Math.max(finite,f.length);
  if(p.length>repeat){repeat=p.length;witness={direction,line:i,start:p.start,length:p.length}}
 }
 return {finite,repeat,total,witness};
}
function matches(mask,pins){return pins.every(([i,v])=>((mask>>i)&1)===v)}
const api={grid,run,metrics,matches};if(typeof module!=="undefined")module.exports=api;else root.FloatSeam=api;
})(globalThis);
