"use strict";const $=id=>document.getElementById(id),M=LampIdentity, colors=["#e37867","#f2b998","#79c887","#b8e07b","#76a9ef","#c4a2f4"];
let k=0,state=M.fresh(0),selected=null,notice="";
function rgb(r){return "rgb("+r.map(v=>Math.round(v*255/6)).join(",")+")";}
function spectrum(v){let six=v.flatMap(x=>[x,3-x]);return '<div class="spectrum" aria-hidden="true">'+six.map((x,i)=>'<span class="band" style="--band:'+colors[i]+';height:'+(3+x*8)+'px"></span>').join("")+'</div><span class="code">'+six.map((x,i)=>x+(i%2===0?"/":i<5?" · ":"")).join("")+'</span>';}
function render(){
 const focus=document.activeElement;
 const key=["data-case","data-lamp","data-sample"].find(a=>focus?.hasAttribute(a));
 const old=key?focus.getAttribute(key):null;
 const c=M.CASES[k],left=M.candidates(state),mask=M.mask(state);
 $("cases").innerHTML=M.CASES.map((c,i)=>'<button data-case="'+i+'" aria-pressed="'+(i===k)+'">'+c.name+'</button>').join("");
 $("caseNote").textContent=c.short+" · "+c.vectors.length+" candidates · guaranteed within "+M.depth(k,M.full(c))+" probes.";
 $("lamps").innerHTML=M.LAMPS.map((x,j)=>'<button data-lamp="'+j+'" '+(state.history.includes(j)||state.solved?'disabled':'')+'>'+x+'</button>').join("");
 $("observations").innerHTML=state.history.map(j=>{let r=M.response(c.vectors[state.hidden],j);return '<div class="measurement"><span class="chip" style="background:'+rgb(r)+'" aria-hidden="true"></span><span>'+M.LAMPS[j]+': '+r.join(" / ")+'</span></div>';}).join("");
 $("status").textContent=state.history.length+" probes used. "+left.length+" compatible sample"+(left.length===1?"":"s")+".";
 $("undo").disabled=!state.solved&&!state.history.length;
 $("check").disabled=selected===null||state.solved;
 $("catalogue").innerHTML=c.vectors.map((v,i)=>'<button class="card'+(!left.includes(i)?' eliminated':'')+'" data-sample="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="Sample '+M.label(i)+', R '+v[0]+'/'+(3-v[0])+', G '+v[1]+'/'+(3-v[1])+', B '+v[2]+'/'+(3-v[2])+', '+(left.includes(i)?'compatible':'excluded')+'" '+(state.solved?'disabled':'')+'><span class="name">Sample '+M.label(i)+' · '+(left.includes(i)?"Possible":"Excluded")+'</span>'+spectrum(v)+'</button>').join("");
 $("selection").textContent=selected===null?"No label selected.":"Selected sample "+M.label(selected)+".";
 $("result").textContent=state.solved?"Verified: sample "+M.label(state.hidden)+" in "+state.history.length+" probes.":notice;
 $("bound").textContent="Minimum guaranteed further probes: "+M.depth(k,mask)+". Fixed lamps needed: "+M.fixedCount(k,mask)+".";
 $("strategy").innerHTML=M.LAMPS.map((x,j)=>{let d=M.worst(k,mask,j);return '<tr><td>'+x+'</td><td>'+(state.history.includes(j)?"Used":Number.isFinite(d)?d:"No distinction")+'</td></tr>';}).join("");
 if(key){const replacement=document.querySelector("button["+key+"=\""+old+"\"]");if(replacement&&!replacement.disabled)replacement.focus();else $("status").focus();}
 else if(focus?.id==="check"&&$("check").disabled)$("result").focus();
}
function restart(advance=false){state=M.fresh(k,state.round+(advance?1:0));selected=null;notice="";render();}
function handle(id,key,fn){$(id).addEventListener("click",e=>{let b=e.target.closest("button["+key+"]");if(!b||b.disabled)return;fn(Number(b.getAttribute(key)));});}
handle("cases","data-case",i=>{k=i;state=M.fresh(k);selected=null;notice="";render();});
handle("lamps","data-lamp",j=>{state=M.measure(state,j);notice="";render();});
handle("catalogue","data-sample",i=>{selected=i;notice="";render();});
$("undo").addEventListener("click",()=>{state=M.undo(state);notice="";render();});
$("reset").addEventListener("click",()=>restart());
$("next").addEventListener("click",()=>restart(true));
$("check").addEventListener("click",()=>{let old=state;state=M.submit(state,selected);if(old===state){notice=M.candidates(state).includes(selected)?"Still possible, not yet proven.":"That label contradicts a recorded measurement.";};render();});
render();
