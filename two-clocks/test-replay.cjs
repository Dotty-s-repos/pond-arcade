const assert=require('node:assert/strict');
const config=require('./map.json');
const report=require('./report.json');
const E=require('./expedition.js');
const R=require('./replay.js').create(config,E);
const points=config.points.map(p=>p.xy);
let count=0,ticks=0,crewFrames=0,earlyPasses=0;
function* perms(a){if(!a.length){yield [];return;}for(const i of a)for(const rest of perms(a.filter(x=>x!==i)))yield [i,...rest];}
function independent(route,t){
  let tick=t,from=0,visited=[],walked=0,early=0;
  for(const to of [...route,0]){
   const [x,y]=points[from],[u,v]=points[to],dx=Math.abs(u-x),dy=Math.abs(v-y),len=dx+dy;
   if(tick>=len){tick-=len;walked+=len;if(to)visited.push(to);from=to;continue;}
   const a=Math.min(dx,tick),b=Math.min(dy,Math.max(0,tick-dx));
   const xy=[x+Math.sign(u-x)*a,y+Math.sign(v-y)*b];
   if(route.some(i=>i!==to&&!visited.includes(i)&&xy[0]===points[i][0]&&xy[1]===points[i][1]))early++;
   return {xy,visited,walked:walked+tick,home:false,early};
  }
  return {xy:points[0],visited,walked,home:true,early};
}
for(const p of perms([1,2,3,4,5,6,7]))for(let n=2;n<=5;n++){
 const routes=[p.slice(0,n),p.slice(n)];
 if(!routes[0].includes(1)||!routes[1].includes(2))continue;
 const game=R.build(routes);assert(game);count++;
 assert.equal(game.at(-1),null);assert.equal(game.at(0.5),null);assert.equal(game.at(game.metrics.finish+1),null);
 for(let t=0;t<=game.metrics.finish;t++){
   const s=game.at(t);ticks++;let steps=0,collected=0,home=0;
   for(let i=0;i<2;i++){
    const a=independent(routes[i],t),b=s.teams[i];crewFrames++;
    assert.deepEqual(b.xy,a.xy);assert.deepEqual(b.collected,a.visited);assert.equal(b.elapsed,a.walked);assert.equal(b.home,a.home);
    assert.deepEqual(b.path.at(-1),b.xy);
    steps+=a.walked;collected+=a.visited.length;home+=a.home?1:0;earlyPasses+=a.early;
   }
   assert.equal(s.steps,steps);assert.equal(s.collected,collected);assert.equal(s.home,home);
 }
 const end=game.at(game.metrics.finish);assert.equal(end.steps,game.metrics.travel);assert.equal(end.home,2);assert.equal(end.collected,7);
}
assert.equal(count,report.full_routes);
for(const invalid of ["","1x2","1.2","0 3","8","-1","1,"," 1 2 #","1/2"])assert.equal(R.parse(invalid),null);
assert.deepEqual(R.parse("1, 3  5"),[1,3,5]);
assert.equal(R.build([[1,3,3],[2,4,5,6,7]]),null);
assert.equal(R.build([[2,1,3],[4,5,6,7]]),null);assert.equal(R.build([[1],[2,3,4,5,6,7]]),null);
console.log({count,ticks,crewFrames,earlyPasses});
