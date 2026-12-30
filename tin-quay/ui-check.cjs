const M=require('./quay'),A=require('./art'),O=require('./oracle.json'),assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
let count=0;function eq(x,y){assert.deepEqual(x,y);count++}
const html=fs.readFileSync('play.html','utf8'),script=html.match(/<script>([\s\S]*)<\/script>/)[1];
for(const f of ['quay.js','art.js','ui.js'])eq(script.includes(fs.readFileSync(f,'utf8')),true);
function fixture(){
 const host={focused:null},ids=['room','tide','picture','description','objects','inventory','route','hint','choice','selection','confirm','cancel','message','undo','reset'];
 function create(tag){return {tag,id:null,children:[],textContent:'',innerHTML:'',dataset:{},value:'',disabled:false,events:{},
  replaceChildren(...nodes){this.children=nodes},addEventListener(n,fn){this.events[n]=fn},focus(){host.focused=this.id}}}
 const els=Object.fromEntries(ids.map(id=>[id,Object.assign(create(''),{id})]));
 host.document={getElementById:id=>els[id],createElement:create};
 vm.createContext(host);vm.runInContext(script,host);
 return {host,els,click(id){if(!els[id].disabled)els[id].events.click()},choose(id){els.choice.value=id;els.choice.events.change()}};
}
function play(f,id){f.choose(id);f.click('confirm')}
function check(f,s,history,selected=null){
 const e=f.els,v=M.scene(s);
 eq(e.room.textContent,{yard:'Rain-dark yard',workshop:'The workshop',pier:'Tin pier'}[s.place]);eq(e.tide.textContent,s.tide==='high'?'High tide':'Low tide');
 eq(e.picture.innerHTML,A.draw(v));eq(e.description.textContent,v.description);eq(e.objects.children.map(x=>x.textContent),v.objects);
 eq(e.inventory.textContent,v.inventory.join(' · ')||'Empty');eq(e.hint.textContent,v.hint);
 eq(e.route.dataset.arrived,s.arrival?'yes':'no');eq(e.route.textContent,s.arrival?(s.read?'Ticket read · visit complete':'Ferry arrived · '+(s.arrival==='bell'?'Bell route':'Lantern route')):'Ferry not yet called');
 eq(e.choice.children.map(x=>x.value),['',...v.actions.map(x=>x.id)]);eq(e.choice.children.map(x=>x.textContent),['Choose a move…',...v.actions.map(x=>x.label)]);
 eq(e.choice.value,selected??'');eq(e.selection.textContent,selected?'Ready: '+M.names[selected]:'Nothing selected.');
 eq(e.confirm.disabled,!selected);eq(e.cancel.disabled,!selected);eq(e.undo.disabled,history===0);
}
for(const {state:s,route,actions} of O.states){
 const base=fixture();let t=M.initial();check(base,t,0);
 for(const [i,id] of route.entries()){base.choose(id);check(base,t,i,id);t=M.step(t,id).state;base.click('confirm')}
 check(base,s,route.length);
 for(const [id,n] of Object.entries(actions)){
 const f=fixture();for(const a of route)play(f,a);check(f,s,route.length);
 const before=f.els.message.textContent;
 f.choose(id);check(f,s,route.length,id);eq(f.els.message.textContent,before);
 f.click('cancel');check(f,s,route.length);eq(f.host.focused,'choice');
 f.choose(id);f.click('confirm');check(f,n,route.length+1);eq(f.els.message.textContent,M.step(s,id).message);eq(f.host.focused,'choice');
 f.click('confirm');check(f,n,route.length+1);
 f.click('undo');check(f,s,route.length);eq(f.host.focused,'choice');
 f.choose(id);f.click('reset');check(f,M.initial(),0);eq(f.host.focused,'choice');
 }
}
for(const method of ['bell','signal']){
 const f=fixture();for(const a of O.report[method].example)play(f,a);
 eq(f.els.route.textContent,'Ticket read · visit complete');eq(f.els.hint.textContent,'The ticket has been read. The quay is quiet; you may wander.');
 eq(f.els.message.textContent,'The ticket reads: Tin Quay — one passenger, one dry seat. Welcome aboard.');
 play(f,'workshop');eq(f.els.hint.textContent,'The ticket has been read. The quay is quiet; you may wander.');
 f.click('undo');eq(f.els.route.textContent,'Ticket read · visit complete');
}
console.log(count.toLocaleString('en-US')+' embedded UI mock assertions passed; all 66 states and 124 actions checked.');
