"use strict";
const assert=require("node:assert/strict"),C=require("./courier"),cards=require("./boards.json"),fixtures=require("./fixtures.json");
let checks=0;function eq(a,b){assert.deepEqual(a,b);checks++}
function unpack(s){return {x:s[0],y:s[1],dir:s[2],mask:s[3]}}
function pack(s){return s&&[s.x,s.y,s.dir,s.mask]}
let transitions=0,totalStates=0;
for(const card of cards){
 const b=C.prepare(card.rows),f=fixtures.find(f=>f.id===card.id);
 const solution=C.shortest(b);eq(solution.distance,f.best);
 const sample=C.run(b,card.sample);eq(sample.status,"delivered");eq(sample.expanded,f.best);eq(sample.frames.length,f.best+1);
 eq(C.run(b,solution.route).status,"delivered");eq(C.run(b,solution.route.slice(0,-1)).status,"unfinished");
 eq(C.run(b,"").status,"unfinished");eq(C.run(b,"?").status,"syntax");
 for(const [s,...out] of f.transitions){for(let j=0;j<3;j++){eq(pack(C.step(b,unpack(s),"FLR"[j])),out[j]);transitions++}totalStates++}
 // Independent fixture counts reachable state graph, not only shortest routes.
 const queue=[C.initial(b)],seen=new Set([pack(queue[0]).join(",")]);
 for(let i=0;i<queue.length;i++)for(const op of "FLR"){
  const s=C.step(b,queue[i],op);if(!s)continue;
  const k=pack(s).join(",");if(!seen.has(k)){seen.add(k);queue.push(s)}
 }
 eq(seen.size,f.reachable);
}
let seed=1807;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function tree(depth){
 let s="",expanded="",blocks=0;
 for(let i=0,n=1+rand(3);i<n;i++){
  if(depth&&rand(3)===0){
   const k=2+rand(4),child=tree(depth-1);
   s+=k+" { "+child.s+" } "; expanded+=child.expanded.repeat(k);blocks+=1+child.blocks;
  }else{const op="FLR"[rand(3)];s+=op+(rand(2)?" ":"\n");expanded+=op;blocks++}
 }
 return {s,expanded,blocks};
}
let valid=0,over=0;
for(let i=0;i<5000;i++){
 const t=tree(4),p=C.parse(t.s);
 if(t.expanded.length>256){eq(p.ok,false);over++}
 else{
  eq(p.ok,true);eq(p.actions.map(a=>a.op).join(""),t.expanded);eq(p.blocks,t.blocks);
  for(const a of p.actions)eq(t.s[a.offset],a.op);
  valid++;
 }
}
for(const [s,pos] of [["1{F}",0],["0",0],["F}",1],["2{}",2],["2{   }",5],["2 F",2],["2{F",3],["2{F}?",4],["2{2{2{2{2{2{2{F}}}}}}}",12],["F".repeat(257),256],[" ".repeat(2049),2048]]){
 const o=C.parse(s);eq(o.ok,false);eq(o.offset,pos);
}
eq(C.parse("2{2{2{2{2{2{F}}}}}}").actions.length,64);
eq(C.parse("4{4{4{4{F}}}}").actions.length,256);
eq(C.parse("4{4{4{4{F}}}}F").ok,false);
eq(C.parse(" \n\t").actions.length,0);
let blocked=C.run(C.prepare(cards[0].rows),"R F");
eq(blocked.status,"blocked");eq(blocked.action,1);eq(blocked.offset,2);eq(blocked.frames.length,2);
for(const invalid of [[],["SS","EE"],["S.","E"],["S?E"],["..."],["SE","..","."],["S"+"*".repeat(13)+"E"]])assert.throws(()=>C.prepare(invalid));
console.log({checks,totalStates,transitions,randomPrograms:5000,valid,over,boards:cards.length});
// Generate all strings up to length 7 using increasing AST cost, independent of compressor splits.
const maxlen=7,byCost=[new Set([""])],minCost=new Map([["",0]]);
for(let cost=1;cost<=maxlen;cost++){
 const found=new Set(cost===1?["F","L","R"]:[]);
 if(cost>1)for(const w of byCost[cost-1])for(let count=2;count<=9;count++){
  const v=w.repeat(count);if(v.length<=maxlen)found.add(v);
 }
 for(let a=1;a<cost;a++)for(const u of byCost[a])for(const v of byCost[cost-a])if(u.length+v.length<=maxlen)found.add(u+v);
 const newWords=new Set([...found].filter(w=>!minCost.has(w)));
 for(const w of newWords)minCost.set(w,cost);
 byCost.push(newWords);
}
let compressionChecks=0;
for(const [word,cost] of minCost){
 const c=C.compress(word),p=C.parse(c.source);eq(c.cost,cost);eq(p.blocks,cost);
 eq(p.actions.map(a=>a.op).join(""),word);compressionChecks+=3;
}
eq(minCost.size,(3**(maxlen+1)-1)/2);
for(const card of cards){
 const b=C.prepare(card.rows),s=C.shortest(b),c=C.compress(s.route);
 eq(C.run(b,c.source).status,"delivered");eq(C.parse(c.source).blocks,c.cost);eq(C.run(b,c.source).expanded,s.distance);
}
console.log({compressionWords:minCost.size,compressionChecks,totalChecks:checks});
