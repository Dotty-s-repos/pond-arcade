"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict"),C=require("./address"),cards=require("./cards.json");
const html=fs.readFileSync("desk.html","utf8"),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts[0],fs.readFileSync("address.js","utf8"));assert.equal(scripts[2],fs.readFileSync("desk-ui.js","utf8"));
assert(!scripts[1].includes('"solution"'));assert(!scripts[1].includes('"beforeClues"'));assert(!html.includes("https://"));
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
let document;
class Element{
 constructor(tag=""){this.tag=tag;this.children=[];this.textContent="";this.style={};this.value="";this.disabled=false;this.hidden=false;this.listeners={};this.attributes={}}
 append(e){this.children.push(e)}
 replaceChildren(){this.children=[]}
 addEventListener(e,fn){this.listeners[e]=fn}
 setAttribute(k,v){this.attributes[k]=v}
 focus(){document.activeElement=this}
 emit(e){if(!this.disabled&&this.listeners[e])this.listeners[e]()}
}
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
document={getElementById:id=>elements[id],createElement:tag=>new Element(tag),activeElement:null};
const ctx=vm.createContext({document});for(const s of scripts)vm.runInContext(s,ctx);
let checks=0,variants=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
function contains(a,b){assert(a.includes(b),a+" missing "+b);checks++}
const $=id=>elements[id],text=id=>$(id).textContent;
function click(id){$(id).focus();$(id).emit("click")}
function choose(i){$("card").value=String(i);$("card").emit("change")}
const getSelect=i=>$("letters").children[i].children[2];
function assign(p){for(let i=0;i<p.length;i++){const s=getSelect(i);s.value=String(p[i]);s.emit("change")}}
function draft(){return $("letters").children.map(e=>Number(e.children[2].value))}
function verifyNotes(c,n){
 eq(text("clue-count"),n+" / "+c.clues.length+" notes revealed");
 const k=C.solve(c.rows,c.clues.slice(0,n)).length;
 eq(text("matches"),k+" compatible "+(k===1?"delivery":"deliveries"));
 eq($("clues").children.length,n);eq($("reveal").disabled,n===c.clues.length);eq($("hide").disabled,n===0);
}
function verifyProof(c){
 click("proof");eq($("proof-panel").hidden,false);
 const p=C.solve(c.rows)[0],w=C.cycleWitness(c.rows,p);
 eq(text("cycle"),"Envelope cycle: "+w.cycle.concat(w.cycle[0]).map(i=>String.fromCharCode(65+i)).join(" → "));
 const rows=$("cycle-table").children;eq(rows.length,c.rows.length);
 for(let i=0;i<rows.length;i++){eq(rows[i].children[0].textContent,String.fromCharCode(65+i));eq(rows[i].children[1].textContent,String(p[i]+1));eq(rows[i].children[2].textContent,String(w.other[i]+1));eq(rows[i].className==="cycle-row",w.cycle.includes(i));eq(rows[i].children[1].className,"active-side")}
 contains(text("active-proof"),"Original delivery:");click("flip");contains(text("active-proof"),"Rotated delivery:");
 for(const row of $("cycle-table").children)eq(row.children[2].className,"active-side");
 contains(text("active-proof"),w.other.map((j,i)=>String.fromCharCode(65+i)+" → "+(j+1)).join(", "));
 click("flip");contains(text("active-proof"),"Original delivery:");click("proof");eq($("proof-panel").hidden,true);
}
for(let i=0;i<cards.length;i++){
 const c=cards[i];choose(i);verifyNotes(c,0);eq(draft(),c.rows.map(()=>-1));click("check");contains(text("delivery-status"),"Assign a desk");
 for(let k=0;k<c.rows.length;k++){const select=getSelect(k);eq(select.id,"envelope-"+k);eq($("letters").children[k].children[1].htmlFor,select.id);eq(select.children.map(o=>Number(o.value)),[-1,...c.rows[k]])}
 // A deliberately colliding assignment based entirely on allowed local candidates.
 let collide=null;
 for(let a=0;a<c.rows.length;a++)for(let b=a+1;b<c.rows.length;b++)for(const j of c.rows[a])if(c.rows[b].includes(j)){
  collide=c.rows.map(r=>r[0]);collide[a]=collide[b]=j;
 }
 assign(collide);click("check");contains(text("delivery-status"),"two envelopes");verifyNotes(c,0);
 assign(c.solution);click("check");contains(text("delivery-status"),"hidden notes");verifyProof(c);eq(draft(),c.solution);
 for(let n=1;n<=c.clues.length;n++){click("reveal");verifyNotes(c,n);eq(draft(),c.solution)}
 eq(document.activeElement,$("check"));
 for(const p of C.solve(c.rows)){assign(p);click("check");eq(text("delivery-status").startsWith("Delivered!"),p.every((v,j)=>v===c.solution[j]));variants++}
 assign(c.solution);click("check");contains(text("delivery-status"),"Delivered!");
 click("hide");verifyNotes(c,0);eq(document.activeElement,$("reveal"));eq(draft(),c.solution);click("check");contains(text("delivery-status"),"hidden notes");
 for(let n=1;n<=c.clues.length;n++)click("reveal");
 click("proof");click("flip");
}
for(let i=0;i<cards.length;i++){
 const c=cards[i];choose(i);eq(draft(),c.solution);verifyNotes(c,c.clues.length);eq($("proof-panel").hidden,false);contains(text("active-proof"),"Rotated delivery:");
 click("clear");eq(draft(),c.rows.map(()=>-1));verifyNotes(c,c.clues.length);eq($("proof-panel").hidden,false);
}
console.log({checks,completeAssignmentsChecked:variants,boards:cards.length,htmlBytes:Buffer.byteLength(html)});
