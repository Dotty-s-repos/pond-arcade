"use strict";
const CARDS=[
 {name:"First service",cap:3,start:["PPC","T","CL"],goal:["PCT","","CLP"]},
 {name:"Closing time",cap:4,start:["PTLT","PLCC",""],goal:["PCTL","","CLPT"]}
];
const STEPS=[[0,1],[1,0],[1,2],[2,1]];
const LABELS=["Left","Pass","Right"], NAMES={P:"Patty",C:"Cheese",T:"Tomato",L:"Lettuce"};
const key=s=>s.join("|");
function move(s,a,b,cap){
 if(!STEPS.some(([x,y])=>x===a&&y===b)||!s[a]||s[b].length>=cap)return null;
 let t=s.slice();t[b]+=t[a].slice(-1);t[a]=t[a].slice(0,-1);return t;
}
function census(card){
 let d=new Map([[key(card.goal),0]]), q=[card.goal];
 for(let i=0;i<q.length;i++)for(let [a,b] of STEPS){
  const t=move(q[i],a,b,card.cap);
  if(t&&!d.has(key(t))){d.set(key(t),d.get(key(q[i]))+1);q.push(t);}
 }
 return d;
}
function newGame(card){return {card,stacks:card.start.slice(),history:[],selected:null,message:"Choose a tray."};}
function select(game,i){
 let {selected:a,stacks:s,card}=game;
 if(a===null){
  if(!s[i])return {...game,message:LABELS[i]+" is empty. Choose a tray with an ingredient."};
  return {...game,selected:i,message:"Selected "+LABELS[i]+" top: "+NAMES[s[i].slice(-1)]+". Choose an adjacent tray."};
 }
 if(a===i)return {...game,selected:null,message:"Selection cancelled."};
 const t=move(s,a,i,card.cap);
 if(!t)return {...game,message:Math.abs(a-i)!==1?"Only adjacent trays are connected. Choose the pass tray.":LABELS[i]+" is full."};
 return {...game,stacks:t,history:[...game.history,s],selected:null,message:key(t)===key(card.goal)?"Order up! Both recipes match.":NAMES[s[a].slice(-1)]+" moved from "+LABELS[a]+" to "+LABELS[i]+"."};
}
function undo(game){
 if(!game.history.length)return {...game,selected:null,message:"Nothing to undo."};
 return {...game,stacks:game.history.at(-1),history:game.history.slice(0,-1),selected:null,message:"Previous move undone."};
}
if(typeof module!=="undefined")module.exports={CARDS,STEPS,LABELS,NAMES,key,move,census,newGame,select,undo};
