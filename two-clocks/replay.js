"use strict";
(function(root){
function create(config,Expedition){
 const e=Expedition.create(config);
 const points=config.points;
 function parse(text){
  const s=text.trim();
  if(!/^[1-7](?:[\s,]+[1-7])*$/.test(s))return null;
  return s.split(/[\s,]+/).map(Number);
 }
 function build(routes){
  const metrics=e.metrics(routes);
  if(!metrics?.complete)return null;
  const crews=routes.map((r,t)=>{
   const path=e.path(r);
   let prev=0,clock=0;
   const arrival=r.map(id=>{
    const a=points[prev].xy,b=points[id].xy;
    clock+=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
    prev=id;return {id,tick:clock};
   });
   return {path,arrival,finish:metrics.times[t]};
  });
  function at(tick){
   if(!Number.isInteger(tick)||tick<0||tick>metrics.finish)return null;
   const teams=crews.map(c=>{
    const elapsed=Math.min(tick,c.finish);
    return {xy:c.path[elapsed],elapsed,home:tick>=c.finish,
     collected:c.arrival.filter(a=>a.tick<=tick).map(a=>a.id),
     path:c.path.slice(0,elapsed+1)};
   });
   return {tick,teams,steps:teams.reduce((n,t)=>n+t.elapsed,0),
    collected:teams.flatMap(t=>t.collected).length,home:teams.filter(t=>t.home).length};
  }
  return {metrics,crews,at};
 }
 return {parse,build};
}
if(typeof module!=="undefined")module.exports={create};
else root.Replay={create};
})(typeof globalThis!=="undefined"?globalThis:this);
