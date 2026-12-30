const assert=require("node:assert/strict"),crypto=require("node:crypto"),spec=require("./depot.json"),r=require("./report.json"),{key,build}=require("./depot.js");
const d=build(spec);let counts=0,edgeTotal=0,routeTotal=0,endpointTotal=0;
for(const [map,on] of [["empty",false],["crates",true]])for(const m of spec.modes){
 const w=d.walls(on),ref=r.maps[map][m.id],edges=[],seen=new Set(),hist={},components={};
 for(const a of d.points){
  if(w.has(key(a)))continue;
  const n=d.neighbours(a,m.id,w),ns=new Set(n.map(key));assert.equal(ns.size,n.length);
  for(const b of d.points){
   const result=d.classify(a,b,m.id,w);assert.equal(result.ok,ns.has(key(b)),[map,m.id,key(a),key(b)].join("/"));
   if(result.ok&&m.id!=="jump")assert(result.via.every(q=>d.inside(q)&&!w.has(key(q))));
   endpointTotal++;
  }
  for(const b of n)edges.push(key(a)+":"+key(b));
  counts++;
  if(!seen.has(key(a))){
   const aSearch=d.search(a,m.id,w);for(const k of aSearch.dist.keys()){assert(!seen.has(k));seen.add(k);}
   components[aSearch.dist.size]=(components[aSearch.dist.size]||0)+1;
  }
 }
 assert.equal(crypto.createHash("sha256").update(edges.sort().join("\n")).digest("hex"),ref.edgeDigest);
 assert.deepEqual(components,ref.components);
 const s=d.search(spec.origin,m.id,w);
 for(const p of d.points){
  const n=s.dist.get(key(p)),path=d.route(s,p);
  if(n===undefined){assert.equal(path,null);continue;}
  hist[n]=(hist[n]||0)+1;assert.equal(path.length,n+1);
  assert.deepEqual(path[0],spec.origin);assert.deepEqual(path.at(-1),p);
  for(let i=1;i<path.length;i++)assert(d.classify(path[i-1],path[i],m.id,w).ok);
  routeTotal++;
 }
 assert.deepEqual(hist,ref.histogram);
 assert.equal(s.dist.size,ref.reachable);
 assert.equal(d.directions.get(m.id).length,ref.directions);
 assert.deepEqual(d.neighbours(spec.origin,m.id,w).map(key).sort(),ref.originTargets.map(key).sort());
 edgeTotal+=edges.length;
}
console.log({counts,edgeTotal,routeTotal,endpointTotal});
