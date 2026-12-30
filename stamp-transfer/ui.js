(()=>{
const R=Route,names=['Lantern','Reed','Moss','Harbor'],el=id=>document.getElementById(id);
let cardIndex=0,focus=0;
const sessions=CARDS.map(c=>({s:R.initial(c),history:[],moves:[],best:null,plan:R.planner(c)}));
let c=()=>CARDS[cardIndex],now=()=>sessions[cardIndex];
const coord=i=>names[Math.floor(i/4)]+' '+(i%4+1);
const controls=[];
CARDS.forEach((k,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=k.name+' · '+k.shortest+' departures';el('card').append(o)});
for(let row=0;row<4;row++){
 const block=document.createElement('section');block.className='station';
 const title=document.createElement('h3');block.append(title);el('board').append(block);
 for(let col=0;col<4;col++){
  const i=row*4+col,b=document.createElement('button');
  b.className='port';b.type='button';
  b.addEventListener('click',()=>move(i));
  b.addEventListener('focus',()=>setFocus(i,false));
  b.addEventListener('keydown',e=>{
    let j={ArrowLeft:row*4+(col+3)%4,ArrowRight:row*4+(col+1)%4,ArrowUp:((row+3)%4)*4+col,ArrowDown:((row+1)%4)*4+col,Home:row*4,End:row*4+3}[e.key];
    if(j!==undefined){e.preventDefault();setFocus(j,true)}
  });
  block.append(b);controls.push({b,block,title});
 }
}
function setFocus(i,moveFocus){focus=i;controls.forEach(({b},j)=>b.tabIndex=i===j?0:-1);if(moveFocus)controls[i].b.focus()}
function render(msg='',jump=false){
 const {s,moves,history,best}=now(),k=c(),won=R.won(k,s),legal=R.legal(k,s);
 const remaining=R.remaining(k,s);
 el('counters').textContent='';for(const t of [names[s.station],(k.stamps-remaining.length)+' / '+k.stamps+' stamps',moves.length+' / '+k.shortest+' target',best===null?'Best: —':'Best: '+best]){
   const b=document.createElement('span');b.className='chip';b.textContent=t;el('counters').append(b)
 }
 el('message').textContent=msg|| (won?(moves.length===k.shortest?'Perfect dispatch! ':'Delivered! ')+'The pouch is home.':!legal.length?'No tickets left at this station. Undo a departure.':'You are at '+names[s.station]+'. Choose an unused departure.');
 controls.forEach(({b,block,title},i)=>{
  const row=Math.floor(i/4),spent=R.has(s,i),stamp=R.marked(k,i),live=legal.includes(i),dest=names[k.ports[i]];
  block.className='station'+(row===s.station?' active':'');
  title.textContent=names[row]+(row===s.station?' • here':'');
  b.className='port'+(spent?' spent':stamp?' stamp':'')+(live?' live':'');
  b.setAttribute('aria-disabled',String(!live));
  b.setAttribute('aria-label',coord(i)+', to '+dest+', '+(stamp?'required stamp, ':'')+(spent?'spent':live?'available':'unavailable'));
  b.textContent='';
  for(const [tag,text] of [['small','Ticket '+(i%4+1)],['strong','→ '+dest],['small',spent?'Punched':stamp?'★ Stamp':'Plain']]){
   const a=document.createElement(tag);a.textContent=text;b.append(a)
  }
 });
 el('undo').disabled=!history.length;
 el('journey').textContent='Lantern'+moves.map(i=>' → '+names[k.ports[i]]+' ('+coord(i)+(R.marked(k,i)?' ★':'')+')').join('');
 el('probe-result').textContent='';
 if(jump)setFocus(legal[0]??s.station*4,true);else setFocus(focus,false);
}
function move(i){
 const v=now(),next=R.action(c(),v.s,i);
 if(!next){el('message').textContent='That ticket cannot be punched here.';return}
 v.history.push(v.s);v.s=next;v.moves.push(i);
 if(R.won(c(),next))v.best=Math.min(v.best??Infinity,v.moves.length);
 render('',true);
}
el('undo').addEventListener('click',()=>{const v=now();if(!v.history.length)return;v.s=v.history.pop();const i=v.moves.pop();render('Departure undone.');setFocus(i,true)});
el('reset').addEventListener('click',()=>{const v=now();v.s=R.initial(c());v.moves=[];v.history=[];render('Dispatch restarted.',true)});
el('probe').addEventListener('click',()=>{const v=now(),d=v.plan.min(v.s);el('probe-result').textContent=d===Infinity?'No route remains from this position. Undo to try a different departure.':d===0?'Pouch delivered.':d+' more departure'+(d===1?'':'s')+' at minimum; route is still possible.'});
el('card').addEventListener('change',()=>{cardIndex=Number(el('card').value);focus=now().s.station*4;render()});
render();
})();
