"use strict";
(function(){
const E=Expedition.create(CONFIG),$=id=>document.getElementById(id);
const seals=[{finish:18,travel:36,name:"First home"},{finish:20,travel:32,name:"Balanced dispatch"},{finish:26,travel:30,name:"Fewest footsteps"}];
let routes=E.empty(),team=0,history=[],earned=new Set();
const stopButtons=[];
const say=s=>{$("status").textContent=s;};
function change(next,msg){if(!next)return false;history.push(routes);routes=next;render();say(msg);return true;}
function choose(t){team=t;render();say(CONFIG.teams[t].name+" crew selected.");}
function add(id){
 const next=E.add(routes,team,id);
 if(!next){say("That marker cannot be added to this crew.");return;}
 change(next,CONFIG.points[id].name+" added to "+CONFIG.teams[team].name+".");
}
function remove(t){const name=CONFIG.points[routes[t].at(-1)]?.name;if(!change(E.remove(routes,t),"Returned "+name+" to the board."))say("This crew has no stops to remove.");}
function undo(){if(!history.length){say("Nothing to undo.");return;}routes=history.pop();render();say("Undid the last route edit.");}
function reset(){if(routes.flat().length)change(E.empty(),"Routes cleared. Earned seals kept.");else say("Routes already empty.");}
function check(){
 const m=E.metrics(routes);
 if(!m.complete){say("Assign all seven markers, with 2–5 per crew, before checking.");return;}
 const i=seals.findIndex(s=>s.finish===m.finish&&s.travel===m.travel);
 if(i===-1){say("Valid dispatch: "+m.finish+" ticks, "+m.travel+" steps. Try improving one clock.");return;}
 earned.add(i);render();
 say(seals[i].name+" seal earned! "+earned.size+" of 3."+(earned.size===3?" All three dispatch seals collected.":""));
}
function setDisabled(el,b){el.setAttribute("aria-disabled",String(b));}
const svgPoint=([x,y])=>[20+x*40,20+y*40];
function map(){
 let s='<rect width="400" height="400" rx="9" fill="#e8edda"/>';
 for(let x=0;x<=9;x++){
  let p=20+40*x;s+='<path d="M '+p+' 20 V380 M20 '+p+' H380" stroke="#c0c9ae" stroke-width="1"/>';
 }
 for(let t=0;t<2;t++){
  const pts=E.path(routes[t]).map(p=>svgPoint(p).map(n=>n+(t===0?-2:2)).join(",")).join(" ");
  s+='<polyline points="'+pts+'" fill="none" stroke="'+(t===0?'#963b23':'#17636f')+'" stroke-width="5" '+(t===1?'stroke-dasharray="8 5"':'')+' stroke-linecap="round" stroke-linejoin="round"/>';
 }
 for(let i=0;i<CONFIG.points.length;i++){
  const [x,y]=svgPoint(CONFIG.points[i].xy);
  const owner=routes.findIndex(r=>r.includes(i));
  const fill=owner===0?'#963b23':owner===1?'#17636f':i===0?'#26382e':'#fff9ee';
  const color=owner!==-1||i===0?'white':'#26382e';
  if(i===0)s+='<rect x="'+(x-15)+'" y="'+(y-15)+'" width="30" height="30" rx="5" fill="'+fill+'"/>';
  else s+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="'+fill+'" stroke="#26382e" stroke-width="1.5"/>';
  s+='<text x="'+x+'" y="'+(y+5)+'" fill="'+color+'" text-anchor="middle" font-family="system-ui" font-size="14" font-weight="bold">'+(i===0?'C':i)+'</text>';
 }
 $("map").innerHTML=s;
}
function render(){
 const m=E.metrics(routes);
 $("finish").textContent=m.finish;$("travel").textContent=m.travel;
 for(let t=0;t<2;t++){
  $("team"+t).setAttribute("aria-pressed",String(t===team));
  $("time"+t).textContent=m.times[t]+" ticks";
  $("route"+t).textContent=["Camp",...routes[t].map(i=>CONFIG.points[i].name),"Camp"].join(" → ");
  setDisabled($("back"+t),!routes[t].length);
 }
 for(let i=1;i<CONFIG.points.length;i++){
  const p=CONFIG.points[i],owner=routes.findIndex(r=>r.includes(i));
  const detail=owner!==-1?"Assigned to "+CONFIG.teams[owner].name:
   p.tag==="either"?"Either crew":(i===1?"Ridge only":"Reed only");
  stopButtons[i].innerHTML='<span class="number">'+i+'</span><span>'+p.name+'<small>'+detail+' • ('+p.xy.join(", ")+')</small></span>';
  setDisabled(stopButtons[i],!E.add(routes,team,i));
 }
 setDisabled($("undo"),!history.length);
 $("badges").innerHTML=seals.map((s,i)=>'<div class="badge'+(earned.has(i)?' earned':'')+'"><strong>'+
 (earned.has(i)?'✓ Earned: ':'○ ')+s.name+'</strong>'+s.finish+' ticks · '+s.travel+' steps</div>').join("");
 map();
}
for(let i=1;i<CONFIG.points.length;i++){
 let b=document.createElement("button");
 b.className="stop";b.type="button";b.addEventListener("click",()=>add(i));
 stopButtons[i]=b;$("stops").appendChild(b);
}
for(let t=0;t<2;t++){$("team"+t).addEventListener("click",()=>choose(t));$("back"+t).addEventListener("click",()=>remove(t));}
$("undo").addEventListener("click",undo);$("reset").addEventListener("click",reset);$("check").addEventListener("click",check);
render();
})();
