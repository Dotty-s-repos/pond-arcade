const $=id=>document.getElementById(id);
const analyses=LEVELS.map(Model.complete);
const sessions=LEVELS.map(l=>({state:Model.start(l),history:[],selected:null}));
let active=0;
const get=()=>sessions[active],level=()=>LEVELS[active],analysis=()=>analyses[active];
const coord=i=>String.fromCharCode(65+i%level().rows[0].length)+(Math.floor(i/level().rows[0].length)+1);
let tiles=[];
function makeBoard(){
 const board=$("board"),l=level(),w=l.rows[0].length;board.replaceChildren();board.style.gridTemplateColumns="repeat("+w+",minmax(0,1fr))";tiles=[];
 for(let i=0;i<w*l.rows.length;i++){
   const b=document.createElement("button");b.type="button";b.addEventListener("click",()=>clickTile(i));
   b.addEventListener("keydown",e=>{const dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0;if(!dx&&!dy)return;const x=i%w+dx,y=Math.floor(i/w)+dy;if(x>=0&&x<w&&y>=0&&y<l.rows.length){e.preventDefault();tiles[y*w+x].focus()}});
   tiles.push(b);board.append(b);
 }
}
function update(message){
 const l=level(),s=get(),state=s.state,legal=Model.actions(l,state).filter(a=>a.from===s.selected&&a.from!==null).map(a=>a.to);
 $("phase").textContent=(state.phase===0?"Golden shade (A)":"Blue shade (B)")+" · turn "+s.history.length;
 $("route").textContent="Shortest trail: "+analysis().best+" turns · "+(l.starts.length-state.bugs.length)+"/"+l.starts.length+" arrived";
 $("wait").disabled=!state.bugs.length;$("undo").disabled=!s.history.length;
 $("hint").textContent="";$("status").textContent=message||(!state.bugs.length?"All visitors arrived! "+(s.history.length===analysis().best?"A shortest trail.":"Try again to use fewer turns."):"Choose a beetle to move, or Wait.");
 const chars=l.rows.join("");
 for(let i=0;i<tiles.length;i++){
   const t=chars[i],b=tiles[i],occupied=state.bugs.includes(i),open=".P".includes(t)||"ab"[state.phase]===t,selected=s.selected===i;
   const cls=t==="#"?"rock":t==="P"?"pond":t==="."?"open":t;
   b.className="tile "+cls+(t!=="#"&&!open?" closed":"")+(selected?" selected":"")+(legal.includes(i)?" legal":"");
   const label={"#":"Rock",".":"Leaf",a:"A",b:"B",P:"Pond"}[t];
   b.innerHTML=(occupied?'<span class="bug" aria-hidden="true"></span>':t==="P"?'<span class="pondmark" aria-hidden="true">≈</span>':"")+'<small>'+label+'</small>';
   b.setAttribute("aria-label",coord(i)+": "+label+(occupied?", beetle":"")+(t==="#"?"":open?", shaded":", unshaded")+(legal.includes(i)?", legal destination":""));b.setAttribute("aria-pressed",String(selected));
 }
}
function perform(a){
 const s=get();s.history.push(s.state);s.state=a.next;s.selected=null;
 update(!s.state.bugs.length?undefined:a.from===null?"Waited. The shade changed.":coord(a.from)+" → "+coord(a.to)+(level().rows.join("")[a.to]==="P"?". Visitor reached the pond.":". Shade changed."));
}
function clickTile(i){
 const s=get();if(!s.state.bugs.length)return;
 if(s.state.bugs.includes(i)){s.selected=s.selected===i?null:i;update(s.selected===null?"Selection cleared.":coord(i)+" selected.");return;}
 const a=Model.actions(level(),s.state).find(a=>a.from===s.selected&&a.to===i);
 if(a){perform(a);return;}update("Choose a shaded neighboring stone, or Wait.");
}
$("wait").addEventListener("click",()=>{const a=Model.actions(level(),get().state)[0];if(a)perform(a)});
$("undo").addEventListener("click",()=>{const s=get();if(s.history.length){s.state=s.history.pop();s.selected=null;update("Reversed one turn.");}});
$("reset").addEventListener("click",()=>{sessions[active]={state:Model.start(level()),history:[],selected:null};update("Trail restarted.");});
$("hintButton").addEventListener("click",()=>{const n=analysis().remaining.get(Model.key(get().state));$("hint").textContent=n===undefined?"No completion from here.":n===0?"Finished.":n+" more "+(n===1?"turn":"turns")+" at best; no route revealed.";});
$("level").addEventListener("change",()=>{active=Number($("level").value);makeBoard();update();});
makeBoard();update();
