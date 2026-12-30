(function(root){
'use strict';
const dirs=['north','east','south','west'], delta=[[-1,0],[0,1],[1,0],[0,-1]];
const commands={L:'Turn left',R:'Turn right',F:'Walk forward',n:'Walk north',e:'Walk east',s:'Walk south',w:'Walk west'};
const keys=Object.keys(commands);
function walk(map,state,cmd){
 let [r,c,h]=state;
 if(!keys.includes(cmd))throw Error('Unknown instruction');
 if(cmd==='L'||cmd==='R')return {state:[r,c,(h+(cmd==='L'?3:1))%4],ok:true};
 const heading=cmd==='F'?h:'nesw'.indexOf(cmd);
 const [dr,dc]=delta[heading], nr=r+dr,nc=c+dc;
 return map[nr]?.[nc]==='.'?{state:[nr,nc,heading],ok:true}:{state:[r,c,h],ok:false,blocked:[nr,nc],direction:heading};
}
function preview(card,state,cmd){
 const moves=state.map((s,i)=>walk(card.maps[i],s,cmd)),ok=moves.every(m=>m.ok);
 return {ok,moves,state:ok?moves.map(m=>m.state):state};
}
const key=s=>s.flat().join(',');
function won(card,state){return state.every((s,i)=>s[0]===card.goal[i][0]&&s[1]===card.goal[i][1])}
function graph(card,start){
 let q=[start],dist=new Map([[key(start),0]]),counts=new Map([[key(start),1]]),end=Infinity,ways=0;
 for(let i=0;i<q.length;i++){
  const s=q[i],k=key(s),d=dist.get(k);
  if(d>end)break;
  if(won(card,s)){end=d;ways+=counts.get(k);continue;}
  for(const a of keys){
   const p=preview(card,s,a);if(!p.ok)continue;
   const v=key(p.state);
   if(!dist.has(v)){dist.set(v,d+1);counts.set(v,0);q.push(p.state)}
   if(dist.get(v)===d+1)counts.set(v,counts.get(v)+counts.get(k))
  }
 }
 return {distance:Number.isFinite(end)?end:null,ways};
}
function session(card){return {state:card.start.map(s=>s.slice()),history:[]}}
function act(card,s,cmd){
 if(won(card,s.state))return false;
 const p=preview(card,s.state,cmd);
 if(!p.ok)return false;
 s.history.push({cmd,state:s.state});s.state=p.state;return true;
}
function undo(s){const prev=s.history.pop();if(!prev)return false;s.state=prev.state;return true;}
const api={dirs,commands,keys,walk,preview,key,won,graph,session,act,undo};
if(typeof module!=='undefined')module.exports=api;else root.Post=api;
})(globalThis);
