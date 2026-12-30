"use strict";
const F=FrogFocus,$=id=>document.getElementById(id);
let sprite=F.BASE,brush="g",cursor=0,game=F.start(),paintHistory=[],gameHistory=[];
const say=t=>$("receipt").textContent=t;
function svg(s){return '<svg class="sprite" viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges">'+[...s].map((c,i)=>c==="."?"":'<rect x="'+i%8+'" y="'+Math.floor(i/8)+'" width="1" height="1" fill="'+F.COLOR[c]+'"/>').join("")+'</svg>'}
function renderPaint(){
 for(const c in F.PALETTE)$("brush"+c).setAttribute("aria-pressed",String(c===brush));
 for(let i=0;i<64;i++){const b=$("pixel"+i),c=sprite[i];b.style.setProperty("--ink",F.COLOR[c]);b.dataset.empty=String(c===".");b.tabIndex=i===cursor?0:-1;b.setAttribute("aria-label","Row "+(Math.floor(i/8)+1)+", column "+(i%8+1)+": "+F.PALETTE[c]);}
 $("pixelStatus").textContent="Brush: "+F.PALETTE[brush]+" · Row "+(Math.floor(cursor/8)+1)+", column "+(cursor%8+1)+" · "+F.PALETTE[sprite[cursor]];
 $("paintUndo").disabled=!paintHistory.length;
}
function renderGame(){
 const rows=F.MAP.map((r,y)=>[...r].map((c,x)=>{const i=F.stamps.findIndex(([a,b])=>a===x&&b===y);return c==="*"&&(game.mask&(1<<i))?".":c;}));
 $("board").innerHTML='<div class="map" aria-hidden="true">'+rows.flatMap((r,y)=>r.map((c,x)=>'<div class="tile '+(c==="#"?"water":c==="G"?"goal":c==="*"?"stamp":"")+'">'+(game.x===x&&game.y===y?svg(sprite):c==="*"?"✦":c==="G"?"G":"")+'</div>')).join("")+'</div>';
 $("textMap").textContent=rows.map((r,y)=>r.map((c,x)=>game.x===x&&game.y===y?"F":c==="S"?".":c).join(" ")).join("\n");
 const count=F.stamps.filter((_,i)=>game.mask&(1<<i)).length;
 $("gameStatus").textContent=(F.won(game)?"Delivered! ":"")+"Row "+(game.y+1)+", column "+(game.x+1)+" · "+count+"/3 stamps · "+game.steps+" steps"+(!F.won(game)&&F.MAP[game.y][game.x]==="G"?" · Collect the remaining stamps first.":"");
 $("gameUndo").disabled=!gameHistory.length;
}
function edit(next,label){if(next===sprite){say("Painting: no change.");return;}paintHistory.push(sprite);sprite=next;renderPaint();renderGame();say("Painting: "+label+". Route unchanged.")}
function move(key){const next=F.step(game,key);if(next===game){say("Courier: "+(F.won(game)?"delivery complete":"blocked by water or edge")+". Painting unchanged.");return;}gameHistory.push(game);game=next;renderGame();say("Courier: "+key.replace("Arrow","").toLowerCase()+". Painting unchanged.")}
function direction(e,scope){const mode=F.route(scope,e.key,e.altKey||e.ctrlKey||e.metaKey||e.shiftKey);if(mode===null)return;e.preventDefault();if(mode==="move")move(e.key);else {cursor=F.cursor(cursor,e.key);renderPaint();$("pixel"+cursor).focus();say("Pixel selection only; no paint or movement.");}}
for(const c in F.PALETTE){const b=document.createElement("button");b.type="button";b.id="brush"+c;b.innerHTML='<span class="swatch '+(c==="."?"transparent":"")+'" style="--ink:'+F.COLOR[c]+'"></span>'+F.PALETTE[c];b.setAttribute("aria-label","Brush: "+F.PALETTE[c]);b.onclick=()=>{brush=c;renderPaint();say("Brush selected. No pixel or route changed.")};$("palette").append(b);}
for(let i=0;i<64;i++){const b=document.createElement("button");b.type="button";b.id="pixel"+i;b.className="pixel";b.onfocus=()=>{cursor=i;renderPaint()};b.onclick=()=>{cursor=i;edit(F.paint(sprite,i,brush),"row "+(Math.floor(i/8)+1)+", column "+(i%8+1));renderPaint();};b.onkeydown=e=>direction(e,"pixel");$("pixels").append(b);}
$("board").onkeydown=e=>{if(e.target===$("board"))direction(e,"board")};
$("board").onclick=()=>$("board").focus();
for(const b of document.querySelectorAll("[data-move]"))b.onclick=()=>move(b.dataset.move);
$("original").onclick=()=>edit(F.BASE,"Leaf preset");$("night").onclick=()=>edit(F.NIGHT,"Pond preset");$("sun").onclick=()=>edit(F.SUN,"Sun preset");
$("paintUndo").onclick=()=>{if(!paintHistory.length)return;sprite=paintHistory.pop();renderPaint();renderGame();say("Painting undone. Route unchanged.")};
$("gameUndo").onclick=()=>{if(!gameHistory.length)return;game=gameHistory.pop();renderGame();say("Move undone. Painting unchanged.")};
$("restart").onclick=()=>{game=F.start();gameHistory=[];renderGame();say("Route restarted. Painting unchanged.")};
renderPaint();renderGame();
