const M=require('./quay'),O=require('./oracle.json'),assert=require('assert/strict');
let count=0;function eq(a,b){assert.deepEqual(a,b);count++}
let states=new Map([[M.signature(M.initial()),M.initial()]]),q=[M.initial()],edges=0;
for(let i=0;i<q.length;i++)for(const a of M.available(q[i])){const x=M.step(q[i],a);eq(x.accepted,true);edges++;let k=M.signature(x.state);if(!states.has(k)){states.set(k,x.state);q.push(x.state)}}
eq(states.size,O.report.states);eq(edges,O.report.edges);
for(const {state:s,actions,route} of O.states){
 eq(states.has(M.signature(s)),true);eq(M.available(s).slice().sort(),Object.keys(actions).sort());
 const v=M.scene(s);eq(v.actions.map(x=>x.id),M.available(s));eq(v.arrival,s.arrival);eq(v.read,s.read);eq(v.tide,s.tide);
 if(s.arrival){eq(v.hint.includes('ferry has arrived')||v.hint.includes('ticket has been read'),true);eq(v.actions.some(x=>['bell','signal','wait','key','striker','lamp'].includes(x.id)),false)}
 if(s.read)eq(v.actions.some(x=>x.id==='read'),false);
 if(s.place==='yard')eq(v.objects[0].startsWith('Empty bench'),s.key);
 if(s.place==='workshop'){eq(v.objects[0].startsWith('Open cabinet'),s.striker);eq(v.objects[1].startsWith('Empty lantern hook'),s.lamp)}
 if(s.place==='pier'){eq(v.objects[0]==='Ferry at the pier',!!s.arrival);eq(v.objects[1]==='Read ticket',s.read)}

 const seeded=M.session();for(const a of route){eq(seeded.select(a),true);eq(seeded.confirm().accepted,true)}
 eq(seeded.snapshot().state,s);
 for(const a of M.actions){
  const n=actions[a],x=M.step(s,a);eq(x.accepted,!!n);eq(x.state,n||s);
  const game=M.session(s);eq(game.confirm().accepted,false);
  eq(game.select(a),!!n);eq(game.snapshot().state,s);
  eq(game.confirm().accepted,!!n);eq(game.snapshot().state,n||s);eq(game.snapshot().selected,null);
  eq(game.confirm().accepted,false);eq(game.snapshot().state,n||s);
  eq(game.undo(),!!n);eq(game.snapshot().state,s);
  game.select(a);game.cancel();eq(game.confirm().accepted,false);eq(game.snapshot().state,s);
  game.select(a);game.reset();eq(game.snapshot().state,M.initial());eq(game.confirm().accepted,false);
 }
}
for(const method of ['bell','signal']){
 const game=M.session();for(const a of O.report[method].example){eq(game.select(a),true);eq(game.confirm().accepted,true)}
 eq(game.snapshot().state.arrival,method);eq(game.snapshot().state.read,true);
}
console.log(count.toLocaleString('en-US')+' graph, state, hint and two-stage interaction assertions passed');
