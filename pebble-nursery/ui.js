'use strict';
const $=id=>document.getElementById(id);
const el=(tag,text)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;return x};
let selected=0;
const keep=profiles.map((_,i)=>({state:initial(i),history:[],part:0,message:'Choose a care action.',result:''}));
const parts=['Shell','Leaf','Feet','Lantern'];
const journal=[
 ['A round, sleepy pebble. Its painted ring is a tiny tide gauge.','A curled seed seam peeks out. The ring does not move when you inspect it.','The shell folds into a little padded coat.','The first shell is now a ring around the lantern friend’s belly.'],
 ['A leaf is still folded inside the seed.','Two green leaves unfold; a pale stripe traces the light.','The leaf becomes a cap above the pondling’s eyes.','A small leaf canopy shades the new lantern.'],
 ['No feet yet; the nursery pebble can stay still.','Two tiny roots are just beginning.','The roots become two rounded slippers for puddle walks.','Three little toe markings show that it can set its lantern down.'],
 ['Only a small gold fleck is visible.','A gold bud appears beneath the leaves.','The bud grows into a tiny unlit lamp.','The lantern is open. Its glow is decorative, not another meter.']
];
function choice(label,fn){const button=el('button',label);button.type='button';button.addEventListener('click',fn);return button}
const profileButtons=profiles.map((pr,i)=>{const b=choice(pr.name,()=>{selected=i;render()});$('profileButtons').append(b);return b});
const partButtons=parts.map((part,i)=>{const b=choice(part,()=>{const k=keep[selected];k.part=i;render()});$('inspectButtons').append(b);return b});
const actionButtons=actions.map((a,i)=>{const b=choice('',()=>act(i));b.className='action';const strong=el('strong',a.name),small=el('small');b.append(strong,small);$('actions').append(b);return [b,small]});
function act(a){const k=keep[selected],s=k.state;if(s[2]===3)return;const t=move(selected,s,a);k.history.push(s.slice());k.state=t;const hadFocus=document.activeElement===actionButtons[a][0];k.result='';k.message=t[2]>s[2]?'New form: '+forms[t[2]]+'!':fits(selected,t)?'Comfort streak '+t[3]+' of 2.':'A little outside the preferred range. The pebble is safe.';render();if(t[2]===3&&hadFocus)$('check').focus()}
function undo(){const k=keep[selected];if(!k.history.length)return;k.state=k.history.pop();k.message='Previous turn restored.';k.result='';render()}
function reset(){const k=keep[selected];k.state=initial(selected);k.history=[];k.part=0;k.message='Fresh nursery for '+profiles[selected].name+'.';k.result='';render()}
$('undo').addEventListener('click',undo);$('reset').addEventListener('click',reset);
$('check').addEventListener('click',()=>{const k=keep[selected];const d=distance(selected,k.state);k.result=d===0?'Your lantern friend is fully grown.':'Yes. At least '+d+' further '+(d===1?'turn':'turns')+' are needed. Any care choice is reversible.';render()});
function visual(s,pr){
 const [w,l,g]=s,[body,edge,glow]=pr.colors;
 const y=252-w*12, bg=['#203845','#29434a','#355355','#46605b','#596e56'][l];
 const leaf=g>=1?'<path d="M221 160Q172 113 133 128Q148 175 220 181Q272 107 311 137Q284 181 221 181" fill="'+body+'" stroke="'+edge+'" stroke-width="4"/><path d="M221 177L151 140M221 177L298 145" stroke="'+edge+'" stroke-width="3" fill="none"/>':'';
 const feet=g>=2?'<ellipse cx="181" cy="250" rx="31" ry="16" fill="'+edge+'"/><ellipse cx="259" cy="250" rx="31" ry="16" fill="'+edge+'"/><path d="M169 251v7m12-8v8m12-8v7m54-7v7m12-8v8m12-8v7" stroke="'+body+'" stroke-width="2" stroke-linecap="round"/>':'';
 const lamp=g===3?'<circle cx="220" cy="205" r="44" fill="'+glow+'" opacity=".18"/><circle cx="220" cy="205" r="25" fill="'+glow+'" stroke="'+edge+'" stroke-width="2"/><path d="M220 188L225 200L238 205L225 210L220 222L215 210L202 205L215 200Z" fill="#fff6d4"/>':g>0?'<circle cx="220" cy="218" r="11" fill="'+glow+'"/>':'<circle cx="220" cy="220" r="7" fill="'+glow+'"/>';
 return '<title>'+pr.name+' · '+forms[g]+'</title><rect width="440" height="350" rx="18" fill="'+bg+'"/><circle cx="355" cy="60" r="25" fill="#ffe29b" opacity="'+(.15+l*.19)+'"/><path d="M35 268Q73 220 118 255Q172 288 220 261T338 251Q374 237 418 268V350H35Z" fill="#1f514f"/><ellipse cx="220" cy="263" rx="161" ry="53" fill="#0e333d"/><ellipse cx="220" cy="263" rx="148" ry="43" fill="#355963"/><path d="M70 '+y+'Q220 '+(y+17)+' 370 '+y+'V269Q220 307 70 269Z" fill="#75bec9" opacity=".32"/><ellipse cx="220" cy="265" rx="88" ry="18" fill="#17282f" opacity=".55"/>'+feet+'<path d="M137 220Q136 157 220 157Q303 157 303 220Q301 261 220 262Q139 260 137 220Z" fill="'+body+'" stroke="'+edge+'" stroke-width="5"/><ellipse cx="220" cy="218" rx="63" ry="31" fill="none" stroke="'+edge+'" stroke-width="2" opacity=".6"/>'+lamp+leaf+(g>=2?'<circle cx="183" cy="194" r="9" fill="#17282f"/><circle cx="257" cy="194" r="9" fill="#17282f"/><circle cx="181" cy="191" r="3" fill="white"/><circle cx="255" cy="191" r="3" fill="white"/><path d="M211 229Q220 236 229 229" stroke="'+edge+'" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="M188 199Q196 207 204 199M236 199Q244 207 252 199" stroke="'+edge+'" stroke-width="3" fill="none" stroke-linecap="round"/>')+'<g stroke="#a7d8d4" fill="none" opacity=".65"><path d="M96 270Q111 274 126 270M318 270Q333 274 348 270M138 289Q153 292 168 289"/></g><text x="20" y="330" fill="#ebf2e7" font-size="14">'+pr.name+' · '+forms[g]+'</text>';
}
function render(){
 const k=keep[selected],s=k.state,pr=profiles[selected],finished=s[2]===3;
 profileButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 partButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k.part)));
 $('art').innerHTML=visual(s,pr);$('art').setAttribute('aria-label',pr.name+', '+forms[s[2]]+', water '+s[0]+' of 4, light '+s[1]+' of 4.');
 $('forms').replaceChildren(...forms.map((x,i)=>{const t=el('span',x);t.className='form'+(i===s[2]?' now':i<s[2]?' past':'');if(i===s[2])t.setAttribute('aria-current','step');return t}));
 $('stats').replaceChildren(...['Water','Light'].map((name,i)=>{const m=el('div');m.className='meter';m.append(el('strong',name+' '+s[i]+'/4'));const d=el('div');d.className='dots';d.setAttribute('aria-hidden','true');for(let j=0;j<4;j++){const dot=el('span');dot.className='dot'+(j<s[i]?' '+(i===0?'wet':'sunny'):'');d.append(dot)}m.append(d);return m}));
 $('status').textContent=k.message;$('note').textContent=parts[k.part]+' — '+journal[k.part][s[2]];$('turn').textContent='Turn '+k.history.length;$('checkResult').textContent=k.result||'The nursery can always be cared for at your own pace.';
 if(finished)$('goal').textContent='Lantern friend grown! Your little habitat is complete. Keep inspecting, undo a turn, or try another pebble.';
 else {const [a,b,c,d]=pr.goals[s[2]];$('goal').textContent='Next: '+forms[s[2]+1]+'. Water '+a+'–'+b+' · light '+c+'–'+d+' · comfort '+s[3]+'/2 consecutive turns.'}
 actionButtons.forEach(([b,small],i)=>{const t=move(selected,s,i);b.disabled=finished;small.textContent=finished?'Fully grown':('Water '+t[0]+' · light '+t[1]+' · '+(t[2]>s[2]?'grow to '+forms[t[2]]:'comfort '+t[3]+'/2'));});
 $('undo').disabled=k.history.length===0;
}
render();
