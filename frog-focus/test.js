const assert=require("node:assert/strict"),F=require("./model");
let n=0;function check(a,b){assert.deepEqual(a,b);n++}
const dirs=Object.keys(F.DIR),states=[F.start()],seen=new Set(["0,0,0"]);let win=null;
for(let u=0;u<states.length;u++){
 const s=states[u];if(F.won(s)&&win===null)win=s.steps;
 for(const key of dirs){
  const [dx,dy]=F.DIR[key],x=s.x+dx,y=s.y+dy;
  let expected=s;
  if(!(s.mask===7&&s.x===5&&s.y===4)&&y>=0&&y<5&&x>=0&&x<6&&F.MAP[y][x]!=="#"){
   let map=Object.fromEntries(F.stamps.map((v,i)=>[v.toString(),2**i]));expected={x,y,mask:s.mask|(map[[x,y].toString()]||0),steps:s.steps+1};
  }
  const got=F.step(s,key);check(got,expected);const k=[got.x,got.y,got.mask].join(",");if(!seen.has(k)){seen.add(k);states.push(got)}
 }
}
assert.ok(win>0);for(const scope of ["pixel","board","palette","button","other"])for(const key of [...dirs,"Enter"," ","Escape","a","toString"])for(const mod of [true,false])check(F.route(scope,key,mod),!mod&&dirs.includes(key)?{pixel:"cursor",board:"move"}[scope]||null:null);
for(const s of [F.BASE,F.NIGHT,F.SUN])for(let i=0;i<64;i++){
 for(const c of Object.keys(F.COLOR)){const next=F.paint(s,i,c);check(next.length,64);check(next[i],c);check(next.slice(0,i)+next.slice(i+1),s.slice(0,i)+s.slice(i+1))}
 for(const k of ["",...dirs]){let x=i%8,y=i>>3;if(k==="ArrowLeft")x--;if(k==="ArrowRight")x++;if(k==="ArrowUp")y--;if(k==="ArrowDown")y++;check(F.cursor(i,k),((Math.min(7,Math.max(0,y)))*8)+Math.min(7,Math.max(0,x)))}
 check(F.paint(s,i,"toString"),s);
}
console.log({reachableStates:states.length,shortestDelivery:win,assertions:n})
