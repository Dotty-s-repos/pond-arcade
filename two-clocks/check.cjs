const assert=require('node:assert/strict');
const map=require('./map.json');
const report=require('./report.json');
const e=require('./expedition.js').create(map);
const seen=new Set(),hist={};let adds=0,removes=0,full=0,states=0;
function test(routes){
 const key=JSON.stringify(routes);
 if(seen.has(key))return;seen.add(key);states++;
 assert(e.valid(routes));
 const m=e.metrics(routes);
 for(let t=0;t<2;t++){
   let route=routes[t],p=e.path(route);
   assert.deepEqual(p[0],map.points[0].xy);assert.deepEqual(p.at(-1),p[0]);
   let steps=0;
   for(let k=1;k<p.length;k++) assert.equal(Math.abs(p[k][0]-p[k-1][0])+Math.abs(p[k][1]-p[k-1][1]),1);
   for(let j=0,last=0;j<=route.length;j++){
     let next=route[j]??0; const a=map.points[last].xy,b=map.points[next].xy;
     steps+=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]); last=next;
   }
   assert.equal(m.times[t],steps);
   const reduced=e.remove(routes,t);removes++;
   if(route.length){assert.deepEqual(e.add(reduced,t,route.at(-1)),routes);}
   else assert.equal(reduced,null);
   for(let id=1;id<8;id++){
      const expected=route.length<5&&!routes.flat().includes(id)&&!(t===0&&id===2)&&!(t===1&&id===1);
      const next=e.add(routes,t,id);adds++;
      assert.equal(!!next,expected);
      if(next){assert.deepEqual(e.remove(next,t),routes);test(next);}
   }
 }
 if(m.complete){full++;let k=m.finish+','+m.travel;hist[k]=(hist[k]||0)+1;}
}
test(e.empty());
assert.equal(full,report.full_routes);assert.deepEqual(hist,report.histogram);
for(const f of report.frontier)assert.deepEqual(e.metrics(f.witness),{times:f.witness.map(r=>e.path(r).length-1),finish:f.finish,travel:f.travel,complete:true});
assert.equal(e.metrics([[1,1],[]]),null);assert.equal(e.add(e.empty(),0,2),null);
console.log({states,adds,removes,full,costPairs:Object.keys(hist).length});
