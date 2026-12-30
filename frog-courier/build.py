from pathlib import Path
import json
p=Path(__file__).resolve().parent
cards=json.loads((p/"boards.json").read_text())
best={f["id"]:f["best"] for f in json.loads((p/"fixtures.json").read_text())}
# Keep solution examples and oracle state-space out of the playable page.
public=[{k:c[k] for k in ("id","title","rows")}|{"best":best[c["id"]]} for c in cards]
page=(p/"play.template.html").read_text()
for key,value in {"/*ENGINE*/":(p/"courier.js").read_text(),"/*CARDS*/":json.dumps(public,separators=(",",":")),"/*UI*/":(p/"play-ui.js").read_text()}.items():
    assert page.count(key)==1
    page=page.replace(key,value)
(p/"play.html").write_text(page)
