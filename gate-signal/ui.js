'use strict';
const $=id=>document.getElementById(id),rounds=JSON.parse($('rounds').textContent);
let ix=0,states=rounds.map(r=>({draft:Array(r.n).fill(-1),past:[],solved:false,status:''}));
function el(tag,text){const x=document.createElement(tag);x.textContent=text;return x}
function render(){
 const r=rounds[ix],st=states[ix],draft=st.draft,source=$('source').value,history=trace(r,draft);
 $('title').textContent=r.title+' · '+r.n+' watches';
 $('initial').textContent='Start — '+stateText(r.start);
 $('final').textContent='End — '+stateText(r.end);
 $('round-buttons').replaceChildren();rounds.forEach((rr,i)=>{const b=el('button',rr.title+(states[i].solved?' ✓':''));b.setAttribute('aria-current',String(i===ix));b.addEventListener('click',()=>{ix=i;$('source').value='both';render();$('round-buttons').children[i].focus()});$('round-buttons').append(b)});
 $('report').replaceChildren();
 for(let t=1;t<=r.n;t++){
  const tr=el('tr',''),th=el('th',String(t));th.setAttribute('scope','row');tr.append(th);
  for(let w=0;w<2;w++){
    const text=source!=='both'&&source!==String(w)?'Hidden by filter':r.clues.filter(c=>c[0]===t&&c[3]===w).map(c=>names[c[1]]+': '+terms[c[1]][c[2]]).join(' · ')||'No report';
    tr.append(el('td',text));
  }
  tr.append(el('td',history[t]===null?'Unknown':stateText(history[t])));$('report').append(tr);
 }
 $('drafts').replaceChildren();
 for(let i=0;i<r.n;i++){
   const label=el('label','Watch '+(i+1)),sel=el('select','');sel.setAttribute('aria-label','Change at watch '+(i+1));
   for(let b=-1;b<3;b++){const opt=el('option',b===-1?'Unknown':names[b]);opt.value=String(b);sel.append(opt)}
   sel.value=String(draft[i]);sel.addEventListener('change',()=>{const next=Number(sel.value);if(next!==st.draft[i]){st.past.push(st.draft.slice());st.draft[i]=next;st.solved=false;st.status='Draft changed.';render();$('drafts').children[i].children[0].focus()}});label.append(sel);$('drafts').append(label);
 }
 $('undo').disabled=st.past.length===0;
 $('clear').disabled=draft.every(b=>b===-1);$('check').disabled=false;
 $('result').textContent=st.status;
 $('progress').textContent=states.filter(s=>s.solved).length+' / '+states.length+' rounds solved.';
}
$('source').addEventListener('change',()=>{states[ix].status='Notebook changed; draft retained.';render();$('source').focus()});
$('inspect').addEventListener('click',()=>{const st=states[ix],s=$('source').value;const n=count(rounds[ix],st.draft,s==='both'?'both':Number(s));st.status=n+' compatible sequence'+(n===1?'':'s')+' with '+(s==='both'?'both notebooks':s==='0'?'near notebook':'far notebook')+'.';render()});
$('check').addEventListener('click',()=>{const st=states[ix];if(st.draft.includes(-1))st.status='Choose every change before checking.';else if(count(rounds[ix],st.draft)===1){st.solved=true;st.status='Correct! Both watchers and the final state agree.'}else{st.solved=false;st.status='Not quite: some report or the final state disagrees.'}render()});
$('undo').addEventListener('click',()=>{const st=states[ix];if(st.past.length){st.draft=st.past.pop();st.solved=false;st.status='Undid the last edit.';render()}});
$('clear').addEventListener('click',()=>{const st=states[ix];if(st.draft.some(b=>b!==-1)){st.past.push(st.draft.slice());st.draft.fill(-1);st.solved=false;st.status='Cleared this draft.';render()}});render();
