const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('./model'),oracle=require('./oracle.json');
const html=fs.readFileSync(__dirname+'/play.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function boot(){
 let elements={},doc={activeElement:null,getElementById:id=>elements[id],createElement:t=>make(t)};
 function make(tag){return {tag,value:'',textContent:'',children:[],dataset:{},attrs:{},disabled:false,events:{},
 setAttribute(k,v){this.attrs[k]=String(v)},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},addEventListener(k,f){this.events[k]=f},focus(){doc.activeElement=this}}}
 for(const m of html.matchAll(/\sid="([^"]+)"/g))elements[m[1]]=make(m[1]);
 let ctx=vm.createContext({document:doc});scripts.forEach(s=>vm.runInContext(s,ctx));
 const cells=elements.board.children[0].children.slice(1).flatMap(r=>r.children.slice(1));
 const click=e=>{assert(!e.disabled);e.focus();e.events.click()};const choose=k=>{elements.card.value=String(k);elements.card.events.change()};
 return {e:elements,doc,cells,choose,click};
}
let checks=0,previews=0;
const {e,cells,click,choose,doc}=boot(),coord=(y,x)=>'ABCDE'[x]+(y+1);
function verify(c,s){
 const p=s[0]*5+s[1];
 assert.equal(cells.filter(e=>e.dataset.player==='true').length,1);
 assert.equal(cells[p].dataset.player,'true');
 assert(cells[p].attrs['aria-label'].includes('courier here'));
 assert(e.goal.textContent.includes('stamps '+s[3].toString(2).replace(/0/g,'').length+'/'+c.stamps.length));
 for(let i=0;i<5;i++){
  let q=M.inspect(c,s,i),b=e['a'+i];
  assert.equal(b.attrs['aria-disabled'],String(!q.ok));assert.equal(b.children[1].textContent,q.ok?coord(...q.next):'—');previews++;
  assert.equal(b.disabled,M.win(c,s));checks+=3
 }
 checks+=4;
}
for(let k=0;k<oracle.length;k++){
 choose(k);const {cfg:c,records,route,shortest}=oracle[k],paths=new Map([[M.key(c.start),[]]]),queue=[c.start];
 for(let i=0;i<queue.length;i++){
  const s=queue[i];for(let a=0;a<5;a++){const p=M.inspect(c,s,a);if(p.ok&&!paths.has(M.key(p.next))){paths.set(M.key(p.next),[...paths.get(M.key(s)),a]);queue.push(p.next)}}
 }
 click(e.distance);
 for(const row of records){
  if(!e.reset.disabled)click(e.reset);
  for(const a of paths.get(M.key(row.state)))click(e['a'+a]);
  verify(c,row.state);assert(e.distanceText.textContent.includes('remaining: '+row.distance+'.'));checks++;
  if(!M.win(c,row.state))for(let a=0;a<5;a++){
   click(e['a'+a]);const expected=row.next[a];verify(c,expected||row.state);
   if(expected){click(e.undo);verify(c,row.state)}
   else {assert(e.status.textContent.includes(':'));checks++}
  }
 }
 if(!e.reset.disabled)click(e.reset);
 for(let i=0;i<route.length;i++)click(e['a'+route[i]]);
 assert(e.status.textContent.includes('Delivered'));assert(e.status.textContent.includes(String(shortest)+' bells'));assert.equal(doc.activeElement,e.card);checks+=3;
 click(e.undo);assert(!e.status.textContent.includes('Delivered'));checks++;
 click(e['a'+route.at(-1)]);assert(e.status.textContent.includes('Delivered'));checks++;
}
choose(0);assert(e.status.textContent.includes('Delivered'));choose(1);assert(e.status.textContent.includes('Delivered'));checks+=2;
console.log(previews,'forecast mock comparisons;',checks,'mock UI assertions')
