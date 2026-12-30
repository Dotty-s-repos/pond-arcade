from pathlib import Path
import json
D=Path(__file__).resolve().parent
page=(D/"inspect-template.html").read_text()
for k,v in {"DATA":json.dumps(json.loads((D/"depot.json").read_text()),separators=(",",":")),"ENGINE":(D/"depot.js").read_text(),"UI":(D/"inspect-ui.js").read_text()}.items():page=page.replace("@@"+k+"@@",v)
assert "@@" not in page
(D/"inspect.html").write_text(page)
