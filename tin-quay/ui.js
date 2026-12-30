const game=M.session();
const $=id=>document.getElementById(id);
let message='The evening ferry has not arrived.';
let listKey='';
const choice=$('choice');
function render(){
 const snap=game.snapshot(),v=snap.view;
 $('room').textContent={yard:'Rain-dark yard',workshop:'The workshop',pier:'Tin pier'}[v.place];
 $('tide').textContent=v.tide==='high'?'High tide':'Low tide';
 $('picture').innerHTML=A.draw(v);
 $('description').textContent=v.description;
 const li=v.objects.map(x=>{const e=document.createElement('li');e.textContent=x;return e});
 $('objects').replaceChildren(...li);
 $('inventory').textContent=v.inventory.join(' · ')||'Empty';
 $('route').textContent=v.arrival?(v.read?'Ticket read · visit complete':'Ferry arrived · '+(v.arrival==='bell'?'Bell route':'Lantern route')):'Ferry not yet called';
 $('route').dataset.arrived=v.arrival?'yes':'no';
 $('hint').textContent=v.hint;
 const key=v.actions.map(x=>x.id).join('|');
 if(listKey!==key){
   const opts=[{id:'',label:'Choose a move…'},...v.actions].map(x=>{const e=document.createElement('option');e.value=x.id;e.textContent=x.label;return e});
   choice.replaceChildren(...opts);listKey=key;
 }
 choice.value=snap.selected??'';
 $('selection').textContent=snap.selected?'Ready: '+M.names[snap.selected]:'Nothing selected.';
 $('confirm').disabled=!snap.selected;
 $('cancel').disabled=!snap.selected;
 $('undo').disabled=snap.history===0;
 if($('message').textContent!==message)$('message').textContent=message;
}
choice.addEventListener('change',()=>{if(choice.value)game.select(choice.value);else game.cancel();render()});
$('confirm').addEventListener('click',()=>{const x=game.confirm();message=x.message;render();choice.focus()});
$('cancel').addEventListener('click',()=>{game.cancel();render();choice.focus()});
$('undo').addEventListener('click',()=>{if(game.undo())message='The previous decision has been undone.';render();choice.focus()});
$('reset').addEventListener('click',()=>{game.reset();message='A new visit begins in the rain-dark yard.';render();choice.focus()});
render();
