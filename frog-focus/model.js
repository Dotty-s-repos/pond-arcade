(function(root){
"use strict";
const MAP=["S..#..",".#.*#.","...#..",".#...*","*..#.G"];
const DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
const BASE=["........","..g..g..",".gggggg.","gkggggkg","gggggggg","gpgkkgpg",".gggggg.","..g..g.."].join("");
const NIGHT=BASE.replaceAll("g","t").replaceAll("p","y");
const SUN=BASE.replaceAll("g","y").replaceAll("p","t");
const PALETTE={".":"Transparent",g:"Leaf green",t:"Pond teal",k:"Ink",p:"Blush",y:"Sun gold"};
const COLOR={".":"transparent",g:"#6abf80",t:"#27a0a9",k:"#203137",p:"#ed9e93",y:"#f0c04e"};
let stamps=[];for(let y=0;y<MAP.length;y++)for(let x=0;x<MAP[y].length;x++)if(MAP[y][x]==="*")stamps.push([x,y]);
const full=(1<<stamps.length)-1;
const start=()=>({x:0,y:0,mask:0,steps:0});
function won(s){return MAP[s.y][s.x]==="G"&&s.mask===full}
function step(s,key){if(!Object.hasOwn(DIR,key)||won(s))return s;const [dx,dy]=DIR[key],x=s.x+dx,y=s.y+dy;if(!MAP[y]||!MAP[y][x]||MAP[y][x]==="#")return s;const i=stamps.findIndex(([a,b])=>a===x&&b===y);return{x,y,mask:s.mask|(i<0?0:1<<i),steps:s.steps+1}}
function paint(s,i,c){if(!Number.isInteger(i)||i<0||i>=64||!Object.hasOwn(PALETTE,c)||s[i]===c)return s;return s.slice(0,i)+c+s.slice(i+1)}
function cursor(i,key){const [dx,dy]=Object.hasOwn(DIR,key)?DIR[key]:[0,0];return Math.max(0,Math.min(7,(i%8)+dx))+8*Math.max(0,Math.min(7,Math.floor(i/8)+dy))}
function route(scope,key,mod){if(mod)return null;if(scope==="pixel"&&Object.hasOwn(DIR,key))return "cursor";if(scope==="board"&&Object.hasOwn(DIR,key))return "move";return null}
const api={MAP,DIR,BASE,NIGHT,SUN,PALETTE,COLOR,stamps,full,start,won,step,paint,cursor,route};
if(typeof module!=="undefined")module.exports=api;else root.FrogFocus=api;
})(globalThis);
