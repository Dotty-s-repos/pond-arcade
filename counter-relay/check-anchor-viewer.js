const fs=require("fs"),assert=require("node:assert/strict"),vm=require("vm");
let html=fs.readFileSync("anchor-replay.html","utf8"),elements={},timers=new Map(),counter=0;
function el(id){return elements[id]??=( {value:0,textContent:"",innerHTML:"",src:"",disabled:false,click(){this.onclick()}} )}
let ctx=vm.createContext({document:{getElementById:el},setTimeout(fn,ms){let id=++counter;timers.set(id,{fn,ms});return id;},clearTimeout(id){timers.delete(id);}});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
for(let i=0;i<9;i++){
 assert.equal(+el("pos").textContent,i);
 const png=Buffer.from(el("frame").src.split(",")[1],"base64");
 assert.deepEqual(png,fs.readFileSync("anchor-pose-"+i+".png"));
 assert.match(el("stacks").innerHTML,/A and D/);
 if(i<8)el("next").click();
}
assert.match(el("status").textContent,/only B and C swapped/);assert.equal(el("next").disabled,true);
el("seek").value=4;el("seek").oninput();assert.equal(el("pos").textContent,4);
el("play").click();assert.equal(timers.size,1);el("play").click();assert.equal(timers.size,0);assert.equal(el("pos").textContent,4);
el("prev").click();assert.equal(el("pos").textContent,3);el("reset").click();assert.equal(el("pos").textContent,0);
el("play").click();let delays=[];
while(timers.size){let [id,t]=[...timers][0];timers.delete(id);delays.push(t.ms);t.fn();}
assert.deepEqual(delays,[1100,780,780,780,780,780,780,780]);assert.equal(el("pos").textContent,8);assert.equal(el("play").textContent,"Play once");
el("play").click();assert.equal(el("pos").textContent,0);el("seek").value=6;el("seek").oninput();assert.equal(timers.size,0);assert.equal(el("pos").textContent,6);
console.log("9 embedded lossless frames, mock next/previous/seek/play/pause/restart tested");
