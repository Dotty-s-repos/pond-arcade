const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const spec=require("./depot.json"), refs=require("./slice-fixtures.json"), report=require("./report.json");
const html=fs.readFileSync("inspect.html","utf8"), el={};let focus=null;
class E{
 constructor(){this.events={};this.attrs={};this.children=[];this.value="";this.checked=false;this.textContent="";this.className="";}
 addEventListener(k,f){this.events[k]=f;}
 appendChild(e){this.children.push(e);}
 replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attrs[k]=v;}
 fire(k="click",arg={}){this.events[k](arg);}
 focus(){focus=this;}
}
for(const m of html.matchAll(/\bid="([^"]+)"/g)){assert(!el[m[1]],m[1]);el[m[1]]=new E();}
const doc={getElementById:k=>{assert(el[k],k);return el[k];},createElement:()=>new E()};
const ctx=vm.createContext({document:doc});
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
const cells=el.board.children,k=p=>p.join(","),blocks=new Set(spec.blockers.map(k));
let n=0;
const eq=(a,b)=>{assert.equal(a,b);n++;};
const check=(s,v)=>{assert(s.includes(v),s+" lacks "+v);n++;};
const change=(id,value)=>{el[id].value=String(value);el[id].fire("change");};
const click=id=>el[id].fire();
const crateMode=on=>{el.crates.checked=on;el.crates.fire("change");};
const slice=(s,t)=>{change("shelf",s);change("day",t);};
const i=(x,y)=>(2-y)*5+(x+2);
const at=(x,y)=>cells[i(x,y)];
const pick=(x,y)=>{at(x,y).focus();at(x,y).fire();eq(focus,at(x,y));};
const inspect=(x,y,s,t)=>{slice(s,t);pick(x,y);};
const all=(ref,on)=>{
 let seen=0;
 for(let s=-2;s<=2;s++)for(let t=-2;t<=2;t++){
  slice(s,t);
  for(let y=2;y>=-2;y--)for(let x=-2;x<=2;x++){
   const p=[x,y,s,t],dist=ref[k(p)],e=at(x,y);
   const word=on&&blocks.has(k(p))?"Crate":dist===0?"Start":dist===1?"1 move":dist!==undefined?dist+" moves":"No route";
   eq(e.textContent,word);check(e.attrs["aria-label"],"("+p.join(", ")+"): "+word);
   seen++;
  }
 }
 eq(seen,625);
};
eq(cells.length,25);eq(el.mode.children.length,6);eq(el.shelf.children.length,5);eq(el.day.children.length,5);
for(const [name,on] of [["empty",false],["crates",true]]){
 crateMode(on);
 for(const m of spec.modes){
  change("mode",m.id);
  const r=report.maps[name][m.id];
  eq(el["direct-count"].textContent,String(r.direct));eq(el["reachable-count"].textContent,r.reachable+" / "+r.vertices);
  eq(el.directions.textContent,String(r.directions));all(refs[name][m.id],on);
 }
}
click("corner-bare");eq(el["target-value"].textContent,"(2, -2, 2, -2)");check(el.result.textContent,"Shortest route: 1 move");eq(el.route.children.length,2);
eq(at(2,-2).attrs["aria-pressed"],"true");click("corner-crate");check(el.result.textContent,"crate at (1, -1, 1, -1)");check(el.result.textContent,"No route");check(el.result.textContent,"signatures match");eq(el["reachable-count"].textContent,"92 / 617");
eq(at(2,-2).textContent,"No route");
click("parity");check(el.result.textContent,"No route");check(el.result.textContent,"different total parity");eq(el["reachable-count"].textContent,"313 / 625");
click("any-two");check(el.result.textContent,"Shortest route: 2 moves");eq(el.route.children.length,3);
el.route.children[0].children[0].fire();eq(el.shelf.value,"0");eq(el.day.value,"0");eq(focus,el["slice-title"]);
click("show-target");eq(el.shelf.value,"-2");eq(el.day.value,"1");
click("show-start");eq(el.shelf.value,"0");eq(el.day.value,"0");
change("mode","pair");click("pick-source");pick(1,0);eq(el["start-value"].textContent,"(1, 0, 0, 0)");eq(el["pick-target"].attrs["aria-pressed"],"true");
all(refs.custom.dist,false);
crateMode(true);eq(el["start-value"].textContent,"(0, 0, 0, 0)");check(el["selection-status"].textContent,"returned to origin");
slice(0,0);click("pick-source");pick(1,0);eq(el["start-value"].textContent,"(0, 0, 0, 0)");check(el["selection-status"].textContent,"A crate cannot be the start");
click("pick-target");pick(1,0);check(el.result.textContent,"occupied by a crate");eq(at(1,0).attrs["aria-pressed"],"true");
pick(0,0);check(el.result.textContent,"Zero moves");eq(el.route.children.length,1);
let prevent=0;at(0,0).focus();at(0,0).fire("keydown",{key:"ArrowRight",preventDefault:()=>prevent++});eq(focus,at(1,0));eq(prevent,1);
at(1,0).fire("keydown",{key:"ArrowUp",preventDefault:()=>prevent++});eq(focus,at(1,1));eq(prevent,2);
at(1,1).fire("keydown",{key:"ArrowLeft",preventDefault:()=>prevent++});eq(focus,at(0,1));eq(prevent,3);
at(0,1).fire("keydown",{key:"ArrowDown",preventDefault:()=>prevent++});eq(focus,at(0,0));eq(prevent,4);
click("origin");eq(el["start-value"].textContent,"(0, 0, 0, 0)");
console.log(n,"mock assertions; 8,125 cell states (12 origin maps + one custom origin)");
