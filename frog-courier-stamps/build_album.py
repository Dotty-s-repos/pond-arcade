from pathlib import Path
import json,base64
d=Path(__file__).resolve().parent
p=d.parent/"frog-courier-prepared"
if not p.exists():p=d.parent/"frog-courier"
page=(p/"play.html").read_text()
cards=json.loads((d/"stamps.json").read_text())
for c in cards:
 c["png"]="data:image/png;base64,"+base64.b64encode((d/(c["id"]+".png")).read_bytes()).decode()
album_css="""
.album-panel{margin-top:20px}.album-heading{display:flex;align-items:start;gap:10px;justify-content:space-between;flex-wrap:wrap}
.album-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.album-slot{min-width:0;text-align:center;background:#e6eddb;padding:8px;border-radius:10px}
.album-slot h3{font-size:.8rem;margin:2px 0 6px;color:var(--deep)}.album-slot p{font-size:.8rem;margin:8px 0 0}
.album-frame{width:100%;max-width:200px;margin:auto;aspect-ratio:7/8;display:grid;place-items:center}
.album-frame img{width:100%;height:auto;display:block;border-radius:4px}.album-empty{width:100%;height:100%;border:2px dashed #8b9e8a;border-radius:6px;display:grid;place-items:center;font-size:2rem;color:#546f59}
@media(max-width:380px){.album-grid{gap:5px}.album-slot{padding:4px}.album-slot h3{font-size:.7rem}}
"""
markup="""<section class="panel album-panel" aria-labelledby="album-heading">
<div class="album-heading"><div><h2 id="album-heading">Pond Post stamp album</h2><p id="album-count" role="status"></p></div><button id="album-reset">Clear album</button></div>
<p>Finish a route to reveal its stamp. Stamps last until you reload the page; the album is independent of replay.</p>
<div id="stamp-album" class="album-grid"></div></section>"""
assert page.count("</style>")==1
page=page.replace("</style>",album_css+"</style>")
assert page.count("</main>")==1
page=page.replace("</main>",markup+"\n</main>")
# The existing engine and card data scripts remain unchanged, except for one
# non-mutating successful-delivery notification in the view.
hook='else if(end&&result.status==="delivered"){status="Delivered! Every stamp collected and the frog is at the postbox.";}' 
assert page.count(hook)==1
page=page.replace(hook,hook[:-1]+"window.PondAlbum.earn(index);}")
scripts="<script>const STAMP_CARDS="+json.dumps(cards,separators=(",",":"))+";</script>\n<script>"+(d/"album.js").read_text()+"</script>\n"
target="<script>"+(p/"play-ui.js").read_text().splitlines()[0]
assert page.count(target)==1
page=page.replace(target,scripts+target)
(d/"play-stamps.html").write_text(page)
