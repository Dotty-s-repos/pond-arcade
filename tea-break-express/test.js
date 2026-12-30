const assert=require('node:assert/strict'),M=require('./model'),cards=require('./cards.json'),refs=require('./reference.json');let n=0;function eq(a,b){assert.deepEqual(a,b);n++}
for(let i=0;i<cards.length;i++){const c=cards[i],r=refs[i];for(const {s,moves,distance} of r.states){eq(M.distance(c,s),distance);for(const a of M.actions){const before=s.slice();eq(M.move(c,s,a).state,moves[a]);eq(s,before)}}
let s=M.initial(c);eq(M.distance(c,s),r.par);for(const a of r.route)s=M.move(c,s,a).state;eq(M.won(c,s),true);eq(M.distance(c,s),0);
}console.log(n+' model assertions passed');
