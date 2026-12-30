'use strict';
const $=id=>document.getElementById(id);
let selected=0,mapOpen=false;
const states=cards.map(c=>({q:c.q.map(v=>v.slice()),past:[],history:[],hint:''}));
let buttons=[];
function setText(id,value){$(id).textContent=value}
function draw(){
 const card=cards[selected],state=states[selected],q=state.q;
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 setText('objective','Deliver: '+label(card.goal));
 $('queue').replaceChildren();
 for(const [i,v] of q.entries()){
   const stamp=document.createElement('div');
   stamp.className='stamp '+(!v[1]?'blank':['reed','plum','gold'][v[0]]);
   stamp.textContent=label(v);$('queue').append(stamp);
   if(i<q.length-1){
     const b=document.createElement('button');b.className='merge';b.textContent='Merge → '+label(merge(v,q[i+1]));
     b.setAttribute('aria-label','Merge piles '+(i+1)+' and '+(i+2)+': '+label(v)+' with '+label(q[i+1])+' to '+label(merge(v,q[i+1])));
     b.addEventListener('click',()=>doMerge(i));$('queue').append(b);
   }
 }
 const done=q.length===1,win=done&&key(q[0])===key(card.goal);
 setText('status',done?(win?'Delivered! '+label(q[0])+' matches the docket.':'Finished with '+label(q[0])+'. Undo or reset to try a different grouping.'):(q.length+' neighboring piles remain.'));
 $('undo').disabled=!state.past.length;setText('hint',state.hint);
 $('history').replaceChildren();
 for(const h of state.history){const li=document.createElement('li');li.textContent=h;$('history').append(li)}
 $('mapBtn').setAttribute('aria-expanded',String(mapOpen));$('map').hidden=!mapOpen;
 if(mapOpen){
   const m=outcomes(q);setText('total',[...m.values()].reduce((a,b)=>a+b,0)+' bracketings, '+m.size+' distinct final '+(m.size===1?'pile':'piles')+'.');
   $('outcomes').replaceChildren();
   for(const [k,n] of [...m].sort()){const v=document.createElement('div');v.textContent=label(k.split(',').map(Number))+': '+n; $('outcomes').append(v)}
 }
}
function doMerge(i){
 const s=states[selected],q=s.q;
 if(i<0||i>=q.length-1)return;
 const a=q[i],b=q[i+1],c=merge(a,b);
 s.past.push(q.map(v=>v.slice()));
 s.history.push(label(a)+' + '+label(b)+' → '+label(c));s.q=q.slice(0,i).concat([c],q.slice(i+2));s.hint='';draw();
 const next=[...$('queue').querySelectorAll('button')];(next[Math.min(i,next.length-1)]||$('undo')).focus();
}
cards.forEach((c,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+c.name;b.addEventListener('click',()=>{selected=i;mapOpen=false;draw()});$('cases').append(b);buttons.push(b)});
$('undo').addEventListener('click',()=>{const s=states[selected];if(!s.past.length)return;s.q=s.past.pop();s.history.pop();s.hint='';draw();if($('undo').disabled)$('queue').querySelectorAll('button')[0]?.focus()});
$('reset').addEventListener('click',()=>{states[selected]={q:cards[selected].q.map(v=>v.slice()),past:[],history:[],hint:''};draw()});
$('check').addEventListener('click',()=>{const s=states[selected],m=outcomes(s.q);s.hint=m.has(key(cards[selected].goal))?'Yes. At least one grouping of the remaining piles still reaches this docket.':'No. This remainder cannot reach the docket. Undo, reset or check the original docket.';draw()});
$('impossible').addEventListener('click',()=>{const s=states[selected],m=outcomes(cards[selected].q);s.hint=m.has(key(cards[selected].goal))?'The original docket is possible, even if this particular draft is stuck.':'Correct: no parenthesization of the original docket reaches its target.';draw()});
$('mapBtn').addEventListener('click',()=>{mapOpen=!mapOpen;draw()});draw();
