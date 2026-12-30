'use strict';
const Pairs=(()=>{
  const H=typeof module!=='undefined'?require('./model.js'):Hanoi;
  function compare(s,t){
    let i=s.length-1;while(i>=0&&s[i]===t[i])i--;
    if(i===-1)return {disc:0,one:0,two:null,best:0};
    const a=s[i],b=t[i],c=3-a-b, x=s.slice(0,i),y=t.slice(0,i);
    const one=H.distance(x,c)+1+H.distance(y,c);
    const two=H.distance(x,b)+2**i+1+H.distance(y,a);
    return {disc:i+1,one,two,best:Math.min(one,two),a,b,c};
  }
  const plain=m=>({disc:m.disc,from:m.from,to:m.to});
  const toCorner=(s,p)=>H.path(s,p).map(plain);
  const fromCorner=(s,p)=>toCorner(s,p).reverse().map(m=>({disc:m.disc,from:m.to,to:m.from}));
  function route(s,t,way){
    const k=compare(s,t),i=k.disc-1;
    if(i<0)return [];
    const {a,b,c}=k,x=s.slice(0,i),y=t.slice(0,i);
    if(way===undefined)way=k.one<=k.two?1:2;
    if(way===1)return [...toCorner(x,c),{disc:i+1,from:a,to:b},...fromCorner(y,c)];
    if(way===2)return [...toCorner(x,b),{disc:i+1,from:a,to:c},...toCorner(H.corner(i,b),a),{disc:i+1,from:c,to:b},...fromCorner(y,a)];
    throw Error('invalid route');
  }
  function frames(s,t,way){
    const r=route(s,t,way),f=[s.slice()];
    for(const m of r){
      const last=f[f.length-1];
      const legal=H.moves(last).find(z=>z.disc===m.disc&&z.from===m.from&&z.to===m.to);
      if(!legal)throw Error('illegal route'); f.push(legal.next);
    }
    if(f[f.length-1].some((p,i)=>p!==t[i]))throw Error('wrong destination');
    return {r,f};
  }
  return {compare,route,frames};
})();
if(typeof module!=='undefined')module.exports=Pairs;
