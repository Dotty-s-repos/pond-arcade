const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),M=require("./model");
let checks=0;const check=v=>{assert(v);checks++;};const els={};
let doc={activeElement:null,getElementById:id=>els[id],querySelector:selector=>{let m=/button\[(data-[^=]+)="(\d+)"\]/.exec(selector);if(!m)return null;let [_,a,v]=m,container=a==="data-case"?"cases":a==="data-lamp"?"lamps":"catalogue",kind=els[container].innerHTML.match(new RegExp('<button[^>]*'+a+'="'+v+'"[^>]*>'));return kind?button(a,v,kind[0].includes("disabled")):null;}};
function button(a,v,disabled=false){return {disabled,id:"",hasAttribute:k=>k===a,getAttribute:k=>k===a?String(v):null,focus(){doc.activeElement=this;},closest(){return this;}}}
for(const id of ["cases","caseNote","lamps","observations","status","undo","reset","next","check","catalogue","selection","result","bound","strategy"])els[id]={id,disabled:false,textContent:"",innerHTML:"",events:{},hasAttribute:()=>false,focus(){doc.activeElement=this;},addEventListener(k,f){this.events[k]=f;}};
vm.runInNewContext(fs.readFileSync("ui.js","utf8"),{document:doc,LampIdentity:M});
function click(id){if(els[id].disabled)return;els[id].focus();els[id].events.click();}
function choose(id,a,v){const b=doc.querySelector('button['+a+'="'+v+'"]');check(!!b);b.focus();els[id].events.click({target:b});}
function verify(s){let left=M.candidates(s);check(els.status.textContent.includes(s.history.length+" probes used. "+left.length+" compatible"));check(els.bound.textContent.includes("further probes: "+M.depth(s.k,M.mask(s))));check((els.catalogue.innerHTML.match(/data-sample=/g)||[]).length===M.CASES[s.k].vectors.length);check((els.observations.innerHTML.match(/measurement/g)||[]).length===s.history.length);}
for(let k=0;k<M.CASES.length;k++){
 choose("cases","data-case",k);check(doc.activeElement.getAttribute("data-case")===String(k));
 const c=M.CASES[k];
 for(let round=0;round<c.vectors.length;round++){
  let s=M.fresh(k,round);verify(s);
  choose("catalogue","data-sample",s.hidden);check(doc.activeElement.getAttribute("data-sample")===String(s.hidden));click("check");check(els.result.textContent.includes("not yet proven"));verify(s);
  while(M.candidates(s).length>1){
   const j=[0,1,2].find(j=>M.worst(k,M.mask(s),j)===M.depth(k,M.mask(s)));
   choose("lamps","data-lamp",j);s=M.measure(s,j);verify(s);check(doc.activeElement===els.status);
   if(s.history.length===1){click("undo");s=M.undo(s);verify(s);choose("lamps","data-lamp",j);s=M.measure(s,j);verify(s);}
  }
  let wrong=(s.hidden+1)%c.vectors.length;choose("catalogue","data-sample",wrong);click("check");check(els.result.textContent.includes("contradicts"));
  choose("catalogue","data-sample",s.hidden);click("check");check(els.result.textContent.startsWith("Verified: sample "+M.label(s.hidden)));check(doc.activeElement===els.result);
  click("undo");check(!els.result.textContent.includes("Verified"));click("reset");verify(M.fresh(k,round));click("next");
 }
}
console.log(checks+" mock UI checks over all 28 hidden samples, evidence and focus");
