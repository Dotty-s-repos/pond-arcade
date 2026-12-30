const Model=(()=>{
 const start=l=>({bugs:l.starts.map(([x,y])=>y*l.rows[0].length+x).sort((a,b)=>a-b),phase:0});
 const key=s=>s.phase+":"+s.bugs.join(",");
 function actions(l,s){
   if(!s.bugs.length)return [];
   const w=l.rows[0].length, tiles=l.rows.join("");
   let out=[{from:null,to:null,next:{bugs:s.bugs.slice(),phase:1-s.phase}}];
   for(const from of s.bugs)for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
     const x=from%w+dx,y=Math.floor(from/w)+dy,to=y*w+x;
     if(x<0||x>=w||y<0||y>=l.rows.length||s.bugs.includes(to)||!(".P"+"ab"[s.phase]).includes(tiles[to]))continue;
     let bugs=s.bugs.filter(p=>p!==from);if(tiles[to]!=="P")bugs.push(to);bugs.sort((a,b)=>a-b);
     out.push({from,to,next:{bugs,phase:1-s.phase}});
   }
   return out;
 }
 function complete(l){
   let initial=start(l),queue=[initial],nodes=new Map([[key(initial),initial]]),reverse=new Map(),paths=new Map([[key(initial),1]]),dist=new Map([[key(initial),0]]);
   for(let i=0;i<queue.length;i++){
     const s=queue[i],k=key(s);
     for(const a of actions(l,s)){
       const t=key(a.next);if(!reverse.has(t))reverse.set(t,[]);reverse.get(t).push(k);
       if(!nodes.has(t)){queue.push(a.next);nodes.set(t,a.next);dist.set(t,dist.get(k)+1);paths.set(t,0);}
       if(dist.get(t)===dist.get(k)+1)paths.set(t,paths.get(t)+paths.get(k));
     }
   }
   let ends=queue.filter(s=>!s.bugs.length).map(key),remaining=new Map(ends.map(k=>[k,0])),back=ends.slice();
   for(let i=0;i<back.length;i++)for(const p of reverse.get(back[i])||[])if(!remaining.has(p)){remaining.set(p,remaining.get(back[i])+1);back.push(p);}
   let best=remaining.get(key(initial)),count=ends.filter(k=>dist.get(k)===best).reduce((n,k)=>n+paths.get(k),0);
   return {best,count,remaining,nodes};
 }
 return {start,key,actions,complete};
})();
if(typeof module!=="undefined")module.exports=Model;
