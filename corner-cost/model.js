(function(root){
'use strict';
const START='.....OX..XO.....',other=t=>t==='X'?'O':'X',coord=i=>'ABCD'[i%4]+(Math.floor(i/4)+1);
function legal(board,t){
  const a=[];
  for(let i=0;i<16;i++){
    if(board[i]!=='.')continue;
    let flips=[];
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(dx===0&&dy===0)continue;
      let y=(i>>2)+dy,x=i%4+dx,line=[];
      while(y>=0&&y<4&&x>=0&&x<4){
        const j=4*y+x;
        if(board[j]===other(t)){line.push(j);y+=dy;x+=dx;continue}
        if(board[j]===t)flips.push(...line);
        break;
      }
    }
    if(flips.length)a.push({i,flips});
  }
  return a
}
function apply(b,t,m){let a=[...b];a[m.i]=t;for(const i of m.flips)a[i]=t;return a.join('')}
const margin=b=>[...b].reduce((s,c)=>s+(c==='X'?1:c==='O'?-1:0),0);
const memo=new Map();
function value(b,t){
  const key=b+t;if(memo.has(key))return memo.get(key);
  const moves=legal(b,t);
  let n;if(!moves.length)n=legal(b,other(t)).length?value(b,other(t)):margin(b);
  else{const v=moves.map(m=>value(apply(b,t,m),other(t)));n=t==='X'?Math.max(...v):Math.min(...v)}
  memo.set(key,n);return n
}
function scored(b,t){return legal(b,t).map(m=>({...m,value:value(apply(b,t,m),other(t))}))}
function state(b,t){
  if(legal(b,t).length)return {board:b,turn:t,pass:null,terminal:false};
  if(legal(b,other(t)).length)return {board:b,turn:other(t),pass:t,terminal:false};
  return {board:b,turn:t,pass:null,terminal:true}
}
function step(b,t,i){const m=legal(b,t).find(x=>x.i===i);if(!m)return null;return {...state(apply(b,t,m),other(t)),move:i,flips:m.flips.length,played:t}}
const api={START,other,coord,legal,apply,margin,value,scored,state,step};
if(typeof module!=='undefined')module.exports=api;else root.Reversi4=api;
})(typeof globalThis!=='undefined'?globalThis:this)
