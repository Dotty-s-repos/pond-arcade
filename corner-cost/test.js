const assert=require('node:assert/strict'),M=require('./model'),data=require('./data.json'),fs=require('node:fs');
let n=0;
const stats={positions:0,dark_branching_endgames:0,forced_pass_positions:0,endgames_with_corner:0,terminal_positions:0,all_max_flip_moves_suboptimal:0,all_available_corners_suboptimal:0};
const q=[[M.START,'X']],seen=new Set([M.START+'X']);
function add(b,t){if(!seen.has(b+t)){seen.add(b+t);q.push([b,t])}}
for(let k=0;k<q.length;k++){
 let [b,t]=q[k],l=M.legal(b,t),o=M.other(t);stats.positions++;
 if(!l.length){if(M.legal(b,o).length){stats.forced_pass_positions++;add(b,o)}else stats.terminal_positions++;continue}
 for(const m of l)add(M.apply(b,t,m),o);
 let empty=[...b].filter(x=>x==='.').length;
 if(t==='X'&&empty>=2&&empty<=6&&l.length>=2){
  const s=M.scored(b,t),best=Math.max(...s.map(m=>m.value)),most=Math.max(...s.map(m=>m.flips.length)),corners=s.filter(m=>[0,3,12,15].includes(m.i));
  stats.dark_branching_endgames++;
  if(Math.max(...s.filter(m=>m.flips.length===most).map(m=>m.value))<best)stats.all_max_flip_moves_suboptimal++;
  if(corners.length){stats.endgames_with_corner++;if(Math.max(...corners.map(m=>m.value))<best)stats.all_available_corners_suboptimal++}
 }
}
assert.deepEqual(stats,data.stats);n+=7;
for(const rec of Object.values(data.cards)){
 let b=M.START,t='X';
 for(const i of rec.history){if(i===-1){assert.equal(M.legal(b,t).length,0);assert(M.legal(b,M.other(t)).length)}else{let m=M.legal(b,t).find(m=>m.i===i);assert(m);b=M.apply(b,t,m)}t=M.other(t);n++}
 assert.equal(b,rec.board.join(''));assert.equal(t,'X');assert.equal(M.value(b,t),rec.value);assert.deepEqual(M.scored(b,t).map(m=>[m.i,m.flips.length,m.value]),rec.moves);n+=4;
}
const cases=JSON.parse(fs.readFileSync(__dirname+'/cases.json','utf8'));
for(const c of cases){let b=c.board.join('');assert.equal(M.value(b,'X'),c.value);assert.deepEqual(M.scored(b,'X').map(m=>[m.i,m.flips.length,m.value]),c.moves);n+=2}
console.log(q.length,'reachable states',n,'cross-engine assertions',stats);
