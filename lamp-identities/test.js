const M=require("./model.js"),A=require("node:assert/strict"),crypto=require("node:crypto");
let checks=0,rows=[];function check(x){A(x);checks++;}
for(let k=0;k<M.CASES.length;k++){
 const c=M.CASES[k],all=M.full(c);
 for(let mask=0;mask<=all;mask++){
  const d=M.depth(k,mask),f=M.fixedCount(k,mask),w=[0,1,2].map(j=>M.worst(k,mask,j)).map(v=>Number.isFinite(v)?v:-1);rows.push([k,mask,d,f,...w]);
  check(d<=f);check(d<=3);
 }
 // Every hidden identity with every measurement permutation prefix.
 for(let round=0;round<c.vectors.length;round++){
  const initial=M.fresh(k,round);
  let explored=0;
  function walk(s){
   explored++;
   let left=M.candidates(s);check(left.includes(s.hidden));check(s.history.length<=3);
   for(let j=0;j<3;j++){
    let r=M.response(c.vectors[s.hidden],j);check(r[j]===2*c.vectors[s.hidden][j]&&r.every((v,i)=>i===j||v===3));
    if(s.history.includes(j)){check(M.measure(s,j)===s);continue;}
    let next=M.measure(s,j);check(M.candidates(next).length<=left.length);check(JSON.stringify(M.undo(next))===JSON.stringify(s));walk(next);
   }
   for(let i=0;i<c.vectors.length;i++)check(M.submit(s,i).solved===(left.length===1&&left[0]===i));
  }
  walk(initial);check(explored===16);
  let s=initial;while(M.candidates(s).length>1){let j=[0,1,2].find(j=>M.worst(k,M.mask(s),j)===M.depth(k,M.mask(s)));s=M.measure(s,j);}
  check(s.history.length<=M.depth(k,all));let solved=M.submit(s,s.hidden);check(solved.solved);check(!M.undo(solved).solved);
 }
 console.log(c.name,"depth",M.depth(k,all),"first",[0,1,2].map(j=>M.worst(k,all,j)),"fixed",M.fixedCount(k,all));
}
console.log(rows.length,"subsets; digest",crypto.createHash("sha256").update(JSON.stringify(rows)).digest("hex"),checks,"model checks");
