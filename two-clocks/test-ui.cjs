const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(id){this.id=id;this.children=[];this.attributes={};this.events={};this.innerHTML="";this.textContent="";}
 appendChild(e){this.children.push(e);}
 setAttribute(k,v){this.attributes[k]=String(v);}
 addEventListener(k,f){this.events[k]=f;}
 click(){this.events.click();}
}
const page=fs.readFileSync('play.html','utf8');
const elements={};
for(const m of page.matchAll(/\bid="([^"]+)"/g)){assert(!elements[m[1]],"duplicate id");elements[m[1]]=new Element(m[1]);}
const document={getElementById:id=>{assert(elements[id],id);return elements[id];},createElement:tag=>new Element(tag)};
const ctx=vm.createContext({document});
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
const click=id=>elements[id].click();
const stop=id=>elements.stops.children[id-1];
let checks=0;
const eq=(x,y)=>{checks++;assert.equal(x,y);};
const status=()=>elements.status.textContent;
const contains=(x,y)=>{checks++;assert(x.includes(y),x);};
eq(elements.stops.children.length,7);
eq(stop(2).attributes['aria-disabled'],'true');
stop(2).click();contains(status(),'cannot be added');eq(elements.finish.textContent,0);
click('check');contains(status(),'Assign all seven');
stop(1).click();eq(elements.finish.textContent,2);
eq(stop(1).attributes['aria-disabled'],'true');
stop(1).click();eq(elements.finish.textContent,2);
click('undo');eq(elements.finish.textContent,0);
click('team1');eq(elements.team0.attributes['aria-pressed'],'false');eq(elements.team1.attributes['aria-pressed'],'true');
eq(stop(1).attributes['aria-disabled'],'true');
stop(2).click();eq(elements.travel.textContent,8);click('back1');eq(elements.travel.textContent,0);
click('undo');eq(elements.travel.textContent,8);click('reset');eq(elements.finish.textContent,0);click('undo');eq(elements.finish.textContent,8);
click('reset');
const report=require('./report.json');
for(let i=0;i<report.frontier.length;i++){
 const f=report.frontier[i];
 for(const t of [0,1]){
  click('team'+t);
  for(const id of f.witness[t]){
   eq(stop(id).attributes['aria-disabled'],'false');
   stop(id).click();contains(elements['route'+t].textContent,require('./map.json').points[id].name);
  }
 }
 eq(elements.finish.textContent,f.finish);eq(elements.travel.textContent,f.travel);
 eq(elements.map.innerHTML.match(/<polyline /g).length,2);
 eq(elements.map.innerHTML.match(/<circle /g).length,7);
 click('check');contains(status(),(i+1)+' of 3');
 eq(elements.badges.innerHTML.match(/earned"/g).length,i+1);
 // Undo the last route action, check incomplete and preserve badge.
 click('undo');click('check');contains(status(),'Assign all seven');
 eq(elements.badges.innerHTML.match(/earned"/g).length,i+1);
 click('reset');eq(elements.travel.textContent,0);
}
eq(elements.badges.innerHTML.match(/earned"/g).length,3);
// A feasible, deliberately inefficient plan earns no additional badge.
click('team0');[1,6,3,7].forEach(x=>stop(x).click());click('team1');[4,2,5].forEach(x=>stop(x).click());
click('check');contains(status(),'Valid dispatch');eq(elements.badges.innerHTML.match(/earned"/g).length,3);
console.log(checks+' assertions passed on the exact generated page in a mock DOM');
