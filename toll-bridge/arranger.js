const SPREAD=[0,1,2,3], GATHER=[3,2,1,0];
function valid(v){return Array.isArray(v)&&v.length===4&&v.every(x=>Number.isInteger(x)&&x>=0&&x<4)&&new Set(v).size===4;}
function arrivals(v){if(!valid(v))throw new Error("Use four distinct delay tiles.");return v.map((d,i)=>d+i);}
function swap(v,i,j){if(!valid(v)||![i,j].every(x=>Number.isInteger(x)&&x>=0&&x<4))throw new Error("Invalid swap.");const w=v.slice();[w[i],w[j]]=[w[j],w[i]];return w;}
function classify(v){const a=arrivals(v),distinct=new Set(a).size;return {a,distinct,span:Math.max(...a)-Math.min(...a),mean:a.reduce((x,y)=>x+y,0)/4,spread:a.slice().sort((x,y)=>x-y).join()==="0,2,4,6",gather:distinct===1};}
function same(a,b){return a.join()===b.join();}
class Desk {
 constructor(){this.v=[2,0,3,1];this.past=[];this.future=[];this.selected=null;}
 set(v){if(!valid(v))throw new Error("Invalid route.");if(same(v,this.v)){this.selected=null;return false;}this.past.push(this.v.slice());this.future=[];this.v=v.slice();this.selected=null;return true;}
 select(i){if(!Number.isInteger(i)||i<0||i>=4)throw new Error("Invalid lane.");if(this.selected===null){this.selected=i;return false;}if(this.selected===i){this.selected=null;return false;}return this.set(swap(this.v,this.selected,i));}
 undo(){this.selected=null;if(!this.past.length)return false;this.future.push(this.v);this.v=this.past.pop();return true;}
 redo(){this.selected=null;if(!this.future.length)return false;this.past.push(this.v);this.v=this.future.pop();return true;}
}
if(typeof module!=="undefined")module.exports={SPREAD,GATHER,valid,arrivals,swap,classify,same,Desk};
