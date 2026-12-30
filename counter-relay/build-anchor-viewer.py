from pathlib import Path
import json,base64
D=Path(__file__).resolve().parent
frames=json.loads((D/'anchor-frames.json').read_text())
for j,f in enumerate(frames):
 f["png"]="data:image/png;base64,"+base64.b64encode((D/f"anchor-pose-{j}.png").read_bytes()).decode()
html='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Two Anchors — proof replay</title><style>
*{box-sizing:border-box}body{margin:0;background:#162b34;color:#f7ecd2;font:16px/1.5 system-ui,sans-serif}main{max-width:750px;margin:auto;padding:20px 14px}h1{margin:.1em 0;font-size:clamp(1.8rem,6vw,2.8rem)}img{width:100%;max-width:600px;display:block;border:1px solid #668c91;border-radius:12px;margin:1rem auto;image-rendering:pixelated}
nav{display:flex;gap:8px;flex-wrap:wrap}button{color:#172e37;background:#f7dfaa;border:2px solid #ae9467;border-radius:8px;font:inherit;padding:10px 15px;min-height:44px}button:focus-visible,input:focus-visible{outline:3px solid #92d8ff;outline-offset:3px}button:disabled{opacity:.6}label{display:block;margin-top:1em}input[type=range]{width:100%;height:34px}
dl{background:#26454d;border:1px solid #72949c;border-radius:12px;padding:12px;display:grid;grid-template-columns:max-content 1fr;gap:5px 18px}dt{font-weight:700}dd{margin:0}#status{font-weight:700;color:#f7dfaa}
</style><main><h1>The Two Anchors</h1><p>Replay a constructive proof. Swap two ingredients on the left without changing the two bases or the right recipe. Move only the top ingredient, and only between neighbors.</p>
<img id="frame" alt="" aria-hidden="true"><div id="status" role="status"></div><dl id="stacks"></dl>
<nav><button id="prev">Previous</button><button id="next">Next</button><button id="play">Play once</button><button id="reset">First frame</button></nav>
<label for="seek">Step <output id="pos">0</output> of 8</label><input type="range" min="0" max="8" value="0" id="seek" step="1">
<p>Base A and base D are never swapped. If an outer tray were completely emptied, the other two trays would both be full, and the only possible next move would return that same base.</p>
</main><script>
const frames=__FRAMES__,names=["Left","Pass","Right"],$=id=>document.getElementById(id);
let i=0,timer=null,playing=false;
function render(){
 let f=frames[i];$("frame").src=f.png;
 let label=i?("Move "+i+": "+frames[i-1].stacks[f.move[0]].slice(-1)+" from "+names[f.move[0]]+" to "+names[f.move[1]]+"."):"Starting arrangement.";
 if(i===8)label+=" Done: only B and C swapped.";
 $("status").textContent=label;$("stacks").innerHTML=names.map((n,k)=>"<dt>"+n+" bottom to top</dt><dd>"+([...f.stacks[k]].join(", ")||"empty")+"</dd>").join("")+"<dt>Anchors</dt><dd>"+f.anchors.join(" and ")+"</dd>";
 $("pos").textContent=i;$("seek").value=i;$("prev").disabled=i===0;$("next").disabled=i===8;
}
function stop(){if(timer!==null)clearTimeout(timer);timer=null;playing=false;$("play").textContent="Play once";}
function step(n){stop();i=Math.max(0,Math.min(8,n));render();}
function tick(){if(!playing)return;if(i===8){stop();return;}timer=setTimeout(()=>{if(!playing)return;i++;render();tick();},frames[i].durationMs);}
$("prev").onclick=()=>step(i-1);$("next").onclick=()=>step(i+1);$("reset").onclick=()=>step(0);$("seek").oninput=()=>step(+$("seek").value);
$("play").onclick=()=>{if(playing){stop();return;}if(i===8){i=0;render();}playing=true;$("play").textContent="Pause";tick();};
render();
</script>'''
(D/'anchor-replay.html').write_text(html.replace('__FRAMES__',json.dumps(frames,separators=(',',':'))))
