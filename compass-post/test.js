const M=require('./model.js'),cards=require('./cards.json'),ref=require('./reference.json'),assert=require('node:assert/strict');let n=0;const ck=(a,b)=>{assert.deepEqual(a,b);n++};
cards.forEach((c,i)=>{
 const states=ref[i];for(const [k,x] of Object.entries(states)){
  const v=k.split(',').map(Number),s=[v.slice(0,3),v.slice(3)];
  const res=M.graph(c,s);ck(res.distance,x.distance);ck(res.ways,x.ways);
  for(const a of M.keys){
   const p=M.preview(c,s,a);ck(p.ok,x.next[a]!==null);ck(M.key(p.state),x.next[a]??k);
   const sess={state:s,history:[]};const done=M.won(c,s),ok=M.act(c,sess,a);
   ck(ok,!done&&p.ok);ck(M.key(sess.state),ok?x.next[a]:k);
   ck(sess.history.length,ok?1:0);ck(M.undo(sess),ok);ck(M.key(sess.state),k);
  }
 }
 ck(M.graph(c,c.start),{distance:c.par,ways:c.shortest})
});console.log(n+' model assertions');
