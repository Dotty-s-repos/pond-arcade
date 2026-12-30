(function(){
"use strict";
const {key,build}=FourAxis, d=build(spec), get=id=>document.getElementById(id);
const modes=get("mode"), crates=get("crates"), shelf=get("shelf"), day=get("day"), board=get("board");
const sourceButton=get("pick-source"), targetButton=get("pick-target"), originButton=get("origin");
const result=get("result"), routePanel=get("route"), selectionStatus=get("selection-status");
const range=Array.from({length:spec.max-spec.min+1},(_,i)=>i+spec.min);
const fmt=p=>"("+p.join(", ")+")";
const same=(a,b)=>key(a)===key(b);
let from=spec.origin.slice(),to=[2,1,-2,1],picking="target",blocked=d.walls(false),search, mode="any";
const cells=[];
function opt(parent,value,label){const e=document.createElement("option");e.value=String(value);e.textContent=label;parent.appendChild(e);}
for(const m of spec.modes)opt(modes,m.id,m.label);
for(const n of range){opt(shelf,n,String(n));opt(day,n,String(n));}
modes.value=mode;shelf.value="0";day.value="0";
const explain={
 axis:"Change exactly one coordinate, by any distance.",
 pair:"Change exactly two coordinates by the same absolute distance. Total parity stays fixed.",
 triple:"Change exactly three coordinates by the same absolute distance.",
 four:"Change all four coordinates by the same absolute distance. Relative parity stays fixed.",
 any:"Change any nonempty set of coordinates by the same absolute distance.",
 jump:"Change one coordinate by 2 and another by 1; ignore intermediate crates."
};
function selectPick(kind){picking=kind;sourceButton.setAttribute("aria-pressed",String(kind==="source"));targetButton.setAttribute("aria-pressed",String(kind==="target"));get("pick-label").textContent=kind==="source"?"Pick an unblocked start cell.":"Pick any station to inspect.";}
function recompute(){blocked=d.walls(crates.checked);mode=modes.value;search=d.search(from,mode,blocked);}
function at(i){return [cells[i].x,cells[i].y,Number(shelf.value),Number(day.value)];}
function setSlice(p){shelf.value=String(p[2]);day.value=String(p[3]);}
function report(p){
 const k=key(p),isFrom=same(p,from),isTo=same(p,to),n=search.dist.get(k);
 const type=isFrom?"start":blocked.has(k)?"crate":n===1?"direct":n!==undefined?"reachable":"unreachable";
 const word=type==="start"?"Start":type==="crate"?"Crate":type==="direct"?"1 move":type==="reachable"?n+" moves":"No route";
 return {type,word,isFrom,isTo};
}
function classifyText(c){
 switch(c.why){
  case "same":return "This is the start station.";
  case "destination-crate":return "Destination is occupied by a crate.";
  case "geometry":return "This displacement is not a single move in the selected rule.";
  case "ray-blocked":return "Direct slide blocked by the crate at "+fmt(c.block)+".";
  case "jump":return "A direct 2 + 1 jump is legal; intermediate crates do not matter.";
  case "slide":return c.via.length?"Direct slide is legal through "+c.via.map(fmt).join(" and ")+".":"A one-step direct slide is legal.";
  default:return "This is outside the available depot.";
 }
}
function render(){
 selectPick(picking);
 get("start-value").textContent=fmt(from);get("target-value").textContent=fmt(to);
 get("mode-note").textContent=explain[mode];
 get("directions").textContent=String(d.directions.get(mode).length);
 get("direct-count").textContent=String(d.neighbours(from,mode,blocked).length);
 get("reachable-count").textContent=search.dist.size+" / "+(d.points.length-blocked.size);
 const counts={start:0,crate:0,direct:0,reachable:0,unreachable:0};
 for(let i=0;i<cells.length;i++){
  const p=at(i),r=report(p),e=cells[i].e;
  counts[r.type]++;
  e.className="cell "+r.type+(r.isTo?" target":"");
  e.textContent=r.word;
  e.setAttribute("aria-label",fmt(p)+": "+r.word+(r.isTo?", selected destination":""));
  e.setAttribute("aria-pressed",String(r.isTo));
 }
 get("slice-title").textContent="Shelf "+shelf.value+" · Day "+day.value;
 get("slice-count").textContent=counts.direct+" direct, "+counts.reachable+" longer routes, "+counts.crate+" crates, "+counts.unreachable+" unreachable."+(counts.start?" Start is on this slice.":"");
 const direct=d.classify(from,to,mode,blocked),n=search.dist.get(key(to));
 let detail="";
 if(n===undefined&&!blocked.has(key(to))){
  const parity=p=>p.reduce((sum,x)=>sum+x,0)&1;
  const relative=p=>p.slice(1).map(x=>(x-p[0])&1).join("");
  if(mode==="pair"&&parity(from)!==parity(to))detail=" These stations have different total parity.";
  if(mode==="four"){
   detail=relative(from)!==relative(to)?" Their relative parity signatures differ.":" Their relative parity signatures match, but the crate layout disconnects them.";
  }
 }
 result.textContent=classifyText(direct)+(n===undefined?" No route from this start.":n===0?" Zero moves.":" Shortest route: "+n+(n===1?" move.":" moves."))+detail;
 const path=d.route(search,to);
 routePanel.replaceChildren();
 if(path){
  for(const [i,p] of path.entries()){
   const item=document.createElement("li"),b=document.createElement("button");b.type="button";
   b.textContent=(i===0?"Start":i===path.length-1?"Destination":"Move "+i)+" "+fmt(p);
   b.addEventListener("click",()=>{setSlice(p);render();get("slice-title").focus();});
   item.appendChild(b);routePanel.appendChild(item);
  }
 }else{const item=document.createElement("li");item.textContent="No route in the present map.";routePanel.appendChild(item);}
}
function choose(i){
 const p=at(i);
 if(picking==="source"){
  if(blocked.has(key(p))){selectionStatus.textContent="A crate cannot be the start. Pick an unblocked station.";return;}
  from=p;picking="target";recompute();selectionStatus.textContent="Start set to "+fmt(from)+". Now inspect a destination.";
 }else{to=p;selectionStatus.textContent="Destination selected: "+fmt(to)+".";}
 render();
}
for(let y=spec.max;y>=spec.min;y--)for(const x of range){
 const e=document.createElement("button"),i=cells.length;e.type="button";cells.push({e,x,y});
 e.addEventListener("click",()=>choose(i));
 e.addEventListener("keydown",event=>{
  let next=i;
  if(event.key==="ArrowLeft"&&x>spec.min)next=i-1;
  else if(event.key==="ArrowRight"&&x<spec.max)next=i+1;
  else if(event.key==="ArrowUp"&&y<spec.max)next=i-5;
  else if(event.key==="ArrowDown"&&y>spec.min)next=i+5;
  else return;
  event.preventDefault();cells[next].e.focus();
 });
 board.appendChild(e);
}
modes.addEventListener("change",()=>{recompute();render();});
crates.addEventListener("change",()=>{
 if(d.walls(crates.checked).has(key(from))){from=spec.origin.slice();selectionStatus.textContent="Start was occupied by a crate; returned to origin.";}
 recompute();render();
});
for(const el of [shelf,day])el.addEventListener("change",()=>render());
sourceButton.addEventListener("click",()=>selectPick("source"));
targetButton.addEventListener("click",()=>selectPick("target"));
originButton.addEventListener("click",()=>{from=spec.origin.slice();setSlice(from);picking="target";recompute();render();selectionStatus.textContent="Start returned to origin.";});
get("show-target").addEventListener("click",()=>{setSlice(to);render();get("slice-title").focus();});
get("show-start").addEventListener("click",()=>{setSlice(from);render();get("slice-title").focus();});
function preset(id,target,useCrates){modes.value=id;crates.checked=useCrates;from=spec.origin.slice();to=target.slice();picking="target";setSlice(to);recompute();render();selectionStatus.textContent="Example loaded: "+fmt(to)+".";}
get("corner-bare").addEventListener("click",()=>preset("four",[2,-2,2,-2],false));
get("corner-crate").addEventListener("click",()=>preset("four",[2,-2,2,-2],true));
get("parity").addEventListener("click",()=>preset("pair",[1,0,0,0],false));
get("any-two").addEventListener("click",()=>preset("any",[2,1,-2,1],false));
recompute();render();
})();
