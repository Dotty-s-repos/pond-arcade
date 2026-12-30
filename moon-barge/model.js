(function(root){
'use strict';
const W=5,H=7,DIR=[[-1,0],[0,1],[1,0],[0,-1],[0,0]],mod=x=>(x%W+W)%W,key=s=>s.join(',');
function barge(row,x,t){return row.type==='belt'&&row.base.includes(mod(x-row.dir*t))}
function win(c,s){return s[0]===c.goal[0]&&s[1]===c.goal[1]&&s[3]===(1<<c.stamps.length)-1}
function inspect(c,s,a){
 if(win(c,s))return {ok:false,why:'Delivery complete.'};
 const [y,x,t,b]=s,[dy,dx]=DIR[a];let Y=y+dy,X=x+dx,drift=0;
 if(Y<0||Y>=H||X<0||X>=W)return {ok:false,why:'Beyond the channel.'};
 const row=c.rows[Y];
 if(row.type==='dock'){
  if(!row.open.includes(X))return {ok:false,why:'Closed dock.'}
 }else{
  if(!barge(row,X,t))return {ok:false,why:'No barge at landing before the bell.'};
  drift=row.dir;X+=drift;
  if(X<0||X>=W)return {ok:false,why:'That barge exits the channel at the bell.'}
 }
 let mask=b;
 c.stamps.forEach(([sy,sx],i)=>{if(Y===sy&&X===sx)mask|=1<<i});
 return {ok:true,next:[Y,X,(t+1)%W,mask],drift};
}
function analyze(c){
 const queue=[c.start],edges=new Map(),seen=new Set([key(c.start)]),prev=new Map(),goals=[];
 for(let k=0;k<queue.length;k++){
  const s=queue[k],h=key(s);if(win(c,s)){goals.push(h);edges.set(h,[]);continue}
  let moves=[];
  for(let a=0;a<5;a++){
   let p=inspect(c,s,a);if(!p.ok)continue;
   let n=p.next,j=key(n);moves.push(j);
   if(!prev.has(j))prev.set(j,[]);prev.get(j).push(h);
   if(!seen.has(j)){seen.add(j);queue.push(n)}
  }
  edges.set(h,moves)
 }
 const d=new Map(goals.map(h=>[h,0])),q=[...goals];for(let k=0;k<q.length;k++){let h=q[k];for(let p of prev.get(h)||[])if(!d.has(p)){d.set(p,d.get(h)+1);q.push(p)}}
 return {states:queue,d};
}
const api={W,H,barge,win,inspect,analyze,key};
if(typeof module!=='undefined')module.exports=api;else root.MoonBarge=api;
})(typeof globalThis!=='undefined'?globalThis:this)
