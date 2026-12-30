const D=(()=>{
const cells='.#^BSPG',singles='SPG';
function validate(c){
 if(!c||typeof c!=='object'||Array.isArray(c))return 'Expected an object';
 if(Object.keys(c).sort().join(',')!=='capacity,name,rows')return 'Expected only name, capacity, rows';
 if(typeof c.name!=='string'||!c.name.trim()||c.name.length>64)return 'Name must contain 1–64 characters';
 if(!Number.isInteger(c.capacity)||c.capacity<2||c.capacity>8)return 'Capacity must be an integer from 2 through 8';
 if(!Array.isArray(c.rows)||c.rows.length<3||c.rows.length>8||typeof c.rows[0]!=='string'||c.rows[0].length<3||c.rows[0].length>8||!c.rows.every(r=>typeof r==='string'&&r.length===c.rows[0].length&&[...r].every(x=>cells.includes(x))))return 'Use a 3–8 by 3–8 rectangle with . # ^ B S P G tiles';
 for(const x of singles)if(c.rows.join('').split(x).length!==2)return 'Place exactly one '+x+' tile';
 return null;
}
function paint(c,x,y,t){
 if(!Number.isInteger(x)||!Number.isInteger(y)||!c.rows[y]||x<0||x>=c.rows[y].length||!cells.includes(t)||t.length!==1)return null;
 if(c.rows[y][x]===t)return null;
 let rows=c.rows.map(r=>[...r]);if(singles.includes(t)){for(const r of rows)for(let i=0;i<r.length;i++)if(r[i]===t)r[i]='.'}
 rows[y][x]=t;
 return {...c,rows:rows.map(r=>r.join(''))};
}
function analyze(c){
 let error=validate(c);if(error)return {error};
 let s=M.initial(c),key=M.key(s),q=[s],seen=new Map([[key,{d:0,n:1n}]]),best=null,count=0n;
 for(let i=0;i<q.length;i++){
  let u=q[i],curr=seen.get(M.key(u));
  if(best!==null&&curr.d>best)break;
  if(M.won(c,u)){best=curr.d;count+=curr.n;continue}
  for(const a of M.actions){let v=M.move(c,u,a).state;if(!v)continue;let k=M.key(v);
   if(!seen.has(k)){seen.set(k,{d:curr.d+1,n:0n});q.push(v)}
   let next=seen.get(k);if(next.d===curr.d+1)next.n+=curr.n;
  }
 }
 const noBudget=geometry(c);
 return {turns:best,shortest:count.toString(),noBudget};
}
function geometry(c){
 const [x,y]=M.initial(c);let queue=[[x,y,0,0]],vis=new Set([[x,y,0].join(',')]);
 for(let i=0;i<queue.length;i++){let [x,y,p,d]=queue[i];if(p&&M.tile(c,x,y)==='G')return d;
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){let xx=x+dx,yy=y+dy,t=M.tile(c,xx,yy);if(t==='#')continue;
   let pp=p||Number(t==='P'),k=[xx,yy,pp].join(',');if(!vis.has(k)){vis.add(k);queue.push([xx,yy,pp,d+1])}
  }
 }return null;
}
function importCard(text){if(typeof text!=='string'||text.length>4096)return {error:'JSON must be at most 4096 characters'};try{let c=JSON.parse(text),error=validate(c);return error?{error}:{card:c}}catch{return {error:'Invalid JSON'}}}
return {validate,paint,analyze,geometry,importCard,cells}
})();if(typeof module!=='undefined')module.exports=D;
