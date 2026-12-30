const M=(()=>{
const actions=['N','E','S','W','R'],dirs={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
const initial=c=>{let y=c.rows.findIndex(r=>r.includes('S'));return [c.rows[y].indexOf('S'),y,c.capacity,0]};
const key=s=>s.join(',');
const tile=(c,x,y)=>c.rows[y]?.[x]??'#';
const won=(c,s)=>tile(c,s[0],s[1])==='G'&&s[3]===1;
function move(c,s,a){
 if(won(c,s))return {reason:'Delivered'};
 let [x,y,e,p]=s;
 if(a==='R'){
  if(tile(c,x,y)!=='B')return {reason:'No tea bench here'};
  if(e===c.capacity)return {reason:'Stamina already full'};
  return {state:[x,y,c.capacity,p],reason:'Tea restores stamina'};
 }
 if(!dirs[a])return {reason:'Unknown action'};
 let [dx,dy]=dirs[a];x+=dx;y+=dy;const t=tile(c,x,y),cost=t==='^'?2:1;
 if(t==='#')return {reason:'Blocked path'};
 if(e<cost)return {reason:'Needs '+cost+' stamina'};
 return {state:[x,y,e-cost,p||Number(t==='P')],reason:t==='P'&&!p?'Parcel picked up':'Costs '+cost+' stamina'};
}
function distance(c,s){
 const q=[[s,0]],seen=new Set([key(s)]);
 for(let i=0;i<q.length;i++){const [u,d]=q[i];if(won(c,u))return d;
 for(const a of actions){const v=move(c,u,a).state;if(v&&!seen.has(key(v))){seen.add(key(v));q.push([v,d+1])}}}
 return null;
}
return {initial,key,tile,won,move,distance,actions}
})();if(typeof module!=='undefined')module.exports=M;
