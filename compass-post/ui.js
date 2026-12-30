'use strict';
const el=id=>document.getElementById(id),names=['Moss','Pip'], arrows=['↑','→','↓','←'];
const nodes={};const sessions=cards.map(Post.session);let selected=0;
const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const pos=s=>s[1]<0||s[1]>=5||s[0]<0||s[0]>=5?'outside map':String.fromCharCode(65+s[1])+(s[0]+1);
const describe=s=>pos(s)+', facing '+Post.dirs[s[2]];
function status(msg){el('status').textContent=msg}
function render(){
 const card=cards[selected],session=sessions[selected],s=session.state,done=Post.won(card,s);
 el('title').textContent=card.name;
 el('story').textContent=card.story;
 el('score').textContent=session.history.length+' instructions · shortest possible from start: '+card.par+(done?' · Delivered!':'');
 for(let i=0;i<cards.length;i++)nodes['tab'+i].setAttribute('aria-pressed',String(i===selected));
 // Update the map text and grid only, preserving buttons and open details.
 for(let i=0;i<2;i++){
  nodes['at'+i].textContent=names[i]+' at '+describe(s[i])+'. Postbox at '+pos(card.goal[i])+'.'+(s[i][0]===card.goal[i][0]&&s[i][1]===card.goal[i][1]?' At postbox.':'');
  let rows=[];
  for(let r=0;r<5;r++){
   let row=[];
   for(let c=0;c<5;c++){
    const wall=card.maps[i][r][c]==='#',here=s[i][0]===r&&s[i][1]===c,goal=card.goal[i][0]===r&&card.goal[i][1]===c,cell=nodes['cell'+i+r+c];
    cell.className='cell'+(wall?' wall':'')+(goal?' goal':'');nodes['icon'+i+r+c].textContent=here?arrows[s[i][2]]:goal?'✉':'';
    nodes['icon'+i+r+c].className=here?'arrow':'';
    row.push(pos([r,c])+': '+(wall?'wall':here?(names[i]+' faces '+Post.dirs[s[i][2]]+(goal?' on postbox':'')):goal?'postbox':'street'));
   }
   rows.push(row.join('; '));
  }
  nodes['text'+i].textContent=rows.join('\n');
 }
 for(const k of Post.keys){
  const p=Post.preview(card,s,k),b=nodes['cmd'+k];b.disabled=done;
  for(let i=0;i<2;i++){
   const m=p.moves[i];
   nodes['pred'+k+i].textContent=names[i]+': '+(m.ok?describe(m.state):'blocked '+Post.dirs[m.direction]+' at '+pos(m.blocked));
   nodes['pred'+k+i].className=m.ok?'valid':'blocked';
  }
  nodes['result'+k].textContent=p.ok?'Both can execute':'Refused for both';
  nodes['result'+k].className=p.ok?'valid':'blocked';
 }
 el('undo').disabled=!session.history.length;
 el('trail').textContent=session.history.length?session.history.map((v,i)=>(i+1)+'. '+Post.commands[v.cmd]).join(' → '):'Empty slip. No instructions yet.';
}
function perform(k){
 const card=cards[selected],s=sessions[selected];
 const p=Post.preview(card,s.state,k);
 if(!Post.act(card,s,k)){status(Post.won(card,s.state)?'Both letters delivered. Undo or choose another delivery.':Post.commands[k]+' refused. '+names.filter((_,i)=>!p.moves[i].ok).join(' and ')+' blocked. Neither courier moved or turned.');return}
 render();status(Post.won(card,s.state)?'Both letters delivered in '+s.history.length+' instructions!':Post.commands[k]+'. '+names.map((n,i)=>n+' '+describe(s.state[i])).join('; ')+'.');
 if(Post.won(card,s.state))el('undo').focus();
}
cards.forEach((c,i)=>{const b=make('button',c.name);b.onclick=()=>{selected=i;render();status('Opened '+c.name+'. '+(Post.won(c,sessions[i].state)?'Already delivered.':'Ready.'));};nodes['tab'+i]=b;el('tabs').append(b)});
for(let i=0;i<2;i++){
 const panel=make('section',undefined,'panel'+(i?' pip':''));panel.append(make('h3',names[i]+'’s street'));
 const at=make('p');nodes['at'+i]=at;panel.append(at);
 const grid=make('div',undefined,'grid');grid.setAttribute('aria-hidden','true');
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){const cell=make('div',undefined,'cell'),label=make('span',pos([r,c]),'coord'),icon=make('span');cell.append(label,icon);grid.append(cell);nodes['cell'+i+r+c]=cell;nodes['icon'+i+r+c]=icon}
 panel.append(grid);const d=make('details'),summary=make('summary','Text street map'),t=make('div',undefined,'map-text');nodes['text'+i]=t;d.append(summary,t);panel.append(d);el('maps').append(panel);
}
for(const k of Post.keys){
 const b=make('button');b.append(make('strong',Post.commands[k]));for(let i=0;i<2;i++){const t=make('span');nodes['pred'+k+i]=t;b.append(t)}const result=make('span');nodes['result'+k]=result;b.append(result);b.onclick=()=>perform(k);nodes['cmd'+k]=b;el('commands').append(b)
}
el('undo').onclick=()=>{if(Post.undo(sessions[selected])){render();status('Last instruction undone.');if(el('undo').disabled)nodes.cmdF.focus()}};
el('reset').onclick=()=>{sessions[selected]=Post.session(cards[selected]);render();status('This delivery reset; other deliveries unchanged.')};
el('check').onclick=()=>{const x=Post.graph(cards[selected],sessions[selected].state);status(x.distance===null?'No common instruction route from here. Undo or reset; the slip is unchanged.':x.distance===0?'Both letters are delivered.':'A delivery is possible in '+x.distance+' more instructions. No instructions added.')};
render();status('Ready to deliver.');
