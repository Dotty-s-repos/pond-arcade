const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
class E{constructor(){this.children=[];this.attrs={};this.textContent="";this.innerHTML="";this.selectedIndex=0;this.value="";}
addEventListener(n,f){this["on"+n]=f}append(x){this.children.push(x)}setAttribute(k,v){this.attrs[k]=v}click(){this.onclick();}}
let m=new Map,doc={getElementById(k){if(!m.has(k))m.set(k,new E);return m.get(k)},createElement(){return new E;}};
let ctx=vm.createContext({document:doc}),html=fs.readFileSync("custom.html","utf8");
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
let el=id=>doc.getElementById(id),val=(id,v)=>{el(id).value=v;el(id).oninput?.();};
val("customCap","3");val("customStart","PPC|T|CL");val("customGoal","PCT||CLP");el("inspect").click();
assert.match(el("customStatus").textContent,/5 moves shortest/);assert.equal(el("loadCard").disabled,false);
el("loadCard").click();assert.equal(el("card").selectedIndex,2);assert.match(el("count").textContent,/0 moves/);
let trays=el("board").children;trays[0].click();trays[1].click();assert.match(el("count").textContent,/1 moves/);
el("card").selectedIndex=0;el("card").onchange();assert.match(el("count").textContent,/0 moves/);
el("card").selectedIndex=2;el("card").onchange();assert.match(el("count").textContent,/1 moves/);
val("customGoal","CCT||PLP");el("inspect").click();assert.match(el("customStatus").textContent,/Impossible/);assert.equal(el("loadCard").disabled,true);assert.match(el("count").textContent,/1 moves/);
val("customGoal","PCT||CLL");el("inspect").click();assert.match(el("customStatus").textContent,/inventory/);
val("customGoal","PCT|X|CLP");el("inspect").click();assert.match(el("customStatus").textContent,/Use P/);
val("customGoal","PCT||CLP");el("inspect").click();val("customStart","PPC||TCL");assert.equal(el("loadCard").disabled,true);
console.log("mock DOM: valid, impossible, bad inventory, bad symbol, stale check, and card isolation passed");
