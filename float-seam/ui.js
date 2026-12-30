"use strict";
const F=FloatSeam,C=FloatCards,$=id=>document.getElementById(id),hist=[["1 / 1",2],["2 / 2",88],["2 / 3",1932],["3 / 3",6900],["4 / ∞",3948]];
let index=0,history=[],mask=C.cards[0].initial;
const bval=i=>(mask>>i)&1;
const text=n=>Number.isFinite(n)?String(n):"∞";
function save(next){if(mask!==next){history.push(mask);mask=next;render()}}
function card(){return C.cards[index]}
function choose(v){index=v;history=[];mask=card().initial;$("card").value=String(index);render()}
function render(){
 const q=card(),m=F.metrics(mask),g=F.grid(mask),w=m.witness;
 $("goal").textContent=q.desc;$("undo").disabled=!history.length;
 $("example").textContent=index?"Load example solution":"Load seam example";
 for(let i=0;i<16;i++){const pinned=q.pins.some(([j])=>i===j),b=$("cell"+i),v=bval(i);b.className="cell "+(v?"warp":"weft");b.innerHTML=(v?"W":"F")+(pinned?"<small>Locked</small>":"");b.disabled=pinned;b.setAttribute("aria-label","Pick "+(Math.floor(i/4)+1)+", shaft "+(i%4+1)+": "+(v?"warp up":"weft up")+(pinned?", locked":"; toggle"));b.setAttribute("aria-pressed",String(!!v));}
 function marked(r,c){if(!w)return false;let i=w.direction==="warp"?r:c,line=w.direction==="warp"?c:r;if(line!==w.line)return false;return !Number.isFinite(w.length)||i>=w.start&&i<w.start+w.length}
 $("preview").innerHTML=Array.from({length:64},(_,i)=>{let r=Math.floor(i/8),c=i%8,v=g[r%4][c%4];return '<span class="thread '+(v?"warp":"weft")+(c===3?" cutR":"")+(r===3?" cutB":"")+(marked(r,c)?" mark":"")+'">'+(v?"W":"F")+'</span>'}).join("");
 $("total").textContent=m.total+"/16";$("finite").textContent=text(m.finite);$("repeat").textContent=text(m.repeat);
 $("witness").textContent=w?(w.direction==="warp"?"Warp, shaft ":"Weft, pick ")+(w.line+1)+": begins at "+(w.start+1)+", "+(!Number.isFinite(w.length)?"continues without end in a periodic repeat.":"length "+w.length+(w.start+w.length>4?", crosses the repeat seam.":", stays within one repeat.")):"No visible runs.";
 const ok=C.solved(F,mask,q);
 $("status").className="status"+(ok?" done":"");$("status").textContent=index?(ok?"Pattern accepted!":"Not matched yet. "+(m.total!==8?"Use exactly eight W cells.":q.finite!==undefined&&m.finite>q.finite?"The cut float is too long.":"The repeated float is too long.")):(m.repeat>m.finite?"The repeat has a longer float than the cut sample.":"Cut and repeat maximums match.");
}
for(let i=0;i<16;i++){let b=document.createElement("button");b.id="cell"+i;b.onclick=()=>{if(!card().pins.some(([j])=>i===j))save(mask^(1<<i))};$("tie").append(b)}
$("card").onchange=()=>choose(Number($("card").value));$("undo").onclick=()=>{if(history.length){mask=history.pop();render()}};$("reset").onclick=()=>choose(index);$("example").onclick=()=>save(index?card().example:8799);
$("hist").innerHTML=hist.map(([label,n])=>'<tr><td>'+label+'</td><td>'+n.toLocaleString("en-US")+'</td></tr>').join("");choose(0);
