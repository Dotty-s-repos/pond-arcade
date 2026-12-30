const $=id=>document.getElementById(id);
let cardIndex=0,states=CARDS.map(Garden.initial);
const plant=p=>'<span class="plant '+p+'"><span class="symbol" aria-hidden="true">'+({F:"❧",B:"✿",R:"✼"}[p])+'</span><span>'+Garden.names[p]+'</span></span>';
function render(){
 const c=CARDS[cardIndex],s=states[cardIndex],q=Garden.inspect(c,s.starts);
 $('title').textContent=c.name;
 $('rounds').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===cardIndex));b.textContent=(i+1)+'. '+CARDS[i].name+(Garden.inspect(CARDS[i],states[i].starts).complete?' ✓':'');});
 $('clue').textContent=c.anchor?'Keeper’s note: bed '+(c.anchor[0]+1)+' contains a '+Garden.names[c.anchor[1]]+'.':'No extra clue needed.';
 $('bedgrid').style.setProperty('--cols',c.n);
 const head='<div class="rowlabel">Bed</div>'+Array.from({length:c.n},(_,i)=>'<div class="num"'+(c.anchor&&c.anchor[0]===i?' data-anchor="true"':'')+'>'+(i+1)+'</div>').join('');
 const rows=c.strips.map((str,i)=>'<div class="rowlabel">Photo '+String.fromCharCode(65+i)+'</div>'+Array.from({length:c.n},(_,j)=>{
    const p=s.starts[i]!==null?str[j-s.starts[i]]:null;
    return '<div class="cell '+(p?'photo':'')+(q.conflict.includes(j)&&p?' clash':'')+'">'+(p?plant(p):'')+'</div>';
 }).join('')).join('');
 const combined='<div class="rowlabel">Garden</div>'+q.actual.map((v,i)=>'<div class="cell blend '+(v.length>1?'clash':'')+'" '+(c.anchor&&c.anchor[0]===i?'data-anchor="true"':'')+'>'+(!v.length?'<span class="empty">?</span>':v.length===1?plant(v[0]):'<span class="empty" aria-label="Conflicting plants">×</span>')+'</div>').join('');
 $('bedgrid').innerHTML=head+rows+combined;
 $('world').textContent=q.actual.map((a,i)=>'Bed '+(i+1)+': '+(a.length?a.map(p=>Garden.names[p]).join(' / '):'uncovered')).join('; ');
 $('progress').textContent=(s.starts.filter(x=>x!==null).length)+'/'+c.strips.length+' postcards placed · '+(c.n-q.gaps.length)+'/'+c.n+' beds covered';
 const issues=[];
 if(q.conflict.length)issues.push('Overlaps disagree at beds '+q.conflict.map(i=>i+1).join(', ')+'.');
 if(q.duplicated)issues.push('Two photos start at the same bed.');
 if(q.anchorConflict)issues.push('The keeper’s note disagrees with your plants.');
 if(q.complete)issues.push('Panorama restored! Every bed covered, every overlap agrees.');
 else if(!issues.length)issues.push('Keep lining up the photos until every bed is covered.');
 $('status').textContent=issues.join(' ');
 $('undo').disabled=!s.history.length;$('reset').disabled=s.starts.every(x=>x===null);
 const form=$('photos');
 // Keep native controls focused while placing or undoing.
 if(form.dataset.card!==String(cardIndex)){
   form.replaceChildren();form.dataset.card=String(cardIndex);
   c.strips.forEach((str,i)=>{
    const box=document.createElement('section');box.className='postcard';
    box.innerHTML='<h3>Postcard '+String.fromCharCode(65+i)+'</h3><div class="strip">'+Array.from(str).map(plant).join('')+'</div><label>First bed <select id="start'+i+'" aria-label="Postcard '+String.fromCharCode(65+i)+' first bed"><option value="">Not placed</option>'+Array.from({length:c.n-3},(_,j)=>'<option value="'+j+'">'+(j+1)+'</option>').join('')+'</select></label>';
    form.append(box);
    box.querySelector('select').addEventListener('change',e=>{states[cardIndex]=Garden.set(c,states[cardIndex],i,e.target.value===''?null:Number(e.target.value));render();});
   });
 }
 c.strips.forEach((_,i)=>{$('start'+i).value=s.starts[i]===null?'':String(s.starts[i]);});
}
CARDS.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>{cardIndex=i;render()});$('rounds').append(b)});
$('undo').onclick=()=>{states[cardIndex]=Garden.undo(states[cardIndex]);render();if($('undo').disabled)$('start0').focus()};
$('reset').onclick=()=>{states[cardIndex]=Garden.reset(CARDS[cardIndex],states[cardIndex]);render();$('start0').focus()};
render();
