'use strict';
const $=id=>document.getElementById(id);
let current=0,proof=false,first=0,reply=-1,focus=0;
const records=CARDS.map(c=>({marked:new Set(),history:[],solved:false,results:Bridge.solution(c.board)}));
let cells=[],tabs=[];
const rec=()=>records[current],card=()=>CARDS[current],coordinate=Bridge.name;
function setFocus(i,actual=false){focus=i;for(let j=0;j<25;j++)cells[j].tabIndex=j===i?0:-1;if(actual)cells[i].focus();const {board,finish}=display();$('focus').textContent=coordinate(i)+': '+({B:'blue',A:'amber','.':'open'})[board[i]]+(rec().marked.has(i)&&!proof?', marked':'')+(finish.includes(i)?', winning finish':'')+'.';}
function display(){
 let b=card().board,finish=[],route=[],placed=[];
 if(proof){
  b=Bridge.put(b,first,'B');placed.push(first);const data=rec().results[first];
  if(data.kind==='now')route=Bridge.path(b,'B');
  else if(reply>=0){b=Bridge.put(b,reply,'A');placed.push(reply);finish=data.replies[reply].finishes;if(data.replies[reply].amberWins)route=Bridge.path(b,'A');}
 }
 return {board:b,finish,route,placed};
}
function render(){
 let {board,finish,route,placed}=display();let rows=[];
 for(let r=0;r<5;r++){
  const row=[];for(let c=0;c<5;c++){
   const i=r*5+c,e=cells[i],v=board[i],marked=!proof&&rec().marked.has(i),can=card().board[i]==='.';
   e.dataset.piece=v;e.dataset.mark=String(marked);e.dataset.finish=String(finish.includes(i));e.dataset.path=String(route.includes(i));e.dataset.placed=String(placed.includes(i));
   e.setAttribute('aria-label',coordinate(i)+', '+({B:'blue',A:'amber','.':'open'})[v]+(marked?', marked':'')+(finish.includes(i)?', winning finish':'')+(proof?', inspect only':can?', markable':', occupied'));
   e.setAttribute('aria-disabled',String(proof||!can));e.setAttribute('aria-pressed',String(marked));e.querySelector('strong').textContent=v==='.'?'·':v;e.querySelector('span').textContent=coordinate(i)+(marked?' ★':finish.includes(i)?' +':'');
   row.push(coordinate(i)+'='+v+(marked?'★':finish.includes(i)?'+':''));
  }rows.push(row.join('  '));
 }
 $('map').textContent=rows.join('\n');
 $('undo').disabled=proof||!rec().history.length;$('reset').disabled=proof;$('check').disabled=proof;
 $('proof').disabled=proof;$('bench').hidden=!proof;
 for(let j=0;j<tabs.length;j++){tabs[j].textContent=(recFor(j).solved?'✓ ':'')+(j+1)+' · '+CARDS[j].name;tabs[j].setAttribute('aria-pressed',String(j===current));}
 $('name').textContent=card().name;$('desc').textContent=card().description;
 setFocus(focus);
}
const recFor=i=>records[i];
function note(t){$('status').textContent=t;}
function toggle(i){
 if(proof||card().board[i]!=='.'){note(proof?'Proof mode is read-only. Use the two selectors.':coordinate(i)+' is occupied.');return;}
 rec().history.push([...rec().marked]);
 if(rec().marked.has(i))rec().marked.delete(i);else rec().marked.add(i);
 render();note(rec().marked.size+' first move(s) marked.');
}
function options(e,values,selected,formatter=coordinate){
 e.replaceChildren();
 for(const v of values){const o=document.createElement('option');o.value=String(v);o.textContent=formatter(v);e.append(o);}e.value=String(selected);
}
function updateProof(){
 const data=rec().results[first],replies=Object.keys(data.replies).map(Number);
 if(!replies.includes(reply))reply=replies[0]??-1;
 options($('first'),Bridge.empty(card().board),first);
 options($('reply'),replies,reply);
 $('reply').disabled=!replies.length;
 let message;
 if(data.kind==='now')message='Wins immediately: '+coordinate(first)+'. Amber has no turn.';
 else{
  const failures=replies.filter(q=>!data.replies[q].finishes.length);
  const choice=data.replies[reply];message=(data.kind==='forced'?'Guaranteed: all '+replies.length+' replies leave a finish.':'Refuted within this horizon: '+failures.length+' of '+replies.length+' replies leave no finish.')+' After Amber '+coordinate(reply)+': '+(choice.amberWins?'Amber has already won.':choice.finishes.length?'Blue wins at '+choice.finishes.map(coordinate).join(' or ')+'.':'No immediate blue win.');
 }
 $('evidence').textContent=message;render();
}
function openProof(){proof=true;first=Bridge.empty(card().board)[0];reply=-1;updateProof();note('Proof bench open. Marked guesses are preserved.');$('first').focus();}
function closeProof(){proof=false;render();note(rec().marked.size+' marks restored.');$('proof').focus();}
function switchCard(i){current=i;proof=false;focus=0;render();note(rec().marked.size+' first move(s) marked.');}
for(let r=0;r<5;r++){
 const row=document.createElement('div');row.className='row';row.style.setProperty('--r',r);const label=document.createElement('span');label.className='rowlabel';label.textContent=r+1;row.append(label);
 for(let c=0;c<5;c++){const i=r*5+c,e=document.createElement('button');e.className='tile';e.type='button';e.append(document.createElement('strong'),document.createElement('span'));row.append(e);cells.push(e);
  e.addEventListener('focus',()=>setFocus(i));e.addEventListener('click',()=>{setFocus(i);toggle(i);});
  e.addEventListener('keydown',ev=>{const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[ev.key];if(d){ev.preventDefault();setFocus(5*Math.max(0,Math.min(4,r+d[0]))+Math.max(0,Math.min(4,c+d[1])),true);}});
 }$('board').append(row);
}
for(let i=0;i<CARDS.length;i++){const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>switchCard(i));$('cards').append(b);tabs.push(b);}
$('check').addEventListener('click',()=>{const right=Bridge.check(rec().marked,rec().results);if(right){rec().solved=true;render();}note(right?'Correct: you marked every guarantee and no others.':'Not quite. Try again, or inspect counterexamples in the proof bench.');});
$('undo').addEventListener('click',()=>{if(rec().history.length){rec().marked=new Set(rec().history.pop());render();note(rec().marked.size+' marks after undo.');if(!rec().history.length)setFocus(focus,true);}});
$('reset').addEventListener('click',()=>{rec().marked.clear();rec().history=[];render();note('Marks cleared. Earned checkmark remains.');});
$('proof').addEventListener('click',openProof);$('close').addEventListener('click',closeProof);
$('first').addEventListener('change',()=>{first=Number($('first').value);reply=-1;updateProof();});$('reply').addEventListener('change',()=>{reply=Number($('reply').value);updateProof();});
switchCard(0);
