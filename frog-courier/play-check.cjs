"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict"),C=require("./courier"),cards=require("./boards.json");
const html=fs.readFileSync("play.html","utf8"),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts[0],fs.readFileSync("courier.js","utf8"));assert.equal(scripts[2],fs.readFileSync("play-ui.js","utf8"));
assert(!scripts[1].includes('"sample"'));assert(!scripts[1].includes('"transitions"'));assert(!html.includes("https://"));
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const m of html.matchAll(/\bfor="([^"]+)"/g))assert(ids.includes(m[1]));
let document;
class Element{
 constructor(){this.children=[];this.textContent="";this.style={};this.value="";this.disabled=false;this.dataset={};this.listeners={};this.selectionStart=0;this.selectionEnd=0}
 append(e){this.children.push(e)}
 replaceChildren(){this.children=[]}
 addEventListener(e,fn){this.listeners[e]=fn}
 focus(){document.activeElement=this}
 emit(e){if(!this.disabled&&this.listeners[e])this.listeners[e]()}
 setRangeText(v,a,b){this.value=this.value.slice(0,a)+v+this.value.slice(b);this.selectionStart=this.selectionEnd=a+v.length}
}
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
const inserts=[...html.matchAll(/data-insert="([^"]+)"/g)].map(m=>{let e=new Element();e.dataset.insert=m[1];return e});
document={getElementById:id=>elements[id],createElement:()=>new Element(),querySelectorAll:()=>inserts,activeElement:null};
let ctx=vm.createContext({document});for(const s of scripts)vm.runInContext(s,ctx);
let checks=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
function contains(a,b){assert(a.includes(b),a+" missing "+b);checks++}
const $=id=>elements[id],text=id=>$(id).textContent;
function click(id){$(id).focus();$(id).emit("click")}
function code(s){$("program").value=s;$("program").emit("input")}
function choose(i){$("board-select").value=String(i);$("board-select").emit("change")}
function verifyFrame(b,s,at,total){
 contains(text("position"),"Column "+(s.x+1)+", row "+(s.y+1));
 contains(text("position"),"facing "+["east","south","west","north"][s.dir]);
 contains(text("position"),"stamps "+b.stamps.filter((_,i)=>s.mask&(1<<i)).length+"/"+b.stamps.length);
 eq(text("actions"),"Actions: "+at+"/"+total);
 const cells=$("board").children;
 eq(cells.length,b.w*b.h);eq(cells.filter(c=>c.className.includes(" frog")).length,1);
 eq(cells[s.y*b.w+s.x].textContent,["→","↓","←","↑"][s.dir]);
 const lines=text("text-map").split("\n");eq(lines.length,b.h);eq(lines[s.y][s.x],["→","↓","←","↑"][s.dir]);
}
for(let i=0;i<cards.length;i++){
 const card=cards[i],b=C.prepare(card.rows),r=C.run(b,card.sample);
 choose(i);eq($("program").value,"");contains(text("status"),"Enter a program");eq($("back").disabled,true);
 code(card.sample);verifyFrame(b,r.frames[0],0,r.expanded);
 for(let j=1;j<r.frames.length;j++){click("step");verifyFrame(b,r.frames[j],j,r.expanded)}
 contains(text("status"),"Delivered!");eq($("step").disabled,true);eq(document.activeElement,$("back"));
 for(let j=r.frames.length-2;j>=0;j--){click("back");verifyFrame(b,r.frames[j],j,r.expanded)}
 eq($("back").disabled,true);eq(document.activeElement,$("step"));
 click("run");contains(text("status"),"Delivered!");verifyFrame(b,r.frames.at(-1),r.expanded,r.expanded);
 click("reset");verifyFrame(b,r.frames[0],0,r.expanded);eq($("program").value,card.sample);
 click("clear");eq($("program").value,"");contains(text("status"),"Enter a program");eq(document.activeElement,$("program"));
}
choose(0);code("R F");click("step");contains(text("status"),"Replay: 1");contains(text("source-offset"),"forward (character 3)");
click("step");contains(text("status"),"Blocked hop");contains(text("source-offset"),"Blocked instruction 2, character 3");
eq($("step").disabled,true);eq(document.activeElement,$("back"));click("back");contains(text("status"),"Replay: 1");eq($("step").disabled,false);
click("run");contains(text("status"),"Blocked hop");click("back");click("back");contains(text("position"),"facing east");
code("2{F");contains(text("status"),"Missing closing brace");eq(text("source-offset"),"Character 4");eq($("step").disabled,true);
click("run");contains(text("status"),"Missing closing brace");
code("FL");$("program").selectionStart=1;$("program").selectionEnd=2;
inserts.find(e=>e.dataset.insert==="2{F}").emit("click");eq($("program").value,"F2{F}");eq(document.activeElement,$("program"));
click("run");contains(text("status"),"Unfinished");code("R");contains(text("position"),"facing east");contains(text("status"),"Ready");
console.log({mockChecks:checks,boards:cards.length,htmlBytes:Buffer.byteLength(html)});
