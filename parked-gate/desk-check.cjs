const fs=require("fs"),vm=require("vm"),assert=require("assert/strict");
const html=fs.readFileSync("desk.html","utf8");
const cases=require("./cases.json"),fixtures=require("./reports.json");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts[0],fs.readFileSync("recorder.js","utf8"));
assert.equal(scripts[1],"const CASES="+fs.readFileSync("cases.json","utf8")+";");
assert.equal(scripts[2],fs.readFileSync("desk-ui.js","utf8"));
assert(!/<(?:script|link|img)[^>]+(?:src|href)=/i.test(html));
class Element{
 constructor(){this.value="";this.disabled=false;this.hidden=false;this.textContent="";this.innerHTML="";this.className="";this.listeners={};}
 focus(){document.activeElement=this;}
 addEventListener(n,f){this.listeners[n]=f;}
 fire(n){if(n==="click"&&this.disabled)return;this.listeners[n]?.({target:this});}
}
const elements=new Map;
const document={getElementById(id){if(!elements.has(id))elements.set(id,new Element);return elements.get(id);}};
const context=vm.createContext({document});scripts.forEach(s=>vm.runInContext(s,context));
const el=id=>document.getElementById(id),click=id=>el(id).fire("click"),read=expr=>JSON.parse(vm.runInContext("JSON.stringify("+expr+")",context));
const same=(a,b)=>{checks++;assert.deepEqual(a,b);};
const ok=(v,msg)=>{checks++;assert.ok(v,msg);};
let checks=0,reachable=0,transitions=0,frames=0,rejected=0,states=0;
function select(i){el("scenario").value=String(i);el("scenario").fire("change");}
function replayPath(path){for(const i of path)click("append-"+i);}
function frame(c,p,t){return c.paths.map((path,i)=>path[Math.min(p[i],t)]);}
function symbol(s){return s==="."?"Neutral":(s[0]==="p"?"Plate ":"Gate ")+s[1];}
const names=["Amber","Birch","Clover"];
for(let k=0;k<cases.length;k++){
 const c=cases[k],f=fixtures[k],map=new Map(f.states.map(r=>[r.prefix.join(),r])),routes=new Map([[f.ends.map(()=>0).join(),[]]]);
 const sorted=f.states.slice().sort((a,b)=>a.prefix.reduce((x,y)=>x+y,0)-b.prefix.reduce((x,y)=>x+y,0));
 select(k);
 for(const r of sorted){
  states++;
  // For every state compare independent fixture failure and remaining count.
  const p=r.prefix;
  same(read("sessions["+k+"].a.states.find(r=>r.prefix.join()==='"+p.join()+"').failure"),r.failure);
  same(vm.runInContext("sessions["+k+"].a.states.find(r=>r.prefix.join()==='"+p.join()+"').toFinish.toString()",context),r.toFinish);
  if(r.fromStart==="0")continue;
  reachable++;const path=routes.get(p.join());ok(path!==undefined);
  click("reset");replayPath(path);same(read("current().prefix"),p);same(read("current().history.length"),path.length);
  same(el("remaining").textContent,BigInt(r.toFinish).toLocaleString("en-US"));
  const max=Math.max(...p);
  for(let t=0;t<=max;t++){
   frames++;el("beat").value=String(t);el("beat").fire("input");
   same(el("beat-number").textContent,String(t));same(el("prev").disabled,t===0);same(el("next").disabled,t===max);
   same(el("frame-summary").textContent,"Beat "+t+": "+frame(c,p,t).map((v,i)=>names[i]+" — "+symbol(v)+(t>p[i]?" (parked)":"")).join("; ")+".");
  }
  for(let i=0;i<p.length;i++){
   const b=el("append-"+i);
   same(b.disabled,p[i]===f.ends[i]);
   if(b.disabled)continue;
   const next=p.slice();next[i]++;const nr=map.get(next.join());
   transitions++;same(b.className,nr.failure?"reject":"");
   click("append-"+i);
   if(nr.failure){
    rejected++;same(read("current().prefix"),p);same(read("current().history.length"),path.length);
    ok(el("status").textContent.includes("beat "+nr.failure[0]));ok(el("status").textContent.includes("Nothing changed"));same(el("timeline").innerHTML.includes("parked"),max>Math.min(...p));
   }else{
    if(!routes.has(next.join()))routes.set(next.join(),[...path,i]);
    same(read("current().prefix"),next);same(el("remaining").textContent,BigInt(nr.toFinish).toLocaleString("en-US"));
    click("undo");same(read("current().prefix"),p);same(read("current().history.length"),path.length);
   }
  }
  if(r.toFinish==="0")ok(el("status").textContent.includes("No safe append-only completion"));
 }
 click("reset");replayPath(f.witness);same(read("current().prefix"),f.ends);ok(el("status").textContent.includes("Complete!"));same(el("remaining").textContent,"1");
}
// Case progress stays separate, including rejected edits. Verify the specific parked-tail failure.
select(1);click("reset");replayPath([1,0,0,0,0,0,0]);same(read("current().prefix"),[6,1]);
same(el("remaining").textContent,"0");click("append-1");ok(el("status").textContent.includes("beat 4"));same(read("current().prefix"),[6,1]);
select(2);same(read("current().prefix"),fixtures[2].ends);select(1);same(read("current().prefix"),[6,1]);click("undo");same(read("current().prefix"),[5,1]);
click("reset");same(read("current().prefix"),[0,0]);same(el("undo").disabled,true);same(el("next").disabled,true);
select(0);click("reset");el("append-0").focus();click("append-0");same(document.activeElement,el("append-1"));
click("append-1");click("append-1");click("append-1");same(document.activeElement,el("undo"));
console.log({checks,states,reachable,frames,transitions,rejected});
