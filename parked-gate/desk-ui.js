"use strict";
const $=id=>document.getElementById(id), names=["Amber","Birch","Clover"];
const label=s=>s==="."?"Neutral":(s[0]==="p"?"Plate ":"Gate ")+s[1];
const fmt=n=>n.toLocaleString("en-US");
const sessions=CASES.map(c=>({c,a:ParkedGate.analyze(c.paths),prefix:c.paths.map(()=>0),history:[],beat:0,message:"",warning:false}));
let active=0;
const current=()=>sessions[active];
function preview(s,i){
 if(s.prefix[i]>=s.a.ends[i])return null;
 const p=s.prefix.slice();p[i]++;
 return {p,fail:ParkedGate.failure(s.c.paths,p),symbol:s.c.paths[i][p[i]]};
}
function failureText(f){return names[f[1]]+" occupies gate "+f[2]+" at beat "+f[0]+", with no one holding plate "+f[2]+"."}
function report(s,message="",warning=false){s.message=message;s.warning=warning;}
function append(i){
 const s=current(),v=preview(s,i);if(!v)return;
 if(v.fail){report(s,"Rejected: "+failureText(v.fail)+" Nothing changed.",true);render();return;}
 s.history.push(s.prefix.slice());s.prefix=v.p;s.beat=Math.max(...s.prefix);
 const hadFocus=document.activeElement===$("append-"+i);
 report(s,names[i]+" recorded "+label(v.symbol)+" at beat "+s.prefix[i]+".");render();
 if(hadFocus&&$("append-"+i).disabled){
  const j=s.prefix.findIndex((_,j)=>preview(s,j)!==null);
  (j<0?$("undo"):$("append-"+j)).focus();
 }
}
function undo(){
 const s=current();if(!s.history.length)return;
 s.prefix=s.history.pop();s.beat=Math.min(s.beat,Math.max(...s.prefix));report(s,"Undid the last accepted edit.");render();
}
function reset(){
 const s=current();s.prefix=s.a.ends.map(()=>0);s.history=[];s.beat=0;report(s,"Relay reset.");render();
}
function setBeat(n){
 const s=current();s.beat=Math.max(0,Math.min(Math.max(...s.prefix),Number(n)));renderTimeline(s);
}
function renderTimeline(s){
 const longest=Math.max(...s.prefix),end=Math.max(...s.a.ends);
 $("beat").max=String(longest);$("beat").value=String(s.beat);$("beat-number").textContent=String(s.beat);
 $("prev").disabled=s.beat===0;$("next").disabled=s.beat===longest;
 const frame=ParkedGate.frame(s.c.paths,s.prefix,s.beat);
 $("frame-summary").textContent="Beat "+s.beat+": "+frame.map((v,i)=>names[i]+" — "+label(v)+(s.beat>s.prefix[i]?" (parked)":"")).join("; ")+".";
 $("columns").innerHTML='<tr><th scope="col">Beat</th>'+s.c.paths.map((_,i)=>'<th scope="col">'+names[i]+'</th>').join("")+"</tr>";
 let rows="";
 for(let t=0;t<=end;t++){
  const future=t>longest;rows+='<tr class="'+(t===s.beat?"current":future?"future":"")+'"><th scope="row">'+t+(t===s.beat?" •":"")+"</th>";
  s.c.paths.forEach((p,i)=>{
   const symbol=p[Math.min(t,s.prefix[i])],planned=p[t], parked=t>s.prefix[i]&&!future;
   const kind=symbol[0]==="p"?"plate":symbol[0]==="g"?"gate":"";
   if(future)rows+='<td class="unrecorded">'+(planned?label(planned)+'<small>unrecorded</small>':'—')+'</td>';
   else rows+='<td class="'+kind+(parked?" parked":"")+'">'+label(symbol)+(parked?'<small>parked'+(planned?" · script: "+label(planned):"")+'</small>':'<small>recorded</small>')+'</td>';
  });rows+="</tr>";
 }
 $("timeline").innerHTML=rows;
}
function render(){
 const s=current(),r=s.a.states.find(r=>r.prefix.every((v,i)=>v===s.prefix[i]));
 const done=s.prefix.every((v,i)=>v===s.a.ends[i]),dead=r.toFinish===0n;
 $("progress").textContent=s.prefix.reduce((a,b)=>a+b,0)+" / "+s.a.ends.reduce((a,b)=>a+b,0);
 $("remaining").textContent=fmt(r.toFinish);
 $("all").textContent=fmt(s.a.safeOrders)+" / "+fmt(s.a.allOrders);
 for(let i=0;i<names.length;i++){
  const card=$("actor-"+i),b=$("append-"+i),info=$("preview-"+i);card.hidden=i>=s.prefix.length;
  if(card.hidden)continue;
  const p=preview(s,i);b.disabled=!p;
  b.textContent=p?"Append "+names[i]+": "+label(p.symbol):names[i]+" complete";
  b.className=p?.fail?"reject":"";
  info.textContent="Beat "+s.prefix[i]+" / "+s.a.ends[i]+". "+(!p?"Script complete.":p.fail?"Would be rejected: "+failureText(p.fail):"Replay remains legal.");
 }
 $("undo").disabled=!s.history.length;
 const suffix=done?"Complete! All scripts replay legally.":dead?"No safe append-only completion remains; Undo can recover.":"";
 $("status").textContent=[s.message,suffix].filter(Boolean).join(" ")||"Choose an actor to record its next symbol.";
 $("status").className="status"+(s.warning||dead?" warn":"");
 renderTimeline(s);
}
$("scenario").innerHTML=CASES.map((c,i)=>'<option value="'+i+'">'+c.title+'</option>').join("");
$("actors").innerHTML=names.map((n,i)=>'<div id="actor-'+i+'" class="actor"><button id="append-'+i+'" aria-describedby="preview-'+i+'"></button><p id="preview-'+i+'"></p></div>').join("");
names.forEach((_,i)=>$("append-"+i).addEventListener("click",()=>append(i)));
$("scenario").addEventListener("change",e=>{active=Number(e.target.value);render();});
$("undo").addEventListener("click",undo);$("reset").addEventListener("click",reset);
$("beat").addEventListener("input",e=>setBeat(e.target.value));$("prev").addEventListener("click",()=>setBeat(current().beat-1));$("next").addEventListener("click",()=>setBeat(current().beat+1));
render();
