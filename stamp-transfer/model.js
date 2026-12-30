const Route=(()=>{
  const initial=c=>({station:c.start,used:[]});
  const key=s=>s.station+':'+s.used.join(',');
  const has=(s,i)=>s.used.includes(i);
  const marked=(c,i)=>(c.req&(1<<i))!==0;
  const remaining=(c,s)=>Array.from({length:16},(_,i)=>i).filter(i=>marked(c,i)&&!has(s,i));
  const won=(c,s)=>s.station===c.end&&!remaining(c,s).length;
  const action=(c,s,i)=>Number.isInteger(i)&&i>=0&&i<16&&!won(c,s)&&Math.floor(i/4)===s.station&&!has(s,i)
    ?{station:c.ports[i],used:[...s.used,i].sort((a,b)=>a-b)}:null;
  const legal=(c,s)=>[0,1,2,3].map(x=>s.station*4+x).filter(i=>action(c,s,i));
  function planner(c){
    const memo=new Map();
    function min(s){
      const k=key(s); if(memo.has(k))return memo.get(k);
      let d=won(c,s)?0:Infinity;
      if(d!==0)for(const i of legal(c,s))d=Math.min(d,1+min(action(c,s,i)));
      memo.set(k,d);return d;
    }
    return {min,memo};
  }
  return {initial,key,has,marked,remaining,won,action,legal,planner};
})();
if(typeof module!=='undefined')module.exports=Route;
