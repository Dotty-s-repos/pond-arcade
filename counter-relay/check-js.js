const assert=require("node:assert/strict"), R=require("./relay.js");
let checks=0,total=0;
for(const [i,c] of R.CARDS.entries()){
 const d=R.census(c);assert.equal(d.size,[240,2700][i]);
 let g=R.newGame(c);assert.equal(d.get(R.key(g.stacks)),[5,20][i]);
 for(const [k,dist] of d){
  let s=k.split("|");
  for(let a=0;a<3;a++)for(let b=0;b<3;b++){
   const expected=R.move(s,a,b,c.cap);
   let fresh={...R.newGame(c),stacks:s}, h=R.select(R.select(fresh,a),b);
   checks++;
   if(expected){total++;assert.deepEqual(h.stacks,expected);assert.equal(h.history.length,1);assert.deepEqual(R.undo(h).stacks,s);assert.ok(Math.abs(d.get(R.key(expected))-dist)<=1);}
   else assert.deepEqual(h.stacks,s);
  }
 }
 while(R.key(g.stacks)!==R.key(c.goal)){
  let k=R.key(g.stacks), best=R.STEPS.find(([a,b])=>{let t=R.move(g.stacks,a,b,c.cap);return t&&d.get(R.key(t))===d.get(k)-1;});
  g=R.select(R.select(g,best[0]),best[1]);
 }
 assert.equal(g.history.length,[5,20][i]);
 assert.equal(g.message,"Order up! Both recipes match.");
}
console.log(checks+" tray pairs, "+total+" legal moves verified");
