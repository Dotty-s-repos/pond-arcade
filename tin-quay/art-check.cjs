const assert=require('assert/strict'),M=require('./quay'),A=require('./art'),O=require('./oracle.json');let count=0;function eq(a,b){assert.deepEqual(a,b);count++}
const unique=new Set();
for(const {state:s} of O.states){
 const v=M.scene(s),svg=A.draw(v);unique.add(svg);eq(A.draw(v),svg);
 if(s.place==='yard'){eq(svg.includes('BRASS KEY ON BENCH'),!s.key);eq(svg.includes('EMPTY BENCH'),s.key)}
 if(s.place==='workshop'){eq(svg.includes('CABINET OPEN'),s.striker);eq(svg.includes('SHUTTER LANTERN'),!s.lamp)}
 if(s.place==='pier'){eq(svg.includes('HIGH WATER'),s.tide==='high');eq(svg.includes('LOW WATER'),s.tide==='low');eq(svg.includes('TICKET READ'),s.read);eq(svg.includes('>TICKET<'),!!s.arrival&&!s.read)}
}
console.log(count+' static art assertions; '+unique.size+' distinct room drawings');
