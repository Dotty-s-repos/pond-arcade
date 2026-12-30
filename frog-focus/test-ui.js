const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
let nodes={},active=null,calls=0;
class El{constructor(){this.dataset={};this.attrs={};this.disabled=false;this.style={setProperty:(k,v)=>{this[k]=v}};this.children=[];this.innerHTML="";}
 set id(x){nodes[x]=this;this._id=x}get id(){return this._id}append(x){this.children.push(x)}setAttribute(k,v){this.attrs[k]=v}focus(){active=this;this.onfocus?.()}}
for(const id of ["palette","pixels","pixelStatus","paintUndo","gameUndo","board","textMap","gameStatus","receipt","original","night","sun","restart"])nodes[id]=new El;
const directions=["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].map(k=>{const b=new El;b.dataset.move=k;return b});
const ctx=vm.createContext({document:{getElementById:id=>nodes[id],createElement:()=>new El,querySelectorAll:()=>directions}});
vm.runInContext(fs.readFileSync("model.js","utf8"),ctx);vm.runInContext(fs.readFileSync("ui.js","utf8"),ctx);
const state=()=>vm.runInContext("JSON.stringify({sprite,game,brush,cursor,paintHistory,gameHistory})",ctx),read=()=>JSON.parse(state());
function check(a,b){assert.deepEqual(a,b);calls++}function click(id){assert.ok(!nodes[id].disabled,id);nodes[id].onclick()}
function key(id,k,mod=false){let prevented=false;nodes[id].onkeydown?.({target:nodes[id],key:k,ctrlKey:mod,preventDefault:()=>{prevented=true}});return prevented}
check(nodes.pixels.children.length,64);nodes.pixel0.focus();check(active.id,"pixel0");
for(let y=0;y<8;y++)for(let x=0;x<8;x++){let i=y*8+x;nodes["pixel"+i].focus();let before=read();check(key("pixel"+i,"ArrowRight"),true);check(read().cursor,y*8+Math.min(x+1,7));check(active.id,"pixel"+read().cursor);check(read().sprite,before.sprite);check(read().game,before.game);check(nodes.pixels.children.filter(b=>b.tabIndex===0).length,1)}
click("brushp");check(read().brush,"p");let before=read();nodes.pixel0.focus();check(key("pixel0","Enter"),false);check(key("pixel0"," "),false);
// Native Enter/Space emits one click; mock it explicitly.
click("pixel0");check(read().sprite[0],"p");check(read().game,before.game);check(read().paintHistory.length,1);click("pixel0");check(read().paintHistory.length,1);
click("night");check(read().game,before.game);check(read().paintHistory.length,2);click("paintUndo");check(read().sprite[0],"p");click("paintUndo");check(read().sprite,before.sprite);
const F=require("./model"),q=[{s:F.start(),path:[]}],seen=new Set(["0,0,0"]);let route;
for(let i=0;i<q.length;i++){let {s,path}=q[i];if(F.won(s)){route=path;break}for(const k in F.DIR){let next=F.step(s,k),id=[next.x,next.y,next.mask].join(",");if(!seen.has(id)){seen.add(id);q.push({s:next,path:[...path,k]})}}}
let startingSprite=read().sprite;nodes.board.focus();for(const k of route){check(key("board",k),true);check(read().sprite,startingSprite);check(active,nodes.board)}
check(F.won(read().game),true);check(nodes.gameStatus.textContent.startsWith("Delivered!"),true);
let won=read().game;click("sun");check(read().game,won);check(key("board","Enter"),false);check(read().game,won);check(key("board","ArrowUp",true),false);check(read().game,won);
click("gameUndo");check(F.won(read().game),false);check(read().sprite,F.SUN);click("restart");check(read().game,F.start());check(read().sprite,F.SUN);check(read().gameHistory.length,0);
directions[3].onclick();check(read().game.x,1);check(read().sprite,F.SUN);click("paintUndo");check(read().sprite,startingSprite);check(read().game.x,1);
console.log({mockAssertions:calls,route:route.map(k=>k.replace("Arrow","")).join(" ")});
