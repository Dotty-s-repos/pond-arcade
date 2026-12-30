(function(){
"use strict";
const C=FrogCourier,$=id=>document.getElementById(id),program=$("program"),selector=$("board-select"),map=$("board");
const faces=["east","south","west","north"],arrows=["→","↓","←","↑"];
let board,card,index=0,result,parsed,at=0,attempted=false;
for(const [i,c] of CARDS.entries()){const o=document.createElement("option");o.value=String(i);o.textContent=c.title;selector.append(o)}
function words(s){return s.replace(/./g,c=>({F:"forward",L:"turn left",R:"turn right"}[c]||c))}
function prepare(){
 parsed=C.parse(program.value);result=C.run(board,program.value);at=0;attempted=false;
}
function reset(){prepare();render()}
function choose(i){
 index=i;card=CARDS[index];board=C.prepare(card.rows);program.value="";reset();
}
function step(){
 if(result.status==="syntax"){render();return}
 if(at<result.frames.length-1)at++;
 else if(result.status==="blocked")attempted=true;
 render();
}
function run(){
 at=result.frames.length-1;attempted=result.status==="blocked";render();
}
function back(){
 if(attempted)attempted=false;else if(at>0)at--;
 render();
}
function inserted(value){
 const start=program.selectionStart,end=program.selectionEnd;
 if(program.value.length-(end-start)+value.length>2048)return;
 program.setRangeText(value,start,end,"end");program.focus();edited()
}
function edited(){prepare();render()}
function render(){
 const s=result.frames[at],received=board.stamps.filter((_,i)=>s.mask&(1<<i)).length;
 const textRows=[];map.style.gridTemplateColumns="repeat("+board.w+",minmax(0,1fr))";map.replaceChildren();
 for(let y=0;y<board.h;y++){
  let line="";
  for(let x=0;x<board.w;x++){
   const c=board.rows[y][x],bit=board.bits.get(y*board.w+x),picked=Boolean(bit&&(s.mask&bit)),frog=x===s.x&&y===s.y;
   const cell=document.createElement("div");
   cell.className="cell "+(c==="#"?"wall":c==="*"?(picked?"picked":"stamp"):c==="E"?"post":"")+(frog?" frog":"");
   cell.textContent=frog?arrows[s.dir]:c==="S"?"S":c==="E"?"✉":c==="*"?(picked?"✓":"●"):"";
   map.append(cell);line+=frog?arrows[s.dir]:picked?"✓":c;
  }textRows.push(line);
 }
 $("text-map").textContent=textRows.join("\n");
 $("position").textContent="Column "+(s.x+1)+", row "+(s.y+1)+" · facing "+faces[s.dir]+" · stamps "+received+"/"+board.stamps.length;
 $("best").textContent="Fewest actions: "+card.best;
 $("actions").textContent=parsed.ok?"Actions: "+at+"/"+parsed.actions.length:"Actions: —";
 $("blocks").textContent=parsed.ok?"Source blocks: "+parsed.blocks:"Source blocks: —";
 $("back").disabled=at===0&&!attempted;
 const end=at===result.frames.length-1;
 $("step").disabled=result.status==="syntax"||(end&&(result.status!=="blocked"||attempted));
 let status="",offset="";
 if(result.status==="syntax"){status=result.error;offset="Character "+(result.offset+1);}
 else if(attempted){status="Blocked hop. The frog stayed on the previous square.";offset="Blocked instruction "+(result.action+1)+", character "+(result.offset+1)+".";}
 else if(end&&result.status==="delivered"){status="Delivered! Every stamp collected and the frog is at the postbox.";}
 else if(end&&result.status==="unfinished"){status=parsed.actions.length?"Unfinished: end at the postbox with every stamp.":"Enter a program to start.";}
 else{
  const action=parsed.actions[at];status=at?"Replay: "+at+" successful actions.":"Ready to deliver.";
  offset="Next: "+words(action.op)+" (character "+(action.offset+1)+").";
 }
 if($("status").textContent!==status)$("status").textContent=status;
 $("source-offset").textContent=offset;
 if(document.activeElement===$("step")&&$("step").disabled)(!$("back").disabled?$("back"):program).focus();
 else if(document.activeElement===$("back")&&$("back").disabled)(!$("step").disabled?$("step"):program).focus();
}
selector.addEventListener("change",()=>choose(Number(selector.value)));
program.addEventListener("input",edited);
$("run").addEventListener("click",run);$("step").addEventListener("click",step);$("back").addEventListener("click",back);
$("reset").addEventListener("click",reset);$("clear").addEventListener("click",()=>{program.value="";edited();program.focus()});
for(const b of document.querySelectorAll("[data-insert]"))b.addEventListener("click",()=>inserted(b.dataset.insert));
choose(0);
})();
