const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
class El{
 constructor(){this.children=[];this.events={};this.textContent="";this.innerHTML="";this.value="";this.disabled=false;this.open=false;}
 appendChild(e){this.children.push(e);}
 addEventListener(n,f){this.events[n]=f;}
 fire(n="click"){if(!this.disabled)this.events[n]();}
}
const page=fs.readFileSync("replay.html","utf8"),els={};
for(const m of page.matchAll(/\bid="([^"]+)"/g)){assert(!els[m[1]]);els[m[1]]=new El();}
const document={getElementById:n=>{assert(els[n],n);return els[n];},createElement:()=>new El()};
let timer=null,serial=0;
const ctx=vm.createContext({document,setInterval:f=>{timer=f;return ++serial;},clearInterval:()=>{timer=null;}});
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
let n=0;
const eq=(a,b)=>{assert.equal(a,b);n++;};
const contains=(a,b)=>{assert(a.includes(b),a);n++;};
const click=id=>els[id].fire(), at=t=>{els.seek.value=String(t);els.seek.fire("input");};
eq(els.outcome.children.length,73);eq(els.plot.innerHTML.match(/<circle /g).length,74);eq(els.play.disabled,true);eq(els["ridge-input"].value,"");
els.examples.children[0].fire();eq(els["ridge-input"].value,"");
const report=require('./report.json');
for(const [k,c] of Object.entries(report.histogram)){
 els.outcome.value=k;els.outcome.fire("change");contains(els.count.textContent,c+" of 5280");
}
els.spoilers.open=true;
for(const [i,f] of report.frontier.entries()){
 els.examples.children[i].fire();eq(els.tick.textContent,0);eq(els.outcome.value,f.finish+","+f.travel);
 eq(els.seek.max,String(f.finish));contains(els.target.textContent,f.finish+" ticks, "+f.travel+" steps");
 click("play");eq(els.play.textContent,"Pause");timer();eq(els.tick.textContent,1);
 click("play");eq(timer,null);eq(els.play.textContent,"Play");eq(els.tick.textContent,1);
 click("next");eq(els.tick.textContent,2);click("prev");eq(els.tick.textContent,1);
 at(f.finish);eq(els.steps.textContent,f.travel);eq(els.collected.textContent,"7/7");contains(els.target.textContent,"2 of 2");
 contains(els["ridge-state"].textContent,"home");contains(els["reed-state"].textContent,"home");
 click("play");eq(els.tick.textContent,0);eq(els.play.textContent,"Pause");
 for(let k=0;k<f.finish;k++)timer();
 eq(timer,null);eq(els.tick.textContent,f.finish);eq(els.play.textContent,"Play");
 click("rewind");eq(els.tick.textContent,0);eq(els.steps.textContent,0);
}
els["ridge-input"].value="1 3";els["reed-input"].value="2,6,4,5,7";click("load");eq(els.seek.max,"26");at(10);contains(els.target.textContent,"1 of 2");contains(els["ridge-state"].textContent,"4 steps");
els["ridge-input"].value="1 1";click("load");contains(els.message.textContent,"Invalid dispatch");eq(els.tick.textContent,10);
els["ridge-input"].value="1/3";click("load");contains(els.message.textContent,"Use marker numbers");eq(els.tick.textContent,10);
click("play");timer();at(4);eq(timer,null);eq(els.tick.textContent,4);
console.log(n+" mock DOM assertions");
