const assert=require('node:assert/strict'),M=require('./model'),oracle=require('./oracle.json');let n=0;
for(const c of oracle){
 const a=M.analyze(c.cfg);assert.equal(a.states.length,c.states);assert.equal(a.d.size,c.states);assert.equal(a.d.get(M.key(c.cfg.start)),c.shortest);n+=3;
 for(const r of c.records){
  assert.equal(a.d.get(M.key(r.state))??null,r.distance);n++;
  for(let i=0;i<5;i++){let p=M.inspect(c.cfg,r.state,i);assert.deepEqual(p.ok?p.next:null,r.next[i]);n++}
 }
 let s=c.cfg.start;
 for(const i of c.route){let p=M.inspect(c.cfg,s,i);assert(p.ok);s=p.next;n++}
 assert(M.win(c.cfg,s));n++;
}
console.log(n,'model assertions matched independent oracle');
