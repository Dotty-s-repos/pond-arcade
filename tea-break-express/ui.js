const $=id=>document.getElementById(id);
const labels={N:'North ↑',E:'East →',S:'South ↓',W:'West ←',R:'Drink tea'};
const icons={'.':'·','^':'H','#':'#','B':'T','P':'P','G':'G','S':'S'};
const names={'.':'Path','^':'Hill','#':'Wall','B':'Tea','P':'Parcel','G':'Postbox','S':'Start'};
const css={'.':'path','^':'hill','#':'wall','B':'bench','P':'parcel','G':'exit','S':'start'};
const sessions=CARDS.map(c=>({s:M.initial(c),history:[],message:'Choose a direction.'}));
let selected=0;
function state(){return sessions[selected]}
function card(){return CARDS[selected]}
function el(tag,content,cls){const node=document.createElement(tag);if(content!==undefined)node.textContent=content;if(cls)node.className=cls;return node}
const tabs=CARDS.map((c,i)=>{const b=el('button',c.name);b.onclick=()=>{selected=i;render()};$('cards').appendChild(b);return b});
const buttons=M.actions.map(a=>{const b=el('button',undefined,a==='R'?'rest':'');b.appendChild(el('strong',labels[a]));const preview=el('small');b.appendChild(preview);b.onclick=()=>act(a);$('actions').appendChild(b);return {a,b,preview}});
function render(){
 const c=card(),{s,history,message}=state(),[x,y,energy,parcel]=s,done=M.won(c,s);
 tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===selected));b.textContent=CARDS[i].name+(M.won(CARDS[i],sessions[i].s)?' ✓':'')});
 $('title').textContent=c.name;$('mission').textContent='Par: '+PARS[selected]+' turns. Pick up the parcel, then reach the postbox.';
 $('board').replaceChildren();$('board').style.gridTemplateColumns='repeat('+c.rows[0].length+',minmax(0,1fr))';
 c.rows.forEach((row,j)=>[...row].forEach((t,i)=>{
 const cell=el('div',undefined,'cell '+css[t]+(i===x&&j===y?' current':''));
 cell.appendChild(el('span',t==='P'&&parcel?'✓':icons[t]));
 if(t!=='#'&&t!=='.')cell.appendChild(el('small',t==='^'?'2 energy':t==='P'&&parcel?'Collected':names[t]));
 if(i===x&&j===y)cell.appendChild(el('span','🐸','frog'));$('board').appendChild(cell);
 }));
 $('map').textContent=c.rows.map((row,j)=>[...row].map((t,i)=>i===x&&j===y?'@':t==='P'&&parcel?'✓':icons[t]).join(' ')).join('\n')+'\n@ Courier, row '+(y+1)+', column '+(x+1)+' on '+names[M.tile(c,x,y)]+'.';
 $('stamina').textContent='Stamina: '+energy+' / '+c.capacity;$('energy').replaceChildren();for(let i=0;i<c.capacity;i++)$('energy').appendChild(el('span',undefined,i<energy?'full':''));
 $('parcel').textContent=done?'Parcel delivered!':parcel?'Parcel collected · head for the postbox':'Parcel not yet collected';
 $('steps').textContent='Turns: '+history.length+' · par '+PARS[selected];$('status').textContent=message;
 for(const {a,b,preview} of buttons){
 const m=M.move(c,s,a);preview.textContent=m.state?m.reason+' · '+m.state[2]+'/'+c.capacity+' left':m.reason;b.disabled=done;
 }
 $('undo').disabled=!history.length;
}
function act(a){const v=state(),m=M.move(card(),v.s,a);if(m.state){v.history.push(v.s);v.s=m.state;v.message=M.won(card(),v.s)?'Delivered in '+v.history.length+' turns!'+(v.history.length===PARS[selected]?' Perfect route.':''):m.reason;}else v.message=m.reason;render();if(M.won(card(),v.s))$('undo').focus()}
$('undo').onclick=()=>{const v=state();if(v.history.length){v.s=v.history.pop();v.message='Undone.';render();if(!v.history.length)buttons[0].b.focus()}};
$('reset').onclick=()=>{sessions[selected]={s:M.initial(card()),history:[],message:'Delivery restarted.'};render()};
$('check').onclick=()=>{const v=state(),d=M.distance(card(),v.s);v.message=d===null?'No route from here. Undo or reset.':d===0?'Delivery complete.':d+' more turns at best. No directions revealed.';render()};
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const a={ArrowUp:'N',w:'N',ArrowRight:'E',d:'E',ArrowDown:'S',s:'S',ArrowLeft:'W',a:'W',r:'R'}[e.key];if(a){e.preventDefault();if(!M.won(card(),state().s))act(a)}else if(e.key==='z'){e.preventDefault();$('undo').click()}});
render();
