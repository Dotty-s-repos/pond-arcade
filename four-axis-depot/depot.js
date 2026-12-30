/* Four-Axis Depot: a finite symmetric lattice, not a chess/timeline engine. */
(function(root){
"use strict";
const key=p=>p.join(","), parse=s=>s.split(",").map(Number);
function build(spec){
 const points=[];
 for(let a=spec.min;a<=spec.max;a++)for(let b=spec.min;b<=spec.max;b++)for(let c=spec.min;c<=spec.max;c++)for(let d=spec.min;d<=spec.max;d++)points.push([a,b,c,d]);
 const inside=p=>p.length===4&&p.every(x=>Number.isInteger(x)&&x>=spec.min&&x<=spec.max);
 const crates=new Set(spec.blockers.map(key)), empty=new Set();
 const walls=on=>on?crates:empty;
 function directions(mode){
  const ds=[];
  if(mode===-1){
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j)for(const a of [-2,2])for(const b of [-1,1]){
    const d=[0,0,0,0];d[i]=a;d[j]=b;ds.push(d);
   }
  }else for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)for(let d=-1;d<=1;d++){
   const v=[a,b,c,d],support=v.filter(x=>x!==0).length;
   if(support&&(mode===0||support===mode))ds.push(v);
  }
  return ds;
 }
 const dirs=new Map(spec.modes.map(m=>[m.id,directions(m.support)]));
 const modeMap=new Map(spec.modes.map(m=>[m.id,m.support]));
 function classify(from,to,id,blocked){
  if(!inside(from)||!inside(to))return {ok:false,why:"outside"};
  if(blocked.has(key(from)))return {ok:false,why:"starting-crate"};
  if(key(from)===key(to))return {ok:false,why:"same"};
  if(blocked.has(key(to)))return {ok:false,why:"destination-crate"};
  const delta=to.map((x,i)=>x-from[i]), mag=delta.map(Math.abs).filter(x=>x).sort((a,b)=>a-b), k=modeMap.get(id);
  if(k===-1)return mag.length===2&&mag[0]===1&&mag[1]===2?{ok:true,via:[],why:"jump"}:{ok:false,why:"geometry"};
  if(k===undefined||k!==0&&mag.length!==k||mag[0]!==mag[mag.length-1])return {ok:false,why:"geometry"};
  const len=mag[0],via=[];
  for(let n=1;n<len;n++){
   const q=from.map((x,i)=>x+delta[i]*n/len);
   if(blocked.has(key(q)))return {ok:false,why:"ray-blocked",block:q,via};
   via.push(q);
  }
  return {ok:true,via,why:"slide"};
 }
 function neighbours(p,id,blocked){
  if(!inside(p)||blocked.has(key(p)))return [];
  const out=[],jump=modeMap.get(id)===-1;
  for(const dir of dirs.get(id)||[]){
   for(let n=1;n<=(jump?1:spec.max-spec.min);n++){
    const q=p.map((x,i)=>x+n*dir[i]);
    if(!inside(q)||blocked.has(key(q)))break;
    out.push(q);
   }
  }
  return out.sort((a,b)=>key(a).localeCompare(key(b)));
 }
 function search(p,id,blocked){
  const dist=new Map(),parent=new Map(),queue=[];
  if(inside(p)&&!blocked.has(key(p))){dist.set(key(p),0);queue.push(p);}
  for(let i=0;i<queue.length;i++)for(const q of neighbours(queue[i],id,blocked)){
   const k=key(q);if(dist.has(k))continue;
   dist.set(k,dist.get(key(queue[i]))+1);parent.set(k,key(queue[i]));queue.push(q);
  }
  return {dist,parent};
 }
 function route(result,to){
  let k=key(to);
  if(!result.dist.has(k))return null;
  const out=[parse(k)];
  while(result.parent.has(k)){k=result.parent.get(k);out.push(parse(k));}
  return out.reverse();
 }
 return {points,inside,walls,classify,neighbours,search,route,directions:dirs};
}
const api={key,parse,build};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FourAxis=api;
})(typeof globalThis!=="undefined"?globalThis:this);
