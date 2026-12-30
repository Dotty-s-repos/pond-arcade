from pathlib import Path
p=Path(__file__).resolve().parent
html=(p/'play.html').read_text()
html=html.replace('<title>Counter Relay — a kitchen logic game</title>', '<title>Counter Relay — custom orders</title>')
html=html.replace('<option>Closing time · 20 moves</option>', '<option>Closing time · 20 moves</option><option id="customOption" disabled>Custom order</option>')
html=html.replace('<section class="panel"><h2>Order tickets', '''<details class="panel"><summary><b>Make your own order card</b></summary>
<p>Use letters P (patty), C (cheese), T (tomato), L (lettuce). Separate left, pass, right with vertical bars. List each tray bottom to top. A blank part is an empty tray. The checker explains impossible cards before you play.</p>
<p><label for="customCap">Tray capacity:</label> <select id="customCap"><option value="3">3 ingredients</option><option value="4">4 ingredients</option></select></p>
<p><label for="customStart">Starting trays</label><br><input id="customStart" value="PPC|T|CL" style="font:inherit;width:100%;padding:10px;border:1px solid #765638;border-radius:6px"></p>
<p><label for="customGoal">Goal trays</label><br><input id="customGoal" value="PCT||CLP" style="font:inherit;width:100%;padding:10px;border:1px solid #765638;border-radius:6px"></p>
<div class="tools"><button id="inspect">Check card</button><button id="loadCard" disabled>Play custom card</button></div><p id="customStatus" role="status" aria-live="polite"></p>
<p><b>Kitchen law:</b> when there are exactly twice as many ingredients as fit on a tray, the two outer bottom ingredients are anchors. If an outer tray is empty, its anchor is temporarily the pass's top. A card with the wrong anchors can't be fixed by extra moves.</p>
</details><section class="panel"><h2>Order tickets''')
extra='''let checked=null;
function invalidate(){checked=null;$("loadCard").disabled=true;$("customStatus").textContent="Card changed. Check it again.";}
for(const id of ["customCap","customStart","customGoal"]){$(id).oninput=invalidate;$(id).onchange=invalidate;}
$("inspect").onclick=()=>{
 invalidate();
 try{const r=inspect($("customStart").value,$("customGoal").value,+$("customCap").value);
 $("customStatus").textContent=r.message;
 if(r.ok){checked=r;$("loadCard").disabled=false;}}
 catch(e){$("customStatus").textContent=e.message;}
};
$("loadCard").onclick=()=>{
 if(!checked)return;
 CARDS[2]=checked.card;saved[2]=newGame(checked.card);
 $("customOption").disabled=false;
 index=2;$("card").selectedIndex=2;game=saved[2];render();
 $("customStatus").textContent="Custom card loaded. Campaign progress is unchanged.";
};
'''
html=html.replace('</script></body></html>','</script><script>'+ (p/'custom.js').read_text()+'\n'+extra+'</script></body></html>')
(p/'custom.html').write_text(html)
