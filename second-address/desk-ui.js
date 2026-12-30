(function(){
"use strict";
const C=SecondAddress,$=id=>document.getElementById(id);
const letter=i=>String.fromCharCode(65+i),desk=i=>String(i+1);
const sessions=CARDS.map(c=>({draft:c.rows.map(()=>-1),notes:0,proof:false,flipped:false,message:"Choose a desk for each envelope."}));
let index=0,selects=[];
const card=()=>CARDS[index],state=()=>sessions[index];
for(const [i,c] of CARDS.entries()){const opt=document.createElement("option");opt.value=String(i);opt.textContent=c.name;$("card").append(opt)}
function clueText(c){
 const a="Envelope "+letter(c.a),b="envelope "+letter(c.b);
 switch(c.op){
  case "before":return a+" goes to a lower desk number than "+b+".";
  case "adjacent":return a+" and "+b+" go to consecutive desk numbers.";
  case "sameParity":return a+" and "+b+" have desk numbers of the same parity (both even or both odd).";
  case "differentParity":return a+" and "+b+" have opposite parity (one even, one odd).";
 }
}
function message(text){state().message=text;$("delivery-status").textContent=text}
function makeLetters(){
 const box=$("letters");box.replaceChildren();selects=[];
 for(const [i,row] of card().rows.entries()){
  const e=document.createElement("div");e.className="letter";
  const icon=document.createElement("div");icon.className="envelope";icon.textContent=letter(i);icon.setAttribute("aria-hidden","true");
  const label=document.createElement("label");label.htmlFor="envelope-"+i;label.textContent="Envelope "+letter(i);
  const small=document.createElement("small");small.textContent="Candidates: "+row.map(desk).join(", ");label.append(small);
  const s=document.createElement("select");s.id="envelope-"+i;
  const blank=document.createElement("option");blank.value="-1";blank.textContent="Unassigned";s.append(blank);
  for(const j of row){const opt=document.createElement("option");opt.value=String(j);opt.textContent="Desk "+desk(j);s.append(opt)}
  s.value=String(state().draft[i]);s.addEventListener("change",()=>{state().draft[i]=Number(s.value);message("Draft updated. Check when ready.")});
  e.append(icon);e.append(label);e.append(s);box.append(e);selects.push(s);
 }
}
function renderNotes(){
 const s=state(),c=card(),visible=c.clues.slice(0,s.notes),matches=C.solve(c.rows,visible).length;
 $("clue-count").textContent=s.notes+" / "+c.clues.length+" notes revealed";
 $("matches").textContent=matches+" compatible "+(matches===1?"delivery":"deliveries");
 $("clues").replaceChildren();
 for(const clue of visible){const el=document.createElement("li");el.textContent=clueText(clue);$("clues").append(el)}
 $("reveal").disabled=s.notes===c.clues.length;$("hide").disabled=s.notes===0;
 if(document.activeElement===$("reveal")&&$("reveal").disabled)$("check").focus();
 if(document.activeElement===$("hide")&&$("hide").disabled)$("reveal").focus();
}
function check(){
 const s=state(),c=card(),p=s.draft;
 if(p.includes(-1)){message("Assign a desk to every envelope first.");return}
 const used=new Set(p);
 if(used.size!==p.length){message("At least one desk has two envelopes. Each desk must receive exactly one.");return}
 if(!p.every((j,i)=>c.rows[i].includes(j))){message("An envelope has a desk outside its candidates.");return}
 if(!c.clues.slice(0,s.notes).every(clue=>C.holds(p,clue))){message("This delivery conflicts with at least one visible correspondence note.");return}
 if(s.notes<c.clues.length){message("This fits all visible clues, but the hidden notes could distinguish another arrangement. Reveal them before final confirmation.");return}
 message("Delivered! Every desk has one envelope and all correspondence notes agree."); 
}
function drawProof(){
 const s=state(),c=card();$("proof-panel").hidden=!s.proof;
 $("proof").textContent=s.proof?"Hide example":"Show example (reveals two possible deliveries)";
 if(!s.proof)return;
 const first=C.solve(c.rows)[0],w=C.cycleWitness(c.rows,first);
 const loop=w.cycle.concat(w.cycle[0]).map(letter).join(" → ");
 $("cycle").textContent="Envelope cycle: "+loop;
 const body=$("cycle-table");body.replaceChildren();
 for(let i=0;i<c.rows.length;i++){
  const row=document.createElement("tr");if(w.cycle.includes(i))row.className="cycle-row";
  const h=document.createElement("th");h.scope="row";h.textContent=letter(i);
  const a=document.createElement("td"),b=document.createElement("td");a.textContent=desk(first[i]);b.textContent=desk(w.other[i]);(s.flipped?b:a).className="active-side";
  row.append(h);row.append(a);row.append(b);body.append(row);
 }
 const p=s.flipped?w.other:first;
 $("active-proof").textContent=(s.flipped?"Rotated delivery: ":"Original delivery: ")+p.map((j,i)=>letter(i)+" → "+desk(j)).join(", ");
 $("flip").textContent=s.flipped?"Show original delivery":"Show rotated delivery";
}
function choose(i){index=i;makeLetters();renderNotes();drawProof();$("delivery-status").textContent=state().message}
$("card").addEventListener("change",()=>choose(Number($("card").value)));
$("check").addEventListener("click",check);
$("clear").addEventListener("click",()=>{state().draft.fill(-1);for(const s of selects)s.value="-1";message("Assignments cleared. Choose a desk for each envelope.")});
$("reveal").addEventListener("click",()=>{if(state().notes<card().clues.length){state().notes++;renderNotes();message("New note revealed. Check your delivery against the visible notes.")}});
$("hide").addEventListener("click",()=>{state().notes=0;renderNotes();message("Notes hidden; your draft is unchanged.")});
$("proof").addEventListener("click",()=>{state().proof=!state().proof;state().flipped=false;drawProof()});
$("flip").addEventListener("click",()=>{state().flipped=!state().flipped;drawProof()});
choose(0);
})();
