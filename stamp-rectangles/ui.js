'use strict';
(()=>{const M=StampModel,$=id=>document.getElementById(id),txt=(id,s)=>$(id).textContent=s;const colors=['#e8d195','#b7d7cb','#e3b9a1','#c0c8e1','#d4bbdf','#c8dba3'];let index=0,parts=[],anchor=null,mark=0,tiles=[];
const current=()=>M.cards[index],coord=i=>'row '+(1+(i>>2))+', column '+(1+(i%4)),rest=()=>M.placed(current().mask,parts);
function describe(m){let cells=[];for(let i=0;i<16;i++)if(m&(1<<i))cells.push(i);return coord(cells[0])+' to '+coord(cells.at(-1))+' ('+cells.length+' cells)'}
function render(){
 let b=current().mask,r=rest(),target=M.optimal(b).min;txt('goal',M.pop[b]+' cells. Cover with '+target+' stamps or fewer.');
 txt('progress',parts.length+' stamps placed; '+M.pop[r]+' uncovered cells.');$('undo').disabled=parts.length===0;$('cancel').disabled=anchor===null;$('largest').disabled=r===0;
 tiles.forEach((e,i)=>{let p=parts.findIndex(r=>r&(1<<i)),active=b&(1<<i);e.className='tile '+(!active?'blank':p>=0?'filled':anchor===i?'anchor':'')+(mark&(1<<i)?' largest':'');e.style.setProperty('--tone',p>=0?colors[p%colors.length]:'#e6e2ca');
 e.setAttribute('aria-label',coord(i)+', '+(!active?'blank':p>=0?'stamp '+(p+1):anchor===i?'selected first corner':'uncovered'));e.setAttribute('aria-pressed',String(anchor===i));e.replaceChildren();let c=document.createElement('span');c.className='coord';c.textContent=(i>>2)+1+','+(i%4+1);e.appendChild(c);let s=document.createElement('span');s.textContent=!active?'·':p>=0?String(p+1):anchor===i?'◇':'□';e.appendChild(s)});
 $('used').replaceChildren();parts.forEach((m,i)=>{let li=document.createElement('li');li.textContent='Stamp '+(i+1)+': '+describe(m);$('used').appendChild(li)})
}
function choose(i){
 mark=0;txt('advice','');let r=rest();
 if(!r){txt('status','Ticket complete. Undo or reset to try again.');render();return}
 if(anchor===null){if(!(r&(1<<i))){txt('status','Choose an uncovered printed cell.');render();return}anchor=i;txt('status','First corner at '+coord(i)+'. Choose second corner.');render();return}
 let m=M.mask(anchor,i);if((r&m)!==m){txt('status','That stamp crosses a blank or covered cell. First corner retained.');render();return}
 parts.push(m);anchor=null;let left=rest(),target=M.optimal(current().mask).min;
 txt('status',left?'Placed stamp '+parts.length+': '+describe(m)+'.':parts.length===target?'Perfect cover! Exactly '+target+' stamps.':'Ticket covered in '+parts.length+' stamps; best is '+target+'.');render();
}
function reset(){parts=[];anchor=null;mark=0;txt('status','Choose the first corner of your first stamp.');txt('advice','');render()}
 M.cards.forEach((c,i)=>{let o=document.createElement('option');o.value=String(i);o.textContent=c.name;$('card').appendChild(o)});$('card').addEventListener('change',()=>{index=Number($('card').value);reset()});
 for(let i=0;i<16;i++){let b=document.createElement('button');b.type='button';b.addEventListener('click',()=>choose(i));b.addEventListener('keydown',e=>{let next={ArrowRight:i%4<3?i+1:i,ArrowLeft:i%4?i-1:i,ArrowDown:i<12?i+4:i,ArrowUp:i>=4?i-4:i}[e.key];if(next!==undefined){e.preventDefault();tiles[next].focus()}});tiles.push(b);$('grid').appendChild(b)}
 $('cancel').addEventListener('click',()=>{anchor=null;mark=0;txt('status','Corner cleared.');txt('advice','');render()});
 $('undo').addEventListener('click',()=>{if(parts.length)parts.pop();anchor=null;mark=0;txt('status','Last stamp removed.');txt('advice','');render()});
 $('reset').addEventListener('click',reset);
 $('hint').addEventListener('click',()=>{let v=M.optimal(rest()).min,best=M.optimal(current().mask).min;txt('advice',parts.length+v<=best?'Still possible: at least '+v+' more stamp(s).':'Not from this state: at least '+v+' more stamp(s). Undo to try another partition.');});
 $('largest').addEventListener('click',()=>{let r=rest(),max=0;mark=0;for(let m of M.rects)if((m&r)===m&&M.pop[m]>max){max=M.pop[m];mark=m}txt('advice',mark?'Largest available stamp: '+describe(mark)+'. Even choosing the best ties, largest-first needs at least '+M.greedy(r)+' more stamp(s); unrestricted optimum is '+M.optimal(r).min+'.':'No uncovered cells.');render()});
 reset()
})();
