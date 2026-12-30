'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const M=require('./model'),cards=require('./cards.json'),oracle=require('./oracle.json');
let pure=0,ui=0,totalMoves=0,totalReplies=0;
function check(a,b){assert.deepEqual(a,b);pure++}
for(let i=0;i<cards.length;i++){
 const c=cards[i],r=oracle[i].moves;check(c.board,oracle[i].board);check(M.solution(c.board),r);
 check(M.path(c.board,'B').length,0);check(M.path(c.board,'A').length,0);
 for(const [p,x] of Object.entries(r)){totalMoves++;check(M.inspect(c.board,+p),x);
  const b=M.put(c.board,+p,'B');
  for(const [q,y] of Object.entries(x.replies)){totalReplies++;const a=M.put(b,+q,'A');
   check(M.path(a,'A').length>0,y.amberWins);
   for(const z of M.empty(a))check(y.finishes.includes(z),!y.amberWins&&M.path(M.put(a,z,'B'),'B').length>0);
  }
 }
}
check(cards.map(c=>Object.values(M.solution(c.board)).filter(x=>x.kind!=='refuted').length),[1,1,1,4,0]);
console.log(pure+' independent model assertions; '+totalMoves+' first moves, '+totalReplies+' adversary replies.');
function eq(a,b){assert.equal(a,b);ui++}
const els={};let active=null;
class El{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.events={};this.disabled=false;this.hidden=false;this.textContent='';this.value='';this.tabIndex=-1;this.style={setProperty(){}};}
 append(...xs){this.children.push(...xs);}
 replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attrs[k]=v;}
 querySelector(t){return this.children.find(x=>x.tag===t);}
 addEventListener(k,v){this.events[k]=v;}
 focus(){if(active===this)return;active=this;this.events.focus?.();}
 trigger(k,e={}){if(!this.disabled)this.events[k]?.(e);}
}
for(const key of ['name','desc','board','map','focus','status','proof','bench','first','reply','evidence','cards','undo','reset','check','close'])els[key]=new El('div');
const ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:t=>new El(t)},console});
vm.runInContext(fs.readFileSync('model.js','utf8')+'\nconst CARDS='+JSON.stringify(cards)+';\n'+fs.readFileSync('ui.js','utf8'),ctx);
const tiles=els.board.children.flatMap(r=>r.children.slice(1)),tab=els.cards.children;
function key(i,key){tiles[i].trigger('keydown',{key,preventDefault(){}});}
function choose(el,v){el.value=String(v);el.trigger('change');}
function snapshot(board,finish=[],placed=[]){
 for(let i=0;i<25;i++){
  eq(tiles[i].dataset.piece,board[i]);eq(tiles[i].dataset.finish,String(finish.includes(i)));eq(tiles[i].dataset.placed,String(placed.includes(i)));
  eq(tiles[i].attrs['aria-label'].startsWith(M.name(i)+', '+({B:'blue',A:'amber','.':'open'})[board[i]]),true);
 }
}
for(let i=0;i<cards.length;i++){
 tab[i].trigger('click');const c=cards[i],results=oracle[i].moves,good=Object.keys(results).map(Number).filter(p=>results[p].kind!=='refuted'),bad=Object.keys(results).map(Number).find(p=>results[p].kind==='refuted');
 snapshot(c.board);eq(tiles.filter(t=>t.tabIndex===0).length,1);
 key(0,'ArrowRight');eq(active,tiles[1]);key(1,'ArrowDown');eq(active,tiles[6]);
 let occupied=[...c.board].findIndex(x=>x!=='.');tiles[occupied].trigger('click');eq(tiles[occupied].dataset.mark,'false');eq(els.status.textContent.includes('occupied'),true);
 tiles[bad].trigger('click');els.check.trigger('click');eq(els.status.textContent.startsWith('Not quite'),true);
 els.undo.trigger('click');eq(tiles[bad].dataset.mark,'false');eq(active,tiles[bad]);
 for(const p of good)tiles[p].trigger('click');
 els.check.trigger('click');eq(els.status.textContent.startsWith('Correct'),true);eq(tab[i].textContent.startsWith('✓'),true);
 els.proof.trigger('click');eq(els.bench.hidden,false);eq(active,els.first);eq(els.check.disabled,true);
 for(const [p,x] of Object.entries(results)){
  choose(els.first,p);let b=M.put(c.board,+p,'B');eq(els.evidence.textContent.startsWith(x.kind==='now'?'Wins immediately':x.kind==='forced'?'Guaranteed':'Refuted'),true);
  if(x.kind==='now'){snapshot(b,[],[+p]);eq(els.reply.disabled,true);continue;}
  eq(els.reply.disabled,false);eq(els.reply.children.length,Object.keys(x.replies).length);
  for(const [q,y] of Object.entries(x.replies)){
   choose(els.reply,q);snapshot(M.put(b,+q,'A'),y.finishes,[+p,+q]);eq(els.evidence.textContent.includes(y.amberWins?'Amber has already won.':y.finishes.length?'Blue wins at':'No immediate blue win.'),true);
   for(const z of y.finishes)eq(els.evidence.textContent.includes(M.name(z)),true);
  }
 }
 els.close.trigger('click');eq(els.bench.hidden,true);eq(active,els.proof);snapshot(c.board);for(const p of good)eq(tiles[p].dataset.mark,'true');
}
for(let i=0;i<cards.length;i++){tab[i].trigger('click');eq(tab[i].textContent.startsWith('✓'),true);els.check.trigger('click');eq(els.status.textContent.startsWith('Correct'),true);}
els.reset.trigger('click');eq(tab[4].textContent.startsWith('✓'),true);
console.log(ui+' mock UI assertions across every legal first/reply pair, selection, keyboard, cards, proof return.');
