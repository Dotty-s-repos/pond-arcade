'use strict';
const N=24, H=24;
function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
function denominator(p){return N/gcd(N,p)}
function spectrum(pins,pluck){
 if(!Number.isInteger(pluck)||pluck<1||pluck>=N||pins.some(p=>!Number.isInteger(p)||p<1||p>=N))throw Error('Expected interior grid positions');
 const out=[];for(let h=1;h<=H;h++)if(pins.every(p=>h*p%N===0)&&h*pluck%N!==0)out.push(h);
 return out
}
const key=v=>v.join(',');
function choose(items,k){
 if(!k)return [[]];if(items.length<k)return [];
 return choose(items.slice(1),k-1).map(a=>[items[0],...a]).concat(choose(items.slice(1),k))
}
function solve(card){
 const map=new Map();
 for(const pins of choose(card.pins,card.k))for(const pluck of card.plucks){
  const k=key(spectrum(pins,pluck));if(!map.has(k))map.set(k,[]);
  map.get(k).push({pins,pluck})
 }
 return map
}
const cards=[
{name:'The first lock',pins:[4,6,8],k:1,plucks:[3,6,12],target:[3,9,15,21]},
{name:'Two fingers',pins:[3,4,6,8],k:2,plucks:[3,4,6,8,12],target:[6,12,18]},
{name:'Mirror on the string',pins:[4,8,16,20],k:1,plucks:[5,19],target:[3,6,9,12,15,18,21]},
{name:'The silent shelf',pins:[3,4,6,8],k:2,plucks:[2,6,8,12],target:[]},
{name:'A false receipt',pins:[4,6,8,12],k:2,plucks:[3,4,6,8,12],target:[6,7,18]},
];
if(typeof module!=='undefined')module.exports={N,H,gcd,denominator,spectrum,choose,solve,cards,key}
