'use strict';
const $=id=>document.getElementById(id), peg=['A','B','C'], names=['#287e6b','#e0a444','#5287ac','#b65e55','#67924b','#8074ac','#c57537','#498c8a','#9c5a77'];
let n=4,s=Hanoi.corner(n),history=[],notice='Move a disc to begin.';
const edges=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
function label(m){return peg[m.from]+' → '+peg[m.to]+', disc '+m.disc}
function reset(size){n=size;s=Hanoi.corner(n);history=[];notice='Fresh tower.'}
function apply(a,b){
  const m=Hanoi.moves(s).find(x=>x.from===a&&x.to===b);
  if(!m)return;
  const before=Hanoi.distance(s);
  history.push({state:s,m});s=m.next;
  const diff=m.left-before;
  notice=label(m)+': '+(diff<0?'one fewer turn remaining':diff>0?'one more turn remaining':'remaining distance unchanged')+'.';
}
function render(){
  const d=Hanoi.distance(s), turn=history.length, par=2**n-1, r=Hanoi.ruler(n,turn+1), h=Hanoi.hint(s);
  $('played').textContent=turn;$('left').textContent=d;$('total').textContent=turn+d;$('extra').textContent=turn+d-par;
  $('ruler').textContent=r?'Canonical move '+(turn+1)+' (from the untouched A-to-C shortest route): disc '+r+'.':'The canonical '+par+'-move route has ended.';
  $('actual').textContent=h?'Shortest move from here: '+label(h)+'.'+(r&&r!==h.disc?' The ruler and current best move differ.':''):'All discs delivered to C.';
  $('event').textContent=notice;
  let drawing='<path d="M15 225H615" stroke="#587971" stroke-width="5"/>';let parts=[];
  for(let p=0;p<3;p++){
    const x=105+p*210;
    drawing+='<rect x="'+(x-5)+'" y="35" width="10" height="190" rx="5" fill="#708c80"/><text x="'+x+'" y="245" text-anchor="middle" fill="#223d36">'+peg[p]+'</text>';
    const discs=s.map((p2,i)=>p2===p?i+1:0).filter(Boolean).reverse();
    discs.forEach((disc,j)=>{
      const w=40+140*(disc/n), y=222-(j+1)*20;
      drawing+='<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="19" rx="5" fill="'+names[disc-1]+'" stroke="#283c35" stroke-width="1"/><text x="'+x+'" y="'+(y+14)+'" font-size="12" font-weight="bold" text-anchor="middle" fill="white" stroke="#18352d" stroke-width=".3">'+disc+'</text>';
    });
    parts.push(peg[p]+': '+(discs.length?discs.slice().reverse().join(', ')+' (top first)':'empty'));
  }
  $('pegs').innerHTML=drawing;$('pegs').setAttribute('aria-label',parts.join('; '));$('stacks').innerHTML=parts.map(x=>'<div>'+x+'</div>').join('');
  const moves=Hanoi.moves(s);
  for(const [a,b] of edges){
    const btn=$('m'+a+b), m=moves.find(x=>x.from===a&&x.to===b);
    btn.disabled=!m||d===0;btn.className='';
    if(m&&d){const diff=m.left-d;btn.textContent=label(m)+' · '+(diff===0?'0':diff===1?'+1':'−1');btn.className=diff===0?'flat':diff===1?'bad':'good'}
    else btn.textContent=peg[a]+' → '+peg[b]+' · '+(d===0?'complete':'illegal');
  }
  $('hint').disabled=!h;$('undo').disabled=!history.length;
  $('history').innerHTML=history.map(({m})=>'<li>'+label(m)+' / '+m.left+' left</li>').join('');
}
function move(a,b,button){
  apply(a,b);render();if(button.disabled){($('hint').disabled?$('undo'):$('hint')).focus()}
}
$('size').addEventListener('change',()=>{reset(Number($('size').value));render()});
$('fresh').addEventListener('click',()=>{reset(n);render()});
$('demo').addEventListener('click',()=>{reset(n);const wrong=Hanoi.moves(s).find(m=>m.left===Hanoi.distance(s));apply(wrong.from,wrong.to);render()});
$('hint').addEventListener('click',()=>{const h=Hanoi.hint(s);if(h)move(h.from,h.to,$('hint'))});
$('undo').addEventListener('click',()=>{if(history.length){s=history.pop().state;notice='Undid the last move.';render();if($('undo').disabled)$('fresh').focus()}});
for(const [a,b] of edges){const btn=$('m'+a+b);btn.addEventListener('click',()=>move(a,b,btn))}
render();
