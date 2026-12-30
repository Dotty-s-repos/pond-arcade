// Positions by increasing disc size, in {0,1,2}.
'use strict';
const Hanoi=(()=>{
  const corner=(n,p=0)=>Array(n).fill(p);
  const distance=(s,t=2)=>{
    let d=0;
    for(let i=s.length-1;i>=0;i--){
      if(s[i]!==t){d+=2**i;t=3-s[i]-t;}
    }
    return d;
  };
  function moves(s,t=2){
    const tops=[-1,-1,-1];
    s.forEach((p,i)=>{if(tops[p]===-1)tops[p]=i});
    const out=[];
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
      const i=tops[a];
      if(a!==b&&i>=0&&(tops[b]<0||tops[b]>i)){
        const next=s.slice();next[i]=b;
        out.push({from:a,to:b,disc:i+1,next,left:distance(next,t)});
      }
    }
    return out;
  }
  const hint=(s,t=2)=>moves(s,t).find(m=>m.left===distance(s,t)-1)||null;
  const ruler=(n,step)=>{
    if(!Number.isInteger(step)||step<1||step>=2**n)return null;
    let disc=1;while(step%2===0){step/=2;disc++}return disc;
  };
  function path(s,t=2){
    const out=[];
    while(distance(s,t)){const m=hint(s,t);if(!m)throw Error('no hint');out.push(m);s=m.next}
    return out;
  }
  return {corner,distance,moves,hint,ruler,path};
})();
if(typeof module!=='undefined')module.exports=Hanoi;
