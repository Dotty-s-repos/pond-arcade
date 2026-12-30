"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert/strict");
const dir=fs.existsSync("../frog-courier-prepared")?"../frog-courier-prepared":"../frog-courier";
const C=require(dir+"/courier"),cards=require(dir+"/boards.json"),metadata=require("./stamps.json");
const html=fs.readFileSync("play-stamps.html","utf8"),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const old=fs.readFileSync(dir+"/play.html","utf8"),original=[...old.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts[0],original[0]);assert.equal(scripts[1],original[1]);
assert.equal(scripts[4].replace("window.PondAlbum.earn(index);",""),original[2]);
assert.equal(scripts[3],fs.readFileSync("album.js","utf8"));
const publicCards=JSON.parse(scripts[2].slice("const STAMP_CARDS=".length,-1));
for(let i=0;i<publicCards.length;i++){
 const c=publicCards[i],{png,...m}=c;assert.deepEqual(m,metadata[i]);
 assert.deepEqual(Buffer.from(png.split(",")[1],"base64"),fs.readFileSync(c.id+".png"));
}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
let document;
class Element {
 constructor(tag=""){this.tag=tag;this.children=[];this.textContent="";this.style={};this.value="";this.disabled=false;this.dataset={};this.listeners={};this.attrs={}}
 append(e){this.children.push(e)}
 replaceChildren(){this.children=[]}
 addEventListener(e,fn){this.listeners[e]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 focus(){document.activeElement=this}
 emit(e){if(!this.disabled&&this.listeners[e])this.listeners[e]()}
}
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
document={getElementById:id=>elements[id],createElement:tag=>new Element(tag),querySelectorAll:()=>[],activeElement:null};
const ctx=vm.createContext({document,window:{}});for(const s of scripts)vm.runInContext(s,ctx);
let checks=0;
const $=id=>elements[id];
function eq(a,b){assert.deepEqual(a,b);checks++}
function click(id){$(id).focus();$(id).emit("click")}
function choose(i){$("board-select").value=String(i);$("board-select").emit("change")}
function code(s){$("program").value=s;$("program").emit("input")}
function checkEarned(indices){
 eq($("album-count").textContent,indices.length+" / 3 stamps collected this session");
 const slots=$("stamp-album").children;eq(slots.length,3);
 for(let i=0;i<3;i++){
  const slot=slots[i],frame=slot.children[1],image=frame.children[0];
  eq(slot.children[0].textContent,metadata[i].title);
  if(indices.includes(i)){eq(image.tag,"img");eq(image.alt,metadata[i].alt);eq(image.src,publicCards[i].png);eq(slot.children[2].textContent,"Delivered · "+metadata[i].actions+" action benchmark")}
  else {eq(image.tag,"div");eq(image.attrs["aria-hidden"],"true");eq(slot.children[2].textContent,"Not collected")}
 }
}
checkEarned([]);
code("R F");click("run");checkEarned([]);
code("2{F");click("run");checkEarned([]);
for(let i=0;i<cards.length;i++){
 choose(i);code(cards[i].sample);checkEarned(Array.from({length:i},(_,j)=>j));
 const r=C.run(C.prepare(cards[i].rows),cards[i].sample);
 for(let j=1;j<r.frames.length-1;j++)click("step");
 checkEarned(Array.from({length:i},(_,j)=>j));click("step");
 const got=Array.from({length:i+1},(_,j)=>j);checkEarned(got);
 click("back");checkEarned(got);click("reset");checkEarned(got);
 click("run");checkEarned(got);click("clear");checkEarned(got);
}
click("album-reset");checkEarned([]);choose(1);code(cards[1].sample);click("run");checkEarned([1]);
click("album-reset");checkEarned([]);eq($("status").textContent,"Delivered! Every stamp collected and the frog is at the postbox.");
click("run");checkEarned([1]);console.log({checks,embeddedImages:publicCards.length,htmlBytes:Buffer.byteLength(html)});
