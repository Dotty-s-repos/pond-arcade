(()=>{
'use strict';
const M=Orchard,$=id=>document.getElementById(id);
let state=M.newState(),draft=state.plans[0].build.slice(),hint=false;
const plan=()=>state.plans[state.card],path=()=>plan().paths[state.nest];
const same=(a,b)=>a.every((x,i)=>x===b[i]);
const setText=(id,x)=>{$(id).textContent=x;};
const say=s=>setText('game-status',s);
function render(){
 const p=plan(),b=p.build,pathNow=path(),n=state.nest,s=M.status(state),c=M.cards[state.card];
 for(let i=0;i<3;i++){
  $('card'+i).setAttribute('aria-pressed',String(i===state.card));
  $('trait'+i).value=String(draft[i]);
  const st=M.status(state,i),el=$('nest'+i);
  el.setAttribute('aria-pressed',String(i===n));
  el.innerHTML='<b>'+M.nests[i].name+'</b><small>'+ (st.allied?'Welcomed':st.turns===4?'Try again':st.turns+'/4 gestures')+'</small>';
 }
 const allies=M.nests.filter((_,i)=>M.status(state,i).allied).length;
 setText('overall',c.name+' · '+allies+'/3 nests welcomed'+(allies===3?' — Orchard ambassador!':''));
 setText('committed','Current traveler: Hoot '+b[0]+' · Hop '+b[1]+' · Bow '+b[2]);
 $('creature-title').textContent='Green traveler. Hoot '+b[0]+', Hop '+b[1]+', Bow '+b[2]+'. Feather count, foot spread and collar size illustrate the traits.';
 $('crest').innerHTML=Array.from({length:b[0]},(_,i)=>{
 let x=170+(i-(b[0]-1)/2)*12,y=41-Math.abs(x-170)*.25;
 return '<path d="M'+(x-7)+' 72 Q'+(x-18)+' '+(y+6)+' '+x+' '+(y-12)+' Q'+(x+20)+' '+(y+10)+' '+(x+7)+' 75Z"/>';
 }).join('');
 $('footL').setAttribute('transform','translate('+(-4*(b[1]-1))+' 0)');
 $('footR').setAttribute('transform','translate('+(4*(b[1]-1))+' 0)');
 $('collar').setAttribute('transform','translate(170 149) scale('+(0.65+0.12*b[2])+') translate(-170 -149)');
 const budget=draft.reduce((a,x)=>a+x,0),valid=M.validBuild(draft),changed=!same(b,draft);
 setText('budget',budget+'/8 trait points'+(valid?'':' — '+(budget>8?'remove ':'add ')+Math.abs(8-budget)));
 $('budget').className=valid?'':'bad';
 $('apply').disabled=!valid||!changed;
 setText('draft-note',changed?'Draft only; current visits still use the committed traveler. Applying clears all three performances for this occasion.':'Your current build is ready; visit any nest.');
 setText('nest-title',M.nests[n].name+' · '+M.nests[n].creature);
 setText('nest-line',M.nests[n].line);
 setText('weights','Preferences: '+M.actions.map((a,i)=>a+' ×'+M.nests[n].weights[i]).join(' · '));
 setText('points',s.score+' / '+s.target+' welcome points');
 $('bar').style.width=Math.min(100,100*s.score/s.target)+'%';
 setText('turns',s.turns+'/4 gestures used'+(s.finished?(s.allied?' · Welcomed!':' · Not quite'):''));
 const steps=M.breakdown(b,n,pathNow);
 $('trail').innerHTML=Array.from({length:4},(_,i)=>{
 let t=steps[i];
 return t?'<div class="filled"><b>'+M.actions[t.action]+'</b>+'+t.earned+' points<small>'+(t.repeat?'Repeat penalty':'Full strength')+(t.novelty?' · new +3':'')+'</small></div>':'<div>Gesture '+(i+1)+'<small>Empty</small></div>';
 }).join('');
 for(let i=0;i<3;i++){
  $('act'+i).disabled=s.finished;
  const step=s.finished?null:M.breakdown(b,n,[...pathNow,i]).at(-1);
  setText('gain'+i,step?'+'+step.earned+(step.repeat?' (repeat)':''):'Visit done');
 }
 $('undo').disabled=!pathNow.length;$('retry').disabled=!pathNow.length;
 $('hint').setAttribute('aria-expanded',String(hint));setText('hint',hint?'Hide best score':'Show best possible score');$('hinttext').hidden=!hint;
 if(hint){const best=M.best(b,n,pathNow),full=M.best(b,n);setText('hinttext','Best from here: '+best+'. Best with this build after a retry: '+full+'. '+(best>=s.target?'This visit can still reach its target.':full>=s.target?'Undo or retry to find a better sequence.':'This build cannot reach this nest’s target.'));}
}
function focusFollowing(){const index=M.status(state).finished?'undo':'act0';$(index).focus()}
for(let i=0;i<3;i++){
 $('trait'+i).innerHTML=Array.from({length:5},(_,j)=>'<option value="'+(j+1)+'">'+(j+1)+'</option>').join('');
 $('trait'+i).addEventListener('change',()=>{draft[i]=Number($('trait'+i).value);render()});
 $('card'+i).addEventListener('click',()=>{const next=M.reduce(state,{type:'card',card:i});if(next!==state){state=next;draft=plan().build.slice();hint=false;render();say('Opened '+M.cards[i].name+'. Its own progress is restored.')}});
 $('nest'+i).addEventListener('click',()=>{state=M.reduce(state,{type:'nest',nest:i});hint=false;render();say('Visiting '+M.nests[i].name+'.')});
 $('act'+i).addEventListener('click',()=>{const next=M.reduce(state,{type:'move',action:i});if(next===state)return;state=next;const t=M.breakdown(plan().build,state.nest,path()).at(-1),s=M.status(state);render();say(M.actions[i]+' earned '+t.earned+' points. '+(s.finished?(s.allied?'The nest welcomes you!':'Try again or adjust the traveler.'):'Choose another gesture.'));if(s.finished)$('undo').focus()});
}
$('apply').addEventListener('click',()=>{const next=M.reduce(state,{type:'build',build:draft});if(next===state)return;state=next;hint=false;render();say('New traveler committed. All three performances cleared.');$('nest'+state.nest).focus()});
$('undo').addEventListener('click',()=>{state=M.reduce(state,{type:'undo'});render();say('Last gesture undone.');if($('undo').disabled)focusFollowing()});
$('retry').addEventListener('click',()=>{state=M.reduce(state,{type:'retry'});render();say('This nest is ready for a fresh visit.');focusFollowing()});
$('fresh').addEventListener('click',()=>{state=M.reduce(state,{type:'fresh'});draft=plan().build.slice();hint=false;render();say('This occasion restarted. The other two retain their progress.');$('trait0').focus()});
$('hint').addEventListener('click',()=>{hint=!hint;render()});
render();say('Choose a nest or change the traveler.');
})();
