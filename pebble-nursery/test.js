const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),A=require('./model.js'),oracle=require('./oracle.json');let checks=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
for(let i=0;i<3;i++){
 for(const [key,o] of Object.entries(oracle[i].states)){
  const s=key.split(',').map(Number);eq(A.distance(i,s),o.d);
  for(let a=0;a<5;a++)eq(A.move(i,s,a),o.n[a]);
 }
 const seen=new Set(),q=[A.initial(i)];while(q.length){const s=q.shift(),k=A.key(s);if(seen.has(k))continue;seen.add(k);for(let a=0;a<5;a++)q.push(A.move(i,s,a))}
 eq(seen.size,oracle[i].reachable);eq(A.distance(i,A.initial(i)),oracle[i].min);
}
let mockChecks=0;function meq(a,b){assert.deepEqual(a,b);mockChecks++}
const nodes={};let document;
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.handlers={};this.disabled=false;this.textContent='';this.innerHTML=''}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this.handlers[k]=v}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 focus(){document.activeElement=this}
 click(){if(!this.disabled){this.focus();this.handlers.click?.()}}
}
document={getElementById(k){return nodes[k]??=new Node('div')},createElement(k){return new Node(k)},activeElement:null};
const ctx=vm.createContext({document,console});vm.runInContext(fs.readFileSync('model.js','utf8')+'\n'+fs.readFileSync('ui.js','utf8'),ctx);
const value=exp=>JSON.parse(vm.runInContext('JSON.stringify('+exp+')',ctx));
function state(i){return value('keep['+i+'].state')}
function btn(i){return nodes.actions.children[i]}
function checkUI(i,s){
 meq(state(i),s);meq(nodes.art.attrs['aria-label'],A.profiles[i].name+', '+A.forms[s[2]]+', water '+s[0]+' of 4, light '+s[1]+' of 4.');
 meq(nodes.stats.children.map(x=>x.children[0].textContent),['Water '+s[0]+'/4','Light '+s[1]+'/4']);
 meq(nodes.forms.children.map(x=>x.attrs['aria-current']||''),[0,1,2,3].map(x=>x===s[2]?'step':''));
 for(let a=0;a<5;a++){
  const t=A.move(i,s,a);
  meq(btn(a).disabled,s[2]===3);
  meq(btn(a).children[1].textContent,s[2]===3?'Fully grown':'Water '+t[0]+' · light '+t[1]+' · '+(t[2]>s[2]?'grow to '+A.forms[t[2]]:'comfort '+t[3]+'/2'));
 }
}
let samples=[];
for(let i=0;i<3;i++){
 nodes.profileButtons.children[i].click();nodes.reset.click();let s=A.initial(i);
 const seen=new Set();let won=0;
 function dfs(st,depth){let key=A.key(st);checkUI(i,st);if(seen.has(key))return;seen.add(key);
  for(let part=0;part<4;part++){const turn=nodes.turn.textContent;nodes.inspectButtons.children[part].click();meq(nodes.turn.textContent,turn);meq(state(i),st);meq(nodes.note.textContent.startsWith(['Shell','Leaf','Feet','Lantern'][part]+' — '),true)}
  nodes.check.click();const d=oracle[i].states[key].d;meq(nodes.checkResult.textContent.includes(d===0?'fully grown':String(d)+' further'),true);
  if(st[2]===3){won++;meq(btn(0).disabled,true);return;}
  for(let a=0;a<5;a++){btn(a).click();const next=A.move(i,st,a);if(next[2]===3)meq(document.activeElement,nodes.check);checkUI(i,next);dfs(next,depth+1);nodes.undo.click();checkUI(i,st);}
 }
 dfs(s,0);meq(seen.size,oracle[i].reachable);meq(state(i),s);meq(nodes.turn.textContent,'Turn 0');meq(nodes.undo.disabled,true);
 let route=[];while(s[2]!==3){let d=oracle[i].states[A.key(s)].d;const a=A.actions.findIndex((_,a)=>oracle[i].states[A.key(A.move(i,s,a))].d===d-1);btn(a).click();route.push(A.actions[a].name);s=A.move(i,s,a);}
 meq(route.length,oracle[i].min);samples.push(route);fs.writeFileSync('sample-'+i+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="440" height="350" viewBox="0 0 440 350">'+nodes.art.innerHTML+'</svg>');
}
for(let i=0;i<3;i++){nodes.profileButtons.children[i].click();meq(state(i)[2],3);meq(nodes.turn.textContent,'Turn '+oracle[i].min)}
nodes.reset.click();meq(state(2),A.initial(2));nodes.profileButtons.children[0].click();meq(state(0)[2],3);
console.log('model checks',checks,'mock UI checks',mockChecks);console.log(samples);
