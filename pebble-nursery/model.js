'use strict';
const actions=[
 {id:'mist',name:'Mist',delta:[2,-1]}, {id:'sun',name:'Sun lamp',delta:[-1,2]},
 {id:'shade',name:'Shade',delta:[1,-2]}, {id:'drain',name:'Drain',delta:[-2,1]},
 {id:'rest',name:'Let a turn pass',delta:[0,0]}
];
const forms=['Pebble','Sprout','Pondling','Lantern friend'];
const profiles=[
 {name:'Dewcap',start:[0,2],colors:['#83c6ae','#216b67','#ffdd85'],goals:[[2,3,0,1],[1,2,3,4],[3,4,2,3]]},
 {name:'Suncurl',start:[4,0],colors:['#efaa72','#a65c43','#ffdf89'],goals:[[1,2,3,4],[3,4,2,3],[2,3,0,1]]},
 {name:'Moonroot',start:[1,4],colors:['#b7a5e8','#60528e','#c7e6fe'],goals:[[3,4,2,3],[2,3,0,1],[1,2,3,4]]}
];
const initial=i=>[...profiles[i].start,0,0];
const clamp=n=>Math.max(0,Math.min(4,n));
function fits(i,s){if(s[2]===3)return true;const [wl,wh,ll,lh]=profiles[i].goals[s[2]];return s[0]>=wl&&s[0]<=wh&&s[1]>=ll&&s[1]<=lh}
function move(i,s,a){
 if(s[2]===3)return s.slice();
 let t=[clamp(s[0]+actions[a].delta[0]),clamp(s[1]+actions[a].delta[1]),s[2],s[3]];
 if(fits(i,t)){t[3]++;if(t[3]===2){t[2]++;t[3]=0}}else t[3]=0;
 return t;
}
const key=s=>s.join(',');
function distance(i,start) {
 const q=[[start,0]],seen=new Set([key(start)]);
 for(let h=0;h<q.length;h++){const [s,n]=q[h];if(s[2]===3)return n;
  for(let a=0;a<actions.length;a++){const t=move(i,s,a),k=key(t);if(!seen.has(k)){seen.add(k);q.push([t,n+1])}}
 } return Infinity;
}
const API={actions,profiles,forms,initial,fits,move,distance,key};
if(typeof module!=='undefined')module.exports=API;
