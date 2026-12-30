'use strict';
const places=['yard','workshop','pier'];
const actions=['workshop','yard','pier','key','striker','lamp','wait','bell','signal','read'];
const names={workshop:'Walk to the workshop',yard:'Walk to the yard',pier:'Walk to the pier',key:'Take the brass key',striker:'Open cabinet and take the striker',lamp:'Take the shutter lantern',wait:'Wait for the other tide',bell:'Ring the quay bell',signal:'Open the lantern shutter',read:'Read the ferry ticket'};
const initial=()=>({place:'yard',tide:'high',key:false,striker:false,lamp:false,arrival:null,read:false});
const descriptions={
 yard:'A cobbled yard with a rain-dark bench. The workshop is to the east.',
 workshop:'A narrow room with a locked cabinet and a shutter lantern. The yard is west, the pier east.',
 pier:'Two old signals face the river: a bell and a lantern hook. The workshop is west.'
};
function available(s){
  const out={yard:['workshop'],workshop:['yard','pier'],pier:['workshop']}[s.place].slice();
  if(s.arrival===null){
    if(s.place==='yard'&&!s.key) out.push('key');
    if(s.place==='workshop'){
      if(s.key&&!s.striker)out.push('striker');
      if(!s.lamp)out.push('lamp');
    }
    if(s.place==='pier'){
      out.push('wait');
      if(s.striker&&s.tide==='low')out.push('bell');
      if(s.lamp&&s.tide==='high')out.push('signal');
    }
  }else if(s.place==='pier'&&!s.read)out.push('read');
  return out;
}
function hint(s){
  if(s.arrival!==null){
    if(s.read)return 'The ticket has been read. The quay is quiet; you may wander.';
    return s.place==='pier'?'The ferry has arrived. Read its ticket on the pier.':'The ferry has arrived. Return to the pier to read its ticket.';
  }
  if(s.place==='yard') return s.key?'The key is in your pocket. Head to the workshop.':'A brass key rests on the bench.';
  if(s.place==='workshop'){
    if(s.key&&!s.striker)return 'The brass key opens the cabinet. You can take the bell striker.';
    if(!s.lamp)return 'You can take the shutter lantern.';
    if(!s.striker&&!s.key)return 'The cabinet is locked; the lantern works without it. You may collect the yard key or head to the pier.';
    return 'You can carry the signals to the pier.';
  }
  if(s.tide==='low'&&s.striker)return 'At low tide, the bell can be heard across the river.';
  if(s.tide==='high'&&s.lamp)return 'At high tide, the shutter lantern can be seen across the river.';
  if(s.lamp||s.striker)return 'Your signal works at the other tide. Wait here to change the tide.';
  return 'Neither signal is ready. Return to the workshop for a striker or lantern.';
}
function scene(s){
 return {place:s.place,tide:s.tide,description:descriptions[s.place],
   objects:s.place==='yard'?[s.key?'Empty bench':s.arrival?'Brass key on bench (no longer needed)':'Brass key on bench']:
     s.place==='workshop'?[s.striker?'Open cabinet, empty':s.arrival?'Locked cabinet (no longer needed)':s.key?'Cabinet ready to unlock':'Locked cabinet',s.lamp?'Empty lantern hook':s.arrival?'Shutter lantern on hook (no longer needed)':'Shutter lantern on hook']:
     [s.arrival?'Ferry at the pier':s.tide==='high'?'High-water marker':'Low-water marker',s.arrival?(s.read?'Read ticket':'Ticket on landing'):'Bell and lantern hook'],
   inventory:[s.key?'Brass key':null,s.striker?'Bell striker':null,s.lamp?'Shutter lantern':null].filter(Boolean),
   arrival:s.arrival,read:s.read,hint:hint(s),actions:available(s).map(id=>({id,label:names[id]}))};
}
const messages={key:'A little brass key, cold from the rain.',striker:'The cabinet opens. Inside is a wooden bell striker.',lamp:'You unhook the lantern. Its shutter moves freely.',wait:'The tide changes while you wait on the pier.',bell:'One clear note crosses the exposed mudflats. A ferry rounds the bend.',signal:'The shutter opens; a warm square of light crosses the high-water river. A ferry rounds the bend.',read:'The ticket reads: Tin Quay — one passenger, one dry seat. Welcome aboard.'};
function step(s,a){
 if(!available(s).includes(a))return {state:s,accepted:false,message:'That action is no longer available.'};
 const n={...s};let message=messages[a];
 if(places.includes(a)){n.place=a;message='You walk to the '+a+'.'}
 else if(a==='key')n.key=true;else if(a==='striker')n.striker=true;else if(a==='lamp')n.lamp=true;
 else if(a==='wait')n.tide=n.tide==='high'?'low':'high';
 else if(a==='bell'||a==='signal')n.arrival=a;
 else if(a==='read')n.read=true;
 return {state:n,accepted:true,message};
}
// Action previews are ephemeral. An accepted action always clears pending choice,
// so a second confirm can never trigger a new action in a changed context.
function session(s=initial()){
 let state={...s},selected=null,revision=0,history=[];
 return {snapshot:()=>({state:{...state},selected:selected?.id??null,revision,view:scene(state),history:history.length}),
 select(id){if(!available(state).includes(id)){selected=null;return false}selected={id,revision};return true},
 confirm(){if(!selected||selected.revision!==revision)return {accepted:false,message:'Choose an available action first.'};
  const id=selected.id;selected=null;const result=step(state,id);
  if(result.accepted){history.push(state);state=result.state;revision++}return result},
 cancel(){selected=null},
 undo(){selected=null;if(!history.length)return false;state=history.pop();revision++;return true},
 reset(){state=initial();selected=null;history=[];revision++}
 };
}
const signature=s=>JSON.stringify([s.place,s.tide,+s.key,+s.striker,+s.lamp,s.arrival,+s.read]);
if(typeof module!=='undefined')module.exports={initial,places,actions,names,available,scene,hint,step,session,signature};
