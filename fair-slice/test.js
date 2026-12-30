const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),M=require('./model.js');let checks=0,maxStates=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'reference.json')));
for(const r of data){
 const n=r.n,cuts=M.divisors(n);eq(cuts,r.cuts);eq([...M.inventories(n-1,cuts.length)].length,r.inventories);
 let good=0;
 for(const x of r.rows){
  const actual=M.pack(n,x.counts);maxStates=Math.max(actual.states,maxStates);eq(actual.valid,x.valid);eq(actual.cost,x.cost);
  if(actual.valid){good++;eq(actual.plates.length,n);for(const p of actual.plates)eq(p.reduce((s,y)=>s+y,0),n-1);for(let i=0;i<cuts.length;i++)eq(actual.plates.flat().filter(v=>v===n/cuts[i]).length,x.counts[i]*cuts[i])}
 }
 eq(good,r.feasible);const o=M.optimize(n);eq(o.best,r.best);eq(o.winners.length,r.best_inventory_count);eq(o.winners.map(x=>x.join(',')).sort(),r.rows.filter(x=>x.valid&&x.cost===r.best).map(x=>x.counts.join(',')).sort());
}
for(const [n,c] of [[6,[0,0,0]],[6,[-1,3,3]],[5,[3]],[6,[1,1,1,2]]]){assert.throws(()=>M.pack(n,c));checks++;}
console.log(checks,'assertions; max failed capacity states',maxStates);
