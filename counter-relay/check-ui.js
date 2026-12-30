const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
class Element{
 constructor(id=""){this.id=id;this.children=[];this.attrs={};this.textContent="";this.innerHTML="";this.selectedIndex=0;}
 addEventListener(name,fn){this["on"+name]=fn}
 append(x){this.children.push(x)}
 setAttribute(k,v){this.attrs[k]=v}
 click(){this.onclick()}
}
let elements=new Map();
const doc={getElementById(k){if(!elements.has(k))elements.set(k,new Element(k));return elements.get(k)},createElement(){return new Element;}};
let context=vm.createContext({document:doc});
const html=fs.readFileSync("play.html","utf8");
for(let m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],context);
let el=id=>doc.getElementById(id);
const t=el("board").children;
assert.equal(t.length,3);
assert.match(t[0].attrs["aria-label"],/Patty, Patty, Cheese/);
el("distanceBtn").click();assert.match(el("distance").textContent,/5\./);
t[0].click();assert.equal(t[0].attrs["aria-pressed"],"true");
t[2].click();assert.match(el("status").textContent,/adjacent/);assert.equal(t[0].attrs["aria-pressed"],"true");
el("cancel").click();assert.equal(t[0].attrs["aria-pressed"],"false");
t[0].click();t[1].click();assert.match(el("count").textContent,/1 moves/);
el("undo").click();assert.match(el("count").textContent,/0 moves/);
el("card").selectedIndex=1;el("card").onchange();el("distanceBtn").click();assert.match(el("distance").textContent,/20\./);
let h=t[0];t[0].click();t[1].click(); // full pass: reject
assert.match(el("status").textContent,/full/);
el("cancel").click();
t[1].click();t[2].click();assert.match(el("count").textContent,/1 moves/);
el("card").selectedIndex=0;el("card").onchange();assert.match(el("count").textContent,/0 moves/);
el("card").selectedIndex=1;el("card").onchange();assert.match(el("count").textContent,/1 moves/);
assert.equal(t[0],h);
el("reset").click();assert.match(el("count").textContent,/0 moves/);
console.log("mock UI selection, labels, invalid moves, cancel, undo, card isolation, reset, stable tray identity passed");
