const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),M=require("./model.js"),levels=require("./levels.json"),oracle=require("./oracle.json");
let checks=0,ui=0;
function check(a,b){assert.deepEqual(a,b);checks++}
function U(a,b){assert.equal(a,b);ui++}
for(let j=0;j<levels.length;j++){
 const l=levels[j],o=oracle[j],a=M.complete(l);
 check(a.best,o.best);check(a.count,o.count);check(a.nodes.size,o.states);check(a.remaining.size,o.states-o.dead);
 let edges=0;
 for(const [k,s] of a.nodes){
   const acts=M.actions(l,s).map(v=>[v.from===null?"wait":v.from+">"+v.to,M.key(v.next)]).sort((a,b)=>(a[0]<b[0]?-1:a[0]>b[0]?1:0)||(a[1]<b[1]?-1:a[1]>b[1]?1:0));
   check(acts,o.cases[k].actions);check(a.remaining.get(k),o.cases[k].remaining);edges+=acts.length;
 }
 check(edges,o.edges);
}
const page=fs.readFileSync("play.html","utf8");
check(Buffer.from(page.match(/data:image\/png;base64,([^"]+)/)[1],"base64"),fs.readFileSync("pond.png"));
class Element{
 constructor(id){this.id=id;this.children=[];this.handlers={};this.attrs={};this.style={};this.textContent="";this.value="0";this.disabled=false}
 addEventListener(type,fn){this.handlers[type]=fn}
 fire(type,e={}){this.handlers[type]?.(e)}
 click(){if(!this.disabled)this.fire("click")}
 append(el){this.children.push(el)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 focus(){document.focused=this}
}
const ids=["board","level","undo","reset","phase","route","wait","hintButton","hint","status"];
const nodes=Object.fromEntries(ids.map(id=>[id,new Element(id)])),document={getElementById:id=>nodes[id],createElement:()=>new Element("tile"),focused:null};
vm.runInNewContext(page.match(/<script>([\s\S]*)<\/script>/)[1],{document});
const board=nodes.board,hit=i=>board.children[i].click(),go=j=>{nodes.level.value=String(j);nodes.level.fire("change")};
for(let j=0;j<levels.length;j++){
 const l=levels[j],w=l.rows[0].length,ix=p=>p[1]*w+p[0],o=oracle[j];
 go(j);U(board.children.length,w*l.rows.length);U(nodes.undo.disabled,true);nodes.hintButton.click();U(nodes.hint.textContent,o.best+" more turns at best; no route revealed.");
 let turns=0;let s=M.start(l);
 for(const a of o.path){
   if(a===null){nodes.wait.click();s=M.actions(l,s)[0].next}
   else{const from=ix(a[0]),to=ix(a[1]);hit(from);U(board.children[from].attrs["aria-pressed"],"true");U(board.children[to].className.includes("legal"),true);hit(to);s=M.actions(l,s).find(x=>x.from===from&&x.to===to).next}
   turns++;U(nodes.phase.textContent.endsWith("turn "+turns),true);
   U(nodes.route.textContent.endsWith((l.starts.length-s.bugs.length)+"/"+l.starts.length+" arrived"),true);
   nodes.hintButton.click();U(nodes.hint.textContent,turns===o.best?"Finished.":(o.best-turns)+" more "+(o.best-turns===1?"turn":"turns")+" at best; no route revealed.");
 }
 U(nodes.wait.disabled,true);U(nodes.status.textContent,"All visitors arrived! A shortest trail.");
 nodes.undo.click();U(nodes.wait.disabled,false);nodes.hintButton.click();U(nodes.hint.textContent,"1 more turn at best; no route revealed.");
 nodes.reset.click();U(nodes.undo.disabled,true);U(nodes.phase.textContent,"Golden shade (A) · turn 0");
 let prevented=false;board.children[0].fire("keydown",{key:"ArrowRight",preventDefault(){prevented=true}});U(prevented,true);U(document.focused,board.children[1]);
}
go(0);nodes.wait.click();go(1);U(nodes.phase.textContent,"Golden shade (A) · turn 0");go(0);U(nodes.phase.textContent,"Blue shade (B) · turn 1");
nodes.reset.click();hit(0);hit(1);U(nodes.phase.textContent,"Golden shade (A) · turn 0");U(nodes.status.textContent,"Choose a shaded neighboring stone, or Wait.");hit(0);U(board.children[0].attrs["aria-pressed"],"false");
console.log({modelChecks:checks,inlineMockChecks:ui});
