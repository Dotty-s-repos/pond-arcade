"use strict";
(function(){
 const $=id=>document.getElementById(id),R=Replay.create(CONFIG,Expedition);
 const entries=Object.entries(REPORT.histogram).map(([key,count])=>{const [finish,travel]=key.split(",").map(Number);return {key,finish,travel,count};});
 const frontier=new Set(REPORT.frontier.map(f=>f.finish+","+f.travel));
 const names=["First home","Balanced dispatch","Fewest footsteps"];
 let model=null,t=0,timer=null,selection=entries[0].key;
 const x0=48,y0=270,w=350,h=240;
 const xmax=Math.max(...entries.map(e=>e.finish))+2,xmin=Math.min(...entries.map(e=>e.finish))-2;
 const ymax=Math.max(...entries.map(e=>e.travel))+2,ymin=Math.min(...entries.map(e=>e.travel))-2;
 const X=v=>x0+(v-xmin)/(xmax-xmin)*w,Y=v=>y0-(v-ymin)/(ymax-ymin)*h;
 function plot(){
  let s='<rect width="420" height="315" rx="9" fill="#e8edda"/>';
  for(let v=xmin;v<=xmax;v+=4)s+='<path d="M'+X(v)+' 30 V270" stroke="#c4cbb4"/><text x="'+X(v)+'" y="286" font-size="11" text-anchor="middle">'+v+'</text>';
  for(let v=ymin;v<=ymax;v+=4)s+='<path d="M48 '+Y(v)+' H398" stroke="#c4cbb4"/><text x="42" y="'+(Y(v)+4)+'" font-size="11" text-anchor="end">'+v+'</text>';
  s+='<path d="M48 30V270H398" fill="none" stroke="#26382e"/><text x="220" y="307" font-size="12" text-anchor="middle">Everyone home (ticks)</text><text transform="translate(12 148) rotate(-90)" font-size="12" text-anchor="middle">Combined travel (steps)</text>';
  for(const e of entries){
   const front=frontier.has(e.key);
   s+='<circle cx="'+X(e.finish)+'" cy="'+Y(e.travel)+'" r="'+(2+Math.sqrt(e.count)/5)+'" fill="'+(front?'#963b23':'#17636f')+'" opacity=".85" '+(front?'stroke="#26382e" stroke-width="2"':'')+'/>';
  }
  const e=entries.find(e=>e.key===selection);
  s+='<circle cx="'+X(e.finish)+'" cy="'+Y(e.travel)+'" r="10" fill="none" stroke="#26382e" stroke-width="2" stroke-dasharray="3 2"/>';
  $("plot").innerHTML=s;
  $("count").textContent=e.finish+" ticks, "+e.travel+" steps: "+e.count+" of "+REPORT.full_routes+" route pairs."+(frontier.has(e.key)?" Undominated.":" Dominated by at least one other pair.");
 }
 for(const e of entries){const o=document.createElement("option");o.value=e.key;o.textContent=e.finish+" ticks / "+e.travel+" steps"+(frontier.has(e.key)?" • frontier":"");$("outcome").appendChild(o);}
 $("outcome").value=selection;$("outcome").addEventListener("change",()=>{selection=$("outcome").value;plot();});
 const xy=p=>p.map(v=>20+40*v);
 function draw(snap){
  let s='<rect width="400" height="400" rx="9" fill="#e8edda"/>';
  for(let i=0;i<=9;i++){const p=20+40*i;s+='<path d="M'+p+' 20V380 M20 '+p+'H380" stroke="#c0c9ae"/>';}
  const colors=["#963b23","#17636f"];
  if(snap)for(let t=0;t<2;t++){
   const p=snap.teams[t].path.map(v=>xy(v).map(n=>n+(t?2:-2)).join(",")).join(" ");
   s+='<polyline points="'+p+'" fill="none" stroke="'+colors[t]+'" stroke-width="5" '+(t?'stroke-dasharray="8 5"':'')+'/>';
  }
  for(let i=0;i<CONFIG.points.length;i++){
   const [x,y]=xy(CONFIG.points[i].xy),owner=snap?snap.teams.findIndex(a=>a.collected.includes(i)):-1;
   const fill=i===0?'#26382e':owner<0?'#fff9ee':colors[owner];
   s+='<circle cx="'+x+'" cy="'+y+'" r="13" stroke="#26382e" fill="'+fill+'"/><text x="'+x+'" y="'+(y+5)+'" font-size="14" text-anchor="middle" font-weight="bold" fill="'+(i===0||owner>=0?'white':'#26382e')+'">'+(i===0?'C':i)+'</text>';
  }
  if(snap)for(let i=0;i<2;i++){
   const [x,y]=xy(snap.teams[i].xy);
   s+='<circle cx="'+(x+(i?10:-10))+'" cy="'+(y-18)+'" r="10" fill="'+colors[i]+'" stroke="white" stroke-width="2"/><text x="'+(x+(i?10:-10))+'" y="'+(y-14)+'" text-anchor="middle" font-size="11" font-weight="bold" fill="white">'+(i?'B':'A')+'</text>';
  }
  $("map").innerHTML=s;
 }
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}$("play").textContent="Play";}
 function render(){
  const s=model?.at(t);
  draw(s);
  for(const id of ["seek","prev","play","next","rewind"])$(id).disabled=!s;
  if(!s)return;
  $("seek").max=String(model.metrics.finish);$("seek").value=String(t);
  $("tick").textContent=t;$("steps").textContent=s.steps;$("collected").textContent=s.collected+"/7";
  $("prev").disabled=t===0;$("next").disabled=t===model.metrics.finish;
  for(let i=0;i<2;i++){
   const team=s.teams[i];const name=CONFIG.teams[i].name+(i?' (B)':' (A)');
   $(i?"reed-state":"ridge-state").textContent=name+": ("+team.xy.join(", ")+"), "+(team.home?"home":"walking")+", "+team.elapsed+" steps; markers "+(team.collected.join(", ")||"none");
  }
  $("target").textContent="Final dispatch: "+model.metrics.finish+" ticks, "+model.metrics.travel+" steps. "+s.home+" of 2 crews home.";
 }
 function load(routes){
  const next=R.build(routes);
  if(!next){$("message").textContent="Invalid dispatch. Use all seven unique markers, 2–5 per crew and the two exclusive markers. Existing replay unchanged.";return false;}
  stop();model=next;t=0;selection=next.metrics.finish+","+next.metrics.travel;$("outcome").value=selection;
  plot();render();$("message").textContent="Dispatch loaded. Use Play, Next or the slider.";return true;
 }
 $("load").addEventListener("click",()=>{
  const a=R.parse($("ridge-input").value),b=R.parse($("reed-input").value);
  if(a&&b)load([a,b]);else $("message").textContent="Use marker numbers 1–7 separated by whitespace or commas. Existing replay unchanged.";
 });
 for(const [i,f] of REPORT.frontier.entries()){
  const b=document.createElement("button");b.textContent=names[i];b.addEventListener("click",()=>{
   if(!$("spoilers").open)return;
   $("ridge-input").value=f.witness[0].join(" ");$("reed-input").value=f.witness[1].join(" ");load(f.witness);
  });$("examples").appendChild(b);
 }
 function seek(n){if(!model)return;stop();t=Math.max(0,Math.min(model.metrics.finish,n));render();}
 $("seek").addEventListener("input",()=>seek(Number($("seek").value)));
 $("prev").addEventListener("click",()=>seek(t-1));$("next").addEventListener("click",()=>seek(t+1));$("rewind").addEventListener("click",()=>seek(0));
 $("play").addEventListener("click",()=>{
  if(!model)return;if(timer!==null){stop();return;}if(t===model.metrics.finish)t=0;
  $("play").textContent="Pause";render();timer=setInterval(()=>{t++;if(t>=model.metrics.finish){t=model.metrics.finish;stop();}render();},500);
 });
 plot();render();
})();
