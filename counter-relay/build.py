from pathlib import Path
p=Path(__file__).resolve().parent
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Counter Relay — a kitchen logic game</title><style>
:root{color-scheme:light;--ink:#32291e;--paper:#fff9e9;--line:#765638;--accent:#087e76}
*{box-sizing:border-box}body{margin:0;background:#ece2cd;color:var(--ink);font:16px/1.5 system-ui,sans-serif}
main{max-width:800px;margin:0 auto;padding:24px 16px 48px}header{border-bottom:3px double var(--line);margin-bottom:18px}h1{font-family:Georgia,serif;font-size:clamp(2rem,7vw,3.6rem);margin:.1em 0;color:#473118}h2{margin:0;font-size:1.12rem}p{margin:.4em 0 1em}
.number{font-weight:800;color:#125e58}button,select{font:inherit;border:2px solid var(--line);border-radius:9px;padding:.55rem .8rem;background:var(--paper);color:var(--ink);cursor:pointer;min-height:44px}
button:focus-visible,select:focus-visible{outline:4px solid #176fce;outline-offset:3px}button[aria-pressed=true]{border-color:var(--accent);outline:3px solid var(--accent);outline-offset:1px}
.panel{background:var(--paper);padding:16px;border-radius:16px;border:2px solid #ad8b60;margin:16px 0;box-shadow:0 4px 0 #b7a283}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch}.tray{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-end;min-height:220px;padding:8px;background:#f1e2c4;border-radius:13px;border:2px solid #886548;text-align:center}
.tray b{font-size:1rem}.tray .capacity{font-size:.8rem}.stack{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;min-height:140px;list-style:none;padding:0;margin:10px 0}.chip{border:1.5px solid #5a422c;border-radius:8px;font-weight:700;font-size:clamp(.76rem,2.7vw,1.03rem);line-height:1.23;text-align:center;padding:6px 2px}
.chip.P{background:#75462c;color:white}.chip.C{background:#ffd76e;color:#40260a}.chip.T{background:#c64029;color:#fff}.chip.L{background:#aadb87;color:#203a14}.empty{font-size:.8rem;color:#60452e}
.tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#status,#distance{min-height:1.6em;margin-top:12px}#status{font-weight:650}.tag{font-size:.76rem;letter-spacing:.15em;text-transform:uppercase;font-weight:800;color:#765638}
@media(max-width:420px){main{padding:12px 8px 28px}.panel{padding:10px}.tray{padding:4px;min-height:200px}.stack{min-height:125px}.row{gap:5px}}
</style></head><body><main><header><span class="tag">The midnight diner · logic desk</span><h1>Counter Relay</h1><p>Three trays, two orders, and one very narrow pass.</p></header>
<label for="card">Order card</label> <select id="card"><option>First service · 5 moves</option><option>Closing time · 20 moves</option></select>
<section class="panel"><h2>Order tickets</h2><p>Build the exact stacks shown, with the pass empty. Bottom ingredients go on the bottom. Top ingredients move first.</p><div class="row" id="goal"></div></section>
<section class="panel"><h2>Prep counter <span id="count" class="number"></span></h2><p>Choose a source, then an adjacent destination. Trays hold only <span id="limit"></span> ingredients each.</p>
<div class="row" id="board"></div><div id="status" role="status" aria-live="polite"></div><div class="tools"><button id="cancel">Cancel selection</button><button id="undo">Undo</button><button id="reset">Start over</button><button id="distanceBtn">Moves remaining?</button></div><div id="distance" aria-live="polite"></div></section>
<p>No timer, no guesses required. All legal moves are reversible. Use Tab and Enter or tap the trays. The shortest distance is optional and never tells you which move to make.</p>
</main><script>/* CORE */</script><script>
const $=id=>document.getElementById(id);
let index=0, game=newGame(CARDS[0]), saved=CARDS.map(newGame);
let trays=[];
for(let i=0;i<3;i++){let b=document.createElement("button");b.className="tray";b.addEventListener("click",()=>{game=select(game,i);render()});$("board").append(b);trays.push(b)}
function orderText(s){return s?[...s].map(x=>NAMES[x]).join(", "):"empty";}
function pile(s){return s?'<ul class="stack" aria-hidden="true">'+[...s].reverse().map(x=>'<li class="chip '+x+'">'+NAMES[x]+'</li>').join("")+'</ul>':'<div class="stack empty" aria-hidden="true">Empty tray</div>';}
function render(){
 const {stacks:s,card,selected}=game;
 $("count").textContent="· "+game.history.length+" moves";
 $("limit").textContent=card.cap;
 $("goal").innerHTML=card.goal.map((g,i)=>'<div class="tray" role="group" aria-label="'+LABELS[i]+' goal, bottom to top: '+orderText(g)+'"><b>'+LABELS[i]+'</b>'+pile(g)+'</div>').join("");
 for(let i=0;i<3;i++){
 const b=trays[i];b.innerHTML="<b>"+LABELS[i]+"</b>"+pile(s[i])+'<span class="capacity">'+s[i].length+"/"+card.cap+"</span>";
 b.setAttribute("aria-pressed",String(selected===i));
 b.setAttribute("aria-label",LABELS[i]+" tray, bottom to top: "+orderText(s[i])+", "+s[i].length+" of "+card.cap+(selected===i?", selected":""));
 }
 $("status").textContent=game.message;
 $("distance").textContent="";
 saved[index]=game;
}
$("cancel").onclick=()=>{game={...game,selected:null,message:"Selection cancelled."};render()};
$("undo").onclick=()=>{game=undo(game);render()};
$("reset").onclick=()=>{game=newGame(CARDS[index]);render()};
$("distanceBtn").onclick=()=>{$("distance").textContent="Fewest moves remaining: "+census(game.card).get(key(game.stacks))+"."};
$("card").onchange=()=>{index=$("card").selectedIndex;game=saved[index];render()};
render();
</script></body></html>'''
(p/'play.html').write_text(html.replace('/* CORE */',(p/'relay.js').read_text()),encoding='utf-8')
