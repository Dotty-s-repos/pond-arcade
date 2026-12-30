from pathlib import Path
import json
d=Path(__file__).resolve().parent
cards=[{k:c[k] for k in ("name","rows","clues")} for c in json.loads((d/"cards.json").read_text())]
source=(d/"desk.template.html").read_text()
for key,value in {"/*ENGINE*/":(d/"address.js").read_text(),"/*CARDS*/":json.dumps(cards,separators=(",",":")),"/*UI*/":(d/"desk-ui.js").read_text()}.items():
    assert source.count(key)==1
    source=source.replace(key,value)
(d/"desk.html").write_text(source)
