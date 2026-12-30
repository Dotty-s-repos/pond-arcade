const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('./model'),data=require('./data.json');
const html=fs.readFileSync(__dirname+'/play.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function load(){
 const elements={},doc={activeElement:null,getElementById:id=>elements[id],createElement:t=>make(t)};
 function make(tag){return {tag,value:'',textContent:'',children:[],dataset:{},attrs:{},disabled:false,events:{},tabIndex:0,
 setAttribute(k,v){this.attrs[k]=String(v)},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},addEventListener(k,f){this.events[k]=f},focus(){doc.activeElement=this;this.events.focus?.()}}}
 for(const m of html.matchAll(/\sid="([^"]+)"/g))elements[m[1]]=make(m[1]);
 const ctx=vm.createContext({document:doc});scripts.forEach(s=>vm.runInContext(s,ctx));
 const cells=elements.board.children.filter(x=>x.tag==='button');
 const click=e=>{assert(!e.disabled);e.focus();e.events.click()};const choose=k=>{elements.card.value=k;elements.card.events.change()};
 return {e:elements,doc,cells,choose,click};
}
let count=0,states=0,passes=0;
const {e,cells,click,choose,doc}=load();
function check(s){
 const moves=s.terminal?[]:M.legal(s.board,s.turn);
 assert.equal(cells.map(c=>c.dataset.side).join(''),s.board);
 assert.equal(cells.filter(c=>c.dataset.legal==='true').length,moves.length);
 assert.equal(e.results.children.length,moves.length);
 for(let i=0;i<16;i++){const m=moves.find(m=>m.i===i);assert.equal(cells[i].attrs['aria-disabled'],String(!m));assert.equal(cells[i].attrs['aria-label'].includes('legal, flips'),!!m);count+=2}
 assert.equal(e.status.textContent.includes('Game over'),s.terminal);
 if(s.pass){assert(e.status.textContent.includes('passes'));passes++;count++}
 count+=4;states++;
}
for(const [k,rec] of Object.entries(data.cards)){
 choose(k);click(e.reveal);
 const start=M.state(rec.board.join(''),'X');
 function walk(s){
  check(s);if(s.terminal)return;
  for(const m of M.legal(s.board,s.turn)){
   const next=M.step(s.board,s.turn,m.i);click(cells[m.i]);walk(next);click(e.undo);check(s);
  }
 }
 walk(start);
 const before=cells.map(c=>c.dataset.side).join('');
 click(e.reply);assert.notEqual(cells.map(c=>c.dataset.side).join(''),before);count++;
 click(e.reset);check(start);assert.equal(e.reveal.attrs['aria-pressed'],'true');count++;
}
choose('corner');let next=M.step(data.cards.corner.board.join(''),'X',7);click(cells[7]);choose('greedy');check(M.state(data.cards.greedy.board.join(''),'X'));choose('corner');check(next);
cells[0].focus();cells[0].events.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(doc.activeElement,cells[1]);assert.equal(cells[1].tabIndex,0);assert(e.focus.textContent.startsWith('B1'));count+=3;
console.log(states,'render comparisons',passes,'forced-pass renders',count,'mock UI assertions');
