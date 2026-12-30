const Garden=(()=>{
const names={F:"Fern",B:"Bellflower",R:"Rose"};
function inspect(card,starts){
 if(starts.length!==card.strips.length || starts.some(x=>x!==null&&(!Number.isInteger(x)||x<0||x>card.n-4)))throw Error("Invalid placement");
 const cells=Array.from({length:card.n},()=>[]);
 starts.forEach((s,i)=>{if(s!==null)Array.from(card.strips[i]).forEach((plant,j)=>cells[s+j].push({plant,strip:i}));});
 const actual=cells.map(c=>[...new Set(c.map(x=>x.plant))].sort());
 const duplicated=starts.some((s,i)=>s!==null&&starts.indexOf(s)!==i);
 const conflict=actual.flatMap((a,i)=>a.length>1?[i]:[]);
 const gaps=actual.flatMap((a,i)=>a.length===0?[i]:[]);
 const anchorConflict=card.anchor&&actual[card.anchor[0]].length&&!actual[card.anchor[0]].includes(card.anchor[1]);
 const complete=starts.every(x=>x!==null)&&!duplicated&&!conflict.length&&!gaps.length&&!anchorConflict;
 return {cells,actual,duplicated,conflict,gaps,anchorConflict:!!anchorConflict,complete};
}
function initial(card){return {starts:card.strips.map(()=>null),history:[]}}
function set(card,state,index,start){
 if(!Number.isInteger(index)||index<0||index>=card.strips.length||start!==null&&(!Number.isInteger(start)||start<0||start>card.n-4))return state;
 if(state.starts[index]===start)return state;
 const starts=state.starts.slice();starts[index]=start;return {starts,history:[...state.history,state.starts]};
}
function reset(card,state){return state.starts.every(s=>s===null)?state:{starts:initial(card).starts,history:[...state.history,state.starts]}}
function undo(state){return state.history.length?{starts:state.history.at(-1),history:state.history.slice(0,-1)}:state}
return {names,inspect,initial,set,reset,undo};
})();
if(typeof module!=="undefined")module.exports=Garden;
