const $=id=>document.getElementById(id);
const symbols={'.':'·','#':'#','^':'H','B':'T','S':'S','P':'P','G':'G'},names={'.':'Path','#':'Wall','^':'Hill','B':'Tea bench','S':'Start','P':'Parcel','G':'Postbox'};
const label={N:'North ↑',E:'East →',S:'South ↓',W:'West ←',R:'Drink tea'};
const blank={name:'New dispatch',capacity:5,rows:['S....','.....','..P..','..B..','....G']};
let design=structuredClone(CARDS[0]),history=[],brush='.',editing=true,game=null,boardButtons=[],boardSize=null;
function elem(tag,t,cls){let n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n}
const brushes=[...D.cells].map(t=>{let b=elem('button',symbols[t]+' '+names[t]);b.onclick=()=>{brush=t;render()};$('palette').appendChild(b);return {t,b}});
for(let c=2;c<=8;c++){let opt=elem('option',String(c));opt.value=String(c);$('capacity').appendChild(opt)}
function update(v,msg){if(JSON.stringify(v)===JSON.stringify(design)){ $('editStatus').textContent='No change.';return}
 history.push(design);if(history.length>100)history.shift();design=v;$('editStatus').textContent=msg;render()}
function render(){
 $('editor').hidden=!editing;$('player').hidden=editing;
 if(!editing){renderGame();return}
 $('name').value=design.name;$('capacity').value=String(design.capacity);brushes.forEach(({t,b})=>b.setAttribute('aria-pressed',String(t===brush)));
 let width=design.rows[0].length,height=design.rows.length;
 if(boardSize!==width+'x'+height){
 boardSize=width+'x'+height;
 boardButtons=[];$('grid').replaceChildren();$('grid').style.gridTemplateColumns='repeat('+width+',minmax(0,1fr))';
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){let b=elem('button',undefined,'tile');b.onclick=()=>{let v=D.paint(design,x,y,brush);if(v)update(v,'Painted row '+(y+1)+', column '+(x+1)+'.');else $('editStatus').textContent='No change.'};$('grid').appendChild(b);boardButtons.push(b)}
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){let b=boardButtons[y*width+x],t=design.rows[y][x];b.textContent=symbols[t];b.setAttribute('data-tile',t);b.setAttribute('aria-label','Row '+(y+1)+', column '+(x+1)+': '+names[t])}
 const r=D.analyze(design);$('par').textContent=r.turns??'—';$('count').textContent=r.shortest??'—';$('geo').textContent=r.noBudget??'—';$('try').disabled=!!r.error||r.turns===null;
 $('report').textContent=r.error|| (r.turns===null?'No delivery route. Add a bench or change the paths.':r.shortest==='1'?'Exactly one shortest delivery.':'Multiple shortest deliveries.');
 $('editUndo').disabled=!history.length;
}
$('name').onchange=()=>update({...design,name:$('name').value},'Title changed.');
$('capacity').onchange=()=>update({...design,capacity:Number($('capacity').value)},'Capacity changed.');
$('load').onclick=()=>update(structuredClone($('preset').value==='blank'?blank:CARDS[Number($('preset').value)]),'Board loaded.');
$('editUndo').onclick=()=>{if(history.length){design=history.pop();$('editStatus').textContent='Edit undone.';render();if(!history.length)brushes[0].b.focus()}};
$('export').onclick=()=>{$('json').value=JSON.stringify(design,null,2);$('editStatus').textContent='JSON written. Copy it if desired.'};
$('import').onclick=()=>{let r=D.importCard($('json').value);if(r.error){$('editStatus').textContent=r.error;return}update(r.card,'JSON loaded.')};
$('try').onclick=()=>{const r=D.analyze(design);if(r.error||r.turns===null)return;let c=structuredClone(design);game={c,s:M.initial(c),history:[],par:r.turns,msg:'Choose a direction.'};editing=false;render();moveButtons[0].b.focus()};
const moveButtons=M.actions.map(a=>{let b=elem('button',label[a]);let small=elem('small');b.appendChild(small);b.onclick=()=>act(a);$('actions').appendChild(b);return {a,b,small}});
function renderGame(){let {c,s,history,par,msg}=game,[x,y,e,p]=s,done=M.won(c,s);
 $('playTitle').textContent=c.name;$('playGrid').replaceChildren();$('playGrid').style.gridTemplateColumns='repeat('+c.rows[0].length+',minmax(0,1fr))';
 for(let j=0;j<c.rows.length;j++)for(let i=0;i<c.rows[j].length;i++){let t=c.rows[j][i],n=elem('div',t==='P'&&p?'✓':symbols[t],'tile');n.setAttribute('data-tile',t);n.setAttribute('data-current',String(i===x&&j===y));if(i===x&&j===y)n.appendChild(elem('span','🐸'));$('playGrid').appendChild(n)}
 $('playMap').textContent=c.rows.map((r,j)=>[...r].map((t,i)=>i===x&&j===y?'@':t==='P'&&p?'✓':symbols[t]).join(' ')).join('\n')+'\nCourier (@) at row '+(y+1)+', column '+(x+1)+' on '+names[M.tile(c,x,y)]+'.';
 $('travel').textContent='Stamina '+e+'/'+c.capacity+' · '+history.length+' turns · par '+par;$('parcel').textContent=done?'Parcel delivered!':p?'Parcel collected':'Parcel not yet collected';$('playStatus').textContent=msg;
 for(const {a,b,small} of moveButtons){let m=M.move(c,s,a);small.textContent=m.state?m.reason+' · '+m.state[2]+' left':m.reason;b.disabled=done}
 $('playUndo').disabled=!history.length;
}
function act(a){let m=M.move(game.c,game.s,a);if(m.state){game.history.push(game.s);game.s=m.state;game.msg=M.won(game.c,game.s)?'Delivered in '+game.history.length+' turns!':m.reason}else game.msg=m.reason;renderGame();if(M.won(game.c,game.s))$('playUndo').focus()}
$('playUndo').onclick=()=>{if(game.history.length){game.s=game.history.pop();game.msg='Move undone.';renderGame();if(!game.history.length)moveButtons[0].b.focus()}};
$('check').onclick=()=>{let d=M.distance(game.c,game.s);game.msg=d===null?'No route from here. Undo or restart.':d===0?'Delivery complete.':d+' more turns at best.';renderGame()};
$('restart').onclick=()=>{game.s=M.initial(game.c);game.history=[];game.msg='Restarted.';renderGame();moveButtons[0].b.focus()};
$('return').onclick=()=>{editing=true;game=null;render();$('try').focus()};
document.addEventListener('keydown',e=>{if(editing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;let a={ArrowUp:'N',w:'N',ArrowRight:'E',d:'E',ArrowDown:'S',s:'S',ArrowLeft:'W',a:'W',r:'R'}[e.key];if(a){e.preventDefault();if(!M.won(game.c,game.s))act(a)}else if(e.key==='z'){e.preventDefault();$('playUndo').click()}});
$('preset').value='0';render();
