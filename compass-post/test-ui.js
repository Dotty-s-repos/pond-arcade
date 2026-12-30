const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cards=require('./cards.json'),M=require('./model.js');
let focused,checks=0; const ck=(a,b)=>{assert.deepEqual(a,b);checks++};
class Node{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.disabled=false;this.textContent='';this.className='';}append(...c){this.children.push(...c)}setAttribute(k,v){this.attrs[k]=v}focus(){focused=this}click(){if(!this.disabled)this.onclick?.()}}
const ids=['tabs','title','story','score','maps','commands','status','undo','reset','check','trail'];const E=Object.fromEntries(ids.map(id=>[id,new Node('div')]));
const ctx=vm.createContext({document:{getElementById:id=>E[id],createElement:tag=>new Node(tag)}});
for(const m of fs.readFileSync('play.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
const tabs=E.tabs.children,buttons=Object.fromEntries(M.keys.map((k,i)=>[k,E.commands.children[i]]));
const paths=['FLFne','RFRFLFne','RFRFLFRFnw'];
function text(s){return String.fromCharCode(65+s[1])+(s[0]+1)+', facing '+M.dirs[s[2]]}
function verify(c,s){
 ck(E.score.textContent.startsWith(s.history.length+' instructions'),true);
 for(let i=0;i<2;i++)ck(E.maps.children[i].children[1].textContent.includes(text(s.state[i])),true);
 for(const k of M.keys){const p=M.preview(c,s.state,k),b=buttons[k];ck(b.children[3].textContent,p.ok?'Both can execute':'Refused for both');for(let i=0;i<2;i++)ck(b.children[i+1].textContent.includes(p.moves[i].ok?text(p.moves[i].state):'blocked '+M.dirs[p.moves[i].direction]),true);}
}
cards.forEach((c,i)=>{
 tabs[i].click();const s=M.session(c);verify(c,s);E.check.click();ck(E.status.textContent.includes(c.par+' more'),true);
 // blocked initial step must not move even if one side can move
 const blocked=M.keys.find(k=>!M.preview(c,s.state,k).ok);if(blocked){buttons[blocked].click();ck(E.status.textContent.includes('Neither courier moved or turned'),true);verify(c,s)}
 for(const k of paths[i]){ck(M.act(c,s,k),true);buttons[k].click();verify(c,s)}
 ck(M.won(c,s.state),true);ck(E.status.textContent.startsWith('Both letters delivered'),true);ck(focused,E.undo);ck(M.keys.every(k=>buttons[k].disabled),true);
 E.undo.click();M.undo(s);verify(c,s);ck(buttons.F.disabled,false);
 buttons[paths[i].at(-1)].click();M.act(c,s,paths[i].at(-1));verify(c,s);
});
tabs[0].click();ck(E.score.textContent.includes('Delivered!'),true);E.reset.click();verify(cards[0],M.session(cards[0]));tabs[1].click();ck(E.score.textContent.includes('Delivered!'),true);
// Deliberately walk into a genuine joint dead end and recover without revealing a route.
tabs[0].click();E.reset.click();
const c=cards[0],q=[[c.start,[]]],seen=new Set([M.key(c.start)]);let trap;
while(q.length){const [s,route]=q.shift();if(M.graph(c,s).distance===null){trap=route;break;}if(M.won(c,s))continue;for(const k of M.keys){const p=M.preview(c,s,k);if(p.ok&&!seen.has(M.key(p.state))){seen.add(M.key(p.state));q.push([p.state,[...route,k]])}}}
ck(trap.length>0,true);for(const k of trap)buttons[k].click();const before=E.trail.textContent;E.check.click();ck(E.status.textContent.startsWith('No common instruction route'),true);ck(E.trail.textContent,before);E.undo.click();E.check.click();ck(E.status.textContent.startsWith('A delivery is possible'),true);
console.log(checks+' mock UI checks');
