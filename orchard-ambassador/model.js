(function(root){
'use strict';
const actions=['Hoot','Hop','Bow'];
const nests=[
 {name:'Reedbank',creature:'Wrenfrogs',weights:[3,2,1],color:'#6d9170',line:'They value a clear call, then lively feet.'},
 {name:'Fern Terrace',creature:'Mossmoths',weights:[1,3,2],color:'#a18454',line:'They prefer a nimble hop and a courteous bow.'},
 {name:'Pebble Hollow',creature:'Roundlarks',weights:[2,1,3],color:'#727eaa',line:'A bow speaks louder than a bounce here.'}
];
const cards=[
 {name:'A Welcome for Everyone',targets:[34,34,30]},
 {name:'The Terrace Festival',targets:[30,42,31]},
 {name:'The Hollow Procession',targets:[26,38,45]}
];
const newBuild=()=>[4,2,2];
function validBuild(b){return Array.isArray(b)&&b.length===3&&b.every(n=>Number.isInteger(n)&&n>=1&&n<=5)&&b.reduce((a,c)=>a+c,0)===8}
const builds=[];for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++)if(validBuild([a,b,c]))builds.push([a,b,c]);
function validPath(p){return Array.isArray(p)&&p.length<=4&&p.every(a=>Number.isInteger(a)&&a>=0&&a<3)}
function breakdown(b,n,p){
 if(!validBuild(b)||!nests[n]||!validPath(p))throw Error('Invalid performance');
 let used=new Set(),score=0;
 return p.map((a,i)=>{
 const base=b[a]*nests[n].weights[a],repeat=i>0&&p[i-1]===a,novelty=used.has(a)?0:3;
 const earned=(repeat?Math.floor(base/2):base)+novelty;used.add(a);score+=earned;
 return {action:a,base,repeat,novelty,earned,score};
 });
}
function total(b,n,p){return breakdown(b,n,p).at(-1)?.score??0}
function completePaths(prefix=[]){
 if(!validPath(prefix))throw Error('Invalid phrase');
 if(prefix.length===4)return [prefix.slice()];
 return [0,1,2].flatMap(a=>completePaths([...prefix,a]));
}
function best(b,n,p=[]){return Math.max(...completePaths(p).map(q=>total(b,n,q)))}
function canUnite(b,card){return nests.every((_,n)=>best(b,n)>=cards[card].targets[n])}
function newState(){return {card:0,nest:0,plans:cards.map(()=>({build:newBuild(),paths:[[],[],[]]}))}}
function reduce(s,m){
 if(!m||typeof m!=='object')return s;
 if(m.type==='card'&&Number.isInteger(m.card)&&cards[m.card])return m.card===s.card?s:{...s,card:m.card,nest:0};
 if(m.type==='nest'&&Number.isInteger(m.nest)&&nests[m.nest])return m.nest===s.nest?s:{...s,nest:m.nest};
 const plan=s.plans[s.card],p=plan.paths[s.nest];let next;
 if(m.type==='build'&&validBuild(m.build)){
 if(plan.build.every((x,i)=>x===m.build[i]))return s;
 next={build:m.build.slice(),paths:[[],[],[]]};
 }else if(m.type==='fresh'){next={build:newBuild(),paths:[[],[],[]]};}
 else {
  let q;
  if(m.type==='move'&&p.length<4&&Number.isInteger(m.action)&&actions[m.action])q=[...p,m.action];
  else if(m.type==='undo'&&p.length)q=p.slice(0,-1);
  else if(m.type==='retry'&&p.length)q=[];
  else return s;
  next={...plan,paths:plan.paths.map((x,n)=>n===s.nest?q:x)};
 }
 return {...s,plans:s.plans.map((x,i)=>i===s.card?next:x)};
}
function status(s,n=s.nest){const plan=s.plans[s.card],p=plan.paths[n],score=total(plan.build,n,p),target=cards[s.card].targets[n];
 return {score,target,turns:p.length,allied:p.length===4&&score>=target,finished:p.length===4};}
const api={actions,nests,cards,builds,validBuild,validPath,breakdown,total,completePaths,best,canUnite,newState,reduce,status};
if(typeof module==='object')module.exports=api;else root.Orchard=api;
})(typeof globalThis!=='undefined'?globalThis:this);
